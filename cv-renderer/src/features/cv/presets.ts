import { EDITOR_CHOICE, PALETTES, resolveStyle, withEditorChoice, applyPalette, type CvData, type CvExtras } from "./model";
export const DESIGNS = [
 {id:"editor",name:"Editor's Choice",layout:"dual",defaultPalette:"forest"},
 {id:"ats",name:"Potajobs ATS",layout:"single",defaultPalette:"charcoal"},
 {id:"executive",name:"Potajobs Executive",layout:"executive",defaultPalette:"midnight"},
] as const;
export type DesignId = typeof DESIGNS[number]["id"];
export function applyDesign(cv:CvData & CvExtras, id:DesignId, paletteId:string){
 const base=withEditorChoice(cv);
 const p=PALETTES.find(p=>p.id===paletteId)??PALETTES.find(p=>p.id===DESIGNS.find(d=>d.id===id)?.defaultPalette)??PALETTES[2]!;
 const style=applyPalette(resolveStyle(base.style),p.id);
 // Replace inherited accent overrides as well, so switching palettes is coherent.
 // Exact original Editor's Choice colors remain available for its default Forest palette.
 if(id!=="editor"||p.id!=="forest") {
  for(const token of Object.values(style.tokens)) if(token.color) token.color=p.accent;
 }
 if(id==="ats"){style.headingStyle="underline"; if(style.photo)style.photo={...style.photo,show:false};}
 return {...base,style};
}
export {PALETTES,EDITOR_CHOICE};
