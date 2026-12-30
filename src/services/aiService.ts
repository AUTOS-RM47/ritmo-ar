import { EXERCISES, EXERCISE_MAP } from '../data/exercises';
import { ARGENTINE_RECIPES } from '../data/argentineRecipes';
import type {
  AISettings,
  LoadHistoryEntry,
  MacroTargets,
  MesocycleBlock,
  Recipe,
  TrainingDay,
  UserProfile,
  WeeklyMealPlan,
} from '../types/domain';
import { computeSuggestedWeight, generateMesocycleBlock } from '../engine/trainingEngine';
import { generateWeeklyMealPlan } from '../engine/nutritionEngine';

async function callLLMJson(settings: AISettings, systemPrompt: string, userPrompt: string): Promise<string> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Estás sin conexión a internet. Se usará el motor experto local.');
  }

  if (settings.provider === 'gemini') {
    if (!settings.geminiApiKey.trim()) {
      throw new Error('Falta ingresar tu API Key de Google Gemini en Ajustes.');
    }
    const model = settings.geminiModel || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(settings.geminiApiKey.trim())}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`Gemini respondió ${res.status}: ${errTxt.slice(0, 180)}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini no devolvió contenido.');
    return text;
  }

  if (settings.provider === 'openai') {
    if (!settings.openaiApiKey.trim()) {
      throw new Error('Falta ingresar tu API Key de OpenAI en Ajustes.');
    }
    const model = settings.openaiModel || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.openaiApiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`OpenAI respondió ${res.status}: ${errTxt.slice(0, 180)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('OpenAI no devolvió contenido.');
    return text;
  }

  throw new Error('Modo Offline seleccionado.');
}

export async function testAIConnection(settings: AISettings): Promise<string> {
  if (settings.provider === 'offline') {
    return 'Motor experto local activo (100% offline, sin necesidad de API Key).';
  }
  const raw = await callLLMJson(
    settings,
    'Respondé únicamente JSON válido con la clave "ok": true y "saludo": string corto en español rioplatense.',
    'Confirmá conexión para RitmoAR.'
  );
  const parsed = JSON.parse(raw);
  return parsed?.saludo || 'Conexión verificada correctamente.';
}

export async function generateRoutineWithAI(
  profile: UserProfile,
  blockNumber: number,
  history: LoadHistoryEntry[],
  settings: AISettings,
  isDeload = false
): Promise<{ block: MesocycleBlock; source: 'gemini' | 'openai' | 'local'; note: string }> {
  if (settings.provider === 'offline') {
    return {
      block: generateMesocycleBlock(profile, blockNumber, history, { isDeloadWeek: isDeload }),
      source: 'local',
      note: 'Rutina generada con motor experto offline de Ciencias del Deporte.',
    };
  }

  const availableExercises = EXERCISES.filter((e) =>
    e.equipmentList.includes(profile.equipment)
  ).map((e) => ({ id: e.id, name: e.name, pattern: e.movementPattern }));

  const recentPRs = history.slice(0, 12).map((h) => ({
    exerciseId: h.exerciseId,
    bestWeightKg: h.bestWeightKg,
    bestReps: h.bestReps,
  }));

  const systemPrompt = `Sos un especialista en Ciencias del Deporte en Argentina.
Devolvé exclusivamente JSON válido con esta estructura:
{
  "days": [
    {
      "title": "Día 1 — ...",
      "focusMuscles": "...",
      "exercises": [
        { "exerciseId": "id_valido", "sets": 3, "reps": "8-12", "restSeconds": 90, "effortLabel": "RIR 2" }
      ]
    }
  ]
}
Usá SOLO exerciseId del listado permitido. Creá exactamente ${profile.daysPerWeek} días.`;

  const userPrompt = `Perfil: ${profile.age} años, sexo ${profile.sex}, ${profile.weightKg}kg, ${profile.heightCm}cm, nivel ${profile.experience}, equipamiento ${profile.equipment}, objetivo ${profile.goal}. Bloque ${blockNumber}, descarga=${isDeload}.
Historial reciente de cargas: ${JSON.stringify(recentPRs)}
Ejercicios permitidos: ${JSON.stringify(availableExercises)}`;

  try {
    const raw = await callLLMJson(settings, systemPrompt, userPrompt);
    const parsed = JSON.parse(raw) as {
      days?: Array<{
        title: string;
        focusMuscles: string;
        exercises: Array<{
          exerciseId: string;
          sets: number;
          reps: string;
          restSeconds: number;
          effortLabel: string;
        }>;
      }>;
    };

    if (!parsed.days || parsed.days.length === 0) {
      throw new Error('Estructura de rutina inválida');
    }

    const days: TrainingDay[] = parsed.days.slice(0, profile.daysPerWeek).map((d, dIdx) => ({
      dayIndex: dIdx,
      title: d.title || `Día ${dIdx + 1}`,
      focusMuscles: d.focusMuscles || 'Cuerpo completo',
      estimatedMinutes: 55,
      exercises: (d.exercises || [])
        .filter((ex) => Boolean(EXERCISE_MAP[ex.exerciseId]))
        .slice(0, 7)
        .map((ex, eIdx) => {
          const def = EXERCISE_MAP[ex.exerciseId];
          const sets = Math.min(6, Math.max(2, Number(ex.sets) || 3));
          const reps = String(ex.reps || '8-12');
          const suggestedWeightKg = computeSuggestedWeight(def, profile, history, isDeload);
          return {
            instanceId: `b${blockNumber}-d${dIdx}-e${eIdx}-${def.id}`,
            exerciseId: def.id,
            sets,
            reps,
            restSeconds: Math.min(240, Math.max(45, Number(ex.restSeconds) || 90)),
            effortLabel: ex.effortLabel || 'RIR 2',
            suggestedWeightKg,
            setLogs: Array.from({ length: sets }, (_, i) => ({
              setNumber: i + 1,
              targetReps: reps,
              weightKg: suggestedWeightKg > 0 ? suggestedWeightKg : '',
              actualReps: '',
              completed: false,
            })),
          };
        }),
    }));

    if (days.some((d) => d.exercises.length === 0)) {
      throw new Error('Faltaron ejercicios válidos en la respuesta.');
    }

    return {
      block: {
        blockNumber,
        currentWeek: isDeload ? 0 : 1,
        isDeloadWeek: isDeload,
        startDate: new Date().toISOString().slice(0, 10),
        goal: profile.goal,
        daysPerWeek: profile.daysPerWeek,
        equipment: profile.equipment,
        days,
        completedSessionKeys: [],
        generatedBy: settings.provider,
      },
      source: settings.provider,
      note: `Rutina personalizada generada con ${settings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'}.`,
    };
  } catch (err) {
    return {
      block: generateMesocycleBlock(profile, blockNumber, history, { isDeloadWeek: isDeload }),
      source: 'local',
      note: `Respaldo local usado (${err instanceof Error ? err.message : 'sin conexión'}).`,
    };
  }
}

