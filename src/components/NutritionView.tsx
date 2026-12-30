import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  Clock,
  Droplets,
  Flame,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ARGENTINE_FOODS, COOKING_METHOD_LABELS, calculateFoodMacros } from '../data/argentineFoods';
import type {
  AISettings,
  ArgentineFoodItem,
  CookingMethod,
  LoggedFoodEntry,
  MacroTargets,
  MealSlot,
  Recipe,
  UserProfile,
  WeeklyMealPlan,
} from '../types/domain';
import { formatQuantityAr, getRecipeFromPlan } from '../engine/nutritionEngine';

interface NutritionViewProps {
  profile: UserProfile;
  macros: MacroTargets;
  mealPlan: WeeklyMealPlan;
  foodLogs: LoggedFoodEntry[];
  aiSettings: AISettings;
  aiLoading: boolean;
  openLoggerSignal?: number;
  onSwapMeal: (dayIndex: number, slot: Exclude<MealSlot, 'colacion'>) => void;
  onRegeneratePlanWithAI: () => void;
  onAddFoodLog: (entry: LoggedFoodEntry) => void;
  onRemoveFoodLog: (id: string) => void;
}

const SLOT_LABELS: Record<MealSlot, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  merienda: 'Merienda',
  cena: 'Cena',
  colacion: 'Colación / Extra',
};

