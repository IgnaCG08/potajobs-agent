import { clampPhoto, clampSide, resolveMainSpacing, type MainSpacingKey, resolveSpacing, resolveTokens, type InfoRow, type SideSlot, type TextToken, type TitleKey, type SpacingKey } from "./design";
/** CV Studio draft model. Drafts are local copies: nothing here writes to the career profile. */
export type Density = "compact" | "standard" | "spacious";
export type Display = "full" | "compact" | "summary";
export type TemplateId = "editorial_warm" | "editorial_warm_dual" | "executive_modern" | "minimalist_tech" | "classic_corporate";

export type Bullet = { id: string; text: string; include: boolean; sourceId: string | null; sourceText: string | null; kind: "activity" | "achievement" | "custom" };
export type Position = { id: string; sourceId: string | null; include: boolean; display: Display; title: string; employer: string; location: string; start: string; end: string; bullets: Bullet[] };
export type Simple = { id: string; sourceId: string | null; include: boolean; text: string; detail: string; group?: "core" | "tools"; category?: string; icon?: string };
export type CvData = {
  contact: { name: string; email: string; phone: string; location: string; links: string };
  headline: string; summary: string;
  positions: Position[]; skills: Simple[]; education: Simple[]; certifications: Simple[]; languages: Simple[];
  style?: Partial<CvStyle>; sectionTitles?: Partial<Record<TitleKey, string>>;
};

export const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: "editorial_warm", name: "Editorial Warm", desc: "Sidebar on page 1, details below" },
  { id: "editorial_warm_dual", name: "Editorial Warm — Dual Column", desc: "Sidebar on every page, you place sections" },
  { id: "executive_modern", name: "Executive Modern", desc: "Navy header, strong hierarchy" },
  { id: "minimalist_tech", name: "Minimalist Tech", desc: "Single column, dense, slate" },
  { id: "classic_corporate", name: "Classic Corporate", desc: "Formal rules, two columns" },
];

type Item = { id: string; kind: string; parent_id: string | null; data: unknown; status: string; sort_order: number };
const rid = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));
const d = (i: Item) => (i.data ?? {}) as Record<string, string>;
const s = (v: string | undefined) => v ?? "";

/** Builds a draft from approved profile items only. Older positions (beyond the 6th) start as Summary, but the user can change any of them. */
export function draftFromProfile(items: Item[], headline: string | null, summary: string | null): CvData {
  const ok = items.filter((i) => i.status === "approved").sort((a, b) => a.sort_order - b.sort_order);
  const c = d(ok.find((i) => i.kind === "contact") ?? ({ data: {} } as Item));
  const simple = (kind: string, text: (x: Record<string, string>) => string, detail: (x: Record<string, string>) => string): Simple[] =>
    ok.filter((i) => i.kind === kind).map((i) => ({ id: rid(), sourceId: i.id, include: true, text: text(d(i)), detail: detail(d(i)) }));
  const positions: Position[] = ok.filter((i) => i.kind === "experience").map((e, idx) => {
    const x = d(e);
    return { id: rid(), sourceId: e.id, include: true, display: idx < 3 ? "full" : idx < 6 ? "compact" : "summary", title: s(x["title"]), employer: s(x["employer"]), location: s(x["location"]), start: s(x["start"]), end: s(x["end"]),
      bullets: ok.filter((b) => b.parent_id === e.id && (b.kind === "activity" || b.kind === "achievement")).map((b) => ({ id: rid(), text: s(d(b)["text"]), include: true, sourceId: b.id, sourceText: s(d(b)["text"]), kind: b.kind as "activity" | "achievement" })) };
  });
  return {
    contact: { name: s(c["name"]), email: s(c["email"]), phone: s(c["phone"]), location: s(c["location"]), links: s(c["links"]) },
    headline: headline ?? "", summary: summary ?? "", positions,
    skills: simple("skill", (x) => s(x["name"]), () => ""),
    education: simple("education", (x) => [x["degree"], x["field"]].filter(Boolean).join(", ") || s(x["institution"]), (x) => [x["institution"], [x["start"], x["end"]].filter(Boolean).join("–")].filter(Boolean).join(" · ")),
    certifications: simple("certification", (x) => s(x["name"]), (x) => [x["issuer"], x["date"]].filter(Boolean).join(" · ")),
    languages: simple("language", (x) => s(x["name"]), (x) => s(x["level"])),
  };
}

/** Bullets as they render for a display preset: only included bullets, capped for Compact, none for Summary. */
export function visibleBullets(p: Position): Bullet[] {
  const inc = p.bullets.filter((b) => b.include && b.text.trim());
  return p.display === "summary" ? [] : p.display === "compact" ? inc.slice(0, 2) : inc;
}

