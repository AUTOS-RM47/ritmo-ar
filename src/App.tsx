import { useEffect, useRef, useState } from 'react';
import {
  Dumbbell,
  Home,
  ShoppingBasket,
  User,
  Utensils,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  AISettings,
  AppState,
  HealthConnectDailyRecord,
  LoadHistoryEntry,
  LoggedFoodEntry,
  MealSlot,
  UserProfile,
} from './types/domain';
import {
  exportStateBackupJson,
  getDefaultAppState,
  loadAppState,
  parseStateBackupJson,
  saveAppState,
} from './services/storage';
import {
  computeSuggestedWeight,
  estimate1RM,
  generateMesocycleBlock,
} from './engine/trainingEngine';
import {
  calculateMacroTargets,
  generateWeeklyMealPlan,
  swapMealInPlan,
} from './engine/nutritionEngine';
import { getExerciseById } from './data/exercises';
import {
  connectAndSyncHealthConnect,
  logWorkoutToHealthConnect,
  syncWeightToHealthConnect,
} from './services/healthConnect';
import { generateMealPlanWithAI, generateRoutineWithAI } from './services/aiService';
import { playRestCompleteAlert, triggerLightHaptic } from './services/audioHaptics';
import { OnboardingView } from './components/OnboardingView';
import { DashboardView } from './components/DashboardView';
import { TrainingView } from './components/TrainingView';
import { NutritionView } from './components/NutritionView';
import { ShoppingBatchView } from './components/ShoppingBatchView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { RestTimerBar } from './components/RestTimerBar';
import { MesocycleCompleteModal } from './components/MesocycleCompleteModal';

