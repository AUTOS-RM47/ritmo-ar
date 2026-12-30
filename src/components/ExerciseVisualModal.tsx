import React from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, PlayCircle, X } from 'lucide-react';
import type { AnimationVisualType, ExerciseDefinition } from '../types/domain';

interface ExerciseVisualModalProps {
  exercise: ExerciseDefinition;
  onClose: () => void;
}

const BiomechanicsAnimator: React.FC<{ type: AnimationVisualType }> = ({ type }) => {
  // Smooth offline SVG kinematic loop showing bar/joint trajectory & active muscle focus
  return (
    <div
      style={{
        background: '#F4F5F2',
        border: '1px solid var(--border-hairline)',
        borderRadius: 12,
        padding: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <svg viewBox="0 0 180 90" width="140" height="70" aria-label="Animación técnica de trayectoria">
        <rect x="0" y="0" width="180" height="90" rx="8" fill="#EAECE6" />
        <line x1="16" y1="78" x2="164" y2="78" stroke="#B6BEB4" strokeWidth="2" />

        {type === 'bench' && (
          <g>
            <rect x="44" y="54" width="92" height="8" rx="3" fill="#4E5955" />
            <line x1="60" y1="62" x2="60" y2="78" stroke="#4E5955" strokeWidth="4" />
            <line x1="120" y1="62" x2="120" y2="78" stroke="#4E5955" strokeWidth="4" />
            <circle cx="52" cy="48" r="7" fill="#114B3E" />
            <line x1="59" y1="50" x2="115" y2="50" stroke="#114B3E" strokeWidth="7" strokeLinecap="round" />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 22; 0 0"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <line x1="70" y1="22" x2="112" y2="22" stroke="#D95D39" strokeWidth="4" strokeLinecap="round" />
              <circle cx="72" cy="22" r="7" fill="#D95D39" />
              <circle cx="110" cy="22" r="7" fill="#D95D39" />
            </g>
          </g>
        )}

        {type === 'squat' && (
          <g>
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 20; 0 0"
                dur="2.6s"
                repeatCount="indefinite"
              />
              <circle cx="90" cy="18" r="7" fill="#114B3E" />
              <line x1="64" y1="26" x2="116" y2="26" stroke="#D95D39" strokeWidth="4" strokeLinecap="round" />
              <circle cx="64" cy="26" r="5" fill="#D95D39" />
              <circle cx="116" cy="26" r="5" fill="#D95D39" />
              <line x1="90" y1="25" x2="90" y2="48" stroke="#114B3E" strokeWidth="7" strokeLinecap="round" />
            </g>
            <line x1="90" y1="48" x2="72" y2="76" stroke="#4E5955" strokeWidth="5" strokeLinecap="round" />
            <line x1="90" y1="48" x2="108" y2="76" stroke="#4E5955" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {type === 'hinge' && (
          <g>
            <line x1="88" y1="50" x2="84" y2="77" stroke="#4E5955" strokeWidth="6" strokeLinecap="round" />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 88 50; 48 88 50; 0 88 50"
                dur="2.6s"
                repeatCount="indefinite"
              />
              <line x1="88" y1="50" x2="90" y2="24" stroke="#114B3E" strokeWidth="7" strokeLinecap="round" />
              <circle cx="90" cy="15" r="6" fill="#114B3E" />
              <line x1="90" y1="28" x2="102" y2="54" stroke="#D95D39" strokeWidth="4" strokeLinecap="round" />
              <circle cx="102" cy="56" r="6" fill="#D95D39" />
            </g>
          </g>
        )}

        {type === 'pull' && (
          <g>
            <line x1="90" y1="6" x2="90" y2="24" stroke="#9EA69C" strokeWidth="2" />
            <circle cx="90" cy="40" r="7" fill="#114B3E" />
            <line x1="90" y1="47" x2="90" y2="72" stroke="#114B3E" strokeWidth="8" strokeLinecap="round" />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 22; 0 0"
                dur="2.3s"
                repeatCount="indefinite"
              />
              <line x1="58" y1="18" x2="122" y2="18" stroke="#D95D39" strokeWidth="4" strokeLinecap="round" />
              <circle cx="66" cy="18" r="3" fill="#D95D39" />
              <circle cx="114" cy="18" r="3" fill="#D95D39" />
            </g>
          </g>
        )}

        {type === 'press' && (
          <g>
            <circle cx="90" cy="36" r="7" fill="#114B3E" />
            <line x1="90" y1="43" x2="90" y2="74" stroke="#114B3E" strokeWidth="8" strokeLinecap="round" />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 16; 0 -6; 0 16"
                dur="2.3s"
                repeatCount="indefinite"
              />
              <circle cx="66" cy="24" r="6" fill="#D95D39" />
              <circle cx="114" cy="24" r="6" fill="#D95D39" />
              <line x1="74" y1="24" x2="60" y2="24" stroke="#D95D39" strokeWidth="3" />
              <line x1="106" y1="24" x2="120" y2="24" stroke="#D95D39" strokeWidth="3" />
            </g>
          </g>
        )}

        {type === 'curl' && (
          <g>
            <circle cx="85" cy="22" r="7" fill="#114B3E" />
            <line x1="85" y1="29" x2="85" y2="76" stroke="#114B3E" strokeWidth="7" strokeLinecap="round" />
            <line x1="85" y1="34" x2="90" y2="52" stroke="#4E5955" strokeWidth="5" strokeLinecap="round" />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="20 90 52; -85 90 52; 20 90 52"
                dur="2.2s"
                repeatCount="indefinite"
              />
              <line x1="90" y1="52" x2="112" y2="52" stroke="#D95D39" strokeWidth="4" strokeLinecap="round" />
              <circle cx="114" cy="52" r="5" fill="#D95D39" />
            </g>
          </g>
        )}

        {type === 'plank' && (
          <g>
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 3; 0 0"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <line x1="48" y1="52" x2="136" y2="62" stroke="#114B3E" strokeWidth="8" strokeLinecap="round" />
              <circle cx="40" cy="48" r="6" fill="#114B3E" />
              <line x1="54" y1="54" x2="54" y2="76" stroke="#D95D39" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        )}
      </svg>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--brand-primary)', fontWeight: 700, fontSize: '0.84rem' }}>
          <PlayCircle size={15} /> Trayectoria y ritmo
        </div>
        <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
          Controlá la fase excéntrica (bajada) en 2–3 segundos y empujá o traccioná firme manteniendo tensión continua.
        </p>
      </div>
    </div>
  );
};

export const ExerciseVisualModal: React.FC<ExerciseVisualModalProps> = ({ exercise, onClose }) => {
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    exercise.name + ' tecnica correcta gimnasio'
  )}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <span className="badge badge-sage">{exercise.muscleGroup}</span>
            <h2 className="card-title" style={{ marginTop: 6, fontSize: '1.14rem' }}>
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={16} />
          </button>
        </div>

        <img
          src={exercise.imageUrl}
          alt={exercise.name}
          className="exercise-hero-img"
        />

        <BiomechanicsAnimator type={exercise.animationType} />

        <div>
          <h3 style={{ margin: '0 0 8px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6, color: '#114B3E' }}>
            <CheckCircle2 size={16} /> Claves de ejecución técnica
          </h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.86rem' }}>
            {exercise.cues.map((cue, i) => (
              <li key={i}>{cue}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 style={{ margin: '0 0 8px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6, color: '#D95D39' }}>
            <AlertTriangle size={16} /> Errores frecuentes a evitar
          </h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
            {exercise.commonMistakes.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>

        {typeof navigator !== 'undefined' && navigator.onLine && (
          <a
            href={youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
            style={{ textDecoration: 'none' }}
          >
            <ExternalLink size={15} /> Ver videos reales en YouTube (requiere red)
          </a>
        )}
      </div>
    </div>
  );
};
