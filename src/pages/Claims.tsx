import { useMemo, useState, type ChangeEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ClaimCard, Status } from "../components/ClaimCard";
import { Icon } from "../components/Icon";
import { Panel, Row } from "../components/Panel";
import { claimDateLine, fullName, getToday, money2, monthLabel, policyClaims, shortDate } from "../data/selectors";
import type { Claim, ClaimItem } from "../data/types";
import { useStore } from "../store";

const TABS = [{ to: "/claim", label: "Make a claim" }, { to: "/claims", label: "Claims history" }];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * PROTOTYPE ONLY. A real build would read the receipt (OCR). Here the "scan" returns one of these
 * sample results so the rest of the flow, and the write-back to the sheet, can be shown.
 */
const SAMPLE_SCANS = [
  { category: "Optical", provider: "Eyecare Shop", items: [["Frames (110)", 250], ["Lens coating (322)", 60]] },
  { category: "General Dental", provider: "Harbour Dental Care", items: [["Periodic oral examination (012)", 70], ["Scale and clean (114)", 140]] },
  { category: "Physiotherapy", provider: "Purpose Physiotherapy", items: [["Physiotherapy consultation (505)", 95]] },
] as const;

// The chosen receipt lives here between the upload and review steps.
let draft: { fileName: string; previewUrl: string | null; scan: (typeof SAMPLE_SCANS)[number] } | null = null;

export function MakeAClaim() {
  const { db } = useStore();
  const navigate = useNavigate();
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    draft = { fileName: file.name, previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null, scan: SAMPLE_SCANS[db!.claims.length % SAMPLE_SCANS.length] };
    navigate("/claim/review");
  };
  const option = (icon: string, label: string, accept: string, capture?: boolean) => (
    <li>
      <label className="list__row">
        <Icon name={icon} /><span className="list__label">{label}</span><Icon name="chevron" size={20} />
        <input className="sr-only" type="file" accept={accept} capture={capture ? "environment" : undefined} onChange={onFile} />
      </label>
    </li>
  );
  return (
    <Panel inlineTitle="Make a claim" tabs={TABS}>
      <section>
        <h2 className="group__label">Upload receipt</h2>
        <ul className="list">
          {option("scan", "Scan document", "image/*", true)}
          {option("image", "Select photo", "image/*")}
          {option("folder", "Select from file", "image/*,application/pdf")}
        </ul>
      </section>
    </Panel>
  );
}

export function ReviewDocument() {
  const { db, member, addClaim } = useStore();
  const navigate = useNavigate();
  if (!draft) return <Panel back={{ to: "/claim", label: "Make a claim" }} title="Review document"><p className="empty">Choose a receipt to start a claim.</p></Panel>;
  const { scan, previewUrl, fileName } = draft;
  const today = iso(getToday(db!));
  const total = scan.items.reduce((sum, [, charge]) => sum + charge, 0);

  const submit = () => {
    const id = "C" + Date.now().toString().slice(-7);
    const claim: Claim = { claim_id: id, policy_id: member!.policy_id, member_id: member!.member_id, claim_type: "Extras", service_category: scan.category, provider_name: scan.provider, service_date: today, lodged_date: today, processed_date: null, status: "Processing", amount_charged: total, benefit_paid: null, out_of_pocket: null, paid_to: null, lodged_via: "App", receipt_file: fileName };
    const items: ClaimItem[] = scan.items.map(([item_description, provider_charge], i) => ({ item_id: `${id}-${i + 1}`, claim_id: id, item_description, provider_charge, benefit_paid: null }));
    addClaim(claim, items);
    draft = null;
    navigate(`/claims/${id}?lodged=1`, { replace: true });
  };

  return (
    <Panel back={{ to: "/claim", label: "Cancel" }} title="Review document">
      <div className="card">
        <div className="summary__head"><Icon name="extras" size={32} /><strong>Extras</strong><span className="summary__date">Date<br />{shortDate(today)}</span></div>
        <Row label="Provider charge">{money2(total)}</Row>
      </div>
      <div className="card">
        <div className="summary__head"><strong>{scan.provider}</strong><span className="summary__date">Service date<br />{shortDate(today)}</span></div>
        <Row label="Member(s)">{fullName(member!)}</Row>
        {scan.items.map(([name, charge]) => (
          <div className="item" key={name}><h3>{name}</h3><Row label="Provider charge">{money2(charge)}</Row></div>
        ))}
      </div>
      <section>
        <h2 className="group__label">Upload</h2>
        <div className="upload">{previewUrl ? <img src={previewUrl} alt={`Uploaded receipt ${fileName}`} /> : <span><Icon name="file-heart" size={32} />{fileName}</span>}</div>
        <p className="muted">Prototype: these details are sample data, not read from your upload.</p>
      </section>
      <button className="btn-primary" onClick={submit}>Next</button>
    </Panel>
  );
}

