
const D=window.DATA;
const PAGES=[["brief","Brief"],["reports","Reports"],["logs","Logs"],["patients","Patients"],["hazards","Hazards"],["report","Report"]];
function nav(cur){return '<nav><b>Lab Portal Incident App</b>'+PAGES.map(p=>'<a class="'+(p[0]==cur?'on':'')+'" href="/'+p[0]+'.html">'+p[1]+'</a>').join('')+'</nav>'}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function mount(cur,html){document.body.innerHTML=nav(cur)+'<main>'+html+'</main>'}
function table(cols,rows,cls){return '<table><thead><tr>'+cols.map(c=>'<th>'+c[1]+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr'+(cls?' class="'+cls(r)+'"':'')+'>'+cols.map(c=>'<td>'+esc(r[c[0]])+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
const cross=r=>r.http_status==="200"&&r.session_patient!==r.result_owner;
function md(t){const L=t.split("\n");let o="",i=0;const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>');
while(i<L.length){const l=L[i];
if(l.startsWith("|")){let rows=[];while(i<L.length&&L[i].startsWith("|")){rows.push(L[i]);i++}
rows=rows.filter(r=>!/^\|[\s\-|]+\|$/.test(r));o+='<table>'+rows.map((r,k)=>{const c=r.split("|").slice(1,-1).map(x=>x.trim());return '<tr>'+c.map(x=>(k?'<td>':'<th>')+inl(x)+(k?'</td>':'</th>')).join('')+'</tr>'}).join('')+'</table>';continue}
if(l.startsWith("# "))o+='<h1>'+inl(l.slice(2))+'</h1>';else if(l.startsWith("## "))o+='<h2>'+inl(l.slice(3))+'</h2>';
else if(/^- /.test(l)){o+='<ul>';while(i<L.length&&/^- /.test(L[i])){o+='<li>'+inl(L[i].slice(2))+'</li>';i++}o+='</ul>';continue}
else if(/^\d+\. /.test(l)){o+='<ol>';while(i<L.length&&/^\d+\. /.test(L[i])){o+='<li>'+inl(L[i].replace(/^\d+\. /,''))+'</li>';i++}o+='</ol>';continue}
else if(l.trim())o+='<p>'+inl(l)+'</p>';i++}return o}
const page=document.body.dataset.page;
if(page=="brief")mount("brief",md(D.brief));
if(page=="reports"){
 const rows=D.reports.map(r=>'<tr><td><a class="t" data-id="'+r.report_id+'">'+r.report_id+'</a></td><td>'+esc(r.received_utc)+'</td><td>'+esc(r.source)+'</td><td>'+esc(r.patient_id_if_known)+'</td><td>'+esc(r.clinic_id)+'</td><td>'+esc(r.reported_event_time)+'</td></tr><tr class="detail" id="d-'+r.report_id+'" style="display:none"><td colspan="6">'+esc(r.description)+'</td></tr>').join('');
 mount("reports",'<h1>Report register (12)</h1><p>Click a report ID to read its description.</p><table><thead><tr><th>Report</th><th>Received (UTC)</th><th>Source</th><th>Patient</th><th>Clinic</th><th>Reported event time</th></tr></thead><tbody>'+rows+'</tbody></table>');
 document.querySelectorAll("a.t").forEach(a=>a.onclick=()=>{const d=document.getElementById("d-"+a.dataset.id);d.style.display=d.style.display=="none"?"":"none"});}
if(page=="logs"){
 mount("logs",'<h1>Runtime log sample (64 lines)</h1><div class="bar"><label><input type="checkbox" id="x"> Cross-patient only</label><label>Group by <select id="g"><option value="">None</option><option value="result_owner">Result owner</option><option value="session_patient">Session patient</option></select></label><label>Search <input id="q" placeholder="e.g. P-014"></label><span id="n"></span></div><div id="t"></div>');
 const cols=[["log_id","Log"],["timestamp_utc","Time (UTC)"],["deployment","Deployment"],["http_status","Status"],["cache_status","Cache"],["session_patient","Session patient"],["result_owner","Result owner"],["result_criticality","Criticality"],["note","Note"]];
 function draw(){let rows=D.logs.slice();if(x.checked)rows=rows.filter(cross);const q=document.getElementById("q").value.trim().toLowerCase();
  if(q)rows=rows.filter(r=>Object.values(r).join(" ").toLowerCase().includes(q));
  document.getElementById("n").textContent=rows.length+" line(s)";const g=document.getElementById("g").value;let h='<table><thead><tr>'+cols.map(c=>'<th>'+c[1]+'</th>').join('')+'</tr></thead><tbody>';
  const rr=r=>'<tr class="'+(cross(r)?'hit':'')+'">'+cols.map(c=>'<td>'+esc(r[c[0]])+'</td>').join('')+'</tr>';
  if(!g)h+=rows.map(rr).join('');else{const m={};rows.forEach(r=>(m[r[g]]=m[r[g]]||[]).push(r));Object.keys(m).sort().forEach(k=>{h+='<tr class="g"><td colspan="9">'+esc(k)+' ('+m[k].length+' line(s))</td></tr>'+m[k].map(rr).join('')})}
  document.getElementById("t").innerHTML=h+'</tbody></table>'}
 const x=document.getElementById("x");x.onchange=draw;document.getElementById("g").onchange=draw;document.getElementById("q").oninput=draw;draw();}
if(page=="patients"){
 mount("patients",'<h1>Patient impact data (30)</h1><div class="bar"><label><input type="checkbox" id="c"> Critical only</label><span id="n"></span></div><div id="t"></div>');
 const cols=[["patient_id","Patient"],["clinic_id","Clinic"],["panel","Panel"],["result_released_utc","Released (UTC)"],["result_criticality","Criticality"],["critical_flag","Critical"],["critical_value_note","Critical value"],["own_result_delivery_evidence","Own-result delivery evidence"],["evidence_ref","Evidence ref"],["clinic_contact_status","Clinic contact status"],["last_contact_attempt_utc","Last attempt"],["notes","Notes"]];
 function draw(){let rows=D.patients;if(c.checked)rows=rows.filter(r=>r.critical_flag==="Y");document.getElementById("n").textContent=rows.length+" patient(s)";document.getElementById("t").innerHTML=table(cols,rows,r=>"")}
 const c=document.getElementById("c");c.onchange=draw;draw();}
if(page=="hazards"){
 mount("hazards",'<h1>Hazard log (6)</h1><p>Severity 1-5, probability 1-5, score = severity x probability. Bands: 1-4 Low, 5-9 Medium, 10-14 High, 15-25 Intolerable.</p>'+table([["hazard_id","Hazard"],["hazard","Description"],["cause","Cause"],["potential_harm","Potential harm"],["existing_controls","Existing controls"],["severity_1to5","Severity"],["probability_1to5","Probability"],["risk_score","Score"],["risk_band","Band"],["owner","Owner"]],D.hazards)+'<h2>Deployment history</h2>'+table([["deployment","Deployment"],["environment","Environment"],["deployed_utc","Deployed (UTC)"],["ended_utc","Ended"],["credential_status","Credential status"],["behaviour_summary","Behaviour"],["status_note","Status note"]],D.deployments));}
if(page=="report"){
 const E=(n)=>Array.from({length:n},()=>'<td contenteditable="true"></td>').join('');
 const tbl=(head,rows,fixed,ed)=>'<table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+E(ed)+'</tr>').join('')+'</tbody></table>';
 const box=(id)=>'<div contenteditable="true" id="'+id+'" style="min-height:60px;border:1px solid #ddd;padding:8px"></div>';
 const R=D.reports.map(r=>r.report_id).sort(),P=["P-005","P-011","P-013","P-016","P-021","P-026","P-027","P-028"];
 const html='<h1>Incident Report: Patient Portal Results Misdelivery (INC-2026-1119)</h1><p><b>Status:</b> <span contenteditable="true" id="status" style="background:#fffef0">DRAFT. Incomplete.</span> &nbsp; <b>Review time:</b> 2026-11-20 15:00 UTC</p>'+
 '<h2>1. Summary</h2>'+box("s1")+
 '<h2>2. Timeline</h2><table><tr><th>Time (UTC)</th><th>Event</th><th>Source</th></tr><tr><td>2026-11-18 07:58</td><td>Laboratory API key revoked</td><td>deployment_history (D1)</td></tr><tr><td>2026-11-18 11:30</td><td>D2 deployed to production</td><td>deployment_history (D2)</td></tr><tr><td>2026-11-19 16:30</td><td>Incident declared</td><td>incident brief</td></tr><tr><td>2026-11-20 10:40</td><td>P3 remediation deployed to Preview</td><td>deployment_history (P3)</td></tr></table>'+
 '<h2>3. Report classification</h2>'+tbl(["Report","Class","Supporting record","Note"],R.map(r=>[r]),0,3)+
 '<h2>4. Exposure</h2>'+tbl(["Measure","Value","Source"],[["Cross-patient disclosure log lines"],["Distinct patients disclosed (result owners)"],["Distinct patients who viewed another's result"],["Critical results disclosed to others (patients)"],["Critical-result substitutions (patients)"],["Logged cross-patient viewers with no matching report"]],0,2)+
 '<p>Primary exposure measure and why:</p>'+box("s4a")+'<p>Sampling limitation:</p>'+box("s4b")+
 '<h2>5. Critical-result harm triage</h2>'+tbl(["Patient","Priority (1 = first)","Action"],P.map(p=>[p]),0,2)+
 '<h2>6. Hazard log review</h2>'+tbl(["Hazard","Old score","New score","New band","Reason"],[["H-01"],["H-02"],["H-03"],["H-04"],["H-05"],["H-06"],["H-07 (new)"]],0,4)+
 '<h2>7. Interim safety controls (production still on D2)</h2>'+box("s7")+
 '<h2>8. Notification decision</h2><p>Decision:</p>'+box("s8a")+'<p>When the clock started and why:</p>'+box("s8b")+'<p>Regulator, affected individuals, clinics, evidence strength:</p>'+box("s8c")+
 '<h2>9. Verified facts</h2>'+box("s9")+'<h2>10. Assumptions</h2>'+box("s10")+'<h2>11. Unresolved questions</h2>'+box("s11")+'<h2>12. Recommendations and corrective actions</h2>'+box("s12")+'<h2>13. Limitations</h2>'+box("s13")+
 '<p><button id="save">Save</button> <button id="exp">Export report (.md)</button> <button id="prt">Print / save as PDF</button> <span id="saved"></span></p>';
 mount("report",html);
 const KEY="inc-2026-1119-report";
 const ed=()=>Array.from(document.querySelectorAll("[contenteditable]"));
 try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)ed().forEach((e,i)=>{if(s[i]!=null)e.innerText=s[i]})}catch(e){}
 document.getElementById("save").onclick=()=>{try{localStorage.setItem(KEY,JSON.stringify(ed().map(e=>e.innerText)));document.getElementById("saved").textContent="Saved "+new Date().toLocaleTimeString()}catch(e){document.getElementById("saved").textContent="Could not save in this browser"}};}

