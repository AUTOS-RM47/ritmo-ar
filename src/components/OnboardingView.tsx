import React, { useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Activity, ArrowRight, Check, Download, Dumbbell, ShieldAlert, User } from 'lucide-react';
import type {
  DietaryTag,
  EquipmentType,
  ExperienceLevel,
  FitnessGoal,
  Sex,
  UserProfile,
} from '../types/domain';
import { calculateMacroTargets } from '../engine/nutritionEngine';

interface OnboardingViewProps {
  initialProfile?: UserProfile | null;
  onComplete: (profile: UserProfile) => void;
  submitLabel?: string;
}

const DIETARY_OPTIONS: Array<{ id: DietaryTag; label: string }> = [
  { id: 'sin_tacc', label: 'Sin TACC (Celíaco)' },
  { id: 'vegetariano', label: 'Vegetariano' },
  { id: 'vegano', label: 'Vegano' },
  { id: 'sin_lacteos', label: 'Sin lácteos' },
  { id: 'sin_frutos_secos', label: 'Sin frutos secos' },
  { id: 'sin_pescado', label: 'Sin pescado / mariscos' },
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialProfile,
  onComplete,
  submitLabel = 'Crear mi Plan Integral',
}) => {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [age, setAge] = useState(initialProfile?.age ?? 29);
  const [sex, setSex] = useState<Sex>(initialProfile?.sex ?? 'masculino');
  const [weightKg, setWeightKg] = useState(initialProfile?.weightKg ?? 74);
  const [heightCm, setHeightCm] = useState(initialProfile?.heightCm ?? 174);
  const [experience, setExperience] = useState<ExperienceLevel>(
    initialProfile?.experience ?? 'intermedio'
  );
  const [daysPerWeek, setDaysPerWeek] = useState<2 | 3 | 4 | 5 | 6>(
    initialProfile?.daysPerWeek ?? 4
  );
  const [equipment, setEquipment] = useState<EquipmentType>(
    initialProfile?.equipment ?? 'gimnasio'
  );
  const [goal, setGoal] = useState<FitnessGoal>(
    initialProfile?.goal ?? 'hipertrofia'
  );
  const [dietaryRestrictions, setDietaryRestrictions] = useState<DietaryTag[]>(
    initialProfile?.dietaryRestrictions ?? []
  );
  const [allergiesNotes, setAllergiesNotes] = useState(
    initialProfile?.allergiesNotes ?? ''
  );

  const previewProfile: UserProfile = useMemo(
    () => ({
      name: name.trim() || 'Atleta',
      age: Number(age) || 28,
      sex,
      weightKg: Number(weightKg) || 70,
      heightCm: Number(heightCm) || 170,
      experience,
      daysPerWeek,
      equipment,
      goal,
      dietaryRestrictions,
      allergiesNotes,
      onboardingCompleted: true,
      createdAt: initialProfile?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [
      name,
      age,
      sex,
      weightKg,
      heightCm,
      experience,
      daysPerWeek,
      equipment,
      goal,
      dietaryRestrictions,
      allergiesNotes,
      initialProfile,
    ]
  );

  const previewMacros = useMemo(
    () => calculateMacroTargets(previewProfile),
    [previewProfile]
  );

  const toggleDiet = (tag: DietaryTag) => {
    setDietaryRestrictions((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(previewProfile);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {!initialProfile && (
        <div className="card card-hero">
          <span className="section-label muted-on-hero">Ciencias del Deporte y Nutrición AR</span>
          <h1 className="page-title" style={{ color: '#fff', marginTop: 4 }}>
            Armemos tu plan de 6 semanas
          </h1>
          <p className="page-subtitle muted-on-hero">
            Completá tus datos una vez. Calculamos tus calorías, macros, rutina progresiva y menú argentino 100% offline.
          </p>
          {!Capacitor.isNativePlatform() && (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <a
                href="https://autos-rm47.github.io/ritmo-ar/RitmoAR.apk"
                download="RitmoAR.apk"
                className="btn btn-accent btn-sm"
                style={{ textDecoration: 'none', alignSelf: 'flex-start' }}
              >
                <Download size={15} /> Descargar para Android (.apk con Health Connect)
              </a>
              <span style={{ fontSize: '0.73rem', opacity: 0.85 }}>
                En iPhone: abrí en Safari → Compartir → "Agregar a inicio".
              </span>
            </div>
          )}
        </div>
      )}

      {/* Datos biométricos */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={18} color="#114B3E" /> Perfil y Antropometría
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="onb-name">
              Tu nombre o apodo
            </label>
            <input
              id="onb-name"
              className="input"
              type="text"
              placeholder="Ej: Santi, Camila..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="onb-age">
                Edad (años)
              </label>
              <input
                id="onb-age"
                className="input mono-num"
                type="number"
                min={14}
                max={90}
                required
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>

            <div className="field-group">
              <span className="field-label">Sexo biológico</span>
              <div className="segmented">
                <button
                  type="button"
                  className={`seg-btn ${sex === 'masculino' ? 'active' : ''}`}
                  onClick={() => setSex('masculino')}
                >
                  Masculino
                </button>
                <button
                  type="button"
                  className={`seg-btn ${sex === 'femenino' ? 'active' : ''}`}
                  onClick={() => setSex('femenino')}
                >
                  Femenino
                </button>
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="onb-weight">
                Peso actual (kg)
              </label>
              <input
                id="onb-weight"
                className="input mono-num"
                type="number"
                step="0.5"
                min={35}
                max={240}
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="onb-height">
                Altura (cm)
              </label>
              <input
                id="onb-height"
                className="input mono-num"
                type="number"
                min={120}
                max={225}
                required
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Entrenamiento y Objetivo */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Dumbbell size={18} color="#114B3E" /> Entrenamiento y Objetivo
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field-group">
            <span className="field-label">Objetivo principal</span>
            <div className="grid-2">
              {[
                { id: 'hipertrofia', label: 'Hipertrofia (masa muscular)' },
                { id: 'perdida_grasa', label: 'Pérdida de grasa' },
                { id: 'fuerza', label: 'Fuerza máxima' },
                { id: 'mantenimiento', label: 'Mantenimiento y salud' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${goal === opt.id ? 'selected' : ''}`}
                  style={{ borderRadius: 12, textAlign: 'left', padding: '10px 12px' }}
                  onClick={() => setGoal(opt.id as FitnessGoal)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">Nivel de experiencia</span>
            <div className="segmented">
              {[
                { id: 'principiante', label: 'Principiante' },
                { id: 'intermedio', label: 'Intermedio' },
                { id: 'avanzado', label: 'Avanzado' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  className={`seg-btn ${experience === lvl.id ? 'active' : ''}`}
                  onClick={() => setExperience(lvl.id as ExperienceLevel)}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">Días disponibles por semana</span>
            <div className="segmented">
              {([2, 3, 4, 5, 6] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`seg-btn mono-num ${daysPerWeek === d ? 'active' : ''}`}
                  onClick={() => setDaysPerWeek(d)}
                >
                  {d} días
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">Equipamiento disponible</span>
            <div className="segmented">
              {[
                { id: 'gimnasio', label: 'Gimnasio completo' },
                { id: 'mancuernas', label: 'Mancuernas' },
                { id: 'corporal', label: 'Peso corporal' },
              ].map((eq) => (
                <button
                  key={eq.id}
                  type="button"
                  className={`seg-btn ${equipment === eq.id ? 'active' : ''}`}
                  onClick={() => setEquipment(eq.id as EquipmentType)}
                >
                  {eq.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Restricciones Alimentarias */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={18} color="#114B3E" /> Alimentación y Restricciones
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="chip-row">
            {DIETARY_OPTIONS.map((opt) => {
              const active = dietaryRestrictions.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${active ? 'selected' : ''}`}
                  onClick={() => toggleDiet(opt.id)}
                >
                  {active ? '✓ ' : ''}
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="onb-allergies">
              Alergias o alimentos que preferís evitar (opcional)
            </label>
            <input
              id="onb-allergies"
              className="input"
              type="text"
              placeholder="Ej: atún, cebolla, maní..."
              value={allergiesNotes}
              onChange={(e) => setAllergiesNotes(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Vista previa científica */}
      <div className="card" style={{ background: 'var(--bg-sage)', borderColor: 'rgba(17,75,62,0.18)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Activity size={17} color="#114B3E" />
          <strong style={{ fontSize: '0.9rem', color: '#114B3E' }}>
            Estimación Metabólica Inicial (Mifflin-St Jeor)
          </strong>
        </div>
        <div className="grid-3" style={{ textAlign: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: '8px 6px' }}>
            <div className="mono-num" style={{ fontWeight: 800, fontSize: '1.05rem', color: '#114B3E' }}>
              {previewMacros.calories}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>kcal / día</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 10, padding: '8px 6px' }}>
            <div className="mono-num" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
              {previewMacros.proteinG} g
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>Proteínas</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 10, padding: '8px 6px' }}>
            <div className="mono-num" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
              {previewMacros.carbsG}g / {previewMacros.fatsG}g
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>Carb / Grasas</div>
          </div>
        </div>
      </div>

      <button type="submit" className="btn btn-accent btn-block">
        {initialProfile ? <Check size={18} /> : <ArrowRight size={18} />}
        {submitLabel}
      </button>
    </form>
  );
};
