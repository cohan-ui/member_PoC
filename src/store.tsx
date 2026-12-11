import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { appendRow, loadDb, loadLocalDb } from "./data/api";
import type { Claim, ClaimItem, Db, Dismissal, Member } from "./data/types";

interface Store {
  db: Db | null;
  member: Member | null;
  error: string | null;
  signIn(email: string, password: string): boolean;
  signOut(): void;
  dismiss(type: Dismissal["item_type"], id: string): void;
  addClaim(claim: Claim, items: ClaimItem[]): void;
}
const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);

const SESSION_KEY = "cbhs-poc-member";
const getSession = () => { try { return sessionStorage.getItem(SESSION_KEY); } catch { return null; } };
const setSession = (id: string | null) => { try { id ? sessionStorage.setItem(SESSION_KEY, id) : sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Db | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [memberId, setMemberId] = useState<string | null>(getSession);

  useEffect(() => {
    loadDb().then(setDb).catch(() => {
      // Keep the prototype usable if the sheet is unreachable, and say so.
      setDb(loadLocalDb());
      setError("Couldn’t reach the Google Sheet. Showing built-in sample data.");
    });
  }, []);

  const member = useMemo(() => db?.members.find((m) => m.member_id === memberId) ?? null, [db, memberId]);

  const signIn = useCallback((email: string, password: string) => {
    const m = db?.members.find((x) => x.can_login && x.login_email?.toLowerCase() === email.trim().toLowerCase() && x.demo_password === password);
    if (!m) return false;
    setSession(m.member_id); setMemberId(m.member_id);
    return true;
  }, [db]);

  const signOut = useCallback(() => { setSession(null); setMemberId(null); }, []);

  const dismiss = useCallback((item_type: Dismissal["item_type"], item_id: string) => {
    if (!member) return;
    const row: Dismissal = { dismissal_id: "D" + Date.now(), member_id: member.member_id, item_type, item_id, dismissed_at: new Date().toISOString().slice(0, 16) };
    // Update the screen straight away, then write the row to the spreadsheet.
    setDb((d) => (d ? { ...d, dismissals: [...d.dismissals, row] } : d));
    appendRow("dismissals", row).catch((e) => setError("Could not save to the spreadsheet: " + String(e.message ?? e)));
  }, [member]);

  const addClaim = useCallback((claim: Claim, items: ClaimItem[]) => {
    setDb((d) => (d ? { ...d, claims: [...d.claims, claim], claim_items: [...d.claim_items, ...items] } : d));
    (async () => {
      await appendRow("claims", claim);
      for (const item of items) await appendRow("claim_items", item);
    })().catch((e) => setError("Could not save the claim to the spreadsheet: " + String(e.message ?? e)));
  }, []);

  return <Ctx.Provider value={{ db, member, error, signIn, signOut, dismiss, addClaim }}>{children}</Ctx.Provider>;
}