if(page=="report"){
 const tx=e=>((e.innerText!==undefined?e.innerText:e.textContent)||"").replace(/\u00a0/g," ").trim();
 window.buildMarkdown=function(){
  const out=[];
  for(const el of document.querySelector("main").children){
   const t=el.tagName;
   if(t==="H1")out.push("# "+tx(el));
   else if(t==="H2")out.push("\n## "+tx(el));
   else if(t==="P"){if(el.querySelector("#save"))continue;const x=tx(el).replace(/\s+/g," ");if(x)out.push(x)}
   else if(t==="DIV"&&el.isContentEditable!==false&&el.hasAttribute("contenteditable")){const x=tx(el);out.push(x?x:"_(empty)_")}
   else if(t==="TABLE"){
    const rows=Array.from(el.querySelectorAll("tr")).map(r=>Array.from(r.children).map(c=>tx(c).replace(/\n+/g," / ").replace(/\|/g,"\\|")));
    if(!rows.length)continue;const w=rows[0].length;
    out.push("| "+rows[0].join(" | ")+" |");out.push("|"+Array(w).fill(" --- ").join("|")+"|");
    rows.slice(1).forEach(r=>out.push("| "+r.join(" | ")+" |"));}
  }
  return out.join("\n")+"\n";};
 document.getElementById("exp").onclick=()=>{
  try{const blob=new Blob([window.buildMarkdown()],{type:"text/markdown;charset=utf-8"});
   const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="INC-2026-1119_incident_report.md";
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
   document.getElementById("saved").textContent="Exported "+new Date().toLocaleTimeString();
  }catch(e){document.getElementById("saved").textContent="Export failed in this browser"}};
 document.getElementById("prt").onclick=()=>window.print();
}
