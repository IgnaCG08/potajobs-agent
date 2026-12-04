import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Mail, Phone, MapPin, Link2, GraduationCap, Award, Globe, Briefcase } from "lucide-react";
import { resolveTitles } from "@/features/cv/design";
import { EditorialWarm, type CvLayoutInfo } from "./EditorialWarm";
import { visibleBullets, type CvData, type Density, type Position, type TemplateId } from "@/features/cv/model";

/** CV paper colors are part of the printed document (fixed per template), not the app theme. */
const T: Record<Exclude<TemplateId, "editorial_warm_dual">, { paper: string; ink: string; muted: string; accent: string; side: string; head: string; font: string; layout: "sidebar" | "header" | "single" | "twocol" }> = {
  editorial_warm: { paper: "#FBF8F2", ink: "#2B2420", muted: "#7A6A5E", accent: "#B4532A", side: "#F1E8DA", head: "Georgia, 'Times New Roman', serif", font: "Georgia, serif", layout: "sidebar" },
  executive_modern: { paper: "#FFFFFF", ink: "#1C2433", muted: "#5B6676", accent: "#1F3A5F", side: "#F3F5F8", head: "'Helvetica Neue', Arial, sans-serif", font: "'Helvetica Neue', Arial, sans-serif", layout: "header" },
  minimalist_tech: { paper: "#FFFFFF", ink: "#1E2329", muted: "#66707A", accent: "#3D5A73", side: "#FFFFFF", head: "'Helvetica Neue', Arial, sans-serif", font: "'Helvetica Neue', Arial, sans-serif", layout: "single" },
  classic_corporate: { paper: "#FFFFFF", ink: "#1A1A1A", muted: "#555B61", accent: "#22384F", side: "#FFFFFF", head: "'Garamond', 'Georgia', serif", font: "'Garamond', Georgia, serif", layout: "twocol" },
};
const D: Record<Density, { pt: number; gap: number; pad: number }> = { compact: { pt: 8.4, gap: 2.4, pad: 11 }, standard: { pt: 9.3, gap: 3.4, pad: 14 }, spacious: { pt: 10.2, gap: 4.6, pad: 17 } };
const PAGE_MM = 297;

/** Typing updates the editor instantly; the heavy A4 measurement waits until input pauses (flushed before printing). */
const SETTLE_MS = 250;
export function CvDocument({ cv, ...rest }: Parameters<typeof CvDocumentNow>[0]) {
  const [settled, setSettled] = useState(cv); const latest = useRef(cv); latest.current = cv;
  useEffect(() => { if (settled === cv) return; const t = window.setTimeout(() => setSettled(cv), SETTLE_MS); return () => window.clearTimeout(t); }, [cv, settled]);
  useEffect(() => { const flush = () => flushSync(() => setSettled(latest.current)); window.addEventListener("beforeprint", flush); return () => window.removeEventListener("beforeprint", flush); }, []);
  return <CvDocumentNow cv={settled} {...rest} />;
}
const CvDocumentNow = memo(function CvDocumentNow({ page, ...props }: { cv: CvData; template: TemplateId; density: Density; photoUrl?: string | null; onPages?: (n: number) => void; onLayout?: (i: CvLayoutInfo) => void; page?: number }) {
  if (props.template === "editorial_warm" || props.template === "editorial_warm_dual") return <EditorialWarm dual={props.template === "editorial_warm_dual"} cv={props.cv} density={props.density} photoUrl={props.photoUrl ?? null} {...(props.onPages ? { onPages: props.onPages } : {})} {...(page !== undefined ? { page } : {})} {...(props.onLayout ? { onLayout: props.onLayout } : {})} />;
  return <OtherTemplates {...props} template={props.template} />;
});

