import type { Alert, Claim, Db, ExtrasLimit, MarketingMessage, Member } from "./types";

const DAY = 86_400_000;
const d = (iso: string) => new Date(iso.length === 10 ? iso + "T00:00:00" : iso);

/** "Today" for the prototype: settings.demo_today if set, else the real date. */
export function getToday(db: Db): Date {
  const v = db.settings.find((s) => s.key === "demo_today")?.value;
  if (v) { const t = d(String(v)); if (!isNaN(t.getTime())) return t; }
  return new Date();
}
export function settingNumber(db: Db, key: string, fallback: number): number {
  const n = Number(db.settings.find((s) => s.key === key)?.value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function greeting(now: Date): string {
  const h = now.getHours();
  return h < 12 ? "Good morning," : h < 18 ? "Good afternoon," : "Good evening,";
}

export const remaining = (l: ExtrasLimit) => Math.max(0, l.annual_limit - l.used_amount);

/** A member's limits for the benefit period containing `today` (or their latest period). */
export function currentLimits(db: Db, memberId: string, today: Date): ExtrasLimit[] {
  const mine = db.extras_limits.filter((l) => l.member_id === memberId);
  const current = mine.filter((l) => d(l.period_start) <= today && today <= new Date(d(l.period_end).getTime() + DAY - 1));
  if (current.length) return current;
  const latest = mine.reduce((m, l) => (l.period_end > m ? l.period_end : m), "");
  return mine.filter((l) => l.period_end === latest);
}

/**
 * Which extras show on the home card.
 * Default: most used first (by share of limit used).
 * Within `reminderDays` of the reset date: half the slots go to untouched categories with the
 * most credit left (waiting periods excluded), so members see what they still have to use.
 */
export function selectHomeExtras(limits: ExtrasLimit[], today: Date, count: 2 | 4, reminderDays: number): ExtrasLimit[] {
  const pctUsed = (l: ExtrasLimit) => (l.annual_limit ? l.used_amount / l.annual_limit : 0);
  const byMostUsed = [...limits].sort((a, b) => pctUsed(b) - pctUsed(a) || b.used_amount - a.used_amount || a.service_category.localeCompare(b.service_category));
  if (!limits.length) return [];
  const daysLeft = Math.ceil((d(limits[0].period_end).getTime() + DAY - today.getTime()) / DAY);
  const inWindow = daysLeft >= 0 && daysLeft <= reminderDays;
  if (!inWindow) return byMostUsed.slice(0, count);

  const waiting = (l: ExtrasLimit) => !!l.waiting_period_ends && d(l.waiting_period_ends) > today;
  const used = byMostUsed.filter((l) => l.used_amount > 0);
  const untouched = limits.filter((l) => l.used_amount === 0 && !waiting(l)).sort((a, b) => b.annual_limit - a.annual_limit || a.service_category.localeCompare(b.service_category));
  const half = count / 2;
  const picked = [...used.slice(0, half), ...untouched.slice(0, half)];
  for (const l of byMostUsed) { if (picked.length >= count) break; if (!picked.includes(l)) picked.push(l); }
  return picked.slice(0, count);
}

function audienceMatches(audience: string, member: Member): boolean {
  if (!audience || audience === "all") return true;
  if (audience === "primary_adult") return member.role === "Primary adult";
  return audience === member.policy_id || audience === member.member_id;
}
const dismissed = (db: Db, member: Member, type: string, id: string) =>
  db.dismissals.some((x) => x.member_id === member.member_id && x.item_type === type && x.item_id === id);

export function activeAlerts(db: Db, member: Member, now: Date): Alert[] {
  return db.alerts.filter((a) => a.is_active && d(a.start_at) <= now && now <= d(a.end_at) && audienceMatches(a.audience, member) && !dismissed(db, member, "alert", a.alert_id));
}
export function activeMessages(db: Db, member: Member, today: Date): MarketingMessage[] {
  return db.marketing_messages
    .filter((m) => m.is_active && d(m.start_date) <= today && today <= new Date(d(m.end_date).getTime() + DAY - 1) && audienceMatches(m.audience, member) && !dismissed(db, member, "marketing_message", m.message_id))
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 4);
}
export function recentClaims(db: Db, member: Member, n = 2): Claim[] {
  return db.claims.filter((c) => c.member_id === member.member_id).sort((a, b) => b.lodged_date.localeCompare(a.lodged_date)).slice(0, n);
}
export const unreadCount = (db: Db, member: Member) => db.inbox_messages.filter((m) => m.member_id === member.member_id && !m.is_read).length;

export const money = (n: number) => "$" + n.toLocaleString("en-AU", { maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 });
export const shortDate = (iso: string) => { const [y, m, dd] = iso.slice(0, 10).split("-"); return `${dd}/${m}/${y}`; };

export const money2 = (n: number | null | undefined) => (n == null ? "—" : "$" + n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const fullName = (m: Member | undefined) => (m ? `${m.preferred_name} ${m.last_name}` : "—");
export const longDate = (iso: string) => d(iso).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
export const policyMembers = (db: Db, policyId: string) => db.members.filter((m) => m.policy_id === policyId);
export const policyClaims = (db: Db, policyId: string) => db.claims.filter((c) => c.policy_id === policyId).sort((a, b) => b.lodged_date.localeCompare(a.lodged_date));
/** "February" for the current year, "December 2023" otherwise. */
export function monthLabel(iso: string, today: Date): string {
  const dt = d(iso);
  const month = dt.toLocaleDateString("en-AU", { month: "long" });
  return dt.getFullYear() === today.getFullYear() ? month : `${month} ${dt.getFullYear()}`;
}
export const claimDateLine = (c: Claim) => (c.processed_date ? { label: "Claim processed", date: c.processed_date } : { label: "Claim lodged", date: c.lodged_date });