export type NewFact = { key: string; kind: "achievement" | "activity" | "skill"; text: string; parentSourceId: string | null; label: string };
/** Facts in the draft that are new or reworded vs. the profile. Only these can be proposed back, and only after the user ticks them. */
export function newFacts(cv: CvData): NewFact[] {
  const out: NewFact[] = [];
  for (const p of cv.positions) for (const b of p.bullets) {
    const t = b.text.trim(); if (!b.include || !t) continue;
    if (b.sourceId && b.sourceText?.trim() === t) continue;
    if (!p.sourceId) continue; // a position not in the profile can't anchor a bullet
    out.push({ key: b.id, kind: b.kind === "activity" ? "activity" : "achievement", text: t, parentSourceId: p.sourceId, label: `${p.title} — ${p.employer}` });
  }
  for (const k of cv.skills) if (!k.sourceId && k.include && k.text.trim()) out.push({ key: k.id, kind: "skill", text: k.text.trim(), parentSourceId: null, label: "Skill" });
  return out;
}

export const newBullet = (): Bullet => ({ id: rid(), text: "", include: true, sourceId: null, sourceText: null, kind: "custom" });
export const newSimple = (text = ""): Simple => ({ id: rid(), sourceId: null, include: true, text, detail: "" });
export function move<T>(arr: T[], i: number, dir: -1 | 1): T[] { const j = i + dir; if (j < 0 || j >= arr.length) return arr; const a = [...arr]; [a[i], a[j]] = [a[j]!, a[i]!]; return a; }

/** Editorial Warm colors + photo, saved inside the draft data. */
export type CvPhoto = { path: string; show: boolean; shape: "circle" | "rounded" | "square"; zoom: number; x: number; y: number };
export type CvStyle = Record<SpacingKey, number> & Partial<Record<MainSpacingKey, number>> & { preset: string; paper: string; sidebar: string; accent: string; ink: string; headingStyle: "solid" | "underline"; ruleWidth: number; ruleIntensity: number; photo?: CvPhoto; tokens: Record<string, TextToken>; sideWidth: number; photoSize: number; photoAlign: "left" | "center" | "right" };
export const RULE_WIDTHS = [1, 1.5, 2, 3] as const;
export const PALETTES: { id: string; name: string; paper: string; sidebar: string; accent: string; ink: string }[] = [
  { id: "terracotta", name: "Original Terracotta", paper: "#FBF8F3", sidebar: "#F1E8DA", accent: "#A44D32", ink: "#28201C" },
  { id: "white", name: "White & Terracotta", paper: "#FFFFFF", sidebar: "#FFFFFF", accent: "#A44D32", ink: "#292521" },
  { id: "forest", name: "Forest Green", paper: "#FFFFFF", sidebar: "#E7EFE8", accent: "#2C654B", ink: "#1E3026" },
  { id: "midnight", name: "Midnight Blue", paper: "#FFFFFF", sidebar: "#EAF0F6", accent: "#28466D", ink: "#1D2B3D" },
  { id: "charcoal", name: "Charcoal", paper: "#FFFFFF", sidebar: "#F2F2F0", accent: "#3B4245", ink: "#222426" },
];
export function resolveStyle(s: Partial<CvStyle> | undefined | null): CvStyle {
  const base = PALETTES[0]!; const hex = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
  const out: CvStyle = { preset: typeof s?.preset === "string" ? s.preset : base.id, paper: hex(s?.paper, base.paper), sidebar: hex(s?.sidebar, base.sidebar), accent: hex(s?.accent, base.accent), ink: hex(s?.ink, base.ink),
    headingStyle: s?.headingStyle === "underline" ? "underline" : "solid",
    ruleWidth: RULE_WIDTHS.includes(s?.ruleWidth as 1) ? (s!.ruleWidth as number) : 2,
    ruleIntensity: typeof s?.ruleIntensity === "number" && Number.isFinite(s.ruleIntensity) ? Math.min(100, Math.max(30, Math.round(s.ruleIntensity))) : 75,
    ...resolveSpacing(s), ...resolveMainSpacing(s), tokens: resolveTokens(s?.tokens), sideWidth: clampSide(s?.sideWidth), photoSize: clampPhoto(s?.photoSize), photoAlign: s?.photoAlign === "left" || s?.photoAlign === "right" ? s.photoAlign : "center" };
  if (s?.photo?.path) out.photo = s.photo; return out;
}
export function applyPalette(s: CvStyle, id: string): CvStyle { const p = PALETTES.find((x) => x.id === id); return p ? { ...s, preset: p.id, paper: p.paper, sidebar: p.sidebar, accent: p.accent, ink: p.ink } : s; }

