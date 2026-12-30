import { EXERCISES, EXERCISE_MAP, getExerciseById } from '../data/exercises';
import type {
  EquipmentType,
  ExerciseDefinition,
  ExperienceLevel,
  FitnessGoal,
  LoadHistoryEntry,
  MesocycleBlock,
  RoutineExercise,
  SetLog,
  TrainingDay,
  UserProfile,
} from '../types/domain';

interface DayTemplate {
  title: string;
  focusMuscles: string;
  slots: string[]; // Exercise IDs ordered by priority for gimnasio (with auto-adaptation for mancuernas/corporal)
}

function getGoalPrescription(goal: FitnessGoal, experience: ExperienceLevel, isDeload: boolean) {
  const expVolumeBonus = experience === 'avanzado' ? 1 : 0;

  if (isDeload) {
    return {
      compoundSets: 2,
      isolationSets: 2,
      compoundReps: '8',
      isolationReps: '10-12',
      restCompound: 90,
      restIsolation: 60,
      effortLabel: 'RIR 4 (Descarga)',
    };
  }

  switch (goal) {
    case 'fuerza':
      return {
        compoundSets: 4 + expVolumeBonus,
        isolationSets: 3,
        compoundReps: '4-6',
        isolationReps: '8-10',
        restCompound: 150,
        restIsolation: 90,
        effortLabel: 'RIR 1-2 / RPE 8.5',
      };
    case 'hipertrofia':
      return {
        compoundSets: 3 + expVolumeBonus,
        isolationSets: 3,
        compoundReps: '8-12',
        isolationReps: '12-15',
        restCompound: 105,
        restIsolation: 75,
        effortLabel: 'RIR 1-2 / RPE 8',
      };
    case 'perdida_grasa':
      return {
        compoundSets: 3,
        isolationSets: 3,
        compoundReps: '10-12',
        isolationReps: '12-15',
        restCompound: 75,
        restIsolation: 60,
        effortLabel: 'RIR 2 / RPE 8',
      };
    case 'mantenimiento':
    default:
      return {
        compoundSets: 3,
        isolationSets: 2 + expVolumeBonus,
        compoundReps: '8-12',
        isolationReps: '10-12',
        restCompound: 90,
        restIsolation: 60,
        effortLabel: 'RIR 2-3 / RPE 7.5',
      };
  }
}

