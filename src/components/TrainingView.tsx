import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Eye,
  Info,
  Sparkles,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import type {
  AISettings,
  ExerciseDefinition,
  MesocycleBlock,
  RoutineExercise,
  UserProfile,
} from '../types/domain';
import { getExerciseById } from '../data/exercises';
import { getExerciseSwapOptions, getWeekPhaseInfo } from '../engine/trainingEngine';
import { ExerciseVisualModal } from './ExerciseVisualModal';

interface TrainingViewProps {
  profile: UserProfile;
  block: MesocycleBlock;
  aiSettings: AISettings;
  aiLoading: boolean;
  onUpdateSetLog: (
    dayIndex: number,
    instanceId: string,
    setIndex: number,
    patch: { weightKg?: number | ''; actualReps?: number | ''; completed?: boolean },
    autoStartRestSeconds?: number
  ) => void;
  onSwapExercise: (dayIndex: number, instanceId: string, newExerciseId: string) => void;
  onCompleteSession: (dayIndex: number) => void;
  onStartRestTimer: (seconds: number, exerciseName: string) => void;
  onRegenerateWithAI: () => void;
  onTriggerWeek6CompleteModal: () => void;
  onAdvanceWeekManual: (week: number) => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  profile,
  block,
  aiSettings,
  aiLoading,
  onUpdateSetLog,
  onSwapExercise,
  onCompleteSession,
  onStartRestTimer,
  onRegenerateWithAI,
  onTriggerWeek6CompleteModal,
  onAdvanceWeekManual,
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [visualExercise, setVisualExercise] = useState<ExerciseDefinition | null>(null);
  const [swapTarget, setSwapTarget] = useState<{
    dayIndex: number;
    routineEx: RoutineExercise;
  } | null>(null);
  const [showRirHelp, setShowRirHelp] = useState(false);

  const currentDay = block.days[selectedDayIndex] || block.days[0];
  const weekPrefix = block.isDeloadWeek ? 'deload-' : `w${block.currentWeek}-`;
  const isDayDone = block.completedSessionKeys.includes(`${weekPrefix}d${currentDay.dayIndex}`);
  const phaseInfo = getWeekPhaseInfo(block.currentWeek, block.isDeloadWeek);