/** Optional Editorial Warm sections. Old drafts get safe defaults through normalizeCv. */
export type CvAchievement = { id: string; text: string; include: boolean; sourceId: string | null; icon?: string };
export const DEFAULT_CONSENT = "I hereby consent to the processing of my personal data included in this CV for the purposes of the recruitment process, in accordance with Regulation (EU) 2016/679 of 27 April 2016 (GDPR).";
/** `custom`: created by the user in this CV; kept even while empty so skills can be moved into it. */
export type SkillCategory = { name: string; show: boolean; custom?: boolean };
export type CvExtras = { skillCategories?: SkillCategory[]; achievements?: { show: boolean; items: CvAchievement[] }; consent?: { show: boolean; text: string }; showDuration?: boolean; sidebar?: SideSlot[]; additional?: { show: boolean; items: InfoRow[]; icon?: string } };

/** Achievement bullets from experience that are not yet in the Key Achievements list. */
export function achievementCandidates(cv: CvData & CvExtras): CvAchievement[] {
  const have = new Set((cv.achievements?.items ?? []).map((a) => a.sourceId ?? a.text.trim()));
  const out: CvAchievement[] = [];
  for (const p of cv.positions) for (const b of p.bullets) {
    const t = b.text.trim(); if (b.kind !== "achievement" || !t) continue; const k = b.sourceId ?? t;
    if (have.has(k)) continue; have.add(k); out.push({ id: rid(), text: t, include: true, sourceId: b.sourceId });
  }
  return out;
}

/** Fills missing fields once: skills without a group keep the old split (first 8 core, rest tools); achievements and consent start hidden. */
export function normalizeCv(raw: unknown): CvData & CvExtras {
  const base = draftFromProfile([], null, null); const r = (raw ?? {}) as Partial<CvData & CvExtras>;
  const cv: CvData & CvExtras = { ...base, ...r, contact: { ...base.contact, ...(r.contact ?? {}) } };
  const anyGroup = cv.skills.some((k) => k.group);
  cv.skills = cv.skills.map((k, i) => (k.group ? k : { ...k, group: anyGroup ? "core" : i < 8 ? "core" : "tools" }));
  // One-time move from the old Core/Tools split to named categories; nothing is dropped.
  cv.skills = cv.skills.map((k) => (k.category ? k : { ...k, category: k.group === "tools" ? "Tools & Platforms" : "Core skills" }));
  cv.skillCategories = syncCategories(cv.skills, cv.skillCategories);
  if (!cv.achievements) cv.achievements = { show: false, items: achievementCandidates(cv) };
  if (!cv.consent) cv.consent = { show: false, text: DEFAULT_CONSENT };
  if (!cv.additional) cv.additional = { show: false, items: [] };
  return cv;
}

/** Summary paragraphs: each line break the user typed starts a new paragraph. */
export const paragraphs = (t: string) => t.split(/\n+/).map((x) => x.trim()).filter(Boolean);

/** Keeps the category list in step with the skills: existing order/visibility kept, new categories appended, empty ones dropped unless user-created. */
export function syncCategories(skills: Simple[], prev: SkillCategory[] = []): SkillCategory[] {
  const used = [...new Set(skills.map((k) => k.category || "Other skills"))];
  return [...prev.filter((c) => c.custom || used.includes(c.name)), ...used.filter((n) => !prev.some((c) => c.name === n)).map((name) => ({ name, show: true }))];
}

