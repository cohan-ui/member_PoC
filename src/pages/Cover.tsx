import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ClaimCard } from "../components/ClaimCard";
import { Icon } from "../components/Icon";
import { NavRow, Panel, SegmentedButtons } from "../components/Panel";
import { currentLimits, fullName, getToday, longDate, money, money2, policyClaims, policyMembers, remaining } from "../data/selectors";
import type { ExtrasLimit } from "../data/types";
import { useStore } from "../store";

const TABS = [{ to: "/cover", label: "Cover" }, { to: "/extras", label: "Extras usage" }];

export function CoverDetails() {
  const { db, member } = useStore();
  const policy = db!.policies.find((p) => p.policy_id === member!.policy_id)!;
  const members = policyMembers(db!, policy.policy_id);
  const holder = members.find((m) => m.role === "Primary adult");
  return (
    <Panel back={{ to: "/", label: "Account" }} tabs={TABS} title="Cover details">
      <div className="card card--list">
        <Link to="/cover/hospital" className="product"><Icon name="hospital" size={32} /><span><strong>{policy.hospital_product}</strong><span>{money(policy.hospital_excess)} Excess</span></span><Icon name="chevron" size={28} /></Link>
        <Link to="/cover/extras-cover" className="product"><Icon name="extras" size={32} /><span><strong>{policy.extras_product}</strong><span>{policy.extras_cover_type ?? "Extras cover"}</span></span><Icon name="chevron" size={28} /></Link>
      </div>
      <div className="card">
        <dl className="facts">
          <div><dt>Policy holder</dt><dd>{fullName(holder)}</dd></div>
          <div><dt>Who’s covered ({members.length})</dt>{members.map((m, i) => <dd key={m.member_id}>{String(i + 1).padStart(2, "0")} {m.preferred_name}</dd>)}</div>
          <div><dt>Member number</dt><dd>{member!.member_number ?? "—"}</dd></div>
          <div><dt>Policy number</dt><dd>{policy.membership_number}</dd></div>
        </dl>
        <dl className="facts">
          <div><dt>Date covered till</dt><dd>{longDate(policy.paid_to_date)}</dd></div>
          <div><dt>Next payment</dt><dd>{longDate(policy.next_payment_date)}</dd></div>
          <div><dt>Next payment amount</dt><dd>{money2(policy.premium_amount)}</dd></div>
          <div><dt>Payment frequency</dt><dd>{policy.premium_frequency}</dd></div>
        </dl>
        <dl className="facts"><div><dt>Member since</dt><dd>{longDate(policy.policy_start_date)}</dd></div></dl>
        <NavRow to="/cover/review" icon="external">Review my cover</NavRow>
        <NavRow to="/cover/rebate">Australian Gov. Rebate</NavRow>
        <NavRow to="/cover/student-declaration">Student declaration</NavRow>
        <NavRow to="/cover/cancel-suspend">Cancel or suspend cover</NavRow>
      </div>
    </Panel>
  );
}

export function LimitCard({ limit }: { limit: ExtrasLimit }) {
  const left = remaining(limit);
  return (
    <Link to={`/extras/${limit.limit_id}`} className="card limit">
      <span className="limit__head"><Icon name={limit.icon_key} size={32} /><strong>{limit.service_category}</strong><Icon name="chevron" size={28} /></span>
      <span className="limit__amount">{money(left)}</span>
      <span className="bar" aria-hidden="true"><span className={limit.used_amount > 0 ? "bar__fill" : "bar__fill bar__fill--full"} style={{ width: `${limit.annual_limit ? (left / limit.annual_limit) * 100 : 0}%` }} /></span>
      <span className="tile__cap">Left of {money(limit.annual_limit)}</span>
    </Link>
  );
}

export function ExtrasUsage() {
  const { db, member } = useStore();
  const members = policyMembers(db!, member!.policy_id);
  const [who, setWho] = useState(member!.member_id);
  const today = getToday(db!);
  const limits = currentLimits(db!, who, today).sort((a, b) => b.used_amount / b.annual_limit - a.used_amount / a.annual_limit || a.service_category.localeCompare(b.service_category));
  return (
    <Panel back={{ to: "/", label: "Account" }} tabs={TABS} title="Extras usage">
      <label className="group__label" htmlFor="member-select">Member select</label>
      <div className="select">
        <Icon name="user" size={32} />
        <select id="member-select" value={who} onChange={(e) => setWho(e.target.value)}>
          {members.map((m) => <option key={m.member_id} value={m.member_id}>{fullName(m)}</option>)}
        </select>
        <Icon name="down" size={24} />
      </div>
      {limits.length === 0 && <p className="empty">No extras limits are recorded for this member.</p>}
      {limits.map((l) => <LimitCard key={l.limit_id} limit={l} />)}
    </Panel>
  );
}