  const completedSetsCount = currentDay.exercises.reduce(
    (sum, ex) => sum + ex.setLogs.filter((s) => s.completed).length,
    0
  );
  const totalSetsCount = currentDay.exercises.reduce((sum, ex) => sum + ex.setLogs.length, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Mesocycle Header */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            <span className="section-label">
              {block.isDeloadWeek
                ? `Descarga Activa • Pre-Bloque ${block.blockNumber}`
                : `Mesociclo Bloque ${block.blockNumber} (${block.generatedBy === 'local' ? 'Motor AR' : block.generatedBy.toUpperCase()})`}
            </span>
            <h1 className="page-title" style={{ fontSize: '1.25rem', marginTop: 2 }}>
              {block.isDeloadWeek
                ? 'Semana de Descarga'
                : `Semana ${block.currentWeek} de 6`}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowRirHelp((v) => !v)}
              title="¿Qué es RIR / RPE?"
            >
              <Info size={14} /> RIR/RPE
            </button>
            {aiSettings.provider !== 'offline' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={aiLoading}
                onClick={onRegenerateWithAI}
              >
                <Sparkles size={14} /> {aiLoading ? 'Generando...' : 'IA'}
              </button>
            )}
          </div>
        </div>

        <div className="meso-bars light">
          {[1, 2, 3, 4, 5, 6].map((wk) => {
            const cls = block.isDeloadWeek
              ? 'done'
              : wk < block.currentWeek
              ? 'done'
              : wk === block.currentWeek
              ? 'current'
              : '';
            return (
              <button
                key={wk}
                type="button"
                onClick={() => onAdvanceWeekManual(wk)}
                title={`Ir a Semana ${wk}`}
                className={`meso-segment ${cls}`}
                style={{ border: 'none', padding: 0, cursor: 'pointer' }}
              />
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
            <strong>{phaseInfo.phaseName}:</strong> {phaseInfo.guidance}
          </span>
          {(block.currentWeek === 6 || block.isDeloadWeek) && (
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={onTriggerWeek6CompleteModal}
            >
              <Trophy size={14} /> Cerrar Bloque y Rotar Rutina
            </button>
          )}
        </div>

        {showRirHelp && (
          <div
            style={{
              marginTop: 10,
              padding: 10,
              background: 'var(--bg-sage)',
              borderRadius: 10,
              fontSize: '0.8rem',
              color: 'var(--brand-primary)',
            }}
          >
            <strong>RIR (Repeticiones en Recámara):</strong> cuántas reps podrías hacer antes del fallo muscular (ej. RIR 2 = te guardás 2).{' '}
            <strong>RPE:</strong> escala de esfuerzo del 1 al 10 (RPE 8 = RIR 2).
          </div>
        )}
      </div>

      {/* Day Tabs */}
      <div className="scroll-tabs" role="tablist">
        {block.days.map((day) => {
          const done = block.completedSessionKeys.includes(`${weekPrefix}d${day.dayIndex}`);
          return (
            <button
              key={day.dayIndex}
              type="button"
              role="tab"
              aria-selected={selectedDayIndex === day.dayIndex}
              className={`day-tab ${selectedDayIndex === day.dayIndex ? 'active' : ''} ${
                done ? 'completed-day' : ''
              }`}
              onClick={() => setSelectedDayIndex(day.dayIndex)}
            >
              {done && <CheckCircle2 size={14} />}
              Día {day.dayIndex + 1}
            </button>
          );
        })}
      </div>

      {/* Day Overview */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.06rem', fontWeight: 800 }}>{currentDay.title}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            {currentDay.focusMuscles} • {completedSetsCount}/{totalSetsCount} series
          </span>
        </div>
        {isDayDone && <span className="badge badge-sage">✓ Completada</span>}
      </div>

      {/* Exercise Cards */}
      {currentDay.exercises.map((routineEx, idx) => {
        const def = getExerciseById(routineEx.exerciseId);
        return (
          <div key={routineEx.instanceId} className="card">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <img
                src={def.imageUrl}
                alt={def.name}
                className="exercise-thumb"
                style={{ cursor: 'pointer' }}
                onClick={() => setVisualExercise(def)}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <span className="section-label">Ejercicio {idx + 1}</span>
                  <span className="badge badge-accent">{routineEx.effortLabel}</span>
                </div>
                <h3 style={{ margin: '2px 0 4px', fontSize: '0.98rem', fontWeight: 800 }}>
                  {def.name}
                </h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                  {def.muscleGroup}
                </div>
              </div>
            </div>

            {/* Prescription metadata + actions */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                marginTop: 10,
                marginBottom: 10,
                alignItems: 'center',
              }}
            >
              <span className="badge badge-neutral mono-num">
                {routineEx.sets} × {routineEx.reps}
              </span>
              <button
                type="button"
                className="badge badge-sage mono-num"
                style={{ border: 'none', cursor: 'pointer' }}
                onClick={() => onStartRestTimer(routineEx.restSeconds, def.name)}
              >
                <Timer size={12} /> Descanso {routineEx.restSeconds}s
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 30, padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setVisualExercise(def)}
              >
                <Eye size={13} /> Técnica / Demo
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: 30, padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setSwapTarget({ dayIndex: currentDay.dayIndex, routineEx })}
              >
                <ArrowLeftRight size={13} /> Cambiar
              </button>
            </div>

            {/* Sets table */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '36px 56px 1fr 1fr 44px',
                gap: 6,
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--ink-muted)',
                paddingBottom: 4,
                textAlign: 'center',
              }}
            >
              <span>Serie</span>
              <span>Obj.</span>
              <span>Kilos (kg)</span>
              <span>Reps</span>
              <span>Listo</span>
            </div>

            {routineEx.setLogs.map((setLog, sIdx) => (
              <div
                key={setLog.setNumber}
                className={`set-row ${setLog.completed ? 'done-row' : ''}`}
              >
                <span className="mono-num" style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.84rem' }}>
                  {setLog.setNumber}
                </span>
                <span className="mono-num" style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  {setLog.targetReps}
                </span>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={500}
                  aria-label={`Kilos serie ${setLog.setNumber}`}
                  placeholder={routineEx.suggestedWeightKg > 0 ? String(routineEx.suggestedWeightKg) : '0'}
                  className="set-input"
                  value={setLog.weightKg}
                  onChange={(e) => {
                    const val = e.target.value === '' ? '' : Number(e.target.value);
                    onUpdateSetLog(currentDay.dayIndex, routineEx.instanceId, sIdx, {
                      weightKg: val,
                    });
                  }}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  aria-label={`Repeticiones serie ${setLog.setNumber}`}
                  placeholder={setLog.targetReps.split('-')[0] || '10'}
                  className="set-input"
                  value={setLog.actualReps}
                  onChange={(e) => {
                    const val = e.target.value === '' ? '' : Number(e.target.value);
                    onUpdateSetLog(currentDay.dayIndex, routineEx.instanceId, sIdx, {
                      actualReps: val,
                    });
                  }}
                />
                <button
                  type="button"
                  className={`set-check-btn ${setLog.completed ? 'checked' : ''}`}
                  aria-label={`Marcar serie ${setLog.setNumber} completada`}
                  onClick={() => {
                    const nextCompleted = !setLog.completed;
                    onUpdateSetLog(
                      currentDay.dayIndex,
                      routineEx.instanceId,
                      sIdx,
                      {
                        completed: nextCompleted,
                        actualReps:
                          setLog.actualReps === ''
                            ? Number.parseInt(setLog.targetReps, 10) || 10
                            : setLog.actualReps,
                      },
                      nextCompleted ? routineEx.restSeconds : undefined
                    );
                  }}
                >
                  <Check size={17} />
                </button>
              </div>
            ))}
          </div>
        );
      })}

      {/* Complete Session CTA */}
      <button
        type="button"
        className="btn btn-primary btn-block"
        onClick={() => onCompleteSession(currentDay.dayIndex)}
      >
        <CheckCircle2 size={18} />
        {isDayDone
          ? 'Actualizar cargas registradas de la sesión'
          : 'Finalizar sesión, guardar cargas y sincronizar'}
      </button>

      {block.currentWeek < 6 && !block.isDeloadWeek && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onTriggerWeek6CompleteModal}
        >
          Simular cierre de Semana 6 (Probar rotación automática de bloque)
        </button>
      )}

      {/* Visual Modal */}
      {visualExercise && (
        <ExerciseVisualModal
          exercise={visualExercise}
          onClose={() => setVisualExercise(null)}
        />
      )}

      {/* Swap Exercise Modal */}
      {swapTarget && (
        <div className="modal-backdrop" onClick={() => setSwapTarget(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <div>
                <span className="section-label">Reemplazar ejercicio</span>
                <h2 className="card-title">
                  Alternativas para {getExerciseById(swapTarget.routineEx.exerciseId).name}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSwapTarget(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {getExerciseSwapOptions(
                swapTarget.routineEx.exerciseId,
                profile.equipment
              ).map((alt) => (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => {
                    onSwapExercise(swapTarget.dayIndex, swapTarget.routineEx.instanceId, alt.id);
                    setSwapTarget(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 10,
                    borderRadius: 12,
                    border: '1px solid var(--border-hairline)',
                    background: 'var(--bg-canvas)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <img src={alt.imageUrl} alt={alt.name} className="exercise-thumb" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
                      {alt.name}
                    </div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--ink-muted)' }}>
                      {alt.muscleGroup}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
