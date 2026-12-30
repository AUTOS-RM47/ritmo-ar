import type { AppState } from '../types/domain';

const DB_NAME = 'ritmo_ar_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'primary_state';
const LS_FALLBACK_KEY = 'ritmo_ar_backup_v1';

export function getDefaultAppState(): AppState {
  const todayStr = new Date().toISOString().slice(0, 10);
  return {
    profile: null,
    macros: null,
    currentBlock: null,
    pastBlocks: [],
    loadHistory: [],
    mealPlan: null,
    foodLogs: [],
    shoppingChecked: {},
    batchStepsDone: {},
    healthConnect: {
      connected: false,
      platformMode: 'pwa_web',
      permissionsGranted: false,
      lastSyncAt: null,
      today: {
        date: todayStr,
        steps: 0,
        activeCalories: 0,
        totalCalories: 0,
        heartRateAvg: 0,
        heartRateResting: 0,
        heartRateMax: 0,
        distanceKm: 0,
        sleepHours: 0,
        workoutsLogged: 0,
      },
      history: [],
    },
    aiSettings: {
      provider: 'offline',
      geminiApiKey: '',
      openaiApiKey: '',
      geminiModel: 'gemini-2.5-flash',
      openaiModel: 'gpt-4o-mini',
    },
  };
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadAppState(): Promise<AppState> {
  const fallback = getDefaultAppState();
  try {
    const db = await openDB();
    const result = await new Promise<AppState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(STATE_KEY);
      getReq.onsuccess = () => resolve(getReq.result as AppState | undefined);
      getReq.onerror = () => reject(getReq.error);
    });
    if (result) {
      return { ...fallback, ...result };
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return { ...fallback, ...parsed };
    }
  } catch {
    // Ignore parse error
  }

  return fallback;
}

export async function saveAppState(state: AppState): Promise<void> {
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Quota fallback ignored if IDB succeeds
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const putReq = store.put(state, STATE_KEY);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    });
  } catch {
    // Already saved to localStorage
  }
}

export function exportStateBackupJson(state: AppState): string {
  return JSON.stringify(
    {
      app: 'RitmoAR',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function parseStateBackupJson(jsonText: string): AppState | null {
  try {
    const parsed = JSON.parse(jsonText);
    const data = parsed?.data ? parsed.data : parsed;
    if (data && typeof data === 'object' && ('profile' in data || 'loadHistory' in data)) {
      return { ...getDefaultAppState(), ...data };
    }
    return null;
  } catch {
    return null;
  }
}