export function ExtrasCategory() {
  const { id } = useParams();
  const { db } = useStore();
  const [showClaims, setShowClaims] = useState(false);
  const limit = db!.extras_limits.find((l) => l.limit_id === id);
  if (!limit) return <Panel back={{ to: "/extras", label: "Extra usage" }} title="Not found"><p className="empty">That extras category could not be found.</p></Panel>;
  const info = db!.service_categories.find((c) => c.service_category === limit.service_category);
  const claims = policyClaims(db!, limit.policy_id).filter((c) => c.member_id === limit.member_id && c.service_category === limit.service_category);
  const waiting = limit.waiting_period_ends && new Date(limit.waiting_period_ends) > getToday(db!);
  return (
    <Panel back={{ to: "/extras", label: "Extra usage" }} title={limit.service_category}>
      <div className="card">
        <p>{info?.description ?? "Details for this category will be added with the content for this screen."}</p>
        <p className="muted">{money(remaining(limit))} left of {money(limit.annual_limit)} for {fullName(db!.members.find((m) => m.member_id === limit.member_id))}, until {longDate(limit.period_end)}.{waiting ? ` Waiting period ends ${longDate(limit.waiting_period_ends!)}.` : ""}</p>
        {!showClaims && <button className="navrow" onClick={() => setShowClaims(true)}><span>View recent claims</span><Icon name="chevron" size={28} /></button>}
      </div>
      {showClaims && (
        <section>
          <h2 className="group__label">Recent claims</h2>
          {claims.length === 0 && <p className="empty">No claims in this category yet.</p>}
          {claims.map((c) => <ClaimCard key={c.claim_id} claim={c} />)}
        </section>
      )}
    </Panel>
  );
}

const EXPLAINED = {
  hospital: ["What we pay for", "What we don’t pay for", "What we don’t fully cover", "Understanding waiting periods", "FAQs"],
  extras: ["Understanding Extras waiting periods", "FAQs"],
};

export function ProductDetails({ type }: { type: "hospital" | "extras" }) {
  const { db, member } = useStore();
  const policy = db!.policies.find((p) => p.policy_id === member!.policy_id)!;
  const product = type === "hospital" ? policy.hospital_product : policy.extras_product;
  const label = type === "hospital" ? "Hospital" : "Extras";
  const [included, setIncluded] = useState<"yes" | "no">("yes");
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const benefits = db!.cover_benefits.filter((b) => b.product_type === type && b.product_name === product && b.is_included === (included === "yes")).sort((a, b) => a.sort_order - b.sort_order);
  const key = benefits.filter((b) => b.is_key);
  const rest = benefits.filter((b) => !b.is_key);
  const docs = db!.documents.filter((d) => d.product_type === type);
  const list = showAll ? [...key, ...rest] : key;
  return (
    <Panel back={{ to: "/cover", label: "Cover details" }} title={product}>
      <SegmentedButtons label="Benefits shown" value={included} onChange={(v) => { setIncluded(v); setOpen(null); setShowAll(false); }} options={[{ value: "yes", label: "What’s included" }, { value: "no", label: "What’s not" }]} />
      <div className="card">
        <h2 className="card__title">{included === "yes" ? `Key ${label} benefits` : `Not included in your ${label} cover`}</h2>
        {list.length === 0 && <p className="muted">Nothing to show here.</p>}
        <ul className="accordion">
          {list.map((b) => {
            const isOpen = open === b.benefit_id;
            return (
              <li key={b.benefit_id}>
                <button className="accordion__head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : b.benefit_id)}>
                  <Icon name={included === "yes" ? "check-circle" : "x-circle"} className={included === "yes" ? "is-success" : "is-danger"} />
                  <span className={isOpen ? "is-open" : ""}>{b.benefit_name}</span>
                  <Icon name={isOpen ? "up" : "down"} size={24} />
                </button>
                {isOpen && <p className="accordion__body">{b.description}</p>}
              </li>
            );
          })}
        </ul>
        {rest.length > 0 && <button className="navrow" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}><span>{showAll ? `Show key ${label} benefits only` : `View all ${label} benefits`}</span><Icon name={showAll ? "up" : "down"} size={24} /></button>}
      </div>
      <div className="card">
        <h2 className="card__title">Policy documents</h2>
        <ul className="docs">
          {docs.map((d) => <li key={d.document_id}><a href={d.file_url ?? "#"} onClick={(e) => { if (!d.file_url) e.preventDefault(); }}>{d.title}</a><Icon name="download" /></li>)}
        </ul>
      </div>
      <section>
        <h2 className="group__label">{label} cover explained</h2>
        <div className="card card--list">{EXPLAINED[type].map((t) => <NavRow key={t} to={`/help/${type}`}>{t}</NavRow>)}</div>
      </section>
    </Panel>
  );
}
