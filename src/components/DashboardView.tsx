import React from 'react';
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  RefreshCw,
  Route,
  Utensils,
} from 'lucide-react';
import type { AppState } from '../types/domain';
import { getWeekPhaseInfo } from '../engine/trainingEngine';

interface DashboardViewProps {
  state: AppState;
  onNavigate: (tab: 'hoy' | 'entrenar' | 'nutricion' | 'compras' | 'perfil') => void;
  onSyncHealthConnect: () => void;
  onOpenFoodLogger: () => void;
  onOpenInstallHelp: () => void;
  canInstallPwa: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onNavigate,
  onSyncHealthConnect,
  onOpenFoodLogger,
  onOpenInstallHelp,
  canInstallPwa,
}) => {
  const { profile, macros, currentBlock, foodLogs, healthConnect } = state;
  if (!profile || !macros || !currentBlock) return null;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayLogs = foodLogs.filter((l) => l.date === todayStr);
  const consumed = todayLogs.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: Math.round((acc.protein + item.protein) * 10) / 10,
      carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
      fats: Math.round((acc.fats + item.fats) * 10) / 10,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const weekKeyPrefix = currentBlock.isDeloadWeek
    ? 'deload-'
    : `w${currentBlock.currentWeek}-`;
  const completedThisWeek = currentBlock.days.filter((d) =>
    currentBlock.completedSessionKeys.includes(`${weekKeyPrefix}d${d.dayIndex}`)
  ).length;

  const nextDay =
    currentBlock.days.find(
      (d) => !currentBlock.completedSessionKeys.includes(`${weekKeyPrefix}d${d.dayIndex}`)
    ) || currentBlock.days[0];

  const phaseInfo = getWeekPhaseInfo(currentBlock.currentWeek, currentBlock.isDeloadWeek);

  const goalLabelMap = {
    hipertrofia: 'Hipertrofia',
    perdida_grasa: 'Pérdida de grasa',
    fuerza: 'Fuerza',
    mantenimiento: 'Mantenimiento',
  };

  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((val / Math.max(1, target)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Saludo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <h1 className="page-title">¡Hola, {profile.name}!</h1>
          <p className="page-subtitle">
            Objetivo: <strong>{goalLabelMap[profile.goal]}</strong> • {profile.daysPerWeek} días/sem
          </p>
        </div>
        {canInstallPwa && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenInstallHelp}>
            Instalar app
          </button>
        )}
      </div>

      {/* Mesociclo de 6 semanas */}
      <div className="card card-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <span className="section-label muted-on-hero">Mesociclo Actual</span>
            <h2 style={{ margin: '4px 0 0', fontSize: '1.22rem', fontWeight: 800 }}>
              {currentBlock.isDeloadWeek
                ? `Semana de Descarga — Bloque ${currentBlock.blockNumber}`
                : `Semana ${currentBlock.currentWeek} de 6 — Bloque ${currentBlock.blockNumber}`}
            </h2>
          </div>
          <span
            className="badge"
            style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
          >
            {completedThisWeek}/{currentBlock.days.length} sesiones
          </span>
        </div>

        <div className="meso-bars" aria-label="Progreso de 6 semanas">
          {[1, 2, 3, 4, 5, 6].map((wk) => {
            const cls = currentBlock.isDeloadWeek
              ? 'done'
              : wk < currentBlock.currentWeek
              ? 'done'
              : wk === currentBlock.currentWeek
              ? 'current'
              : '';
            return <div key={wk} className={`meso-segment ${cls}`} />;
          })}
        </div>

        <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.88)', marginBottom: 12 }}>
          <strong>{phaseInfo.phaseName}:</strong> {phaseInfo.guidance}
        </div>

        {nextDay && (
          <div
            style={{
              background: 'rgba(255,255,255,0.11)',
              borderRadius: 14,
              padding: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.73rem', opacity: 0.8 }}>Próxima sesión</div>
              <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{nextDay.title}</div>
              <div style={{ fontSize: '0.77rem', opacity: 0.82 }}>
                {nextDay.exercises.length} ejercicios • ~{nextDay.estimatedMinutes} min
              </div>
            </div>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => onNavigate('entrenar')}
            >
              Entrenar <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Resumen Nutrición Hoy */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Utensils size={18} color="#114B3E" /> Consumo de Hoy
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenFoodLogger}>
            + Cargar comida
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <span className="mono-num" style={{ fontSize: '1.5rem', fontWeight: 800, color: '#114B3E' }}>
              {consumed.calories}
            </span>
            <span className="mono-num" style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              {' '}
              / {macros.calories} kcal
            </span>
          </div>
          <span className="badge badge-sage mono-num">
            Restan {Math.max(0, macros.calories - consumed.calories)} kcal
          </span>
        </div>

        <div className="progress-track" style={{ marginBottom: 14 }}>
          <div
            className={`progress-fill ${consumed.calories > macros.calories + 120 ? 'over' : ''}`}
            style={{ width: `${pct(consumed.calories, macros.calories)}%` }}
          />
        </div>

        <div className="grid-3">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
              <span>Proteínas</span>
              <strong className="mono-num">
                {consumed.protein}/{macros.proteinG}g
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct(consumed.protein, macros.proteinG)}%` }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
              <span>Carbos</span>
              <strong className="mono-num">
                {consumed.carbs}/{macros.carbsG}g
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill accent" style={{ width: `${pct(consumed.carbs, macros.carbsG)}%` }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
              <span>Grasas</span>
              <strong className="mono-num">
                {consumed.fats}/{macros.fatsG}g
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct(consumed.fats, macros.fatsG)}%`, background: '#b97512' }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={() => onNavigate('nutricion')}
          >
            Ver menú semanal
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={() => onNavigate('compras')}
          >
            Lista y Batch Cooking
          </button>
        </div>
      </div>

      {/* Health Connect */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={18} color="#D95D39" /> Health Connect
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              {healthConnect.connected
                ? healthConnect.platformMode === 'native_android'
                  ? 'Conectado a Android Health Connect'
                  : 'Sincronización activa (PWA / carga local)'
                : 'Sin vincular todavía'}
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSyncHealthConnect}>
            <RefreshCw size={14} /> Sincronizar
          </button>
        </div>

        <div className="grid-2">
          <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              <Footprints size={14} /> Pasos hoy
            </div>
            <div className="mono-num" style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 2 }}>
              {healthConnect.today.steps.toLocaleString('es-AR')}
            </div>
          </div>

          <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              <Flame size={14} /> Calorías activas
            </div>
            <div className="mono-num" style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 2 }}>
              {healthConnect.today.activeCalories} kcal
            </div>
          </div>

          <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              <HeartPulse size={14} /> Ritmo cardíaco
            </div>
            <div className="mono-num" style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 2 }}>
              {healthConnect.today.heartRateAvg > 0 ? `${healthConnect.today.heartRateAvg} bpm` : '—'}
            </div>
          </div>

          <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              <Route size={14} /> Distancia
            </div>
            <div className="mono-num" style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 2 }}>
              {healthConnect.today.distanceKm.toLocaleString('es-AR')} km
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CalendarCheck size={13} /> Sesiones registradas hoy: {healthConnect.today.workoutsLogged}
          </span>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--brand-primary)',
              fontWeight: 700,
              fontSize: '0.78rem',
              cursor: 'pointer',
              padding: 0,
            }}
            onClick={() => onNavigate('perfil')}
          >
            Editar / Ver detalle →
          </button>
        </div>
      </div>

      {/* Historial rápido */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Dumbbell size={20} color="#114B3E" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Historial de cargas protegido</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              {state.loadHistory.length} registros guardados offline • {state.pastBlocks.length} bloques completados
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('perfil')}>
          Ver PRs
        </button>
      </div>
    </div>
  );
};