function getSplitTemplates(daysPerWeek: 2 | 3 | 4 | 5 | 6): DayTemplate[] {
  switch (daysPerWeek) {
    case 2:
      return [
        {
          title: 'Día 1 — Cuerpo Completo A',
          focusMuscles: 'Cuádriceps, pecho, espalda y hombro',
          slots: [
            'sentadilla_libre',
            'press_banca_barra',
            'remo_polea_baja',
            'press_militar_mancuernas',
            'camilla_isquios',
            'plancha_abdominal',
          ],
        },
        {
          title: 'Día 2 — Cuerpo Completo B',
          focusMuscles: 'Cadena posterior, tracción y brazos',
          slots: [
            'peso_muerto_rumano',
            'jalon_pecho_prono',
            'press_inclinado_mancuernas',
            'estocadas_bulgaras',
            'curl_biceps_barra_w',
            'triceps_polea_soga',
          ],
        },
      ];
    case 3:
      return [
        {
          title: 'Día 1 — Full Body (Fuerza base)',
          focusMuscles: 'Cuádriceps, empuje horizontal y dorsal',
          slots: [
            'sentadilla_libre',
            'press_banca_barra',
            'remo_polea_baja',
            'vuelos_laterales_mancuernas',
            'triceps_polea_soga',
            'plancha_abdominal',
          ],
        },
        {
          title: 'Día 2 — Full Body (Cadena posterior)',
          focusMuscles: 'Isquios, glúteo, hombro y tracción vertical',
          slots: [
            'peso_muerto_rumano',
            'jalon_pecho_prono',
            'press_militar_mancuernas',
            'prensa_45',
            'curl_biceps_barra_w',
            'elevaciones_piernas',
          ],
        },
        {
          title: 'Día 3 — Full Body (Hipertrofia equilibrada)',
          focusMuscles: 'Pectoral superior, espalda, glúteos y brazos',
          slots: [
            'hip_thrust_barra',
            'press_inclinado_mancuernas',
            'remo_mancuerna',
            'camilla_cuadriceps',
            'face_pull',
            'gemelos_parado',
          ],
        },
      ];
    case 4:
      return [
        {
          title: 'Día 1 — Torso A (Empuje y Tracción)',
          focusMuscles: 'Pectoral, dorsal, hombro medio y bíceps',
          slots: [
            'press_banca_barra',
            'remo_polea_baja',
            'press_inclinado_mancuernas',
            'jalon_pecho_neutro',
            'vuelos_laterales_mancuernas',
            'curl_biceps_barra_w',
          ],
        },
        {
          title: 'Día 2 — Pierna A (Cuádriceps dominante)',
          focusMuscles: 'Cuádriceps, isquios, gemelos y abdomen',
          slots: [
            'sentadilla_libre',
            'peso_muerto_rumano_mancuernas',
            'prensa_45',
            'camilla_isquios',
            'gemelos_parado',
            'plancha_abdominal',
          ],
        },
        {
          title: 'Día 3 — Torso B (Hombro y Espalda alta)',
          focusMuscles: 'Hombros, espalda, pectoral y tríceps',
          slots: [
            'press_militar_mancuernas',
            'jalon_pecho_prono',
            'cruces_polea',
            'remo_mancuerna',
            'face_pull',
            'triceps_polea_soga',
          ],
        },
        {
          title: 'Día 4 — Pierna B (Glúteo e Isquios)',
          focusMuscles: 'Glúteo mayor, isquiotibiales, unilateral y core',
          slots: [
            'peso_muerto_rumano',
            'estocadas_bulgaras',
            'hip_thrust_barra',
            'camilla_cuadriceps',
            'gemelos_parado',
            'crunch_polea_alta',
          ],
        },
      ];
    case 5:
      return [
        {
          title: 'Día 1 — Torso Fuerza',
          focusMuscles: 'Pectoral, espalda y hombro',
          slots: [
            'press_banca_barra',
            'remo_barra',
            'press_militar_mancuernas',
            'jalon_pecho_prono',
            'curl_biceps_barra_w',
            'triceps_polea_soga',
          ],
        },
        {
          title: 'Día 2 — Pierna Completa A',
          focusMuscles: 'Cuádriceps, isquios y gemelos',
          slots: [
            'sentadilla_libre',
            'peso_muerto_rumano',
            'camilla_cuadriceps',
            'camilla_isquios',
            'gemelos_parado',
            'plancha_abdominal',
          ],
        },
        {
          title: 'Día 3 — Empuje (Pecho, Hombro, Tríceps)',
          focusMuscles: 'Pectoral superior, deltoides y tríceps',
          slots: [
            'press_inclinado_mancuernas',
            'cruces_polea',
            'vuelos_laterales_polea',
            'fondos_paralelas',
            'press_frances_barra',
          ],
        },
        {
          title: 'Día 4 — Tracción (Espalda, Post. y Bíceps)',
          focusMuscles: 'Dorsales, romboides, deltoides posterior y bíceps',
          slots: [
            'jalon_pecho_neutro',
            'remo_polea_baja',
            'remo_mancuerna',
            'face_pull',
            'curl_alternado_mancuernas',
            'curl_martillo',
          ],
        },
        {
          title: 'Día 5 — Pierna B (Glúteo y Unilateral)',
          focusMuscles: 'Glúteos, isquios, cuádriceps y core',
          slots: [
            'hip_thrust_barra',
            'estocadas_bulgaras',
            'prensa_45',
            'camilla_isquios',
            'gemelos_parado',
            'elevaciones_piernas',
          ],
        },
      ];
    case 6:
    default:
      return [
        {
          title: 'Día 1 — Empuje A (Pecho base)',
          focusMuscles: 'Pectoral, deltoides anterior y tríceps',
          slots: [
            'press_banca_barra',
            'press_inclinado_mancuernas',
            'vuelos_laterales_mancuernas',
            'triceps_polea_soga',
            'cruces_polea',
          ],
        },
        {
          title: 'Día 2 — Tracción A (Espalda amplitud)',
          focusMuscles: 'Dorsal ancho, espalda media y bíceps',
          slots: [
            'jalon_pecho_prono',
            'remo_polea_baja',
            'face_pull',
            'curl_biceps_barra_w',
            'curl_martillo',
          ],
        },
        {
          title: 'Día 3 — Pierna A (Cuádriceps)',
          focusMuscles: 'Cuádriceps, isquios y gemelos',
          slots: [
            'sentadilla_libre',
            'prensa_45',
            'peso_muerto_rumano_mancuernas',
            'camilla_cuadriceps',
            'gemelos_parado',
            'plancha_abdominal',
          ],
        },
        {
          title: 'Día 4 — Empuje B (Hombros y Pecho sup.)',
          focusMuscles: 'Deltoides, pectoral superior y tríceps',
          slots: [
            'press_militar_mancuernas',
            'press_inclinado_barra',
            'vuelos_laterales_polea',
            'fondos_paralelas',
            'extension_triceps_mancuerna',
          ],
        },
        {
          title: 'Día 5 — Tracción B (Espalda densidad)',
          focusMuscles: 'Espalda media, dorsal y bíceps',
          slots: [
            'remo_barra',
            'jalon_pecho_neutro',
            'remo_mancuerna',
            'pajaros_mancuernas',
            'curl_alternado_mancuernas',
          ],
        },
        {
          title: 'Día 6 — Pierna B (Isquios y Glúteos)',
          focusMuscles: 'Isquiotibiales, glúteos y abdomen',
          slots: [
            'peso_muerto_rumano',
            'hip_thrust_barra',
            'estocadas_bulgaras',
            'camilla_isquios',
            'gemelos_parado',
            'crunch_polea_alta',
          ],
        },
      ];
  }
}

