/** Editorial Warm design controls: sidebar placement, per-element text styles, photo layout, Additional Information.
 *  All values live inside the CV draft and are clamped here so render and measurement share the same numbers. */
export type SideSection = "contact" | "skills" | "education" | "certifications" | "languages" | "additional";
export type SideSlot = { id: SideSection; page: 1 | 2 };
export const SIDE_LABELS: Record<SideSection, string> = { contact: "Contact", skills: "Skills", education: "Education", certifications: "Certifications", languages: "Languages", additional: "Work Details" };
const ORDER: SideSection[] = ["contact", "skills", "education", "certifications", "languages", "additional"];

/** Default: Contact + Skills on page 1, everything else on page 2. Keeps the user's order, appends missing sections. */
export function resolveSidebar(raw: unknown): SideSlot[] {
  const list = Array.isArray(raw) ? raw : [];
  const out: SideSlot[] = [];
  for (const x of list) { const id = (x as SideSlot)?.id; if (ORDER.includes(id) && !out.some((o) => o.id === id)) out.push({ id, page: (x as SideSlot).page === 1 ? 1 : 2 }); }
  for (const id of ORDER) if (!out.some((o) => o.id === id)) out.push({ id, page: id === "contact" || id === "skills" ? 1 : 2 });
  return out;
}
/** Sections for a page. When the CV has only one page, page-2 sections move up so nothing disappears. */
export function sidebarFor(slots: SideSlot[], pageIndex: number, pageCount: number): SideSection[] {
  if (pageCount <= 1) return pageIndex === 0 ? slots.map((s) => s.id) : [];
  return slots.filter((s) => (pageIndex === 0 ? s.page === 1 : pageIndex === 1 && s.page === 2)).map((s) => s.id);
}

export type TextToken = { size?: number; weight?: "normal" | "bold"; color?: string; space?: number };
/** `entry`: repeated rows inside a block (Education, Skills…). They never take "Space below"; spacing is set per block (sectionGap) and per element (entryGap). */
export type StyleTarget = { id: string; area: string; label: string; icon?: boolean; entry?: boolean; main?: boolean };
export const STYLE_TARGETS: StyleTarget[] = [
  { id: "name", area: "Header", label: "Name" }, { id: "headline", area: "Header", label: "Headline" }, { id: "summary", area: "Header", label: "Summary" },
  { id: "sideTitle", area: "Section titles", label: "Sidebar titles" }, { id: "mainTitle", area: "Section titles", label: "Main titles" },
  { id: "contact", area: "Contact", label: "Contact details", entry: true },
  { id: "skillCategory", area: "Skills", label: "Category names", entry: true }, { id: "skillItem", area: "Skills", label: "Skill keywords", entry: true },
  { id: "role", area: "Experience", label: "Role" }, { id: "company", area: "Experience", label: "Company" }, { id: "dates", area: "Experience", label: "Dates & duration" }, { id: "bullet", area: "Experience", label: "Bullet text", entry: true, main: true },
  { id: "eduName", area: "Education", label: "Qualification", entry: true }, { id: "eduDetail", area: "Education", label: "Institution & date", entry: true },
  { id: "certName", area: "Certifications", label: "Certification", entry: true }, { id: "certDetail", area: "Certifications", label: "Issuer & date", entry: true },
  { id: "langName", area: "Languages", label: "Language", entry: true }, { id: "langDetail", area: "Languages", label: "Level", entry: true },
  { id: "achText", area: "Key achievements", label: "Achievement text", entry: true, main: true }, { id: "achIcon", area: "Key achievements", label: "Icon", icon: true },
  { id: "addLabel", area: "Work Details", label: "Label", entry: true }, { id: "addValue", area: "Work Details", label: "Value", entry: true }, { id: "addIcon", area: "Work Details", label: "Icon", icon: true },
];
export const SIZE_RANGE = { min: 6, max: 28 } as const; export const SPACE_RANGE = { min: 0, max: 10 } as const;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(v * 10) / 10));
/** Drops unknown targets and invalid values; an empty token means "template default". */
export function resolveTokens(raw: unknown): Record<string, TextToken> {
  const out: Record<string, TextToken> = {}; if (!raw || typeof raw !== "object") return out;
  for (const t of STYLE_TARGETS) {
    const x = (raw as Record<string, TextToken>)[t.id]; if (!x || typeof x !== "object") continue; const k: TextToken = {};
    if (typeof x.size === "number" && Number.isFinite(x.size)) k.size = clamp(x.size, SIZE_RANGE.min, SIZE_RANGE.max);
    if (x.weight === "bold" || x.weight === "normal") k.weight = x.weight;
    if (typeof x.color === "string" && /^#[0-9a-f]{6}$/i.test(x.color)) k.color = x.color;
    if (!t.entry && typeof x.space === "number" && Number.isFinite(x.space)) k.space = clamp(x.space, SPACE_RANGE.min, SPACE_RANGE.max);
    if (Object.keys(k).length) out[t.id] = k;
  }
  return out;
}
export const SIDE_WIDTH = { min: 58, max: 82, def: 68 } as const;
export const PHOTO_SIZE = { min: 22, max: 50, def: 36 } as const;
export const clampSide = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? clamp(v, SIDE_WIDTH.min, SIDE_WIDTH.max) : SIDE_WIDTH.def);
export const clampPhoto = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? clamp(v, PHOTO_SIZE.min, PHOTO_SIZE.max) : PHOTO_SIZE.def);

