import { useLocation } from "react-router-dom";
import { Panel } from "../components/Panel";
import { useStore } from "../store";

const TITLES: Record<string, string> = { "/inbox": "Inbox", "/contact": "Contact", "/cover/review": "Review my cover", "/cover/rebate": "Australian Gov. Rebate", "/cover/student-declaration": "Student declaration", "/cover/cancel-suspend": "Cancel or suspend cover", "/articles": "Latest from CBHS" };

/** Stand-in for screens that have not been built yet, so every link goes somewhere. */
export function Placeholder() {
  const { pathname } = useLocation();
  const { db } = useStore();
  const title = TITLES[pathname] ?? db!.quick_actions.find((a) => a.target_route === pathname)?.label ?? "Coming soon";
  return (
    <Panel back={{ to: "/", label: "Home" }} title={title}>
      <div className="card"><p>This screen is still to be built from the Figma designs.</p></div>
    </Panel>
  );
}