/** Draft-only category edits. They change this CV's `skills[].category` / `skillCategories` and nothing else. */
type CatCv = CvData & CvExtras;
const catOf = (k: Simple) => k.category || "Other skills";
export function addSkillCategory(cv: CatCv, base = "New category"): { cv: CatCv; name: string } {
  const cats = syncCategories(cv.skills, cv.skillCategories); let name = base.trim() || "New category";
  for (let i = 2; cats.some((c) => c.name.toLowerCase() === name.toLowerCase()); i++) name = `${base.trim() || "New category"} ${i}`;
  return { cv: { ...cv, skillCategories: [...cats, { name, show: true, custom: true }] }, name };
}
/** Returns null when the new name is empty or already used, so the editor can restore the old name. */
export function renameSkillCategory(cv: CatCv, from: string, to: string): CatCv | null {
  const name = to.trim(); const cats = syncCategories(cv.skills, cv.skillCategories);
  if (!name || name === from) return null; if (cats.some((c) => c.name !== from && c.name.toLowerCase() === name.toLowerCase())) return null;
  return { ...cv, skills: cv.skills.map((k) => (catOf(k) === from ? { ...k, category: name } : k)), skillCategories: cats.map((c) => (c.name === from ? { ...c, name, custom: true } : c)) };
}
/** Removes a category; its skills move to "Other skills" (or the first remaining category when removing "Other skills"). Skills are never deleted. */
export function removeSkillCategory(cv: CatCv, name: string): CatCv | null {
  const cats = syncCategories(cv.skills, cv.skillCategories); const rest = cats.filter((c) => c.name !== name);
  const hasSkills = cv.skills.some((k) => catOf(k) === name);
  const target = name === "Other skills" ? rest[0]?.name : "Other skills";
  if (hasSkills && !target) return null;
  const skills = hasSkills ? cv.skills.map((k) => (catOf(k) === name ? { ...k, category: target! } : k)) : cv.skills;
  return { ...cv, skills, skillCategories: syncCategories(skills, rest) };
}

/** Visible sidebar groups in the chosen order; each skill appears exactly once (under its own category). */
export function skillGroups(cv: CvData & CvExtras): { name: string; skills: Simple[] }[] {
  const cats = syncCategories(cv.skills, cv.skillCategories);
  return cats.filter((c) => c.show).map((c) => ({ name: c.name, skills: cv.skills.filter((k) => k.include && k.text.trim() && (k.category || "Other skills") === c.name) })).filter((g) => g.skills.length);
}

/** Re-groups skills by suggested category. Skills without a suggestion keep their current category. */
export function autoGroupSkills(cv: CvData & CvExtras, suggest: (k: Simple) => string | null): CvData & CvExtras {
  const skills = cv.skills.map((k) => { const c = suggest(k); return c ? { ...k, category: c } : k; });
  const rank = (n: string) => { const i = CATEGORY_ORDER.indexOf(n); return i < 0 ? (n === "Tools & Platforms" ? 90 : n === "Other skills" ? 99 : 50) : i; };
  const cats = syncCategories(skills, cv.skillCategories).sort((a, b) => rank(a.name) - rank(b.name));
  return { ...cv, skills, skillCategories: cats };
}

/** Recruiter-relevant order used when auto-grouping; unknown categories sit in the middle, tools near the end. */
export const CATEGORY_ORDER = ["Project Management", "Product Management", "Requirements Engineering", "Software Architecture", "Leadership"];

/** "Editorial Warm — Editor's Choice": the owner's tuned layout (sizes, spacing, colors, sidebar placement), used for every new CV. Content and photo are never part of it. */
export const EDITOR_CHOICE = {
  template: "editorial_warm_dual" as TemplateId, density: "standard" as Density,
  sidebar: [{ id: "contact", page: 1 }, { id: "skills", page: 1 }, { id: "education", page: 2 }, { id: "certifications", page: 2 }, { id: "languages", page: 2 }, { id: "additional", page: 2 }] as SideSlot[],
  style: { preset: "forest", paper: "#FFFFFF", sidebar: "#E7EFE8", accent: "#2C654B", ink: "#1E3026", headingStyle: "solid", ruleWidth: 2, ruleIntensity: 75,
    entryGap: 2.5, photoGap: 3.5, photoSize: 39, sideWidth: 68, photoAlign: "center", sectionGap: 5, mainBlockGap: 3,
    tokens: { role: { color: "#3D85C6" }, bullet: { size: 9 }, achText: { size: 9 }, contact: { size: 9 }, eduName: { color: "#3D85C6" }, summary: { size: 9, space: 3 },
      addLabel: { color: "#3D85C6" }, certName: { color: "#3D85C6" }, headline: { color: "#3D85C6", space: 0 }, langName: { color: "#3D85C6" },
      mainTitle: { size: 11, color: "#6AA84F" }, sideTitle: { size: 11 }, skillItem: { size: 9 }, skillCategory: { size: 9, color: "#3D85C6", weight: "bold" } } } as Partial<CvStyle>,
};
/** Applies Editor's Choice layout to a CV, keeping its content and photo. */
export function withEditorChoice<T extends CvData & CvExtras>(cv: T): T {
  const photo = cv.style?.photo;
  return { ...cv, sidebar: EDITOR_CHOICE.sidebar.map((s) => ({ ...s })), style: { ...structuredClone(EDITOR_CHOICE.style), ...(photo ? { photo: { ...photo, show: true, shape: "circle" as const } } : {}) } };
}