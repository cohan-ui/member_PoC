import { Link } from "react-router-dom";
import type { QuickAction } from "../data/types";
import { Icon, Sun } from "./Icon";

export function ClaimButton({ onNavigate }: { onNavigate(): void }) {
  return (
    <Link to="/claim" className="claim-btn" onClick={onNavigate}>
      <Sun size={32} /> Make a claim
    </Link>
  );
}

export function ActionList({ heading, actions, onNavigate, onLogout }: { heading?: string; actions: QuickAction[]; onNavigate(): void; onLogout?(): void }) {
  if (!actions.length) return null;
  return (
    <section className="group">
      {heading && <h3 className="group__label">{heading}</h3>}
      <ul className="list">
        {actions.map((a) => {
          const inner = (<><Icon name={a.icon_key} /><span className="list__label">{a.label}</span>{a.target_route !== "/logout" && <Icon name="chevron" size={20} />}</>);
          return (
            <li key={a.action_id}>
              {a.target_route === "/logout"
                ? <button className="list__row list__row--danger" onClick={onLogout}>{inner}</button>
                : <Link className="list__row" to={a.target_route} onClick={onNavigate}>{inner}</Link>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
