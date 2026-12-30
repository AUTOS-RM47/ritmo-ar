import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Activity,
  Bot,
  CheckCircle2,
  Download,
  Edit3,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import type { AISettings, AppState, HealthConnectDailyRecord, UserProfile } from '../types/domain';
import { OnboardingView } from './OnboardingView';
import { testAIConnection } from '../services/aiService';

interface ProfileSettingsViewProps {
  state: AppState;
  canInstallPwa: boolean;
  aiLoading: boolean;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateAISettings: (settings: AISettings) => void;
  onSyncHealthConnect: () => void;
  onUpdateHealthConnectToday: (record: HealthConnectDailyRecord) => void;
  onRegenerateRoutineAI: () => void;
  onRegenerateMealPlanAI: () => void;
  onTriggerInstallPwa: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  state,
  canInstallPwa,
  aiLoading,
  onUpdateProfile,
  onUpdateAISettings,
  onSyncHealthConnect,
  onUpdateHealthConnectToday,
  onRegenerateRoutineAI,
  onRegenerateMealPlanAI,
  onTriggerInstallPwa,
  onExportBackup,
  onImportBackup,
}) => {
  const [subTab, setSubTab] = useState<'perfil' | 'health' | 'ia'>('perfil');
  const [editingProfile, setEditingProfile] = useState(false);
  const [aiTestMsg, setAiTestMsg] = useState<string | null>(null);
  const [aiTesting, setAiTesting] = useState(false);

  const [hcForm, setHcForm] = useState<HealthConnectDailyRecord>(state.healthConnect.today);

  React.useEffect(() => {
    setHcForm(state.healthConnect.today);
  }, [state.healthConnect.today]);

  if (!state.profile || !state.macros) return null;

  // Compute personal bests per exercise
  const bestByExercise = new Map<
    string,
    { name: string; bestWeight: number; best1RM: number; date: string }
  >();
  for (const h of state.loadHistory) {
    const prev = bestByExercise.get(h.exerciseId);
    if (!prev || h.estimated1RM > prev.best1RM) {
      bestByExercise.set(h.exerciseId, {
        name: h.exerciseName,
        bestWeight: h.bestWeightKg,
        best1RM: h.estimated1RM,
        date: h.date,
      });
    }
  }
  const prs = Array.from(bestByExercise.values()).slice(0, 10);

  const handleTestAI = async () => {
    setAiTesting(true);
    setAiTestMsg(null);
    try {
      const msg = await testAIConnection(state.aiSettings);
      setAiTestMsg(`✓ ${msg}`);
    } catch (err) {
      setAiTestMsg(`✗ ${err instanceof Error ? err.message : 'Error de conexión'}`);
    } finally {
      setAiTesting(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 className="page-title">Perfil y Ajustes</h1>
        <p className="page-subtitle">
          Tus datos, Health Connect, IA (Gemini / OpenAI) e instalación offline
        </p>
      </div>

      <div className="segmented">
        <button
          type="button"
          className={`seg-btn ${subTab === 'perfil' ? 'active' : ''}`}
          onClick={() => setSubTab('perfil')}
        >
          Perfil y PRs
        </button>
        <button
          type="button"
          className={`seg-btn ${subTab === 'health' ? 'active' : ''}`}
          onClick={() => setSubTab('health')}
        >
          Health Connect
        </button>
        <button
          type="button"
          className={`seg-btn ${subTab === 'ia' ? 'active' : ''}`}
          onClick={() => setSubTab('ia')}
        >
          IA y App Offline
        </button>
      </div>

      {/* ==================== TAB 1: PERFIL & PRS ==================== */}
      {subTab === 'perfil' && (
        <>
          {editingProfile ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong>Editar perfil y objetivos</strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingProfile(false)}
                >
                  Cancelar
                </button>
              </div>
              <OnboardingView
                initialProfile={state.profile}
                submitLabel="Guardar cambios y actualizar plan"
                onComplete={(updated) => {
                  onUpdateProfile(updated);
                  setEditingProfile(false);
                }}
              />
            </div>
          ) : (
            <>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">{state.profile.name}</h2>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      {state.profile.age} años • {state.profile.weightKg} kg • {state.profile.heightCm} cm
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingProfile(true)}
                  >
                    <Edit3 size={14} /> Editar
                  </button>
                </div>

                <div className="chip-row">
                  <span className="badge badge-sage">Nivel: {state.profile.experience}</span>
                  <span className="badge badge-sage">{state.profile.daysPerWeek} días/sem</span>
                  <span className="badge badge-sage">Equipo: {state.profile.equipment}</span>
                  <span className="badge badge-accent">Meta: {state.profile.goal}</span>
                </div>

                {state.profile.dietaryRestrictions.length > 0 && (
                  <div style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                    Restricciones: {state.profile.dietaryRestrictions.join(', ')}
                  </div>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Trophy size={18} color="#D95D39" /> Récords e Historial de Cargas
                  </h2>
                  <span className="badge badge-neutral mono-num">
                    {state.loadHistory.length} sesiones
                  </span>
                </div>

                {prs.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                    Cuando completes sesiones de entrenamiento y guardes tus kilos levantados, acá verás tus récords personales y 1RM estimado.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {prs.map((pr, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingBottom: 6,
                          borderBottom: '1px solid var(--border-hairline)',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{pr.name}</div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>{pr.date}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="mono-num" style={{ fontWeight: 800, color: '#114B3E' }}>
                            {pr.bestWeight} kg
                          </div>
                          <div className="mono-num" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                            1RM est: {pr.best1RM} kg
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* ==================== TAB 2: HEALTH CONNECT ==================== */}
      {subTab === 'health' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Activity size={18} color="#D95D39" /> Sincronización Health Connect
                </h2>
                <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  {state.healthConnect.platformMode === 'native_android'
                    ? 'Modo Android Nativo (APK con Health Connect SDK)'
                    : 'Modo Web/PWA: lectura nativa disponible al instalar el APK Android; carga manual habilitada'}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onSyncHealthConnect}
              >
                <RefreshCw size={14} /> Sincronizar
              </button>
            </div>

            {state.healthConnect.lastSyncAt && (
              <div style={{ fontSize: '0.75rem', color: 'var(--brand-success)', marginBottom: 10 }}>
                <CheckCircle2 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Última sincronización: {new Date(state.healthConnect.lastSyncAt).toLocaleString('es-AR')}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateHealthConnectToday(hcForm);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div className="grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-steps">Pasos diarios</label>
                  <input
                    id="hc-steps"
                    type="number"
                    className="input mono-num"
                    value={hcForm.steps}
                    onChange={(e) => setHcForm({ ...hcForm, steps: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-km">Kilómetros recorridos</label>
                  <input
                    id="hc-km"
                    type="number"
                    step="0.1"
                    className="input mono-num"
                    value={hcForm.distanceKm}
                    onChange={(e) => setHcForm({ ...hcForm, distanceKm: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-kcal">Calorías quemadas (activas)</label>
                  <input
                    id="hc-kcal"
                    type="number"
                    className="input mono-num"
                    value={hcForm.activeCalories}
                    onChange={(e) => setHcForm({ ...hcForm, activeCalories: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-totkcal">Calorías totales del día</label>
                  <input
                    id="hc-totkcal"
                    type="number"
                    className="input mono-num"
                    value={hcForm.totalCalories}
                    onChange={(e) => setHcForm({ ...hcForm, totalCalories: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-hravg">Ritmo cardíaco prom. (BPM)</label>
                  <input
                    id="hc-hravg"
                    type="number"
                    className="input mono-num"
                    value={hcForm.heartRateAvg}
                    onChange={(e) => setHcForm({ ...hcForm, heartRateAvg: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-hrmax">Ritmo cardíaco máx. (BPM)</label>
                  <input
                    id="hc-hrmax"
                    type="number"
                    className="input mono-num"
                    value={hcForm.heartRateMax}
                    onChange={(e) => setHcForm({ ...hcForm, heartRateMax: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-hrrest">FC en reposo (BPM)</label>
                  <input
                    id="hc-hrrest"
                    type="number"
                    className="input mono-num"
                    value={hcForm.heartRateResting}
                    onChange={(e) => setHcForm({ ...hcForm, heartRateResting: Number(e.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="hc-sleep">Horas de sueño</label>
                  <input
                    id="hc-sleep"
                    type="number"
                    step="0.5"
                    className="input mono-num"
                    value={hcForm.sleepHours}
                    onChange={(e) => setHcForm({ ...hcForm, sleepHours: Number(e.target.value) })}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-secondary btn-block">
                Guardar parámetros de hoy
              </button>
            </form>
          </div>
        </>
      )}

      {/* ==================== TAB 3: IA & OFFLINE ==================== */}
      {subTab === 'ia' && (
        <>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={18} color="#114B3E" /> Conexión con Gemini u OpenAI
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field-group">
                <span className="field-label">Motor generador</span>
                <div className="segmented">
                  {[
                    { id: 'offline', label: 'Offline Local' },
                    { id: 'gemini', label: 'Gemini' },
                    { id: 'openai', label: 'OpenAI' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`seg-btn ${state.aiSettings.provider === opt.id ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateAISettings({
                          ...state.aiSettings,
                          provider: opt.id as AISettings['provider'],
                        })
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {state.aiSettings.provider === 'gemini' && (
                <>
                  <div className="field-group">
                    <label className="field-label" htmlFor="gemini-key">Google Gemini API Key</label>
                    <input
                      id="gemini-key"
                      type="password"
                      className="input"
                      placeholder="AIza..."
                      value={state.aiSettings.geminiApiKey}
                      onChange={(e) =>
                        onUpdateAISettings({ ...state.aiSettings, geminiApiKey: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="gemini-model">Modelo Gemini</label>
                    <input
                      id="gemini-model"
                      type="text"
                      className="input"
                      value={state.aiSettings.geminiModel}
                      onChange={(e) =>
                        onUpdateAISettings({ ...state.aiSettings, geminiModel: e.target.value })
                      }
                    />
                  </div>
                </>
              )}

              {state.aiSettings.provider === 'openai' && (
                <>
                  <div className="field-group">
                    <label className="field-label" htmlFor="openai-key">OpenAI API Key</label>
                    <input
                      id="openai-key"
                      type="password"
                      className="input"
                      placeholder="sk-..."
                      value={state.aiSettings.openaiApiKey}
                      onChange={(e) =>
                        onUpdateAISettings({ ...state.aiSettings, openaiApiKey: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="openai-model">Modelo OpenAI</label>
                    <input
                      id="openai-model"
                      type="text"
                      className="input"
                      value={state.aiSettings.openaiModel}
                      onChange={(e) =>
                        onUpdateAISettings({ ...state.aiSettings, openaiModel: e.target.value })
                      }
                    />
                  </div>
                </>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={aiTesting}
                onClick={handleTestAI}
              >
                {aiTesting ? 'Probando...' : 'Probar conexión'}
              </button>

              {aiTestMsg && (
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: aiTestMsg.startsWith('✓') ? 'var(--brand-success)' : 'var(--brand-danger)' }}>
                  {aiTestMsg}
                </div>
              )}

              <div className="grid-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={aiLoading}
                  onClick={onRegenerateRoutineAI}
                >
                  <Sparkles size={14} /> Regenerar rutina
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={aiLoading}
                  onClick={onRegenerateMealPlanAI}
                >
                  <Sparkles size={14} /> Regenerar menú
                </button>
              </div>
            </div>
          </div>

          {/* Instalación Pantalla de Inicio + Backups */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Smartphone size={18} color="#114B3E" /> Instalar en el celular y Respaldo
              </h2>
            </div>

            <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
              RitmoAR guarda todos tus datos localmente en IndexedDB y funciona sin conexión. En Android Chrome tocá el menú <strong>⋮ → "Instalar aplicación"</strong> o <strong>"Agregar a la pantalla principal"</strong>, o instalá el APK nativo para sincronización directa con Health Connect.
            </p>

            {!Capacitor.isNativePlatform() && (
              <a
                href="https://autos-rm47.github.io/ritmo-ar/RitmoAR.apk"
                download="RitmoAR.apk"
                className="btn btn-primary btn-block"
                style={{ marginBottom: 10, textDecoration: 'none' }}
              >
                <Download size={17} /> Descargar App Android (.apk)
              </a>
            )}

            {canInstallPwa && (
              <button
                type="button"
                className="btn btn-accent btn-block"
                style={{ marginBottom: 10 }}
                onClick={onTriggerInstallPwa}
              >
                <Smartphone size={17} /> Instalar en Pantalla de Inicio ahora
              </button>
            )}

            <div className="grid-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={onExportBackup}>
                <Download size={14} /> Exportar Backup
              </button>

              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Importar Backup
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={handleImportFile}
                />
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