function resolveExerciseForEquipmentAndRotation(
  baseId: string,
  equipment: EquipmentType,
  blockNumber: number,
  usedIdsInDay: Set<string>
): ExerciseDefinition {
  const baseEx = getExerciseById(baseId);

  // Gather candidates matching same movement pattern + equipment
  const samePattern = EXERCISES.filter(
    (e) =>
      e.movementPattern === baseEx.movementPattern &&
      e.equipmentList.includes(equipment)
  );

  // Prefer baseEx in Block 1 if equipment matches
  if (blockNumber === 1 && baseEx.equipmentList.includes(equipment) && !usedIdsInDay.has(baseEx.id)) {
    return baseEx;
  }

  // For Block > 1, try rotating through alternatives first!
  if (blockNumber > 1) {
    const validAlts = baseEx.alternatives
      .map((altId) => EXERCISE_MAP[altId])
      .filter(
        (alt): alt is ExerciseDefinition =>
          Boolean(alt) && alt.equipmentList.includes(equipment) && !usedIdsInDay.has(alt.id)
      );
    if (validAlts.length > 0) {
      const idx = (blockNumber - 2) % validAlts.length;
      return validAlts[idx];
    }
  }

  // Fallback: base if equipment matches
  if (baseEx.equipmentList.includes(equipment) && !usedIdsInDay.has(baseEx.id)) {
    return baseEx;
  }

  // Fallback: any matching movementPattern & equipment not yet used
  const unused = samePattern.find((e) => !usedIdsInDay.has(e.id));
  if (unused) return unused;
  if (samePattern.length > 0) return samePattern[0];

  // Ultimate fallback: any exercise supporting equipment
  const anyEq = EXERCISES.find((e) => e.equipmentList.includes(equipment) && !usedIdsInDay.has(e.id));
  return anyEq || baseEx;
}

export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  // Epley formula
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

function roundToGymPlate(kg: number): number {
  if (kg <= 0) return 0;
  return Math.max(2, Math.round(kg / 2.5) * 2.5);
}

