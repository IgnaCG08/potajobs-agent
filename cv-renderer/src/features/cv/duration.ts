const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
const PRESENT = /^(present|current|now|today|obecnie|teraz|aktualnie|ongoing)$/i;

/** Parses a CV date into a month index (year*12+month). Returns null when unknown. */
export function parseMonth(raw: string | undefined | null, today = new Date()): number | null {
  const v = (raw ?? "").trim();
  if (!v || PRESENT.test(v)) return v || raw === "" ? today.getFullYear() * 12 + today.getMonth() : null;
  let m = v.match(/^(\d{4})[-/.](\d{1,2})/); if (m) return +m[1]! * 12 + (+m[2]! - 1);
  m = v.match(/^(\d{1,2})[-/.](\d{4})$/); if (m) return +m[2]! * 12 + (+m[1]! - 1);
  m = v.match(/^([a-z]{3})[a-z]*\.?\s+(\d{4})$/i); if (m) { const i = MONTHS.indexOf(m[1]!.toLowerCase()); if (i >= 0) return +m[2]! * 12 + i; }
  m = v.match(/^(\d{4})$/); if (m) return +m[1]! * 12;
  return null;
}

/** LinkedIn-style inclusive duration, e.g. "3 yrs 3 mos". Missing end = present. */
export function formatDuration(start?: string, end?: string, today = new Date()): string {
  if (!start?.trim()) return "";
  const a = parseMonth(start, today); const b = end?.trim() ? parseMonth(end, today) : parseMonth("", today);
  if (a == null || b == null || b < a) return "";
  const total = b - a + 1; const y = Math.floor(total / 12); const mo = total % 12;
  return [y ? `${y} yr${y > 1 ? "s" : ""}` : "", mo ? `${mo} mo${mo > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
}