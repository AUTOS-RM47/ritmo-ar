import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  ChefHat,
  Clock,
  RotateCcw,
  ShoppingBasket,
  Square,
} from 'lucide-react';
import type { ShoppingCategory, WeeklyMealPlan } from '../types/domain';
import {
  formatQuantityAr,
  generateBatchCookingGuide,
  generateShoppingList,
} from '../engine/nutritionEngine';

interface ShoppingBatchViewProps {
  mealPlan: WeeklyMealPlan;
  shoppingChecked: Record<string, boolean>;
  batchStepsDone: Record<string, boolean>;
  onToggleShoppingItem: (id: string) => void;
  onResetShoppingChecked: () => void;
  onToggleBatchStep: (id: string) => void;
}

const CATEGORIES: ShoppingCategory[] = [
  'Carnicería / Pollería',
  'Verdulería',
  'Lácteos y Frescos',
  'Almacén',
];

export const ShoppingBatchView: React.FC<ShoppingBatchViewProps> = ({
  mealPlan,
  shoppingChecked,
  batchStepsDone,
  onToggleShoppingItem,
  onResetShoppingChecked,
  onToggleBatchStep,
}) => {
  const [tab, setTab] = useState<'compras' | 'batch'>('compras');

  const items = useMemo(
    () => generateShoppingList(mealPlan, shoppingChecked),
    [mealPlan, shoppingChecked]
  );

  const batchSteps = useMemo(
    () => generateBatchCookingGuide(mealPlan, batchStepsDone),
    [mealPlan, batchStepsDone]
  );

  const checkedCount = items.filter((i) => i.checked).length;
  const totalDuration = batchSteps.reduce((s, b) => s + b.durationMinutes, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 className="page-title">Compras y Batch Cooking</h1>
        <p className="page-subtitle">
          Calculado automáticamente según tu menú semanal activo
        </p>
      </div>

      <div className="segmented">
        <button
          type="button"
          className={`seg-btn ${tab === 'compras' ? 'active' : ''}`}
          onClick={() => setTab('compras')}
        >
          <ShoppingBasket size={14} style={{ marginRight: 4, verticalAlign: '-2px' }} />
          Lista de Compras ({checkedCount}/{items.length})
        </button>
        <button
          type="button"
          className={`seg-btn ${tab === 'batch' ? 'active' : ''}`}
          onClick={() => setTab('batch')}
        >
          <ChefHat size={14} style={{ marginRight: 4, verticalAlign: '-2px' }} />
          Batch Cooking (~{totalDuration} min)
        </button>
      </div>

      {tab === 'compras' && (
        <>
          <div className="card" style={{ padding: '12px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                Progreso de compra semanal
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onResetShoppingChecked}
              >
                <RotateCcw size={13} /> Desmarcar todo
              </button>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${items.length > 0 ? Math.round((checkedCount / items.length) * 100) : 0}%`,
                }}
              />
            </div>
          </div>

          {CATEGORIES.map((category) => {
            const catItems = items.filter((i) => i.category === category);
            if (catItems.length === 0) return null;
            return (
              <div key={category} className="card">
                <div className="card-header" style={{ marginBottom: 6 }}>
                  <h2 className="card-title">{category}</h2>
                  <span className="badge badge-sage">{catItems.length} ítems</span>
                </div>

                <div>
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      role="checkbox"
                      aria-checked={item.checked}
                      tabIndex={0}
                      className={`shop-item ${item.checked ? 'checked' : ''}`}
                      onClick={() => onToggleShoppingItem(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onToggleShoppingItem(item.id);
                        }
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {item.checked ? (
                          <CheckSquare size={20} color="#1b7a53" />
                        ) : (
                          <Square size={20} color="#76817d" />
                        )}
                        <span className="shop-name" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {item.name}
                        </span>
                      </div>
                      <span className="mono-num badge badge-neutral">
                        {formatQuantityAr(item.quantity, item.unit)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </>
      )}

      {tab === 'batch' && (
        <>
          <div className="card card-hero">
            <span className="section-label muted-on-hero">Optimización de Cocina</span>
            <h2 style={{ margin: '4px 0', fontSize: '1.16rem', fontWeight: 800 }}>
              Resolvé toda tu semana en ~{totalDuration} minutos
            </h2>
            <p className="muted-on-hero" style={{ margin: 0, fontSize: '0.84rem' }}>
              Cronograma en paralelo adaptado a los ingredientes de tu menú actual para minimizar tiempo de hornalla, horno y lavado.
            </p>
          </div>

          {batchSteps.map((step, idx) => (
            <div
              key={step.id}
              className="card"
              style={{
                opacity: step.done ? 0.72 : 1,
                borderColor: step.done ? 'var(--brand-success)' : undefined,
              }}
            >
              <div className="card-header" style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-accent mono-num">
                    <Clock size={12} /> {step.timeRange}
                  </span>
                  <span className="section-label">Paso {idx + 1}</span>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${step.done ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => onToggleBatchStep(step.id)}
                >
                  {step.done ? '✓ Listo' : 'Marcar listo'}
                </button>
              </div>

              <h3 style={{ margin: '0 0 6px', fontSize: '1rem', fontWeight: 800 }}>
                {step.title}
              </h3>
              <p style={{ margin: '0 0 10px', fontSize: '0.88rem' }}>{step.instruction}</p>

              <div
                style={{
                  background: 'var(--bg-sage)',
                  padding: 10,
                  borderRadius: 10,
                  fontSize: '0.8rem',
                  color: '#114B3E',
                  marginBottom: 8,
                }}
              >
                <strong>En paralelo:</strong> {step.parallelTip}
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                <strong>Conservación:</strong> {step.storageTip}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
};
