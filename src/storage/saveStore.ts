/**
 * Where saves live. The game only talks to this interface, so a sync store
 * (e.g. a server that merges per case by updatedAt) can plug in later.
 */
import type { CaseSave } from '../engine/types';

export interface SaveStore {
  get(caseId: string): Promise<CaseSave | undefined>;
  put(save: CaseSave): Promise<void>;
  list(): Promise<CaseSave[]>;
  remove(caseId: string): Promise<void>;
}

export class MemoryStore implements SaveStore {
  private m = new Map<string, CaseSave>();
  async get(id: string) {
    const s = this.m.get(id);
    return s && structuredClone(s);
  }
  async put(s: CaseSave) {
    this.m.set(s.caseId, structuredClone(s));
  }
  async list() {
    return [...this.m.values()].map((s) => structuredClone(s));
  }
  async remove(id: string) {
    this.m.delete(id);
  }
}

const LS_PREFIX = 'dce.save.';

export class LocalStorageStore implements SaveStore {
  async get(id: string) {
    const t = localStorage.getItem(LS_PREFIX + id);
    return t ? (JSON.parse(t) as CaseSave) : undefined;
  }
  async put(s: CaseSave) {
    localStorage.setItem(LS_PREFIX + s.caseId, JSON.stringify(s));
  }
  async list() {
    const out: CaseSave[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(LS_PREFIX)) out.push(JSON.parse(localStorage.getItem(k)!));
    }
    return out;
  }
  async remove(id: string) {
    localStorage.removeItem(LS_PREFIX + id);
  }
}

export class IndexedDBStore implements SaveStore {
  private db: Promise<IDBDatabase>;
  constructor(name = 'detective-case-engine') {
    this.db = new Promise((resolve, reject) => {
      const req = indexedDB.open(name, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('saves', { keyPath: 'caseId' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  private async tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.db;
    return new Promise((resolve, reject) => {
      const req = fn(db.transaction('saves', mode).objectStore('saves'));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  get(id: string) {
    return this.tx<CaseSave | undefined>('readonly', (s) => s.get(id));
  }
  async put(save: CaseSave) {
    await this.tx('readwrite', (s) => s.put(save));
  }
  list() {
    return this.tx<CaseSave[]>('readonly', (s) => s.getAll());
  }
  async remove(id: string) {
    await this.tx('readwrite', (s) => s.delete(id));
  }
}

/** IndexedDB where it works (private modes can block it), then localStorage, then memory. */
export async function createStore(): Promise<SaveStore> {
  try {
    const s = new IndexedDBStore();
    await s.list();
    return s;
  } catch {
    try {
      localStorage.setItem('dce.probe', '1');
      localStorage.removeItem('dce.probe');
      return new LocalStorageStore();
    } catch {
      return new MemoryStore();
    }
  }
}

/** Upgrades older saves. Add a step here whenever CaseSave's shape changes. */
export function migrate(raw: any): CaseSave | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  // Schema 1 (engine v1, puzzles and pieces) can't be followed: those cases start fresh.
  if (raw.schema === 2) return { ...raw, cutscenes: Array.isArray(raw.cutscenes) ? raw.cutscenes : [] } as CaseSave;
  return undefined;
}
