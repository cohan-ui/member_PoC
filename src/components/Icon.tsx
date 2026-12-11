/**
 * Icons, logo and the CBHS sun, exported from the Figma file (src/assets).
 * File names match `icon_key` in the spreadsheet, so new icons only need dropping into
 * src/assets/icons. A few icons were not in the export and are drawn here as stand-ins.
 */
import logoUrl from "../assets/logo.svg";
import sunUrl from "../assets/claim-sun.svg";

const files = import.meta.glob("../assets/icons/*.svg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const ICONS: Record<string, string> = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url]));

// Not in the asset export yet: stand-ins.
const DRAWN: Record<string, string> = {
  alert: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.5v5.5M12 16v.5",
  declined: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9 9l6 6M15 9l-6 6",
  "check-circle": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.5l2.7 2.7L16 9.5",
  "x-circle": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9 9l6 6M15 9l-6 6",
  download: "M12 4v11M7.5 11 12 15.5 16.5 11M4 15v4h16v-4",
  external: "M13 5h6v6M19 5l-8 8M10 6H5v13h13v-5",
  calendar: "M4 6h16v14H4V6ZM4 10h16M8 3.5V7M16 3.5V7",
  expand: "M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6",
};
// Categories without their own icon in the export borrow the closest one for now.
const ALIAS: Record<string, string> = { psychology: "hearts", back: "chevron", down: "chevron", up: "chevron" };

// Icons still waiting on a proper export. They render with a red marker so they are easy to spot in review.
const TODO = new Set(["alert", "declined", "physio", "massage", "psychology", "check-circle", "x-circle", "download", "external", "calendar", "expand"]);

export function Icon({ name, size = 24, className = "" }: { name: string; size?: number; className?: string }) {
  const key = ALIAS[name] ?? name;
  const cls = `icon ${name === "back" ? "icon--flip" : name === "down" ? "icon--down" : name === "up" ? "icon--up" : ""} ${TODO.has(name) ? "icon--todo" : ""} ${className}`;
  if (ICONS[key]) return <img className={cls} src={ICONS[key]} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className={cls} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={DRAWN[key] ?? "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z"} />
    </svg>
  );
}

/** The CBHS sun on its black disc, used for every "Make a claim" entry point. */
export function Sun({ size = 40 }: { size?: number }) {
  return <img className="icon" src={sunUrl} width={size} height={size} alt="" aria-hidden="true" />;
}

export function Logo() {
  return <img className="logo" src={logoUrl} width={283} height={33} alt="CBHS Health Fund, health cover for the CommBank family" />;
}