function OtherTemplates({ cv, template, density, onPages }: { cv: CvData; template: Exclude<TemplateId, "editorial_warm_dual">; density: Density; onPages?: (n: number) => void }) {
  const titles = resolveTitles(cv.sectionTitles); const t = T[template]; const dn = D[density]; const ref = useRef<HTMLDivElement>(null); const [pages, setPages] = useState(2);
  // Keep each block whole: push any block that would cross a page edge onto the next page.
  useLayoutEffect(() => {
    const root = ref.current; if (!root) return;
    const pxPerMm = root.offsetWidth / 210; const blocks = [...root.querySelectorAll<HTMLElement>("[data-keep]")];
    blocks.forEach((b) => { b.style.marginTop = ""; });
    const scale = root.getBoundingClientRect().width / root.offsetWidth || 1; // preview zoom

    for (const b of blocks) {
      const top = (b.getBoundingClientRect().top - root.getBoundingClientRect().top) / scale; const h = b.offsetHeight;
      const pageH = PAGE_MM * pxPerMm; const edge = Math.ceil((top + 1) / pageH) * pageH;
      if (top + h > edge - dn.pad * pxPerMm && h < pageH * 0.8) b.style.marginTop = `${(edge - top) / pxPerMm + dn.pad}mm`;
    }
    const n = Math.max(1, Math.ceil(root.scrollHeight / (PAGE_MM * pxPerMm) - 0.01)); setPages(n); onPages?.(n);
  });
  const st: CSSProperties = { width: "210mm", minHeight: `${PAGE_MM * Math.max(2, pages)}mm`, background: t.paper, color: t.ink, fontFamily: t.font, fontSize: `${dn.pt}pt`, lineHeight: 1.38, position: "relative" };
  const H = ({ children }: { children: ReactNode }) => <h3 data-keep style={{ fontFamily: t.head, color: t.accent, fontSize: "1.05em", letterSpacing: template === "editorial_warm" ? "0.02em" : "0.12em", textTransform: "uppercase", fontWeight: 700, margin: `${dn.gap * 1.6}mm 0 ${dn.gap}mm`, paddingBottom: "1mm", borderBottom: template === "classic_corporate" ? `3px double ${t.accent}` : `1px solid ${t.accent}33` }}>{children}</h3>;
  const positions = cv.positions.filter((p) => p.include);
  const exp = <>{<H>{titles.experience}</H>}{positions.map((p) => <Job key={p.id} p={p} t={t} gap={dn.gap} />)}</>;
  const contact = [[Mail, cv.contact.email], [Phone, cv.contact.phone], [MapPin, cv.contact.location], [Link2, cv.contact.links]] as const;
  const contactList = (dir: "col" | "row") => <div style={{ display: "flex", flexDirection: dir === "col" ? "column" : "row", flexWrap: "wrap", gap: dir === "col" ? "1.4mm" : "1mm 5mm", color: dir === "row" && template === "executive_modern" ? "#E8EDF3" : t.muted }}>
    {contact.filter(([, v]) => v).map(([I, v]) => <span key={v} style={{ display: "flex", gap: "1.5mm", alignItems: "center", wordBreak: "break-word" }}><I size={11} color={dir === "row" && template === "executive_modern" ? "#E8EDF3" : t.accent} />{v}</span>)}</div>;
  const list = (title: string, rows: { id: string; text: string; detail: string; include: boolean }[], Icon?: typeof Award) => rows.some((r) => r.include) && <div><H>{title}</H>
    {rows.filter((r) => r.include).map((r) => <div data-keep key={r.id} style={{ display: "flex", gap: "1.6mm", marginBottom: `${dn.gap * 0.6}mm` }}>{Icon && <Icon size={11} color={t.accent} style={{ marginTop: "0.6mm", flexShrink: 0 }} />}<div><div style={{ fontWeight: 600 }}>{r.text}</div>{r.detail && <div style={{ color: t.muted, fontSize: "0.9em" }}>{r.detail}</div>}</div></div>)}</div>;
  const skills = cv.skills.some((s) => s.include) && <div><H>{titles.skills}</H><div data-keep style={{ display: "flex", flexWrap: "wrap", gap: "1.2mm" }}>{cv.skills.filter((s) => s.include).map((s) => <span key={s.id} style={{ border: `1px solid ${t.accent}55`, borderRadius: template === "minimalist_tech" ? 2 : 99, padding: "0.4mm 2mm", fontSize: "0.88em", fontFamily: template === "minimalist_tech" ? "ui-monospace, Menlo, monospace" : undefined }}>{s.text}</span>)}</div></div>;
  const name = <h1 style={{ fontFamily: t.head, fontSize: "2.5em", lineHeight: 1.05, fontWeight: template === "editorial_warm" || template === "classic_corporate" ? 500 : 700, margin: 0 }}>{cv.contact.name || "Your name"}</h1>;
  const headline = cv.headline && <div style={{ color: t.accent, letterSpacing: "0.14em", textTransform: "uppercase", fontSize: "0.92em", fontWeight: 600, marginTop: "1.5mm" }}>{cv.headline}</div>;
  const summary = cv.summary && <p data-keep style={{ margin: `${dn.gap * 1.2}mm 0 0`, color: t.ink }}>{cv.summary}</p>;
  const footer = <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6mm" }}>{list(titles.education, cv.education, GraduationCap)}{list(titles.certifications, cv.certifications, Award)}{list(titles.languages, cv.languages, Globe)}</div>;
  const pad = `${dn.pad}mm`;
  const guides = Array.from({ length: Math.max(2, pages) - 1 }, (_, i) => <div key={i} className="cv-guide" style={{ position: "absolute", left: 0, right: 0, top: `${PAGE_MM * (i + 1)}mm`, borderTop: "1px dashed #c9b9a6", pointerEvents: "none" }} />);
  let body: ReactNode;
  if (t.layout === "sidebar") body = <div style={{ display: "grid", gridTemplateColumns: "62mm 1fr", minHeight: "inherit" }}>
    <aside style={{ background: t.side, padding: pad }}><div style={{ fontFamily: t.head, color: t.accent, fontSize: "1.05em", fontWeight: 700, marginBottom: "2mm" }}>{titles.contact}</div>{contactList("col")}{skills}{list(titles.languages, cv.languages, Globe)}</aside>
    <main style={{ padding: pad }}>{name}{headline}{summary}{exp}<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6mm" }}>{list(titles.education, cv.education, GraduationCap)}{list(titles.certifications, cv.certifications, Award)}</div></main></div>;
  else if (t.layout === "header") body = <><header style={{ background: t.accent, color: "#fff", padding: `${dn.pad * 0.8}mm ${pad}` }}>{<h1 style={{ fontFamily: t.head, fontSize: "2.4em", margin: 0, fontWeight: 700 }}>{cv.contact.name || "Your name"}</h1>}{cv.headline && <div style={{ letterSpacing: "0.16em", textTransform: "uppercase", fontSize: "0.92em", opacity: 0.85, marginTop: "1.5mm" }}>{cv.headline}</div>}<div style={{ marginTop: "3mm" }}>{contactList("row")}</div></header>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 58mm", gap: "7mm", padding: pad }}><main>{cv.summary && <><H>Professional profile</H>{summary}</>}{exp}</main><aside>{skills}{list(titles.education, cv.education, GraduationCap)}{list(titles.certifications, cv.certifications, Award)}{list(titles.languages, cv.languages, Globe)}</aside></div></>;
  else if (t.layout === "single") body = <div style={{ padding: pad }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "6mm", borderBottom: `2px solid ${t.ink}`, paddingBottom: "3mm" }}><div>{name}{headline}</div><div style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: "0.85em" }}>{contactList("col")}</div></div>{summary}{skills}{exp}{footer}</div>;
  else body = <div style={{ padding: pad }}><div style={{ textAlign: "center", borderBottom: `3px double ${t.accent}`, paddingBottom: "3mm" }}>{name}{headline}<div style={{ display: "flex", justifyContent: "center", marginTop: "2mm" }}>{contactList("row")}</div></div>{summary}{exp}<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8mm" }}><div>{skills}{list(titles.languages, cv.languages, Globe)}</div><div>{list(titles.education, cv.education, GraduationCap)}{list(titles.certifications, cv.certifications, Award)}</div></div></div>;
  return <div id="cv-print" ref={ref} style={st}>{body}{guides}</div>;
}

