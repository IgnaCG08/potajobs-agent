import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ComponentType, type ReactNode } from "react";
import { formatDuration } from "@/features/cv/duration";
import { Award, BadgeCheck, Briefcase, Globe, GraduationCap, Link2, Mail, MapPin, Phone, Trophy, User, type LucideIcon } from "lucide-react";
import { sidebarFor, resolveSidebar, resolveTitles, WORK_DETAILS_ICON, type SideSection } from "@/features/cv/design";
import { LucideByName } from "./IconPicker";
import { paragraphs, resolveStyle, skillGroups, visibleBullets, type CvData, type CvExtras, type Density, type Position, type Simple } from "@/features/cv/model";
import { contributors, FIT_STEPS, nextFitStep, overflowPx, paginate, type Block, type Layout, type Placed } from "@/features/cv/paginate";

/** Editorial Warm: fixed page-1 composition (sidebar + recent experience), page 2 continues full-width with a 3-column footer. */
// Font changes little between densities; spacing carries the difference. minGap is the floor for the fit pass.
const D: Record<Density, { pt: number; gap: number; minGap: number; padX: number; padY: number; lh: number }> = {
  compact: { pt: 8.8, gap: 2.6, minGap: 2.3, padX: 7, padY: 9, lh: 1.36 },
  standard: { pt: 9.3, gap: 3.4, minGap: 3, padX: 8, padY: 11, lh: 1.4 },
  spacious: { pt: 9.8, gap: 4.4, minGap: 3.9, padX: 9, padY: 13, lh: 1.46 },
};
export type CvLayoutInfo = { pages: number; overflowMm: number; contributors: { key: string; label: string; mm: number }[]; sidebarOverflowMm: number; freeMm: number[] };
const CONT_PAD_X = 18;
const PAGE = 297; const HEAD = "Arial, Helvetica, sans-serif"; const BODY = "Arial, Helvetica, sans-serif";

