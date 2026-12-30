import React from 'react';
import { Minus, Pause, Play, Plus, Timer, X } from 'lucide-react';

interface RestTimerBarProps {
  secondsLeft: number;
  totalSeconds: number;
  exerciseName: string;
  paused: boolean;
  finished: boolean;
  onTogglePause: () => void;
  onAdjust: (delta: number) => void;
  onClose: () => void;
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  secondsLeft,
  exerciseName,
  paused,
  finished,
  onTogglePause,
  onAdjust,
  onClose,
}) => {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className={`rest-timer-bar ${finished ? 'finished' : ''}`} role="timer" aria-live="polite">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <Timer size={20} />
        <div style={{ minWidth: 0 }}>
          <div className="mono-num" style={{ fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.1 }}>
            {finished ? '¡A entrenar!' : formatted}
          </div>
          <div
            style={{
              fontSize: '0.73rem',
              opacity: 0.85,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: 165,
            }}
          >
            {finished ? 'Descanso completado' : `Descanso • ${exerciseName}`}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {!finished && (
          <>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', padding: '4px 8px' }}
              onClick={() => onAdjust(-15)}
              aria-label="Restar 15 segundos"
            >
              <Minus size={13} /> 15s
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', padding: '4px 8px' }}
              onClick={() => onAdjust(15)}
              aria-label="Sumar 15 segundos"
            >
              <Plus size={13} /> 15s
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#fff', color: '#16221f', padding: '4px 8px' }}
              onClick={onTogglePause}
              aria-label={paused ? 'Reanudar' : 'Pausar'}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </>
        )}
        <button
          type="button"
          className="btn btn-sm"
          style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', padding: '4px 8px' }}
          onClick={onClose}
          aria-label="Cerrar temporizador"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