function Job({ p, t, gap }: { p: Position; t: (typeof T)[keyof typeof T]; gap: number }) {
  const bullets = visibleBullets(p); const dates = [p.start, p.end].filter(Boolean).join(" – ");
  if (p.display === "summary") return <div data-keep style={{ display: "flex", justifyContent: "space-between", gap: "3mm", marginBottom: `${gap * 0.6}mm` }}><span><b>{p.title}</b>{p.employer && <span style={{ color: t.accent }}> · {p.employer}</span>}</span><span style={{ color: t.muted, whiteSpace: "nowrap" }}>{dates}</span></div>;
  return <div data-keep style={{ marginBottom: `${gap * 1.3}mm` }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: "3mm" }}><b style={{ fontSize: "1.08em" }}>{p.title}</b><span style={{ color: t.muted, whiteSpace: "nowrap" }}>{dates}</span></div>
    <div style={{ color: t.accent, fontWeight: 600, display: "flex", gap: "2mm", alignItems: "center" }}><Briefcase size={10} />{p.employer}{p.location && <span style={{ color: t.muted, fontWeight: 400 }}>· {p.location}</span>}</div>
    {bullets.length > 0 && <ul style={{ margin: "1mm 0 0", paddingLeft: "4.2mm", listStyle: "disc" }}>{bullets.map((b) => <li key={b.id} style={{ marginBottom: "0.5mm" }}>{b.text}</li>)}</ul>}
  </div>;
}