export const NutritionView: React.FC<NutritionViewProps> = ({
  macros,
  mealPlan,
  foodLogs,
  aiSettings,
  aiLoading,
  openLoggerSignal,
  onSwapMeal,
  onRegeneratePlanWithAI,
  onAddFoodLog,
  onRemoveFoodLog,
}) => {
  const [subTab, setSubTab] = useState<'diario' | 'plan'>('diario');
  const [selectedDayIdx, setSelectedDayIdx] = useState(() => {
    const jsDay = new Date().getDay(); // 0 Sun..6 Sat
    return jsDay === 0 ? 6 : jsDay - 1;
  });
  const [recipeModal, setRecipeModal] = useState<Recipe | null>(null);
  const [showFoodLogger, setShowFoodLogger] = useState(false);

  // Sync external signal from Dashboard "+ Cargar comida"
  React.useEffect(() => {
    if (openLoggerSignal && openLoggerSignal > 0) {
      setSubTab('diario');
      setShowFoodLogger(true);
    }
  }, [openLoggerSignal]);

  // Food logger modal state
  const [foodSearch, setFoodSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState<ArgentineFoodItem>(ARGENTINE_FOODS[0]);
  const [unitMode, setUnitMode] = useState<'gramos' | 'unidades'>('gramos');
  const [amount, setAmount] = useState<number>(150);
  const [cookingMethod, setCookingMethod] = useState<CookingMethod>(ARGENTINE_FOODS[0].defaultCooking);
  const [mealSlot, setMealSlot] = useState<MealSlot>('almuerzo');

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayLogs = useMemo(
    () => foodLogs.filter((l) => l.date === todayStr),
    [foodLogs, todayStr]
  );

  const consumed = useMemo(
    () =>
      todayLogs.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          protein: Math.round((acc.protein + item.protein) * 10) / 10,
          carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
          fats: Math.round((acc.fats + item.fats) * 10) / 10,
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
      ),
    [todayLogs]
  );

  const filteredFoods = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    if (!q) return ARGENTINE_FOODS;
    return ARGENTINE_FOODS.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    );
  }, [foodSearch]);

  const liveCalc = useMemo(
    () => calculateFoodMacros(selectedFood, Math.max(0, Number(amount) || 0), unitMode, cookingMethod),
    [selectedFood, amount, unitMode, cookingMethod]
  );

  const handleSelectFood = (food: ArgentineFoodItem) => {
    setSelectedFood(food);
    setCookingMethod(food.defaultCooking);
    if (unitMode === 'unidades' && food.unitGrams) {
      setAmount(1);
    } else {
      setUnitMode('gramos');
      setAmount(150);
    }
  };

  const handleSaveFoodEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount) || 0;
    if (numericAmount <= 0) return;

    const unitLabel =
      unitMode === 'unidades' && selectedFood.unitName
        ? selectedFood.unitName
        : 'g';

    onAddFoodLog({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: todayStr,
      mealSlot,
      foodId: selectedFood.id,
      foodName: selectedFood.name,
      amount: numericAmount,
      unitMode,
      unitLabel,
      cookingMethod,
      calories: liveCalc.calories,
      protein: liveCalc.protein,
      carbs: liveCalc.carbs,
      fats: liveCalc.fats,
      createdAt: new Date().toISOString(),
    });
    setShowFoodLogger(false);
  };

  const handleLogPlannedRecipe = (recipe: Recipe, slot: Exclude<MealSlot, 'colacion'>) => {
    onAddFoodLog({
      id: `log-recipe-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: todayStr,
      mealSlot: slot,
      foodId: recipe.id,
      foodName: `Plato: ${recipe.name}`,
      amount: 1,
      unitMode: 'unidades',
      unitLabel: 'porción',
      cookingMethod: 'horno',
      calories: recipe.macros.calories,
      protein: recipe.macros.protein,
      carbs: recipe.macros.carbs,
      fats: recipe.macros.fats,
      createdAt: new Date().toISOString(),
    });
  };

  const activeDay = mealPlan.days[selectedDayIdx] || mealPlan.days[0];
  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((val / Math.max(1, target)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div>
          <h1 className="page-title">Nutrición Argentina</h1>
          <p className="page-subtitle">
            Meta diaria: <strong className="mono-num">{macros.calories} kcal</strong> • P {macros.proteinG}g / C {macros.carbsG}g / G {macros.fatsG}g
          </p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="segmented">
        <button
          type="button"
          className={`seg-btn ${subTab === 'diario' ? 'active' : ''}`}
          onClick={() => setSubTab('diario')}
        >
          Registro Diario ({todayLogs.length})
        </button>
        <button
          type="button"
          className={`seg-btn ${subTab === 'plan' ? 'active' : ''}`}
          onClick={() => setSubTab('plan')}
        >
          Menú Semanal (7 días)
        </button>
      </div>

      {/* ==================== TAB: REGISTRO DIARIO ==================== */}
      {subTab === 'diario' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <span className="section-label">Balance de Hoy</span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
                  <span className="mono-num" style={{ fontSize: '1.55rem', fontWeight: 800, color: '#114B3E' }}>
                    {consumed.calories}
                  </span>
                  <span className="mono-num" style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                    / {macros.calories} kcal
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => setShowFoodLogger(true)}
              >
                <Plus size={16} /> Cargar alimento
              </button>
            </div>

            <div className="progress-track" style={{ marginBottom: 14 }}>
              <div
                className={`progress-fill ${consumed.calories > macros.calories + 120 ? 'over' : ''}`}
                style={{ width: `${pct(consumed.calories, macros.calories)}%` }}
              />
            </div>

            <div className="grid-3">
              <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>Proteínas</div>
                <div className="mono-num" style={{ fontWeight: 800, fontSize: '0.96rem', color: '#114B3E' }}>
                  {consumed.protein}g / {macros.proteinG}g
                </div>
                <div className="progress-track" style={{ marginTop: 6, height: 6 }}>
                  <div className="progress-fill" style={{ width: `${pct(consumed.protein, macros.proteinG)}%` }} />
                </div>
              </div>

              <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>Carbos</div>
                <div className="mono-num" style={{ fontWeight: 800, fontSize: '0.96rem', color: '#D95D39' }}>
                  {consumed.carbs}g / {macros.carbsG}g
                </div>
                <div className="progress-track" style={{ marginTop: 6, height: 6 }}>
                  <div className="progress-fill accent" style={{ width: `${pct(consumed.carbs, macros.carbsG)}%` }} />
                </div>
              </div>

              <div style={{ background: 'var(--bg-canvas)', padding: 10, borderRadius: 12 }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>Grasas</div>
                <div className="mono-num" style={{ fontWeight: 800, fontSize: '0.96rem', color: '#b97512' }}>
                  {consumed.fats}g / {macros.fatsG}g
                </div>
                <div className="progress-track" style={{ marginTop: 6, height: 6 }}>
                  <div className="progress-fill" style={{ width: `${pct(consumed.fats, macros.fatsG)}%`, background: '#b97512' }} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Droplets size={14} color="#114B3E" /> Agua sugerida: {macros.waterLiters} L/día
              </span>
              <span>Fibra objetivo: {macros.fiberG} g/día</span>
            </div>
          </div>

          {/* Quick-add from today's menu */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: 8 }}>
              <h2 className="card-title">Atajo: registrar del menú de hoy ({activeDay.dayName})</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(['desayuno', 'almuerzo', 'merienda', 'cena'] as const).map((slot) => {
                const recipe = getRecipeFromPlan(mealPlan, activeDay[slot]);
                const alreadyLogged = todayLogs.some(
                  (l) => l.foodId === recipe.id && l.mealSlot === slot
                );
                return (
                  <div
                    key={slot}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 12,
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                        {SLOT_LABELS[slot]}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{recipe.name}</div>
                      <div className="mono-num" style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>
                        {recipe.macros.calories} kcal • P {recipe.macros.protein}g • C {recipe.macros.carbs}g • G {recipe.macros.fats}g
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${alreadyLogged ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => handleLogPlannedRecipe(recipe, slot)}
                    >
                      {alreadyLogged ? <Check size={14} /> : <Plus size={14} />}
                      {alreadyLogged ? 'Sumar otro' : 'Comí esto'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Logged Items List */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Alimentos cargados hoy</h2>
              <span className="badge badge-neutral">{todayLogs.length} ítems</span>
            </div>

            {todayLogs.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Todavía no cargaste alimentos hoy. Tocá <strong>"+ Cargar alimento"</strong> para registrar peso/unidades y forma de cocción.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {todayLogs.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      paddingBottom: 8,
                      borderBottom: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <span className="badge badge-sage" style={{ fontSize: '0.68rem', marginBottom: 3 }}>
                        {SLOT_LABELS[entry.mealSlot]}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{entry.foodName}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                        {entry.amount} {entry.unitLabel} • {COOKING_METHOD_LABELS[entry.cookingMethod]}
                      </div>
                      <div className="mono-num" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#114B3E', marginTop: 2 }}>
                        {entry.calories} kcal • P {entry.protein}g • C {entry.carbs}g • G {entry.fats}g
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onRemoveFoodLog(entry.id)}
                      aria-label="Eliminar alimento"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ==================== TAB: PLAN SEMANAL ==================== */}
      {subTab === 'plan' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="badge badge-sage">
              Recetas ≤ 20 min • 5-7 ingredientes AR
            </span>
            {aiSettings.provider !== 'offline' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={aiLoading}
                onClick={onRegeneratePlanWithAI}
              >
                <Sparkles size={14} /> {aiLoading ? 'Armando...' : 'Regenerar con IA'}
              </button>
            )}
          </div>

          <div className="scroll-tabs">
            {mealPlan.days.map((d) => (
              <button
                key={d.dayIndex}
                type="button"
                className={`day-tab ${selectedDayIdx === d.dayIndex ? 'active' : ''}`}
                onClick={() => setSelectedDayIdx(d.dayIndex)}
              >
                {d.dayName}
              </button>
            ))}
          </div>

          {(['desayuno', 'almuerzo', 'merienda', 'cena'] as const).map((slot) => {
            const recipe = getRecipeFromPlan(mealPlan, activeDay[slot]);
            return (
              <div key={slot} className="card">
                <div className="card-header" style={{ marginBottom: 6 }}>
                  <span className="badge badge-sage">{SLOT_LABELS[slot]}</span>
                  <span className="badge badge-neutral mono-num">
                    <Clock size={12} /> {recipe.prepMinutes} min
                  </span>
                </div>

                <h3 style={{ margin: '0 0 4px', fontSize: '1.02rem', fontWeight: 800 }}>
                  {recipe.name}
                </h3>
                <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  {recipe.description}
                </p>

                <div
                  className="mono-num"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 10,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    marginBottom: 10,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#114B3E' }}>
                    <Flame size={13} /> {recipe.macros.calories} kcal
                  </span>
                  <span>P: {recipe.macros.protein}g</span>
                  <span>C: {recipe.macros.carbs}g</span>
                  <span>G: {recipe.macros.fats}g</span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setRecipeModal(recipe)}
                  >
                    <BookOpen size={14} /> Ver receta ({recipe.ingredients.length} ing.)
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onSwapMeal(activeDay.dayIndex, slot)}
                  >
                    <ArrowLeftRight size={14} /> Cambiar comida
                  </button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* ==================== MODAL: RECETA ==================== */}
      {recipeModal && (
        <div className="modal-backdrop" onClick={() => setRecipeModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <div>
                <span className="badge badge-sage">{SLOT_LABELS[recipeModal.mealSlot]} • {recipeModal.prepMinutes} min</span>
                <h2 className="card-title" style={{ marginTop: 6 }}>{recipeModal.name}</h2>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRecipeModal(null)}>
                <X size={16} />
              </button>
            </div>

            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: '0.9rem' }}>
                Ingredientes ({recipeModal.ingredients.length})
              </h3>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {recipeModal.ingredients.map((ing, i) => (
                  <li key={i}>
                    <strong>{ing.name}:</strong> {formatQuantityAr(ing.quantity, ing.unit)}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: '0.9rem' }}>Preparación rápida</h3>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {recipeModal.steps.map((st, i) => (
                  <li key={i}>{st}</li>
                ))}
              </ol>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                handleLogPlannedRecipe(recipeModal, recipeModal.mealSlot);
                setRecipeModal(null);
                setSubTab('diario');
              }}
            >
              <Check size={17} /> Registrar este plato en mi consumo de hoy
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODAL: CARGAR ALIMENTO ==================== */}
      {showFoodLogger && (
        <div className="modal-backdrop" onClick={() => setShowFoodLogger(false)}>
          <form className="modal-sheet" onSubmit={handleSaveFoodEntry} onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <div>
                <span className="section-label">Calculadora Nutricional AR</span>
                <h2 className="card-title">Cargar alimento consumido</h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowFoodLogger(false)}
              >
                <X size={16} />
              </button>
            </div>

            {/* Search food */}
            <div className="field-group">
              <label className="field-label" htmlFor="food-search">
                1. Buscá el alimento
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 11, top: 14, color: 'var(--ink-muted)' }}
                />
                <input
                  id="food-search"
                  className="input"
                  style={{ paddingLeft: 34 }}
                  placeholder="Ej: pechuga, nalga, zapallo anco, palta, queso..."
                  value={foodSearch}
                  onChange={(e) => setFoodSearch(e.target.value)}
                />
              </div>

              <div
                style={{
                  maxHeight: 150,
                  overflowY: 'auto',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 10,
                  background: 'var(--bg-canvas)',
                }}
              >
                {filteredFoods.map((food) => {
                  const active = food.id === selectedFood.id;
                  return (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => handleSelectFood(food)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 10px',
                        border: 'none',
                        borderBottom: '1px solid var(--border-hairline)',
                        background: active ? 'var(--bg-sage)' : 'transparent',
                        color: active ? '#114B3E' : 'var(--ink-primary)',
                        fontWeight: active ? 700 : 500,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontFamily: 'inherit',
                      }}
                    >
                      <span>{food.name}</span>
                      <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>{food.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Momento del día */}
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="log-slot">Comida</label>
                <select
                  id="log-slot"
                  className="select"
                  value={mealSlot}
                  onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                >
                  {Object.entries(SLOT_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>{lbl}</option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <span className="field-label">Medida</span>
                <div className="segmented">
                  <button
                    type="button"
                    className={`seg-btn ${unitMode === 'gramos' ? 'active' : ''}`}
                    onClick={() => {
                      setUnitMode('gramos');
                      setAmount(150);
                    }}
                  >
                    Gramos / ml
                  </button>
                  <button
                    type="button"
                    disabled={!selectedFood.unitName}
                    className={`seg-btn ${unitMode === 'unidades' ? 'active' : ''}`}
                    onClick={() => {
                      setUnitMode('unidades');
                      setAmount(1);
                    }}
                  >
                    Unidad
                  </button>
                </div>
              </div>
            </div>

            {/* Cantidad & Forma de cocción */}
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="log-amount">
                  Cantidad ({unitMode === 'unidades' && selectedFood.unitName ? selectedFood.unitName : 'g / ml'})
                </label>
                <input
                  id="log-amount"
                  className="input mono-num"
                  type="number"
                  step="any"
                  min={0.5}
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="log-cooking">
                  Forma de cocción
                </label>
                <select
                  id="log-cooking"
                  className="select"
                  value={cookingMethod}
                  onChange={(e) => setCookingMethod(e.target.value as CookingMethod)}
                >
                  {selectedFood.suitableCooking.map((cm) => (
                    <option key={cm} value={cm}>
                      {COOKING_METHOD_LABELS[cm]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Macro Preview */}
            <div
              style={{
                background: 'var(--bg-sage)',
                borderRadius: 12,
                padding: 12,
                border: '1px solid rgba(17,75,62,0.18)',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#114B3E', marginBottom: 6 }}>
                Cálculo automático ({selectedFood.name} • {COOKING_METHOD_LABELS[cookingMethod]})
              </div>
              <div className="grid-2" style={{ gap: 6 }}>
                <div className="mono-num" style={{ fontSize: '0.9rem', fontWeight: 800 }}>
                  Calorías: {liveCalc.calories} kcal
                </div>
                <div className="mono-num" style={{ fontSize: '0.9rem', fontWeight: 800 }}>
                  Proteínas: {liveCalc.protein} g
                </div>
                <div className="mono-num" style={{ fontSize: '0.86rem' }}>
                  Hidratos: {liveCalc.carbs} g
                </div>
                <div className="mono-num" style={{ fontSize: '0.86rem' }}>
                  Grasas: {liveCalc.fats} g
                </div>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', marginTop: 6 }}>
                Ajustado automáticamente por rendimiento de cocción (equivale a ~{liveCalc.equivalentRawGrams}g en crudo).
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              <Plus size={18} /> Sumar al registro de hoy
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