export function computeSuggestedWeight(
  exercise: ExerciseDefinition,
  profile: UserProfile,
  history: LoadHistoryEntry[],
  isDeload: boolean
): number {
  if (exercise.baseLoadFactor === 0) return 0;

  // Check direct history for this exercise first
  const directLogs = history
    .filter((h) => h.exerciseId === exercise.id && h.bestWeightKg > 0)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (directLogs.length > 0) {
    const latest = directLogs[0];
    const targetFactor = isDeload ? 0.85 : 1.025;
    return roundToGymPlate(latest.bestWeightKg * targetFactor);
  }

  // Check history of alternatives (same movement pattern) to calibrate rotated exercises!
  const altLogs = history
    .filter(
      (h) =>
        exercise.alternatives.includes(h.exerciseId) &&
        h.bestWeightKg > 0 &&
        EXERCISE_MAP[h.exerciseId]?.baseLoadFactor
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  if (altLogs.length > 0) {
    const prev = altLogs[0];
    const prevDef = EXERCISE_MAP[prev.exerciseId];
    const ratio = prevDef && prevDef.baseLoadFactor > 0
      ? exercise.baseLoadFactor / prevDef.baseLoadFactor
      : 0.85;
    const adjusted = prev.bestWeightKg * Math.min(1.2, Math.max(0.6, ratio));
    return roundToGymPlate(adjusted * (isDeload ? 0.85 : 1));
  }

  // Initial baseline by bodyweight, sex and experience
  const expMult =
    profile.experience === 'principiante'
      ? 0.72
      : profile.experience === 'intermedio'
      ? 1.0
      : 1.28;
  const sexMult = profile.sex === 'femenino' ? 0.7 : 1.0;
  const raw = profile.weightKg * exercise.baseLoadFactor * expMult * sexMult;
  return roundToGymPlate(raw * (isDeload ? 0.85 : 1));
}

export function generateMesocycleBlock(
  profile: UserProfile,
  blockNumber: number,
  history: LoadHistoryEntry[],
  options?: { isDeloadWeek?: boolean }
): MesocycleBlock {
  const isDeload = Boolean(options?.isDeloadWeek);
  const templates = getSplitTemplates(profile.daysPerWeek);
  const prescription = getGoalPrescription(profile.goal, profile.experience, isDeload);

  const days: TrainingDay[] = templates.map((tpl, dayIdx) => {
    const usedIds = new Set<string>();
    const exercises: RoutineExercise[] = tpl.slots.map((slotId, exIdx) => {
      const exDef = resolveExerciseForEquipmentAndRotation(
        slotId,
        profile.equipment,
        blockNumber,
        usedIds
      );
      usedIds.add(exDef.id);

      const isCompound =
        exDef.movementPattern !== 'aislamiento_brazo' &&
        exDef.movementPattern !== 'core' &&
        exIdx < 3;

      const sets = isCompound ? prescription.compoundSets : prescription.isolationSets;
      const reps =
        exDef.id === 'plancha_abdominal'
          ? '30-45 seg'
          : isCompound
          ? prescription.compoundReps
          : prescription.isolationReps;
      const restSeconds = isCompound ? prescription.restCompound : prescription.restIsolation;
      const suggestedWeightKg = computeSuggestedWeight(exDef, profile, history, isDeload);

      const setLogs: SetLog[] = Array.from({ length: sets }, (_, i) => ({
        setNumber: i + 1,
        targetReps: reps,
        weightKg: suggestedWeightKg > 0 ? suggestedWeightKg : '',
        actualReps: '',
        completed: false,
      }));

      return {
        instanceId: `b${blockNumber}-d${dayIdx}-e${exIdx}-${exDef.id}`,
        exerciseId: exDef.id,
        sets,
        reps,
        restSeconds,
        effortLabel: prescription.effortLabel,
        suggestedWeightKg,
        setLogs,
      };
    });

    return {
      dayIndex: dayIdx,
      title: isDeload ? `${tpl.title} (Descarga)` : tpl.title,
      focusMuscles: tpl.focusMuscles,
      estimatedMinutes: profile.goal === 'fuerza' ? 60 : 50,
      exercises,
    };
  });

  return {
    blockNumber,
    currentWeek: isDeload ? 0 : 1,
    isDeloadWeek: isDeload,
    startDate: new Date().toISOString().slice(0, 10),
    goal: profile.goal,
    daysPerWeek: profile.daysPerWeek,
    equipment: profile.equipment,
    days,
    completedSessionKeys: [],
    generatedBy: 'local',
  };
}

export function getExerciseSwapOptions(
  currentExerciseId: string,
  equipment: EquipmentType
): ExerciseDefinition[] {
  const current = getExerciseById(currentExerciseId);
  const directAlts = current.alternatives
    .map((id) => EXERCISE_MAP[id])
    .filter((ex): ex is ExerciseDefinition => Boolean(ex) && ex.equipmentList.includes(equipment));

  const patternMatches = EXERCISES.filter(
    (ex) =>
      ex.id !== currentExerciseId &&
      ex.movementPattern === current.movementPattern &&
      ex.equipmentList.includes(equipment) &&
      !directAlts.some((a) => a.id === ex.id)
  );

  const fallback = EXERCISES.filter(
    (ex) =>
      ex.id !== currentExerciseId &&
      ex.equipmentList.includes(equipment) &&
      !directAlts.some((a) => a.id === ex.id) &&
      !patternMatches.some((p) => p.id === ex.id)
  );

  return [...directAlts, ...patternMatches, ...fallback].slice(0, 8);
}

export function getWeekPhaseInfo(week: number, isDeload: boolean): {
  phaseName: string;
  guidance: string;
} {
  if (isDeload || week === 0) {
    return {
      phaseName: 'Semana de Descarga Activa',
      guidance: 'Reducí fatiga manteniendo técnica perfecta (RIR 4, cargas al ~85%) antes del próximo bloque.',
    };
  }
  if (week <= 2) {
    return {
      phaseName: 'Adaptación y Técnica',
      guidance: 'Consolidá el patrón motor, respetá los descansos y dejá 2-3 repeticiones en recámara.',
    };
  }
  if (week <= 4) {
    return {
      phaseName: 'Sobrecarga Progresiva',
      guidance: 'Buscá sumar +2,5 kg o +1 a 2 repeticiones respecto a las semanas 1 y 2 manteniendo técnica.',
    };
  }
  return {
    phaseName: 'Pico de Intensidad del Bloque',
    guidance: 'Semanas clave de estímulo (RIR 1). Registrá cada kilo levantado para calibrar el Bloque siguiente.',
  };
}
