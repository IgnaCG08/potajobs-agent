/** Pure page packer for Editorial Warm. Heights are measured in px at real A4 width.
 * h1 = height inside page 1's main column, hN = height on a continuation page.
 * parts = [header, bullet1, bullet2, ...] heights. Roles stay whole by default; they split between bullets only
 * when taller than a page, or when the hole left on the page would exceed `splitGap` (min 2 bullets each side). */
export type Block = { key: string; h1: number; hN: number; keepWithNext?: boolean; parts1?: number[]; partsN?: number[] };
export type Placed = { key: string; from?: number; to?: number };
export type Layout = { pages: Placed[][]; overflow: boolean; used: number[] };
export type PaginateOpts = { cap1: number; capN: number; footer1: number; footerN: number; contN?: number; splitGap?: number };

export const MIN_SPLIT = 2;

export function paginate(blocks: Block[], opt: PaginateOpts): Layout {
  const pages: Placed[][] = [[]]; const usedList: number[] = [0]; let overflow = false;
  const first = () => pages.length === 1;
  const cap = () => Math.max(0, first() ? opt.cap1 - opt.footer1 : opt.capN - opt.footerN);
  const h = (b: Block) => (first() ? b.h1 : b.hN);
  const parts = (b: Block) => (first() ? b.parts1 : b.partsN);
  const cur = () => pages[pages.length - 1]!;
  let used = 0;
  const newPage = () => { usedList[usedList.length - 1] = used; pages.push([]); usedList.push(0); used = 0; };
  // Continuation heading is only drawn (and only reserved) when a continuation page starts with a role.
  const enter = (b: Block) => { if (!first() && cur().length === 0 && b.key.startsWith("job:")) used += opt.contN ?? 0; };
  const head = (b: Block) => { const p = parts(b); return p && p.length > 1 ? p[0]! + p[1]! : h(b); };
  

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!; const next = blocks[i + 1];
    enter(b);
    const need = h(b) + (b.keepWithNext && next ? head(next) : 0);
    if (used + need <= cap()) { cur().push({ key: b.key }); used += h(b); continue; }
    const p = parts(b); const total = p ? p.length - 1 : 0;
    // Balance split: fill a large hole instead of moving the whole role, keeping >= 2 bullets on each side.
    if (p && total >= MIN_SPLIT * 2 && cur().length > 0 && cap() - used > (opt.splitGap ?? Infinity)) {
      let sz = p[0]!; let to = 0;
      while (to < total - MIN_SPLIT && used + sz + p[to + 1]! <= cap()) { sz += p[to + 1]!; to++; }
      if (to >= MIN_SPLIT) {
        cur().push({ key: b.key, from: 0, to }); used += sz; newPage(); enter(b);
        splitRest(b, to); continue;
      }
    }
    if (cur().length > 0) { newPage(); enter(b); }
    if (used + h(b) <= cap() || !p) { if (used + h(b) > cap()) overflow = true; cur().push({ key: b.key }); used += h(b); continue; }
    splitRest(b, 0);
  }
  usedList[usedList.length - 1] = used;
  return { pages, overflow, used: usedList };

  // Entry taller than a page: split between bullets, header travels with the first bullets.
  function splitRest(b: Block, start: number) {
    let bullet = start; const total = (b.partsN ?? b.parts1)!.length - 1;
    while (bullet < total) {
      const p = parts(b)!; let sz = p[0]!; let to = bullet;
      while (to < total && used + sz + p[to + 1]! <= cap()) { sz += p[to + 1]!; to++; }
      if (to === bullet) { if (cur().length > 0) { newPage(); enter(b); continue; } to = bullet + 1; sz += p[to]!; overflow = true; }
      cur().push(bullet === 0 && to === total ? { key: b.key } : { key: b.key, from: bullet, to }); used += sz; bullet = to;
      if (bullet < total) { newPage(); enter(b); }
    }
  }
}

/** How far the content runs past `target` pages, in px (0 when it fits). */
export function overflowPx(l: Layout, target = 2): number { return l.used.slice(target).reduce((a, b) => a + b, 0); }

/** Spacing steps tried, in order, when the CV runs past two pages. Font size is never part of the fit pass. */
export const FIT_STEPS = [1, 0.95, 0.9] as const;
export function nextFitStep(step: number, pages: number, target = 2): number { return pages > target && step < FIT_STEPS.length - 1 ? step + 1 : step; }

/** Largest space users, so the overflow panel can explain what needs room. */
export function contributors(blocks: { key: string; label: string; h: number }[], n = 4) { return [...blocks].sort((a, b) => b.h - a.h).slice(0, n); }