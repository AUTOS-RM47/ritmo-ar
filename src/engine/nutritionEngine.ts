import { ARGENTINE_RECIPES, RECIPE_MAP } from '../data/argentineRecipes';
import type {
  BatchCookingStep,
  DayMealPlan,
  MacroTargets,
  MealSlot,
  Recipe,
  ShoppingCategory,
  ShoppingItem,
  UserProfile,
  WeeklyMealPlan,
} from '../types/domain';

const WEEK_DAYS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export function calculateMacroTargets(profile: UserProfile): MacroTargets {
  // Mifflin-St Jeor equation
  const baseBmr =
    10 * profile.weightKg +
    6.25 * profile.heightCm -
    5 * profile.age +
    (profile.sex === 'masculino' ? 5 : -161);

  const activityMultiplier =
    profile.daysPerWeek <= 2
      ? 1.38
      : profile.daysPerWeek === 3
      ? 1.46
      : profile.daysPerWeek === 4
      ? 1.54
      : profile.daysPerWeek === 5
      ? 1.62
      : 1.7;

  const tdee = Math.round(baseBmr * activityMultiplier);

  let calories = tdee;
  let proteinPerKg = 1.9;
  let fatPerKg = 0.85;

  switch (profile.goal) {
    case 'perdida_grasa':
      calories = Math.max(1350, Math.round(tdee * 0.82)); // ~18% deficit
      proteinPerKg = 2.1; // Higher protein to preserve lean mass
      fatPerKg = 0.75;
      break;
    case 'hipertrofia':
      calories = Math.round(tdee * 1.1); // ~10% lean surplus
      proteinPerKg = 2.0;
      fatPerKg = 0.9;
      break;
    case 'fuerza':
      calories = Math.round(tdee * 1.07);
      proteinPerKg = 1.95;
      fatPerKg = 0.95;
      break;
    case 'mantenimiento':
    default:
      calories = tdee;
      proteinPerKg = 1.8;
      fatPerKg = 0.85;
      break;
  }

  const proteinG = Math.round(profile.weightKg * proteinPerKg);
  const fatsG = Math.round(profile.weightKg * fatPerKg);
  const remainingCalories = Math.max(250, calories - proteinG * 4 - fatsG * 9);
  const carbsG = Math.round(remainingCalories / 4);
  const fiberG = Math.round((calories / 1000) * 14);
  const waterLiters = Math.round((profile.weightKg * 0.035 + 0.5) * 10) / 10;

  return {
    calories,
    proteinG,
    carbsG,
    fatsG,
    fiberG,
    waterLiters,
    bmr: Math.round(baseBmr),
    tdee,
  };
}

export function isRecipeCompatible(recipe: Recipe, profile: UserProfile): boolean {
  const r = profile.dietaryRestrictions;
  if (r.includes('sin_tacc') && !recipe.glutenFree) return false;
  if (r.includes('vegano') && !recipe.vegan) return false;
  if (r.includes('vegetariano') && !recipe.vegetarian) return false;
  if (r.includes('sin_lacteos') && !recipe.dairyFree) return false;
  if (r.includes('sin_frutos_secos') && !recipe.nutFree) return false;
  if (r.includes('sin_pescado') && !recipe.fishFree) return false;

  // Extra text filter for free-form allergy notes
  const note = profile.allergiesNotes.trim().toLowerCase();
  if (note) {
    const terms = note
      .split(/[,;]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 3);
    for (const term of terms) {
      const hasTerm = recipe.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(term)
      );
      if (hasTerm) return false;
    }
  }
  return true;
}

export function getCompatibleRecipes(
  slot: Exclude<MealSlot, 'colacion'>,
  profile: UserProfile,
  customRecipes: Record<string, Recipe> = {}
): Recipe[] {
  const all = [...Object.values(customRecipes), ...ARGENTINE_RECIPES].filter(
    (r) => r.mealSlot === slot
  );
  const filtered = all.filter((r) => isRecipeCompatible(r, profile));
  return filtered.length > 0 ? filtered : all;
}

