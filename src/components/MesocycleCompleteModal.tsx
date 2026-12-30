import React from 'react';
import { Award, RefreshCw, ShieldCheck, X } from 'lucide-react';

interface MesocycleCompleteModalProps {
  completedBlockNumber: number;
  nextBlockNumber: number;
  loading?: boolean;
  onStartWithDeload: () => void;
  onStartNextBlockDirectly: () => void;
  onClose: () => void;
}

export const MesocycleCompleteModal: React.FC<MesocycleCompleteModalProps> = ({
  completedBlockNumber,
  nextBlockNumber,
  loading,
  onStartWithDeload,
  onStartNextBlockDirectly,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'var(--bg-sage)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Award size={22} color="#114B3E" />
            </div>
            <div>
              <span className="badge badge-accent">Mesociclo Completado</span>
              <h2 className="card-title" style={{ marginTop: 4, fontSize: '1.16rem' }}>
                ¡Completaste la Semana 6 del Bloque {completedBlockNumber}!
              </h2>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
          Excelente constancia. Para seguir progresando sin estancarte ni sobrecargar articulaciones, vamos a iniciar el{' '}
          <strong>Bloque {nextBlockNumber} (6 semanas)</strong>:
        </p>

        <div
          style={{
            background: 'var(--bg-subtle)',
            borderRadius: 12,
            padding: 12,
            fontSize: '0.84rem',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div>
            • <strong>Rotación inteligente de variantes:</strong> cambiamos ejercicios clave por variantes equivalentes (ej. barra por mancuernas o agarres en polea).
          </div>
          <div>
            • <strong>Cargas calibradas a tu historial:</strong> tus nuevos pesos sugeridos se calculan automáticamente a partir de los máximos que registraste en el Bloque {completedBlockNumber}.
          </div>
          <div>
            • <strong>Historial intacto:</strong> todas tus marcas y récords anteriores quedan guardados.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={loading}
            onClick={onStartWithDeload}
          >
            <ShieldCheck size={18} />
            {loading ? 'Generando...' : 'Hacer 1 Semana de Descarga primero (Recomendado)'}
          </button>

          <button
            type="button"
            className="btn btn-accent btn-block"
            disabled={loading}
            onClick={onStartNextBlockDirectly}
          >
            <RefreshCw size={18} />
            {loading ? 'Generando...' : `Pasar directo al Bloque ${nextBlockNumber} (Semana 1 de 6)`}
          </button>
        </div>
      </div>
    </div>
  );
};