export async function generateMealPlanWithAI(
  profile: UserProfile,
  macros: MacroTargets,
  settings: AISettings
): Promise<{ plan: WeeklyMealPlan; source: 'gemini' | 'openai' | 'local'; note: string }> {
  if (settings.provider === 'offline') {
    return {
      plan: generateWeeklyMealPlan(profile, macros),
      source: 'local',
      note: 'Plan semanal argentino generado offline.',
    };
  }

  const catalog = ARGENTINE_RECIPES.map((r) => ({
    id: r.id,
    slot: r.mealSlot,
    name: r.name,
    kcal: r.macros.calories,
    p: r.macros.protein,
    glutenFree: r.glutenFree,
    vegetarian: r.vegetarian,
    vegan: r.vegan,
    dairyFree: r.dairyFree,
  }));

  const systemPrompt = `Sos un nutricionista deportivo argentino.
Armá un plan de 7 días (Lunes a Domingo) eligiendo recipeId del catálogo para desayuno, almuerzo, merienda y cena, y opcionalmente agregando hasta 2 recetas nuevas argentinas en customRecipes (máximo 6 ingredientes, <=20 min cocción, terminología argentina estricta: zapallo anco, papa, batata, palta, queso port salut, nalga, pechuga).
Devolvé JSON válido:
{
  "days": [
    { "dayIndex": 0, "dayName": "Lunes", "desayuno": "id", "almuerzo": "id", "merienda": "id", "cena": "id" }
  ],
  "customRecipes": []
}`;

  const userPrompt = `Objetivo diario: ${macros.calories} kcal, ${macros.proteinG}g prot, ${macros.carbsG}g carbos, ${macros.fatsG}g grasas.
Restricciones: ${profile.dietaryRestrictions.join(', ') || 'ninguna'}. Notas: ${profile.allergiesNotes || 'ninguna'}.
Catálogo disponible: ${JSON.stringify(catalog)}`;

  try {
    const raw = await callLLMJson(settings, systemPrompt, userPrompt);
    const parsed = JSON.parse(raw) as {
      days?: Array<{
        dayIndex: number;
        dayName: string;
        desayuno: string;
        almuerzo: string;
        merienda: string;
        cena: string;
      }>;
      customRecipes?: Recipe[];
    };

    const customMap: Record<string, Recipe> = {};
    for (const r of parsed.customRecipes || []) {
      if (r?.id && r?.name && Array.isArray(r.ingredients) && r.ingredients.length <= 7) {
        customMap[r.id] = r;
      }
    }

    const basePlan = generateWeeklyMealPlan(profile, macros);
    const validIds = new Set([
      ...ARGENTINE_RECIPES.map((r) => r.id),
      ...Object.keys(customMap),
    ]);

    if (!parsed.days || parsed.days.length < 7) {
      throw new Error('Plan semanal incompleto');
    }

    const days = basePlan.days.map((fallbackDay, i) => {
      const aiDay = parsed.days?.[i];
      if (!aiDay) return fallbackDay;
      return {
        ...fallbackDay,
        desayuno: validIds.has(aiDay.desayuno) ? aiDay.desayuno : fallbackDay.desayuno,
        almuerzo: validIds.has(aiDay.almuerzo) ? aiDay.almuerzo : fallbackDay.almuerzo,
        merienda: validIds.has(aiDay.merienda) ? aiDay.merienda : fallbackDay.merienda,
        cena: validIds.has(aiDay.cena) ? aiDay.cena : fallbackDay.cena,
      };
    });

    return {
      plan: {
        id: `plan-ai-${Date.now()}`,
        generatedAt: new Date().toISOString(),
        targetMacros: macros,
        days,
        customRecipes: customMap,
        generatedBy: settings.provider,
      },
      source: settings.provider,
      note: `Plan nutricional generado con ${settings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'}.`,
    };
  } catch (err) {
    return {
      plan: generateWeeklyMealPlan(profile, macros),
      source: 'local',
      note: `Respaldo local usado (${err instanceof Error ? err.message : 'sin conexión'}).`,
    };
  }
}