export function generateWeeklyMealPlan(
  profile: UserProfile,
  targets: MacroTargets
): WeeklyMealPlan {
  const desList = getCompatibleRecipes('desayuno', profile);
  const almList = getCompatibleRecipes('almuerzo', profile);
  const merList = getCompatibleRecipes('merienda', profile);
  const cenList = getCompatibleRecipes('cena', profile);

  const days: DayMealPlan[] = WEEK_DAYS.map((dayName, idx) => {
    const pick = (list: Recipe[], offset: number) =>
      list[(idx + offset) % list.length].id;

    return {
      dayName,
      dayIndex: idx,
      desayuno: pick(desList, 0),
      almuerzo: pick(almList, 0),
      merienda: pick(merList, 0),
      cena: pick(cenList, 0),
    };
  });

  return {
    id: `plan-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    targetMacros: targets,
    days,
    customRecipes: {},
    generatedBy: 'local',
  };
}

export function getRecipeFromPlan(plan: WeeklyMealPlan, recipeId: string): Recipe {
  return plan.customRecipes[recipeId] || RECIPE_MAP[recipeId] || ARGENTINE_RECIPES[0];
}

export function swapMealInPlan(
  plan: WeeklyMealPlan,
  dayIndex: number,
  slot: Exclude<MealSlot, 'colacion'>,
  profile: UserProfile
): WeeklyMealPlan {
  const currentDay = plan.days[dayIndex];
  if (!currentDay) return plan;

  const currentId = currentDay[slot];
  const currentRecipe = getRecipeFromPlan(plan, currentId);
  const options = getCompatibleRecipes(slot, profile, plan.customRecipes).filter(
    (r) => r.id !== currentId
  );

  if (options.length === 0) return plan;

  // Choose closest calorie match for nutritional equivalence
  const sorted = [...options].sort(
    (a, b) =>
      Math.abs(a.macros.calories - currentRecipe.macros.calories) -
      Math.abs(b.macros.calories - currentRecipe.macros.calories)
  );
  // Pick among top 2 closest so repeated clicks cycle cleanly
  const nextRecipe = sorted[0];

  const updatedDays = plan.days.map((d) =>
    d.dayIndex === dayIndex ? { ...d, [slot]: nextRecipe.id } : d
  );

  return {
    ...plan,
    days: updatedDays,
  };
}

export function generateShoppingList(
  plan: WeeklyMealPlan,
  checkedMap: Record<string, boolean>
): ShoppingItem[] {
  const aggregated = new Map<string, ShoppingItem>();

  for (const day of plan.days) {
    const slotIds = [day.desayuno, day.almuerzo, day.merienda, day.cena];
    for (const rid of slotIds) {
      const recipe = getRecipeFromPlan(plan, rid);
      for (const ing of recipe.ingredients) {
        const cleanName = ing.name
          .replace(/\s*\([^)]*\)/g, '')
          .trim();
        const key = `${ing.category}::${cleanName.toLowerCase()}::${ing.unit}`;
        const existing = aggregated.get(key);
        if (existing) {
          existing.quantity += ing.quantity;
        } else {
          aggregated.set(key, {
            id: key,
            name: cleanName,
            category: ing.category,
            quantity: ing.quantity,
            unit: ing.unit,
            checked: Boolean(checkedMap[key]),
          });
        }
      }
    }
  }

  const categoryOrder: Record<ShoppingCategory, number> = {
    'Carnicería / Pollería': 1,
    Verdulería: 2,
    'Lácteos y Frescos': 3,
    Almacén: 4,
  };

  return Array.from(aggregated.values()).sort((a, b) => {
    const catDiff = categoryOrder[a.category] - categoryOrder[b.category];
    if (catDiff !== 0) return catDiff;
    return a.name.localeCompare(b.name, 'es');
  });
}

export function formatQuantityAr(qty: number, unit: 'g' | 'ml' | 'unidad'): string {
  if (unit === 'g') {
    if (qty >= 1000) {
      const kg = Math.round((qty / 1000) * 100) / 100;
      return `${kg.toLocaleString('es-AR')} kg`;
    }
    return `${Math.round(qty)} g`;
  }
  if (unit === 'ml') {
    if (qty >= 1000) {
      const l = Math.round((qty / 1000) * 100) / 100;
      return `${l.toLocaleString('es-AR')} L`;
    }
    return `${Math.round(qty)} ml`;
  }
  return `${Math.round(qty)} ${qty === 1 ? 'unidad' : 'unidades'}`;
}

export function generateBatchCookingGuide(
  plan: WeeklyMealPlan,
  doneMap: Record<string, boolean>
): BatchCookingStep[] {
  const items = generateShoppingList(plan, {});
  const has = (kw: string) =>
    items.some((i) => i.name.toLowerCase().includes(kw.toLowerCase()));
  const qtyOf = (kw: string) => {
    const match = items.find((i) => i.name.toLowerCase().includes(kw.toLowerCase()));
    return match ? formatQuantityAr(match.quantity, match.unit) : '';
  };

  const steps: BatchCookingStep[] = [];

  // Step 1: Mise en place + Oven preheat
  const ovenItems: string[] = [];
  if (has('zapallo') || has('calabaza')) ovenItems.push(`zapallo anco en cubos (${qtyOf('zapallo') || '1 kg'})`);
  if (has('batata')) ovenItems.push(`batatas en rodajas (${qtyOf('batata')})`);
  if (has('papa')) ovenItems.push(`papas en cubos (${qtyOf('papa')})`);
  if (has('pechuga') || has('pollo')) ovenItems.push(`supremas/pechugas de pollo (${qtyOf('pechuga') || qtyOf('pollo')})`);

  steps.push({
    id: 'batch-1',
    timeRange: '00 – 15 min',
    title: 'Precalentar horno y cortar bases de verdulería',
    instruction: `Prendé el horno a 200 °C. Lavá, pelá y cortá ${
      ovenItems.length > 0 ? ovenItems.slice(0, 3).join(', ') : 'las verduras de estación (zapallo anco, papa, cebolla y morrón)'
    }. Colocá las verduras en una asadera amplia con hilo de aceite, sal y pimentón.`,
    parallelTip: 'Mientras se calienta el horno, llená dos ollas con agua para arroz/fideos y huevos.',
    storageTip: 'Dejá enfriar las verduras asadas antes de tapar el tupper para que no junten vapor.',
    durationMinutes: 15,
    done: Boolean(doneMap['batch-1']),
  });

  // Step 2: Parallel oven + boiling grains/eggs
  const boilTargets: string[] = [];
  if (has('arroz')) boilTargets.push(`arroz (${qtyOf('arroz')})`);
  if (has('huevo')) boilTargets.push('6 a 8 huevos duros (9-10 min)');
  if (has('lenteja')) boilTargets.push('lentejas (si usás secas remojadas)');

  steps.push({
    id: 'batch-2',
    timeRange: '15 – 40 min',
    title: 'Cocción en paralelo: Horno + Ollas',
    instruction: `Mandá las bandejas de ${
      has('pechuga') ? 'pechuga de pollo condimentada y zapallo/batata' : 'verduras al horno'
    } por 25 minutos. Al mismo tiempo, herví ${
      boilTargets.length > 0 ? boilTargets.join(' y ') : 'el arroz base y 6 huevos duros'
    } en hornallas paralelas.`,
    parallelTip:
      'Mientras hierve el arroz y se hornea el zapallo en cubos, cortá cebolla y morrón en juliana y guardalos crudos en un tupper hermético para salteados rápidos.',
    storageTip: 'Los huevos duros con cáscara duran hasta 5 días en la heladera.',
    durationMinutes: 25,
    done: Boolean(doneMap['batch-2']),
  });

  // Step 3: Skillet proteins (carne / carne picada / tofu)
  const panProteins: string[] = [];
  if (has('nalga') || has('cuadrada') || has('peceto')) panProteins.push('bifes de nalga/cuadrada sellados');
  if (has('picada')) panProteins.push(`salsa boloñesa rápida con carne picada especial (${qtyOf('picada')})`);
  if (has('tofu')) panProteins.push(`bastones de tofu grillado (${qtyOf('tofu')})`);
  if (has('merluza')) panProteins.push('marinar la merluza con limón (cocinala en el día en 6 min)');

  steps.push({
    id: 'batch-3',
    timeRange: '40 – 65 min',
    title: 'Plancha / Sartén: Proteínas principales',
    instruction:
      panProteins.length > 0
        ? `En sartén o plancha bien caliente, dejá resueltas tus proteínas: ${panProteins.join(' + ')}.`
        : 'Sellá tus proteínas principales a la plancha con ajo, perejil y limón en tandas rápidas para evitar sobrecocinar.',
    parallelTip:
      'Mientras dorás la sartén, lavá y secá bien la lechuga (con servilleta de papel dentro del tupper dura crocante 4-5 días).',
    storageTip: 'Guardá la carne/pollo cocido para los primeros 3 días en heladera y freezá las porciones de Jueves a Domingo.',
    durationMinutes: 25,
    done: Boolean(doneMap['batch-3']),
  });

  // Step 4: Portioning into tuppers
  steps.push({
    id: 'batch-4',
    timeRange: '65 – 85 min',
    title: 'Armado de tuppers y porcionado semanal',
    instruction:
      'Distribuí las bases listas (arroz, puré/cubos de zapallo o batata, proteínas y vegetales lavados) en tuppers individuales o contenedores familiares etiquetados para Lunes–Miércoles (heladera) y Jueves–Sábado (freezer).',
    parallelTip:
      'Dejá los desayunos y meriendas semi-armados: frascos con avena pesada o porciones de queso Port Salut ya cortadas.',
    storageTip: 'En menos de 90 minutos dejás el 85% de la semana resuelta; cada comida te llevará solo 5 minutos de armado o calentado.',
    durationMinutes: 20,
    done: Boolean(doneMap['batch-4']),
  });

  return steps;
}