export const SPACING = {
  photoGap: { min: 0, max: 16, def: 3 },
  sectionGap: { min: 2, max: 16, def: 5 },
  entryGap: { min: 1, max: 8, def: 2.5 },
} as const;
/** Experience / Key achievements spacing overrides; undefined = automatic (follows density and auto-fit). */
export const MAIN_SPACING = { mainItemGap: { min: 0, max: 5, label: "Between bullets" }, mainBlockGap: { min: 0, max: 12, label: "Between blocks" } } as const;
export type MainSpacingKey = keyof typeof MAIN_SPACING;
export function resolveMainSpacing(raw: Partial<Record<MainSpacingKey, unknown>> | null | undefined): Partial<Record<MainSpacingKey, number>> {
  const out: Partial<Record<MainSpacingKey, number>> = {};
  for (const k of Object.keys(MAIN_SPACING) as MainSpacingKey[]) { const v = raw?.[k]; if (typeof v === "number" && Number.isFinite(v)) out[k] = clamp(v, MAIN_SPACING[k].min, MAIN_SPACING[k].max); }
  return out;
}
export type SpacingKey = keyof typeof SPACING;
export function resolveSpacing(raw: Partial<Record<SpacingKey, unknown>> | null | undefined): Record<SpacingKey, number> {
  const value = (key: SpacingKey) => {
    const v = raw?.[key]; const range = SPACING[key];
    return typeof v === "number" && Number.isFinite(v) ? clamp(v, range.min, range.max) : range.def;
  };
  return { photoGap: value("photoGap"), sectionGap: value("sectionGap"), entryGap: value("entryGap") };
}

export type InfoRow = { id: string; icon: string; label: string; value: string; include: boolean };
export const INFO_PRESETS: Omit<InfoRow, "id" | "include">[] = [
  { icon: "ShieldCheck", label: "Work authorization", value: "EU work permit until …" },
  { icon: "CalendarCheck", label: "Availability", value: "Available from …" },
  { icon: "Plane", label: "Relocation", value: "Open to relocate within Europe" },
  { icon: "Heart", label: "Interests", value: "Running, photography, …" },
];

/** Section headings the user can rename; blank or missing = default. */
export type TitleKey = "experience" | "experienceCont" | "achievements" | "contact" | "skills" | "education" | "certifications" | "languages" | "additional";
export const TITLE_DEFAULTS: Record<TitleKey, string> = { experience: "Experience", experienceCont: "Experience (continued)", achievements: "Key achievements", contact: "Contact", skills: "Skills", education: "Education", certifications: "Certifications", languages: "Languages", additional: "Work Details" };
export const TITLE_MAX = 40;
export function resolveTitles(raw: unknown): Record<TitleKey, string> {
  const out = { ...TITLE_DEFAULTS }; if (!raw || typeof raw !== "object") return out;
  for (const k of Object.keys(TITLE_DEFAULTS) as TitleKey[]) { const v = (raw as Record<string, unknown>)[k]; if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, TITLE_MAX); }
  return out;
}
export const WORK_DETAILS_ICON = "ClipboardList";