export function EditorialWarm({ cv, density, photoUrl, onPages, onLayout, page, dual = false, variant = "editor" }: { variant?: "editor" | "ats" | "executive"; dual?: boolean; cv: CvData & CvExtras; density: Density; photoUrl?: string | null; onPages?: (n: number) => void; onLayout?: (i: CvLayoutInfo) => void; page?: number }) {
  const s = resolveStyle(cv.style); const base = D[density]; const single = variant === "ats"; const executive = variant === "executive"; const SIDE = single ? 0 : s.sideWidth; const slots = resolveSidebar(cv.sidebar); const T = resolveTitles(cv.sectionTitles); const infoIcon = cv.additional?.icon || WORK_DETAILS_ICON;
  const InfoIcon = (p: { size?: number }) => <LucideByName name={infoIcon} {...p} />;
  /** Per-element style override from the Style panel; empty token = template default. */
  const tk = (id: string, b: CSSProperties = {}): CSSProperties => { const t = s.tokens[id]; if (!t) return b; return { ...b, ...(t.size ? { fontSize: `${t.size}pt` } : {}), ...(t.weight ? { fontWeight: t.weight === "bold" ? 700 : 400 } : {}), ...(t.color ? { color: t.color } : {}), ...(t.space !== undefined ? { marginBottom: `${t.space}mm` } : {}) }; };
  const icoPx = (id: string, def: number) => (s.tokens[id]?.size ? Math.round(s.tokens[id]!.size! * 1.33) : def); const icoColor = (id: string) => s.tokens[id]?.color ?? s.accent;
  // Fit pass: gentle spacing steps only (never font size), restarted whenever content or density changes.
  const sig = JSON.stringify([cv, density, photoUrl, dual, variant]); const [fit, setFit] = useState({ sig, step: 0 });
  const step = fit.sig === sig ? fit.step : 0;
  const d = { ...base, gap: Math.max(base.minGap, base.gap * FIT_STEPS[step]!) };
  const asides = useRef<(HTMLElement | null)[]>([]); const [info, setInfo] = useState<CvLayoutInfo | null>(null);
  const muted = `color-mix(in srgb, ${s.ink} 62%, ${s.paper})`; const line = `color-mix(in srgb, ${s.accent} 28%, transparent)`;
  const m1 = useRef<HTMLDivElement>(null); const mN = useRef<HTMLDivElement>(null); const mPage = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null); const [fontTick, setFontTick] = useState(0);
  const positions = cv.positions.filter((p) => p.include);
  useEffect(() => { void document.fonts?.ready.then(() => setFontTick((t) => t + 1)); }, []);

  const rule = `${s.ruleWidth}px solid color-mix(in srgb, ${s.accent} ${s.ruleIntensity}%, transparent)`;
  const SideTitle = ({ icon: I, children }: { icon: ComponentType<{ size?: number }>; children: ReactNode; first?: boolean }) => {
    const solid = s.headingStyle === "solid";
    return <div data-style="sideTitle" style={tk("sideTitle", { display: "flex", alignItems: "center", gap: "2mm", color: solid ? s.paper : s.accent, background: solid ? s.accent : undefined, borderRadius: solid ? "1mm" : undefined, borderBottom: solid ? undefined : rule, fontFamily: HEAD, fontWeight: 700, letterSpacing: "0.08em", fontSize: "1.05em", textTransform: "uppercase", padding: solid ? "1.2mm 2.2mm" : "0 0 1mm", margin: `0 0 ${d.gap}mm` })}><I size={13} />{children}</div>;
  };
  const MainTitle = ({ icon: I, children }: { icon: ComponentType<{ size?: number }>; children: ReactNode }) => <div style={{ display: "flex", alignItems: "center", gap: "2.5mm", padding: `${d.gap * 1.2}mm 0 1.2mm`, marginBottom: `${s.tokens["mainTitle"]?.space ?? d.gap * 0.8}mm`, color: s.accent, borderBottom: rule }}>
    <span style={{ display: "grid", placeItems: "center", width: "6mm", height: "6mm", borderRadius: "99px", border: `1px solid ${s.accent}` }}><I size={11} /></span>
    <span data-style="mainTitle" style={{ ...tk("mainTitle", { fontFamily: HEAD, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: "1.05em" }), marginBottom: 0 }}>{children}</span></div>;

  const contact: [LucideIcon, string][] = ([[Mail, cv.contact.email], [Phone, cv.contact.phone], [MapPin, cv.contact.location], [Link2, cv.contact.links]] as [LucideIcon, string][]).filter(([, v]) => v);
  const groups = skillGroups(cv);
  const photo = s.photo?.show && photoUrl ? s.photo : null;
  const ach = cv.achievements?.show ? cv.achievements.items.filter((a) => a.include && a.text.trim()) : [];
  const consent = cv.consent?.show && cv.consent.text.trim() ? cv.consent.text.trim() : "";
  const infoRowsData = cv.additional?.show ? cv.additional.items.filter((r) => r.include && (r.label.trim() || r.value.trim())) : [];
  const footer = !dual && !single && ([cv.education, cv.certifications, cv.languages].some((r) => r.some((x) => x.include)) || infoRowsData.length > 0);

  // Each entry draws its own timeline segment so entries can sit on any page.
  const job = (p: Position, i: number, from = 0, to?: number) => {
    const all = visibleBullets(p); const bullets = all.slice(from, to); const span = cv.showDuration !== false ? formatDuration(p.start, p.end) : ""; const dates = [[p.start, p.end].filter(Boolean).join(" – "), span].filter(Boolean).join(" · ");
    return <div data-entry style={{ position: "relative", paddingLeft: "6mm", paddingBottom: `${d.gap * 0.6}mm`, marginBottom: `${s.mainBlockGap ?? d.gap * 0.7}mm`, borderBottom: to !== undefined && to < all.length ? undefined : `1px solid ${line}` }}>
      <span style={{ position: "absolute", left: "1.85mm", top: "2mm", bottom: 0, borderLeft: `1px solid ${line}` }} />
      <div data-part>
        {from === 0 && <span style={{ position: "absolute", left: "0.6mm", top: "1.2mm", width: "2.6mm", height: "2.6mm", borderRadius: "99px", background: i === 0 ? s.accent : s.paper, border: `1.4px solid ${s.accent}` }} />}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "3mm", paddingBottom: `${Math.max(s.tokens["role"]?.space ?? 0, dates ? s.tokens["dates"]?.space ?? 0 : 0)}mm` }}>
          <b data-style="role" style={{ ...tk("role", { fontSize: p.display === "summary" ? "1em" : "1.1em", fontFamily: HEAD }), marginBottom: 0 }}>{p.title}{from > 0 && <span style={{ color: muted, fontWeight: 400, fontSize: "0.8em" }}> (continued)</span>}</b>
          {dates && <span data-style="dates" style={{ ...tk("dates", { whiteSpace: "nowrap", fontSize: "0.82em", color: muted, fontWeight: 600 }), marginBottom: 0 }}>{dates}</span>}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "3mm", paddingTop: "0.4mm", paddingBottom: `${s.tokens["company"]?.space ?? (bullets.length ? d.gap * 0.4 : 0)}mm` }}>
          <span data-style="company" style={{ ...tk("company", { color: s.accent, fontWeight: 700 }), marginBottom: 0 }}>{p.employer}</span>
          {p.location && <span style={{ display: "inline-flex", alignItems: "center", gap: "1mm", color: muted, fontSize: "0.9em", whiteSpace: "nowrap" }}><MapPin size={9} color={s.accent} />{p.location}</span>}</div>
      </div>
      {bullets.length > 0 && <ul style={{ margin: 0, paddingLeft: "3.6mm", listStyle: "none" }}>
        {bullets.map((b) => <li data-part data-style="bullet" key={b.id} style={tk("bullet", { position: "relative", paddingBottom: `${s.mainItemGap ?? 0.7}mm` })}><span style={{ position: "absolute", left: "-3.4mm", top: "0.55em", width: "1.2mm", height: "1.2mm", borderRadius: "99px", background: s.accent }} />{b.text}</li>)}</ul>}
    </div>;
  };
  const KINDS = { education: { title: T.education, icon: GraduationCap, a: "eduName", b: "eduDetail" }, certifications: { title: T.certifications, icon: Award, a: "certName", b: "certDetail" }, languages: { title: T.languages, icon: Globe, a: "langName", b: "langDetail" } } as const;
  const rowsOf = (k: keyof typeof KINDS): Simple[] => cv[k].filter((r) => r.include);
  // Entry lines never carry their own margin: spacing comes only from entryGap (inside a block) and sectionGap (between blocks).
  const itemText = (id: string, base: CSSProperties, _followed: boolean): CSSProperties => ({ ...tk(id, { ...base, display: "block" }), marginBottom: 0 });
  const entryList: CSSProperties = { display: "flex", flexDirection: "column", gap: `${s.entryGap}mm` };
  const listRows = (k: keyof typeof KINDS) => { const K = KINDS[k]; return <div data-entry-list={k} style={entryList}>{rowsOf(k).map((r) => <div key={r.id} data-side-entry style={{ display: "flex", gap: "2mm" }}><K.icon size={11} color={s.accent} style={{ flexShrink: 0, marginTop: "0.5mm" }} /><div><div data-style={K.a} style={itemText(K.a, { fontWeight: 600 }, !!r.detail)}>{r.text}</div>{r.detail && <div data-style={K.b} style={itemText(K.b, { color: muted, fontSize: "0.9em" }, false)}>{r.detail}</div>}</div></div>)}</div>; };
  const infoRows = () => <div data-entry-list="additional" style={entryList}>{infoRowsData.map((r) => <div key={r.id} data-side-entry style={{ display: "flex", gap: "2mm" }}><LucideByName data-style="addIcon" name={r.icon} size={icoPx("addIcon", 11)} color={icoColor("addIcon")} style={{ flexShrink: 0, marginTop: "0.5mm" }} /><div>{r.label.trim() && <div data-style="addLabel" style={itemText("addLabel", { fontWeight: 600 }, !!r.value.trim())}>{r.label}</div>}{r.value.trim() && <div data-style="addValue" style={itemText("addValue", { color: muted, fontSize: "0.9em" }, false)}>{r.value}</div>}</div></div>)}</div>;
  const col = (k: keyof typeof KINDS) => rowsOf(k).length ? <div><MainTitle icon={KINDS[k].icon}>{KINDS[k].title}</MainTitle>{listRows(k)}</div> : null;
  const contactList = () => <div data-style="contact" data-entry-list="contact" style={tk("contact", { ...entryList, fontSize: "0.9em", marginBottom: 0 })}>
    {contact.map(([I, v]) => <div key={v} style={{ display: "grid", gridTemplateColumns: "4mm 1fr", alignItems: "center", gap: "1.5mm" }}><I size={10} color={s.accent} />
      <span style={{ overflowWrap: "anywhere", whiteSpace: v.length <= 34 ? "nowrap" : undefined }}>{v.includes("@") ? <>{v.split("@")[0]}@<wbr />{v.split("@").slice(1).join("@")}</> : v}</span></div>)}</div>;
  const skillList = () => <div data-entry-list="skills" style={entryList}>{groups.map((g) => <div key={g.name} style={{ lineHeight: 1.35 }}>
    <b data-style="skillCategory" style={itemText("skillCategory", { color: s.accent }, true)}>{g.name}</b><span data-style="skillItem" style={itemText("skillItem", {}, false)}>{g.skills.map((x) => x.text.trim()).join(" · ")}</span></div>)}</div>;
  /** One sidebar section, or null when it has nothing to show. */
  const sideBlock = (id: SideSection, first: boolean) => {
    if (id === "contact") return contact.length ? <div key={id}><SideTitle icon={User} first={first}>{T.contact}</SideTitle>{contactList()}</div> : null;
    if (id === "skills") return groups.length ? <div key={id}><SideTitle icon={BadgeCheck} first={first}>{T.skills}</SideTitle>{skillList()}</div> : null;
    if (id === "additional") return infoRowsData.length ? <div key={id}><SideTitle icon={InfoIcon} first={first}>{T.additional}</SideTitle>{infoRows()}</div> : null;
    return rowsOf(id).length ? <div key={id}><SideTitle icon={KINDS[id].icon} first={first}>{KINDS[id].title}</SideTitle>{listRows(id)}</div> : null;
  };
  const sideContent = (ids: SideSection[], withPhoto: boolean) => <>
    {withPhoto && photo && photoUrl && <div data-photo-frame style={{ width: `${s.photoSize}mm`, height: `${s.photoSize}mm`, margin: s.photoAlign === "left" ? `0 auto ${s.photoGap}mm 0` : s.photoAlign === "right" ? `0 0 ${s.photoGap}mm auto` : `0 auto ${s.photoGap}mm`, borderRadius: photo.shape === "circle" ? "99px" : photo.shape === "square" ? 0 : "3mm", overflow: "hidden", border: `1.5px solid ${s.accent}` }}>
      <img src={photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${photo.x}%, ${photo.y}%) scale(${photo.zoom})` }} /></div>}
    <div data-side-sections style={{ display: "flex", flexDirection: "column", gap: `${s.sectionGap}mm` }}>{ids.map((id) => sideBlock(id, false))}</div>
  </>;

  // Flow blocks in reading order. Titles travel with the block that follows them.
  const flow: { key: string; keepWithNext?: boolean; split?: boolean; render: (r?: Placed) => ReactNode }[] = [];
  const sum = paragraphs(cv.summary);
  if (sum.length) flow.push({ key: "summary", render: () => <div style={{ paddingBottom: `${s.tokens["summary"]?.space ?? 0}mm` }}>{sum.map((t, i) => <p key={i} data-style="summary" style={{ ...tk("summary", { margin: 0, paddingBottom: i < sum.length - 1 ? `${d.gap * 0.6}mm` : 0, color: s.ink }), marginBottom: 0 }}>{t}</p>)}</div> });
  if (ach.length) {
    flow.push({ key: "ach-title", keepWithNext: true, render: () => <MainTitle icon={Trophy}>{T.achievements}</MainTitle> });
    flow.push({ key: "ach", render: () => <ul style={{ margin: 0, paddingLeft: "4.6mm", listStyle: "none", paddingBottom: `${s.mainBlockGap ?? 0}mm` }}>{ach.map((a) => <li key={a.id} data-style="achText" style={tk("achText", { position: "relative", paddingBottom: `${s.mainItemGap ?? d.gap * 0.35}mm` })}><span data-style="achIcon" style={{ position: "absolute", left: "-4.2mm", top: "0.15em", display: "flex" }}><LucideByName name={a.icon || "Trophy"} size={icoPx("achIcon", 10)} color={icoColor("achIcon")} /></span>{a.text}</li>)}</ul> });
  }
  if (positions.length) {
    flow.push({ key: "exp-title", keepWithNext: true, render: () => <MainTitle icon={Briefcase}>{T.experience}</MainTitle> });
    positions.forEach((p, i) => flow.push({ key: `job:${p.id}`, split: true, render: (r) => job(p, i, r?.from ?? 0, r?.to) }));
  }
  if (footer) flow.push({ key: "footer", render: () => { const cols = [col("education"), col("certifications"), col("languages"), infoRowsData.length ? <div><MainTitle icon={InfoIcon}>{T.additional}</MainTitle>{infoRows()}</div> : null].filter(Boolean);
    return <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(3, cols.length)}, 1fr)`, gap: cols.length > 3 ? "5mm" : "7mm", paddingTop: `${d.gap * 0.6}mm`, marginTop: `${s.sectionGap}mm` }}>{cols.map((c, i) => <div key={i}>{c}</div>)}</div>; } });
  if (single) {
    for (const [id, label, rows] of [
      ["skills", T.skills, groups.map(g => ({id:g.name,text:g.name,detail:g.skills.map(k=>k.text).join(" · ")}))],
      ["education", T.education, rowsOf("education")],
      ["certifications", T.certifications, rowsOf("certifications")],
      ["languages", T.languages, rowsOf("languages")],
      ["additional", T.additional, infoRowsData.map(r=>({id:r.id,text:r.label,detail:r.value}))],
    ] as const) {
      if (!rows.length) continue;
      flow.push({key:id+"-title",keepWithNext:true,render:()=> <h2 style={{fontSize:"11pt",fontWeight:700,color:s.accent,borderBottom:rule,margin:"3mm 0 2mm"}}>{label}</h2>});
      rows.forEach((r,i)=>flow.push({key:id+":"+i,render:()=> <div style={{marginBottom:"2mm",fontSize:"9pt"}}><b>{r.text}</b>{r.detail && <span> — {r.detail}</span>}</div>}));
    }
  }
  const byKey = new Map(flow.map((f) => [f.key, f]));

  const headerBlock = <div data-header style={{ display: "flow-root", ...(executive ? {background:s.accent,color:s.paper,padding:"4mm",marginBottom:"3mm"} : {}) }}><h1 data-style="name" style={tk("name", { fontFamily: HEAD, fontSize: "2.7em", lineHeight: 1.05, fontWeight: 700, margin: "4mm 0 0", color: executive ? s.paper : s.ink })}>{cv.contact.name || "Your name"}</h1>
    {cv.headline && <div data-style="headline" style={tk("headline", { color: executive ? s.paper : s.accent, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: "0.92em", fontWeight: 600, marginTop: "2mm" })}>{cv.headline}</div>}
    {single && <div style={{fontSize:"9pt",marginTop:"2mm"}}>{contact.map(([,v])=>v).join(" · ")}</div>}
    <div style={{ width: "18mm", borderTop: `2px solid ${s.accent}`, margin: `${d.gap}mm 0` }} /></div>;
  const contTitle = <MainTitle icon={Briefcase}>{T.experienceCont}</MainTitle>;
  const consentBlock = (firstPage: boolean) => { const first = !single && (firstPage || dual); return consent ? <div data-consent style={{ position: "absolute", left: first ? `${SIDE + d.padX + 1}mm` : `${CONT_PAD_X}mm`, right: first ? `${d.padX + 4}mm` : `${CONT_PAD_X}mm`, bottom: "6mm", fontSize: "0.72em", lineHeight: 1.35, color: muted, borderTop: `1px solid ${line}`, paddingTop: "1.5mm" }}>{consent}</div> : null; };

  // Measure every block at both real widths, then pack. Re-runs on every render; state updates only when the layout changes.
  useLayoutEffect(() => {
    const a = m1.current; const b = mN.current; const pg = mPage.current; if (!a || !b || !pg) return;
    const px = pg.offsetWidth / 210; const ofs = (el: Element) => (el as HTMLElement).offsetHeight;
    const get = (root: HTMLElement) => new Map([...root.querySelectorAll<HTMLElement>("[data-block]")].map((el) => {
      const parts = [...el.querySelectorAll("[data-part]")].map(ofs); const h = el.offsetHeight;
      if (parts.length) parts[parts.length - 1] = parts[parts.length - 1]! + (h - parts.reduce((x, y) => x + y, 0)); // trailing padding/border belongs to the last part
      return [el.dataset["block"]!, { h, parts }] as const;
    }));
    const A = get(a); const B = get(b);
    const blocks: Block[] = flow.map((f) => { const x = A.get(f.key)!; const y = B.get(f.key)!; return { key: f.key, h1: x.h, hN: y.h, ...(f.keepWithNext ? { keepWithNext: true } : {}), ...(f.split && x.parts.length > 1 ? { parts1: x.parts, partsN: y.parts } : {}) }; });
    const head = ofs(a.querySelector("[data-header]")!); const ct = ofs(b.querySelector("[data-cont]")!);
    // Footer's actual top edge + 3mm separation, accounting for existing bottom padding.
    const consentNodes = pg.querySelectorAll("[data-consent]");
    const reserve = (el: Element | undefined) => el ? Math.max(0, ofs(el) + (6 + 3 - d.padY) * px) : 0;
    const usable = (297 - 2 * d.padY) * px - 2; // 2px safety for rounding
    const next = paginate(blocks, { cap1: usable - head, capN: usable, contN: ct, footer1: reserve(consentNodes[0]), footerN: reserve(consentNodes[1]), splitGap: 20 * px });
    if (JSON.stringify(next) !== JSON.stringify(layout)) setLayout(next);
    const caps = next.pages.map((_, i) => (i === 0 ? usable - head - reserve(consentNodes[0]) : usable - reserve(consentNodes[1])));
    const label = (k: string) => k === "summary" ? "Summary" : k === "footer" ? "Education, certifications, languages & more" : k === "ach" ? T.achievements : k.startsWith("job:") ? (positions.find((p) => `job:${p.id}` === k)?.employer || "Role") : k;
    const sideOver = Math.max(0, ...asides.current.map((sb) => (sb ? sb.scrollHeight - sb.clientHeight : 0))) / px;
    const nextInfo: CvLayoutInfo = { pages: next.pages.length, overflowMm: Math.round(overflowPx(next) / px), sidebarOverflowMm: Math.round(sideOver),
      freeMm: next.used.map((u, i) => Math.round((caps[i]! - u) / px)),
      contributors: contributors(blocks.filter((b) => !b.key.endsWith("-title")).map((b) => ({ key: b.key, label: label(b.key), h: b.h1 }))).map((c) => ({ key: c.key, label: c.label, mm: Math.round(c.h / px) })) };
    if (next.overflow) nextInfo.overflowMm = Math.max(1,nextInfo.overflowMm);
    if (JSON.stringify(nextInfo) !== JSON.stringify(info)) setInfo(nextInfo);
    const ns = nextFitStep(step, next.pages.length); if (ns !== step) setFit({ sig, step: ns });
  });
  const pages = layout?.pages ?? [flow.map((f) => ({ key: f.key }))];
  useEffect(() => { onPages?.(pages.length); }, [pages.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (info) onLayout?.(info); }, [JSON.stringify(info)]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageNo = (n: number) => <div style={{ position: "absolute", top: "6mm", right: "8mm", fontFamily: HEAD, color: muted, fontSize: "0.85em", letterSpacing: "0.1em" }}>{String(n).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}</div>;
  const pageStyle: CSSProperties = { position: "relative", width: "210mm", height: `${PAGE}mm`, background: s.paper, overflow: "hidden", breakAfter: "page" };
  const render = (items: Placed[]) => items.map((r, i) => <div key={`${r.key}:${r.from ?? 0}:${i}`} style={{ display: "flow-root" }}>{byKey.get(r.key)?.render(r)}</div>);
  const off = (i: number) => (page !== undefined && page !== i ? "cv-offpage" : undefined);
  const mainPad = single ? `${d.padY}mm ${CONT_PAD_X}mm` : `${d.padY}mm ${d.padX + 2}mm ${d.padY}mm ${d.padX + 1}mm`; const contPad = `${d.padY}mm ${CONT_PAD_X}mm`;
  const asideEl = (pi: number, ids: SideSection[]) => <aside ref={(el) => { asides.current[pi] = el; }} style={{ minHeight: 0, overflow: "hidden", background: s.sidebar, padding: `${d.padY}mm ${d.padX}mm`, borderRight: s.sidebar.toLowerCase() === s.paper.toLowerCase() ? `1px solid ${line}` : undefined }}>{sideContent(ids, pi === 0)}</aside>;
  const page1Side: SideSection[] = dual ? sidebarFor(slots, 0, pages.length) : ["contact", "skills"];
  const text: CSSProperties = { color: s.ink, fontFamily: BODY, fontSize: `${d.pt}pt`, lineHeight: d.lh };

  return <>
    <div id="cv-print" style={{ width: "210mm", ...text, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}>
      {pages.map((items, pi) => single ? <div key={pi} className={off(pi)} style={{...pageStyle,padding:mainPad}}>{pageNo(pi+1)}{pi===0?headerBlock:items[0]?.key.startsWith("job:")&&contTitle}{render(items)}{consentBlock(pi===0)}</div> : pi === 0
        ? <div key={0} className={off(0)} style={{ ...pageStyle, display: "grid", gridTemplateColumns: `${SIDE}mm 1fr` }}>
          {asideEl(0, page1Side)}
          <main style={{ position: "relative", padding: mainPad }}>{pageNo(1)}{headerBlock}{render(items)}</main>
          {consentBlock(true)}
        </div>
        : dual ? <div key={pi} className={off(pi)} style={{ ...pageStyle, display: "grid", gridTemplateColumns: `${SIDE}mm 1fr` }}>
          {asideEl(pi, sidebarFor(slots, pi, pages.length))}
          <main style={{ position: "relative", padding: mainPad }}>{pageNo(pi + 1)}{items[0]?.key.startsWith("job:") && contTitle}{render(items)}</main>
          {consentBlock(false)}
        </div>
        : <div key={pi} className={off(pi)} style={{ ...pageStyle, padding: contPad }}>
          {pageNo(pi + 1)}{items[0]?.key.startsWith("job:") && contTitle}{render(items)}
          {consentBlock(false)}
        </div>)}
    </div>
    {/* Hidden measuring layer at true widths; never printed. */}
    <div aria-hidden data-fonts={fontTick} style={{ position: "absolute", left: "-10000px", top: 0, visibility: "hidden", pointerEvents: "none", ...text }}>
      <div ref={mPage} style={{ position: "relative", width: "210mm" }}>{consentBlock(true)}{consentBlock(false)}</div>
      <div ref={m1} style={{ width: `${210 - SIDE}mm`, padding: mainPad, boxSizing: "border-box" }}>{headerBlock}{flow.map((f) => <div key={f.key} data-block={f.key} style={{ display: "flow-root" }}>{f.render()}</div>)}</div>
      <div ref={mN} style={{ width: dual && !single ? `${210 - SIDE}mm` : "210mm", padding: dual || single ? mainPad : contPad, boxSizing: "border-box" }}><div data-cont>{contTitle}</div>{flow.map((f) => <div key={f.key} data-block={f.key} style={{ display: "flow-root" }}>{f.render()}</div>)}</div>
    </div>
  </>;
}