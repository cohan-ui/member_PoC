/**
 * Data access. All reads and writes to the dummy-data spreadsheet go through here,
 * so the store can change without touching any screen.
 *
 * - VITE_SHEET_API_URL set: talks to the Google Apps Script web app in /apps-script.
 * - Not set: uses the bundled seed (generated from data/cbhs-dummy-data.xlsx) and keeps
 *   changes in this browser only.
 */
import seed from "./seed.json";
import type { Db, TabName } from "./types";

const API_URL = (import.meta.env.VITE_SHEET_API_URL as string | undefined)?.trim();
const LOCAL_KEY = "cbhs-poc-local-db-v3";

export const isLive = Boolean(API_URL);

/** Sheets returns "" for empty cells; the app uses null. */
function normalise(db: Db): Db {
  for (const tab of Object.keys(db) as TabName[]) {
    for (const row of db[tab] as unknown as Record<string, unknown>[]) {
      for (const k of Object.keys(row)) if (row[k] === "") row[k] = null;
    }
  }
  return db;
}

function readLocal(): Db {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return { ...(structuredClone(seed) as unknown as Db), ...(JSON.parse(raw) as Db) };
  } catch { /* storage unavailable: fall through to seed */ }
  return structuredClone(seed) as unknown as Db;
}
function writeLocal(db: Db) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(db)); } catch { /* ignore */ }
}

/** Bundled data, used when the spreadsheet cannot be reached. */
export const loadLocalDb = (): Db => normalise(readLocal());

export async function loadDb(): Promise<Db> {
  if (!API_URL) return normalise(readLocal());
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`Could not load data (${res.status})`);
  const body = await res.json();
  if (body.error) throw new Error(body.error);
  // Tabs the sheet does not have yet (older import) fall back to the bundled copy, so new screens still work.
  return normalise({ ...(structuredClone(seed) as unknown as Db), ...(body as Db) });
}

async function post(payload: object) {
  // text/plain keeps this a "simple" request, which Apps Script web apps need (no CORS preflight).
  const res = await fetch(API_URL!, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(body.error || `Write failed (${res.status})`);
}

export async function appendRow<T extends TabName>(tab: T, row: Db[T][number]): Promise<void> {
  if (API_URL) return post({ action: "append", tab, row });
  const db = readLocal();
  (db[tab] as unknown[]).push(row);
  writeLocal(db);
}

export async function updateRow<T extends TabName>(tab: T, idField: keyof Db[T][number] & string, id: string, patch: Partial<Db[T][number]>): Promise<void> {
  if (API_URL) return post({ action: "update", tab, idField, id, patch });
  const db = readLocal();
  const row = (db[tab] as unknown as Record<string, unknown>[]).find((r) => r[idField] === id);
  if (row) Object.assign(row, patch);
  writeLocal(db);
}

export function resetLocalData() {
  try { localStorage.removeItem(LOCAL_KEY); } catch { /* ignore */ }
}
