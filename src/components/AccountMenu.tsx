import { useStore } from "../store";
import { ActionList, ClaimButton } from "./ActionList";
import { Sheet } from "./Sheet";

const GROUPS = ["Quick actions", "Profile details", "Contact"];

export function AccountMenu({ open, onClose }: { open: boolean; onClose(): void }) {
  const { db, member, signOut } = useStore();
  const policy = db!.policies.find((p) => p.policy_id === member!.policy_id);
  const actions = db!.quick_actions.filter((a) => a.show_in !== "search").sort((a, b) => a.sort_order - b.sort_order);
  return (
    <Sheet open={open} onClose={onClose} label="Account menu" title={<>Account <span className="sheet__meta">#{policy?.membership_number}</span></>}>
      <hr className="rule" />
      <ClaimButton onNavigate={onClose} />
      {GROUPS.map((g) => <ActionList key={g} heading={g} actions={actions.filter((a) => a.group_name === g)} onNavigate={onClose} onLogout={() => { onClose(); signOut(); }} />)}
    </Sheet>
  );
}
