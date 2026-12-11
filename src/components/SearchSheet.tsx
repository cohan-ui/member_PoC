import { useMemo, useState } from "react";
import { useStore } from "../store";
import type { Article, QuickAction } from "../data/types";
import { ActionList, ClaimButton } from "./ActionList";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

const bySort = (a: QuickAction, b: QuickAction) => a.sort_order - b.sort_order;

export function SearchSheet({ open, onClose, onOpenArticle }: { open: boolean; onClose(): void; onOpenArticle(a: Article): void }) {
  const { db } = useStore();
  const [q, setQ] = useState("");
  const close = () => { setQ(""); onClose(); };

  const actions = useMemo(() => db!.quick_actions.filter((a) => a.show_in !== "menu").sort(bySort), [db]);
  const term = q.trim().toLowerCase();

  // A keyword matches when any word in the label or keyword list starts with what was typed.
  const matches = useMemo(() => {
    if (!term) return [];
    const hit = (text: string) => text.toLowerCase().split(/[\s,]+/).some((w) => w.startsWith(term)) || text.toLowerCase().includes(term);
    const seen = new Set<string>();
    return db!.quick_actions.filter((a) => a.target_route !== "/logout" && (hit(a.label) || hit(a.keywords))).sort(bySort)
      .filter((a) => (seen.has(a.target_route) ? false : (seen.add(a.target_route), true)));
  }, [db, term]);
  const articles = useMemo(() => (term.length < 3 ? [] : db!.articles.filter((a) => a.is_active && (a.title + " " + a.summary + " " + a.tag).toLowerCase().includes(term))), [db, term]);

  return (
    <Sheet open={open} onClose={close} label="Search" title="I’d like to...">
      <label className="search search--input">
        <Icon name="search" size={22} />
        <span className="sr-only">Key word search</span>
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Key word search..." autoComplete="off" enterKeyHint="search" />
      </label>

      {!term ? (
        <>
          <ClaimButton onNavigate={close} />
          <ActionList heading="Quick actions" actions={actions.filter((a) => a.group_name === "Quick actions")} onNavigate={close} />
          {actions.filter((a) => a.group_name === "Support").map((a) => <ActionList key={a.action_id} actions={[a]} onNavigate={close} />)}
        </>
      ) : (
        <div aria-live="polite">
          <ActionList heading="Quick actions" actions={matches} onNavigate={close} />
          {articles.length > 0 && (
            <section className="group">
              <h3 className="group__label">Articles</h3>
              <ul className="list">
                {articles.map((a) => (
                  <li key={a.article_id}>
                    <button className="list__row" onClick={() => { close(); onOpenArticle(a); }}>
                      <Icon name="tax" /><span className="list__label">{a.title}</span><Icon name="chevron" size={20} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!matches.length && !articles.length && <p className="empty">Nothing matches “{q.trim()}”. Try another word, or chat with us online.</p>}
        </div>
      )}
    </Sheet>
  );
}
