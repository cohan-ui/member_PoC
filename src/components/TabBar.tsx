import { NavLink } from "react-router-dom";
import { unreadCount } from "../data/selectors";
import { useStore } from "../store";
import { Icon, Sun } from "./Icon";

export function TabBar() {
  const { db, member } = useStore();
  const unread = unreadCount(db!, member!);
  const tab = (to: string, icon: string, label: string, badge?: number) => (
    <NavLink to={to} end className="tab">
      <span className="tab__icon"><Icon name={icon} size={28} />{!!badge && <span className="tab__badge" aria-hidden="true">{badge}</span>}</span>
      <span>{label}{!!badge && <span className="sr-only">, {badge} unread</span>}</span>
    </NavLink>
  );
  return (
    <nav className="tabbar" aria-label="Main">
      {tab("/", "home", "Home")}
      {tab("/cover", "shield", "Cover")}
      <NavLink to="/claim" className="tab tab--claim"><span className="tab__sun"><Sun size={80} /></span><span>Claim</span></NavLink>
      {tab("/inbox", "inbox", "Inbox", unread)}
      {tab("/contact", "chat", "Contact")}
    </nav>
  );
}
