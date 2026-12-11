import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

/** Bottom sheet used for search, the account menu and articles. */
export function Sheet({ open, onClose, label, title, children }: { open: boolean; onClose(): void; label: string; title?: ReactNode; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    document.documentElement.classList.add("is-locked");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("is-locked");
      window.removeEventListener("keydown", onKey);
      (lastFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => { if (open && !document.querySelector(".sheet [autofocus]")) closeRef.current?.focus(); }, [open]);

  if (!open) return null;
  return (
    <div className="sheet-layer">
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet-peek" aria-hidden="true" />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div className="sheet__head">
          <div className="sheet__title">{title}</div>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
        </div>
        <div className="sheet__body">{children}</div>
      </div>
    </div>
  );
}