export function ClaimsHistory() {
  const { db, member } = useStore();
  const [q, setQ] = useState("");
  const [recentOnly, setRecentOnly] = useState(false);
  const today = getToday(db!);
  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    const cutoff = iso(new Date(today.getTime() - 90 * 86_400_000));
    const out: { label: string; claims: Claim[] }[] = [];
    for (const c of policyClaims(db!, member!.policy_id)) {
      if (recentOnly && c.lodged_date < cutoff) continue;
      const who = fullName(db!.members.find((m) => m.member_id === c.member_id));
      if (term && !`${c.claim_type} ${c.service_category} ${c.provider_name} ${c.status} ${who}`.toLowerCase().includes(term)) continue;
      const label = monthLabel(c.lodged_date, today);
      const last = out[out.length - 1];
      last && last.label === label ? last.claims.push(c) : out.push({ label, claims: [c] });
    }
    return out;
  }, [db, member, q, recentOnly, today]);

  return (
    <Panel inlineTitle="Claims history" tabs={TABS}>
      <div className="searchrow">
        <label className="search search--input"><Icon name="search" size={22} /><span className="sr-only">Search claims</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search claims" autoComplete="off" /></label>
        <button className={recentOnly ? "round-btn is-on" : "round-btn"} aria-pressed={recentOnly} onClick={() => setRecentOnly(!recentOnly)} aria-label="Show the last 3 months only"><Icon name="calendar" /></button>
      </div>
      <hr className="rule" />
      <div aria-live="polite">
        {groups.length === 0 && <p className="empty">No claims match.</p>}
        {groups.map((g) => (
          <section key={g.label}>
            <h2 className="group__label">{g.label}</h2>
            {g.claims.map((c) => <ClaimCard key={c.claim_id} claim={c} />)}
          </section>
        ))}
      </div>
    </Panel>
  );
}

export function ClaimSummary() {
  const { id } = useParams();
  const { db } = useStore();
  const claim = db!.claims.find((c) => c.claim_id === id);
  if (!claim) return <Panel back={{ to: "/claims", label: "Claims history" }} title="Claim summary"><p className="empty">That claim could not be found.</p></Panel>;
  const items = db!.claim_items.filter((i) => i.claim_id === claim.claim_id);
  const line = claimDateLine(claim);
  const justLodged = window.location.hash.includes("lodged=1");
  return (
    <Panel back={{ to: "/claims", label: "Claims history" }} title="Claim summary">
      {justLodged && <p className="notice" role="status"><Icon name="paid" />Your claim has been lodged. We’ll let you know when it’s processed.</p>}
      <div className="card">
        <div className="summary__head"><Icon name={claim.claim_type === "Hospital" ? "hospital" : "extras"} size={32} /><strong>{claim.claim_type}</strong><span className="summary__date">{line.label}<br />{shortDate(line.date)}</span></div>
        <Row label="Status"><Status status={claim.status} /></Row>
        <Row label="Provider charge">{money2(claim.amount_charged)}</Row>
        {claim.benefit_paid != null && <Row label="Benefit paid">{money2(claim.benefit_paid)}</Row>}
        {claim.out_of_pocket != null && <Row label="Total out of pocket costs">{money2(claim.out_of_pocket)}</Row>}
      </div>
      <div className="card">
        <div className="summary__head"><strong>{claim.provider_name}</strong><span className="summary__date">Service date<br />{shortDate(claim.service_date)}</span></div>
        <Row label="Member(s)">{fullName(db!.members.find((m) => m.member_id === claim.member_id))}</Row>
        {items.map((i) => (
          <div className="item" key={i.item_id}>
            <h3>{i.item_description}</h3>
            <Row label="Provider charge">{money2(i.provider_charge)}</Row>
            {i.benefit_paid != null && <Row label="Benefit paid">{money2(i.benefit_paid)}</Row>}
          </div>
        ))}
      </div>
      {claim.status === "More info needed" && <Link to="/claim" className="btn-primary">Upload more information</Link>}
    </Panel>
  );
}