type TabId = 'hoy' | 'entrenar' | 'nutricion' | 'compras' | 'perfil';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [state, setState] = useState<AppState>(getDefaultAppState);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('hoy');
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [toast, setToast] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showWeek6Modal, setShowWeek6Modal] = useState(false);
  const [openLoggerSignal, setOpenLoggerSignal] = useState(0);

  // PWA Install Prompt
  const installPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstallPwa, setCanInstallPwa] = useState(false);

  // Integrated Rest Timer State
  const [restTimer, setRestTimer] = useState<{
    active: boolean;
    secondsLeft: number;
    totalSeconds: number;
    exerciseName: string;
    paused: boolean;
    finished: boolean;
  }>({
    active: false,
    secondsLeft: 0,
    totalSeconds: 0,
    exerciseName: '',
    paused: false,
    finished: false,
  });

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  // Load persisted IndexedDB state on mount
  useEffect(() => {
    let mounted = true;
    loadAppState().then((loaded) => {
      if (mounted) {
        setState(loaded);
        setHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Save state automatically whenever it changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveAppState(state);
  }, [state, hydrated]);

  // Online / Offline listeners + PWA beforeinstallprompt
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      installPromptRef.current = e as BeforeInstallPromptEvent;
      setCanInstallPwa(true);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  // Rest timer ticker
  useEffect(() => {
    if (!restTimer.active || restTimer.paused || restTimer.finished) return;
    const id = setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.active || prev.paused || prev.finished) return prev;
        if (prev.secondsLeft <= 1) {
          playRestCompleteAlert();
          return { ...prev, secondsLeft: 0, finished: true };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restTimer.active, restTimer.paused, restTimer.finished]);

  const startRestTimer = (seconds: number, exerciseName: string) => {
    setRestTimer({
      active: true,
      secondsLeft: seconds,
      totalSeconds: seconds,
      exerciseName,
      paused: false,
      finished: false,
    });
  };

  const handleCompleteOnboarding = (profile: UserProfile) => {
    const macros = calculateMacroTargets(profile);
    const block1 = generateMesocycleBlock(profile, 1, state.loadHistory);
    const mealPlan = generateWeeklyMealPlan(profile, macros);

    setState((prev) => ({
      ...prev,
      profile,
      macros,
      currentBlock: block1,
      mealPlan,
    }));
    syncWeightToHealthConnect(profile.weightKg);
    showToast('¡Plan integral de 6 semanas y menú argentino creados!');
    setActiveTab('hoy');
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    const macros = calculateMacroTargets(updated);
    const regeneratedPlan = generateWeeklyMealPlan(updated, macros);

    const needsNewSplit =
      !state.currentBlock ||
      state.currentBlock.daysPerWeek !== updated.daysPerWeek ||
      state.currentBlock.equipment !== updated.equipment ||
      state.currentBlock.goal !== updated.goal;

    const nextBlock = needsNewSplit
      ? generateMesocycleBlock(
          updated,
          state.currentBlock?.blockNumber || 1,
          state.loadHistory
        )
      : state.currentBlock;

    setState((prev) => ({
      ...prev,
      profile: updated,
      macros,
      mealPlan: regeneratedPlan,
      currentBlock: nextBlock,
    }));
    syncWeightToHealthConnect(updated.weightKg);
    showToast('Perfil, macros y plan actualizados.');
  };

  const handleUpdateSetLog = (
    dayIndex: number,
    instanceId: string,
    setIndex: number,
    patch: { weightKg?: number | ''; actualReps?: number | ''; completed?: boolean },
    autoStartRestSeconds?: number
  ) => {
    if (patch.completed) {
      triggerLightHaptic();
      if (autoStartRestSeconds && state.currentBlock) {
        const day = state.currentBlock.days[dayIndex];
        const ex = day?.exercises.find((e) => e.instanceId === instanceId);
        if (ex) {
          startRestTimer(autoStartRestSeconds, getExerciseById(ex.exerciseId).name);
        }
      }
    }

    setState((prev) => {
      if (!prev.currentBlock) return prev;
      const days = prev.currentBlock.days.map((d) => {
        if (d.dayIndex !== dayIndex) return d;
        return {
          ...d,
          exercises: d.exercises.map((ex) => {
            if (ex.instanceId !== instanceId) return ex;
            const setLogs = ex.setLogs.map((s, idx) =>
              idx === setIndex
                ? {
                    ...s,
                    ...patch,
                    completedAt: patch.completed ? new Date().toISOString() : s.completedAt,
                  }
                : s
            );
            return { ...ex, setLogs };
          }),
        };
      });
      return {
        ...prev,
        currentBlock: { ...prev.currentBlock, days },
      };
    });
  };

  const handleSwapExercise = (
    dayIndex: number,
    instanceId: string,
    newExerciseId: string
  ) => {
    if (!state.profile) return;
    const newDef = getExerciseById(newExerciseId);
    const suggested = computeSuggestedWeight(
      newDef,
      state.profile,
      state.loadHistory,
      Boolean(state.currentBlock?.isDeloadWeek)
    );

    setState((prev) => {
      if (!prev.currentBlock) return prev;
      const days = prev.currentBlock.days.map((d) => {
        if (d.dayIndex !== dayIndex) return d;
        return {
          ...d,
          exercises: d.exercises.map((ex) => {
            if (ex.instanceId !== instanceId) return ex;
            return {
              ...ex,
              exerciseId: newExerciseId,
              suggestedWeightKg: suggested,
              setLogs: ex.setLogs.map((s) => ({
                ...s,
                weightKg: suggested > 0 ? suggested : ('' as const),
                completed: false,
              })),
            };
          }),
        };
      });
      return {
        ...prev,
        currentBlock: { ...prev.currentBlock, days },
      };
    });
    showToast(`Ejercicio cambiado a: ${newDef.name}`);
  };

  const handleCompleteSession = async (dayIndex: number) => {
    if (!state.currentBlock || !state.profile) return;
    const block = state.currentBlock;
    const day = block.days[dayIndex];
    if (!day) return;

    const todayStr = new Date().toISOString().slice(0, 10);
    const weekPrefix = block.isDeloadWeek ? 'deload-' : `w${block.currentWeek}-`;
    const sessionKey = `${weekPrefix}d${day.dayIndex}`;

    // Build LoadHistoryEntry for each exercise with logged weight/reps
    const newHistoryEntries: LoadHistoryEntry[] = [];
    for (const ex of day.exercises) {
      const def = getExerciseById(ex.exerciseId);
      let bestWeight = 0;
      let bestReps = 0;
      let totalVol = 0;

      for (const s of ex.setLogs) {
        const w = typeof s.weightKg === 'number' ? s.weightKg : 0;
        const r =
          typeof s.actualReps === 'number'
            ? s.actualReps
            : Number.parseInt(s.targetReps, 10) || 10;

        if (s.completed || w > 0) {
          totalVol += w * r;
          if (w > bestWeight || (w === bestWeight && r > bestReps)) {
            bestWeight = w;
            bestReps = r;
          }
        }
      }

      if (bestWeight > 0 || ex.setLogs.some((s) => s.completed)) {
        newHistoryEntries.push({
          id: `hist-${Date.now()}-${ex.exerciseId}-${Math.random().toString(36).slice(2, 5)}`,
          date: todayStr,
          blockNumber: block.blockNumber,
          week: block.currentWeek,
          dayTitle: day.title,
          exerciseId: ex.exerciseId,
          exerciseName: def.name,
          bestWeightKg: bestWeight,
          bestReps,
          totalVolumeKg: Math.round(totalVol),
          estimated1RM: estimate1RM(bestWeight, bestReps),
        });
      }
    }

    const updatedCompletedKeys = block.completedSessionKeys.includes(sessionKey)
      ? block.completedSessionKeys
      : [...block.completedSessionKeys, sessionKey];

    // Check if all days in current week are now done
    const allDaysInWeekDone = block.days.every((d) =>
      updatedCompletedKeys.includes(`${weekPrefix}d${d.dayIndex}`)
    );

    let nextWeek = block.currentWeek;
    let triggerEndOfMesocycle = false;
    let nextDays = block.days;

    if (allDaysInWeekDone) {
      if (block.isDeloadWeek) {
        // Deload finished -> transition cleanly into Week 1 of next block!
        const nextBlockNum = block.blockNumber;
        const freshBlock = generateMesocycleBlock(
          state.profile,
          nextBlockNum,
          [...newHistoryEntries, ...state.loadHistory],
          { isDeloadWeek: false }
        );
        const updatedHC = await logWorkoutToHealthConnect(
          state.healthConnect,
          day.title,
          day.estimatedMinutes,
          state.profile.weightKg
        );
        setState((prev) => ({
          ...prev,
          currentBlock: freshBlock,
          loadHistory: [...newHistoryEntries, ...prev.loadHistory],
          healthConnect: updatedHC,
        }));
        showToast(`¡Descarga completada! Iniciaste la Semana 1 del Bloque ${nextBlockNum}.`);
        return;
      } else if (block.currentWeek < 6) {
        nextWeek = block.currentWeek + 1;
        // Reset set completion checkboxes for the new week while preserving last weights as starting reference!
        nextDays = block.days.map((d) => ({
          ...d,
          exercises: d.exercises.map((ex) => ({
            ...ex,
            setLogs: ex.setLogs.map((s) => ({ ...s, completed: false })),
          })),
        }));
      } else {
        // Week 6 completed!
        triggerEndOfMesocycle = true;
      }
    }

    const updatedHC = await logWorkoutToHealthConnect(
      state.healthConnect,
      day.title,
      day.estimatedMinutes,
      state.profile.weightKg
    );

    setState((prev) => ({
      ...prev,
      currentBlock: prev.currentBlock
        ? {
            ...prev.currentBlock,
            currentWeek: nextWeek,
            days: nextDays,
            completedSessionKeys: updatedCompletedKeys,
          }
        : null,
      loadHistory: [...newHistoryEntries, ...prev.loadHistory],
      healthConnect: updatedHC,
    }));

    if (triggerEndOfMesocycle) {
      setShowWeek6Modal(true);
    } else if (allDaysInWeekDone) {
      showToast(`¡Semana ${block.currentWeek} completada! Pasaste a la Semana ${nextWeek} de 6.`);
    } else {
      showToast('Sesión guardada, cargas registradas y sincronizada con Health Connect.');
    }
  };

  const handleTransitionBlock = async (withDeloadFirst: boolean) => {
    if (!state.profile || !state.currentBlock) return;
    setAiLoading(true);
    try {
      const nextBlockNum = state.currentBlock.blockNumber + 1;
      const result = await generateRoutineWithAI(
        state.profile,
        nextBlockNum,
        state.loadHistory,
        state.aiSettings,
        withDeloadFirst
      );
      setState((prev) => ({
        ...prev,
        pastBlocks: prev.currentBlock ? [prev.currentBlock, ...prev.pastBlocks] : prev.pastBlocks,
        currentBlock: result.block,
      }));
      setShowWeek6Modal(false);
      showToast(
        withDeloadFirst
          ? `Semana de Descarga activada antes del Bloque ${nextBlockNum}.`
          : `¡Bloque ${nextBlockNum} iniciado con variantes rotadas y cargas calibradas!`
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleRegenerateRoutineAI = async () => {
    if (!state.profile || !state.currentBlock) return;
    setAiLoading(true);
    try {
      const res = await generateRoutineWithAI(
        state.profile,
        state.currentBlock.blockNumber,
        state.loadHistory,
        state.aiSettings,
        state.currentBlock.isDeloadWeek
      );
      setState((prev) => ({ ...prev, currentBlock: res.block }));
      showToast(res.note);
    } finally {
      setAiLoading(false);
    }
  };

  const handleRegenerateMealPlanAI = async () => {
    if (!state.profile || !state.macros) return;
    setAiLoading(true);
    try {
      const res = await generateMealPlanWithAI(state.profile, state.macros, state.aiSettings);
      setState((prev) => ({ ...prev, mealPlan: res.plan }));
      showToast(res.note);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSyncHealthConnect = async () => {
    const weight = state.profile?.weightKg || 75;
    const res = await connectAndSyncHealthConnect(state.healthConnect, weight);
    setState((prev) => ({ ...prev, healthConnect: res.nextState }));
    showToast(res.message);
  };

  const handleUpdateHealthConnectToday = (record: HealthConnectDailyRecord) => {
    setState((prev) => ({
      ...prev,
      healthConnect: {
        ...prev.healthConnect,
        connected: true,
        lastSyncAt: new Date().toISOString(),
        today: record,
        history: [record, ...prev.healthConnect.history.filter((h) => h.date !== record.date)].slice(0, 30),
      },
    }));
    showToast('Parámetros de actividad y salud actualizados.');
  };

  const handleTriggerInstallPwa = async () => {
    if (installPromptRef.current) {
      await installPromptRef.current.prompt();
      const choice = await installPromptRef.current.userChoice;
      if (choice.outcome === 'accepted') {
        setCanInstallPwa(false);
        showToast('¡RitmoAR instalada en tu pantalla de inicio!');
      }
    } else {
      setActiveTab('perfil');
      showToast('Abrí el menú del navegador (⋮) y tocá "Instalar aplicación".');
    }
  };

  const handleExportBackup = () => {
    const json = exportStateBackupJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ritmoar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup descargado con todo tu historial.');
  };

  const handleImportBackup = (jsonText: string) => {
    const parsed = parseStateBackupJson(jsonText);
    if (!parsed) {
      showToast('El archivo seleccionado no es un backup válido de RitmoAR.');
      return;
    }
    setState(parsed);
    showToast('¡Historial y datos restaurados correctamente!');
  };

  if (!hydrated) {
    return (
      <div className="app-shell" style={{ justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <img src="./icons/icon-192.png" alt="RitmoAR" style={{ width: 64, height: 64, borderRadius: 16 }} />
        <p style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}>Cargando tus datos locales...</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Sticky Header */}
      <header className="app-header">
        <div className="brand-lockup">
          <img src="./icons/icon-192.png" alt="RitmoAR logo" className="brand-logo" />
          <div>
            <span className="brand-title">RitmoAR</span>
            <span className="brand-sub">Fitness & Nutrición Argentina</span>
          </div>
        </div>

        <div className="header-pills">
          <span className={`status-chip ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            {isOnline ? 'En línea' : 'Sin conexión'}
          </span>
        </div>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div className="toast-banner" role="status">
          <span>{toast}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="app-main">
        {!state.profile?.onboardingCompleted || !state.currentBlock || !state.mealPlan || !state.macros ? (
          <OnboardingView onComplete={handleCompleteOnboarding} />
        ) : (
          <>
            {activeTab === 'hoy' && (
              <DashboardView
                state={state}
                canInstallPwa={canInstallPwa}
                onNavigate={setActiveTab}
                onSyncHealthConnect={handleSyncHealthConnect}
                onOpenFoodLogger={() => {
                  setOpenLoggerSignal((n) => n + 1);
                  setActiveTab('nutricion');
                }}
                onOpenInstallHelp={handleTriggerInstallPwa}
              />
            )}

            {activeTab === 'entrenar' && (
              <TrainingView
                profile={state.profile}
                block={state.currentBlock}
                aiSettings={state.aiSettings}
                aiLoading={aiLoading}
                onUpdateSetLog={handleUpdateSetLog}
                onSwapExercise={handleSwapExercise}
                onCompleteSession={handleCompleteSession}
                onStartRestTimer={startRestTimer}
                onRegenerateWithAI={handleRegenerateRoutineAI}
                onTriggerWeek6CompleteModal={() => setShowWeek6Modal(true)}
                onAdvanceWeekManual={(wk) =>
                  setState((prev) =>
                    prev.currentBlock
                      ? { ...prev, currentBlock: { ...prev.currentBlock, currentWeek: wk, isDeloadWeek: false } }
                      : prev
                  )
                }
              />
            )}

            {activeTab === 'nutricion' && (
              <NutritionView
                profile={state.profile}
                macros={state.macros}
                mealPlan={state.mealPlan}
                foodLogs={state.foodLogs}
                aiSettings={state.aiSettings}
                aiLoading={aiLoading}
                openLoggerSignal={openLoggerSignal}
                onSwapMeal={(dayIndex, slot: Exclude<MealSlot, 'colacion'>) => {
                  if (!state.profile || !state.mealPlan) return;
                  const updated = swapMealInPlan(state.mealPlan, dayIndex, slot, state.profile);
                  setState((prev) => ({ ...prev, mealPlan: updated }));
                  showToast('Comida intercambiada por una equivalente.');
                }}
                onRegeneratePlanWithAI={handleRegenerateMealPlanAI}
                onAddFoodLog={(entry: LoggedFoodEntry) => {
                  setState((prev) => ({ ...prev, foodLogs: [entry, ...prev.foodLogs] }));
                  showToast(`Cargado: ${entry.foodName} (${entry.calories} kcal).`);
                }}
                onRemoveFoodLog={(id: string) => {
                  setState((prev) => ({
                    ...prev,
                    foodLogs: prev.foodLogs.filter((l) => l.id !== id),
                  }));
                }}
              />
            )}

            {activeTab === 'compras' && (
              <ShoppingBatchView
                mealPlan={state.mealPlan}
                shoppingChecked={state.shoppingChecked}
                batchStepsDone={state.batchStepsDone}
                onToggleShoppingItem={(id) =>
                  setState((prev) => ({
                    ...prev,
                    shoppingChecked: {
                      ...prev.shoppingChecked,
                      [id]: !prev.shoppingChecked[id],
                    },
                  }))
                }
                onResetShoppingChecked={() =>
                  setState((prev) => ({ ...prev, shoppingChecked: {} }))
                }
                onToggleBatchStep={(id) =>
                  setState((prev) => ({
                    ...prev,
                    batchStepsDone: {
                      ...prev.batchStepsDone,
                      [id]: !prev.batchStepsDone[id],
                    },
                  }))
                }
              />
            )}

            {activeTab === 'perfil' && (
              <ProfileSettingsView
                state={state}
                canInstallPwa={canInstallPwa}
                aiLoading={aiLoading}
                onUpdateProfile={handleUpdateProfile}
                onUpdateAISettings={(aiSettings: AISettings) =>
                  setState((prev) => ({ ...prev, aiSettings }))
                }
                onSyncHealthConnect={handleSyncHealthConnect}
                onUpdateHealthConnectToday={handleUpdateHealthConnectToday}
                onRegenerateRoutineAI={handleRegenerateRoutineAI}
                onRegenerateMealPlanAI={handleRegenerateMealPlanAI}
                onTriggerInstallPwa={handleTriggerInstallPwa}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
              />
            )}
          </>
        )}
      </main>

      {/* Floating Rest Timer */}
      {restTimer.active && (
        <RestTimerBar
          secondsLeft={restTimer.secondsLeft}
          totalSeconds={restTimer.totalSeconds}
          exerciseName={restTimer.exerciseName}
          paused={restTimer.paused}
          finished={restTimer.finished}
          onTogglePause={() =>
            setRestTimer((prev) => ({ ...prev, paused: !prev.paused }))
          }
          onAdjust={(delta) =>
            setRestTimer((prev) => ({
              ...prev,
              secondsLeft: Math.max(5, prev.secondsLeft + delta),
              finished: false,
            }))
          }
          onClose={() => setRestTimer((prev) => ({ ...prev, active: false }))}
        />
      )}

      {/* End of 6-Week Mesocycle Modal */}
      {showWeek6Modal && state.currentBlock && (
        <MesocycleCompleteModal
          completedBlockNumber={state.currentBlock.blockNumber}
          nextBlockNumber={state.currentBlock.blockNumber + 1}
          loading={aiLoading}
          onStartWithDeload={() => handleTransitionBlock(true)}
          onStartNextBlockDirectly={() => handleTransitionBlock(false)}
          onClose={() => setShowWeek6Modal(false)}
        />
      )}

      {/* Bottom Navigation (visible once onboarding completed) */}
      {state.profile?.onboardingCompleted && (
        <nav className="bottom-nav" aria-label="Navegación principal">
          {[
            { id: 'hoy', label: 'Hoy', icon: Home },
            { id: 'entrenar', label: 'Entrenar', icon: Dumbbell },
            { id: 'nutricion', label: 'Nutrición', icon: Utensils },
            { id: 'compras', label: 'Compras', icon: ShoppingBasket },
            { id: 'perfil', label: 'Perfil', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id as TabId)}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default App;
