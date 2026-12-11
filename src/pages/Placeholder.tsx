import { Link, useLocation } from "react-router-dom";
import { Icon, Logo } from "../components/Icon";
import { TabBar } from "../components/TabBar";
import { useStore } from "../store";

const TAB_TITLES: Record<string, string> = { "/cover": "Cover", "/claim": "Make a claim", "/inbox": "Inbox", "/contact": "Contact" };

/** Stand-in for screens that have not been built yet, so every link on the home screen goes somewhere. */
export function Placeholder() {
  const { pathname } = useLocation();
  const { db } = useStore();
  const title = TAB_TITLES[pathname] ?? db!.quick_actions.find((a) => a.target_route === pathname)?.label ?? "Page";
  return (
    <div className="page">
      <header className="page__bar"><Logo /></header>
      <main className="page__main">
        <Link to="/" className="back"><Icon name="back" size={20} /> Home</Link>
        <h1>{title}</h1>
        <p className="muted">This screen is next in line to be built from the Figma designs.</p>
      </main>
      <TabBar />
    </div>
  );
}
