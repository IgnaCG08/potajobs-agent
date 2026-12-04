import { useState } from "react";
import { createRoot } from "react-dom/client";
import { EditorialWarm } from "./components/cv/EditorialWarm";
import { DESIGNS, PALETTES, applyDesign, type DesignId } from "./features/cv/presets";
import { normalizeCv, EDITOR_CHOICE, type CvData, type CvExtras } from "./features/cv/model";
import type { CvLayoutInfo } from "./components/cv/EditorialWarm";
import "./print.css";
function App(){
 const [cv,setCv]=useState<(CvData & CvExtras)|null>(null);
 const [design,setDesign]=useState<DesignId>("editor");
 const [palette,setPalette]=useState("forest");
 const [info,setInfo]=useState<CvLayoutInfo|null>(null);
 const [error,setError]=useState("");
 const [photo,setPhoto]=useState<string|null>(null);
 return <><div className="controls"><label>Load local CV JSON <input type="file" accept=".json,application/json" onChange={async e=>{try{const f=e.target.files?.[0];if(!f)return;const raw=JSON.parse(await f.text());if(!raw.contact||!Array.isArray(raw.positions))throw Error("Invalid CV data");setInfo(null);setCv(normalizeCv(raw));setError("");}catch(e){setError(String(e));}}}/></label>
 <label>Template <select value={design} onChange={e=>{const id=e.target.value as DesignId;setInfo(null);setDesign(id);setPalette(DESIGNS.find(d=>d.id===id)!.defaultPalette);}}>{DESIGNS.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
 <label>Palette <select value={palette} onChange={e=>{setInfo(null);setPalette(e.target.value);}}>{PALETTES.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 <label>Optional local photo <input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;setPhoto(URL.createObjectURL(f));setCv(c=>c?{...c,style:{...c.style,photo:{path:"local",show:true,shape:"circle",zoom:1,x:0,y:0}}}:c);}}/></label>
 <button disabled={!cv||!info||info.sidebarOverflowMm>0||info.overflowMm>0} onClick={()=>window.print()}>Save as PDF</button>
 {info&&<span>{info.pages} pages · sidebar overflow {info.sidebarOverflowMm} mm · beyond two pages {info.overflowMm} mm</span>}{error&&<p role="alert">{error}</p>}</div>
 {cv&&<EditorialWarm key={design+":"+palette} cv={applyDesign(cv,design,palette)} variant={design} dual={design!=="ats"} density={EDITOR_CHOICE.density} photoUrl={photo} onLayout={setInfo}/>}</>;
}
createRoot(document.getElementById("root")!).render(<App/>);
