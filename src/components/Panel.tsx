import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { Icon } from "./Icon";

export interface PanelTab { to: string; label: string }

/**
 * Full-height grey panel used by every screen below the home screen:
 * back link (or inline title) and close button, optional segmented tabs, title, then cards.
 */
export function Panel({ back, title, inlineTitle, tabs, closeTo = "/", children }: { back?: { to: string; label: string }; title?: string; inlineTitle?: string; tabs?: PanelTab[]; closeTo?: string; children: ReactNode }) {
  return (
    <div className="panel-page">
      <main className="panel">
        <div className="panel__top">
          {back ? <Link to={back.to} className="back"><Icon name="back" size={20} />{back.label}</Link> : <h1 className="panel__title panel__title--inline">{inlineTitle}</h1>}
          <Link to={closeTo} className="icon-btn" aria-label="Close"><Icon name="close" size={20} /></Link>
        </div>
        {tabs && <Segmented tabs={tabs} />}
        {title && <><h1 className="panel__title">{title}</h1><hr className="rule" /></>}
        <div className="panel__body">{children}</div>
      </main>
    </div>
  );
}

export function Segmented({ tabs }: { tabs: PanelTab[] }) {
  return (
    <nav className="segmented" aria-label="Sections">
      {tabs.map((t) => <NavLink key={t.to} to={t.to} end replace className="segmented__item">{t.label}</NavLink>)}
    </nav>
  );
}

/** Segmented control that switches content in place rather than navigating. */
export function SegmentedButtons<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange(v: T): void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} className={o.value === value ? "segmented__item active" : "segmented__item"} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="kv"><span>{label}</span><strong>{children}</strong></div>;
}

export function NavRow({ to, children, icon = "chevron" }: { to: string; children: ReactNode; icon?: string }) {
  return <Link to={to} className="navrow"><span>{children}</span><Icon name={icon} size={28} /></Link>;
}
