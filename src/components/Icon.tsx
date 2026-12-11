/**
 * TEMPORARY icon set. These are simple stand-ins drawn for the proof of concept and are to be
 * replaced with the SVGs exported from the Figma file (two-tone black and yellow). Keys match
 * `icon_key` in the spreadsheet, so swapping the artwork needs no other code change.
 */
const P: Record<string, string> = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  close: "M6 6l12 12M18 6 6 18",
  chevron: "M9 5l7 7-7 7",
  back: "M15 5l-7 7 7 7",
  user: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6.2 18.2a6.5 6.5 0 0 1 11.6 0",
  star: "M12 6.5l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5L12 6.5ZM12 2v1.5M12 20.5V22M2 12h1.5M20.5 12H22M4.9 4.9l1 1M18.1 18.1l1 1M19.1 4.9l-1 1M5.9 18.1l-1 1",
  eye: "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  dental: "M7.5 3.5c-2.4 0-4 1.8-4 4.2 0 2.2.9 3.4 1.4 5.6.5 2.3.6 7.2 2.4 7.2 1.9 0 1.2-5.5 2.9-5.5h3.6c1.7 0 1 5.5 2.9 5.5 1.8 0 1.9-4.9 2.4-7.2.5-2.2 1.4-3.4 1.4-5.6 0-2.4-1.6-4.2-4-4.2-1.8 0-2.7 1-4.5 1s-2.7-1-4.5-1Z",
  dietary: "M4 20c0-9 5-15 16-16-1 11-7 16-16 16ZM4 20l8-8",
  lifestyle: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8.5 14.5a4.2 4.2 0 0 0 7 0M9 9.5v.5M15 9.5v.5",
  physio: "M3 12h4l2.5-6 5 12 2.5-6h4",
  massage: "M4 15c2.5-3 5.5-3 8 0s5.5 3 8 0M4 9c2.5-3 5.5-3 8 0s5.5 3 8 0",
  psychology: "M12 3a7 7 0 0 0-4 12.7V20h8v-4.3A7 7 0 0 0 12 3ZM10 20v1.5h4V20",
  hospital: "M6 21V4h12v17M3 21h18M12 7.5v5M9.5 10h5M10 21v-4h4v4",
  extras: "M4 8h16v12H4V8ZM9 8V5h6v3M12 17.2l-2.6-2.5a1.7 1.7 0 0 1 2.6-2.1 1.7 1.7 0 0 1 2.6 2.1L12 17.2Z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2",
  paid: "M12 3l2.2 1.8 2.8-.3 1 2.7 2.5 1.4-.8 2.7.8 2.7-2.5 1.4-1 2.7-2.8-.3L12 21l-2.2-1.8-2.8.3-1-2.7-2.5-1.4.8-2.7-.8-2.7L6 7.2l1-2.7 2.8.3L12 3ZM9 12l2 2 4-4",
  declined: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9 9l6 6M15 9l-6 6",
  alert: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.5v5.5M12 16v.5",
  home: "M4 11l8-7 8 7v9H4v-9ZM10 20v-5h4v5",
  shield: "M12 3l8 3v6c0 4.5-3.2 7.7-8 9-4.8-1.3-8-4.5-8-9V6l8-3ZM9 12l2 2 4-4",
  inbox: "M3 6h18v12H3V6ZM3 7l9 7 9-7",
  chat: "M4 5h16v11H10l-4 4v-4H4V5ZM8 9.5h8M8 12.5h5",
  claims: "M4 6h6l2 2h8v11H4V6ZM12 17l-2.2-2.1a1.5 1.5 0 0 1 2.2-1.9 1.5 1.5 0 0 1 2.2 1.9L12 17Z",
  quote: "M5 4h14v16H5V4ZM8.5 9h3M10 7.5v3M13.5 15h3M8.5 16.5l2.5-2.5",
  provider: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM20 20l-4.8-4.8",
  card: "M3 6h18v12H3V6ZM3 10h18M7 14.5h4",
  payment: "M3 6h18v12H3V6ZM3 10h18M14 15l1.5 1.5 3-3",
  lock: "M6 11h12v9H6v-9ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  tax: "M6 3h9l3 3v15H6V3ZM9 9h6M9 12.5h6M12 15v4M10.5 17.5l1.5 1.5 1.5-1.5",
  comms: "M4 5h16v11H10l-4 4v-4H4V5ZM12 8.5v3.5M12 14v.3",
  feedback: "M4 5h16v11H10l-4 4v-4H4V5ZM8 10.5h.3M12 10.5h.3M16 10.5h.3",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M9 12h10",
  help: "M5 4h14v16H5V4ZM9.8 9.5a2.3 2.3 0 1 1 3.3 2.1c-.7.4-1.1.9-1.1 1.7M12 16v.3",
};

export function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={P[name] ?? "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z"} />
    </svg>
  );
}

/** Stand-in for the CBHS sun used on the Claim button. Replace with the Figma export. */
export function Sun({ size = 40 }: { size?: number }) {
  const dots = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return [12 + Math.cos(a) * 8.2, 12 + Math.sin(a) * 8.2]; });
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fc0" strokeWidth="3.2" />
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.7" fill="#fc0" />)}
    </svg>
  );
}

/** Stand-in wordmark. Replace with the CBHS horizontal logo SVG from Figma. */
export function Logo() {
  return (
    <span className="logo" role="img" aria-label="CBHS Health Fund">
      <Sun size={30} />
      <span className="logo__word">CBHS</span>
    </span>
  );
}
