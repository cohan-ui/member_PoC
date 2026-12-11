import { Link } from "react-router-dom";
import { fullName, money2, shortDate } from "../data/selectors";
import type { Claim } from "../data/types";
import { useStore } from "../store";
import { Icon } from "./Icon";
import { Row } from "./Panel";

export const STATUS_ICON: Record<Claim["status"], string> = { Processing: "clock", Paid: "paid", Declined: "declined", "More info needed": "alert" };

export function Status({ status }: { status: Claim["status"] }) {
  return <span className="status"><Icon name={STATUS_ICON[status]} />{status}</span>;
}

/** Claim card used in claims history and on the extras category screen. */
export function ClaimCard({ claim }: { claim: Claim }) {
  const { db } = useStore();
  return (
    <Link to={`/claims/${claim.claim_id}`} className="card claimcard">
      <span className="claimcard__head"><strong>{claim.claim_type}</strong><span className="muted">{shortDate(claim.lodged_date)}</span><Icon name="chevron" size={28} /></span>
      <Row label="Status"><Status status={claim.status} /></Row>
      <Row label="Member(s)">{fullName(db!.members.find((m) => m.member_id === claim.member_id))}</Row>
      <Row label="Provider charge">{money2(claim.amount_charged)}</Row>
      {claim.benefit_paid != null && <Row label="Benefit paid">{money2(claim.benefit_paid)}</Row>}
    </Link>
  );
}
