import { useState } from "react";
import { createRoot } from "react-dom/client";
import { CvDocument } from "./components/cv/CvDocument";
import { normalizeCv, withEditorChoice, EDITOR_CHOICE, type CvData, type CvExtras } from "./features/cv/model";
import type { CvLayoutInfo } from "./components/cv/EditorialWarm";
import "./print.css";
function App(){
 const [cv,setCv]=useState<(CvData & CvExtras)|null>(null);
 const [info,setInfo]=useState<CvLayoutInfo|null>(null);
 const [error,setError]=useState("");
 const [photo,setPhoto]=useState<string|null>(null);
 return <><div className="controls"><label>Load local CV JSON <input type="file" accept=".json,application/json" onChange={async e=>{try{const f=e.target.files?.[0];if(!f)return;const raw=JSON.parse(await f.text());if(!raw.contact||!Array.isArray(raw.positions))throw Error("Invalid CV data");setInfo(null);setCv(withEditorChoice(normalizeCv(raw)));setError("");}catch(e){setError(String(e));}}}/></label>
 <label>Optional local photo <input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;setPhoto(URL.createObjectURL(f));setCv(c=>c?{...c,style:{...c.style,photo:{path:"local",show:true,shape:"circle",zoom:1,x:0,y:0}}}:c);}}/></label>
 <button disabled={!cv||!info||info.sidebarOverflowMm>0||info.overflowMm>0} onClick={()=>window.print()}>Save as PDF</button>
 {info&&<span>{info.pages} pages · sidebar overflow {info.sidebarOverflowMm} mm · beyond two pages {info.overflowMm} mm</span>}{error&&<p role="alert">{error}</p>}</div>
 {cv&&<CvDocument cv={cv} template={EDITOR_CHOICE.template} density={EDITOR_CHOICE.density} photoUrl={photo} onLayout={setInfo}/>}</>;
}
createRoot(document.getElementById("root")!).render(<App/>);
