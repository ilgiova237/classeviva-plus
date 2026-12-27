// All filter values live only in the current view. Keep the original row IDs for details.
function recordFlags(key,r) {
  const files=Array.isArray(r[4]) && r[4].length;
  switch(key) {
    case "board": return [r[6]?"Da leggere":r[8]===true?"Letto":"",files?"Con allegati":"",r[7]===false?"Non attiva":""];
    case "materials": return [files?"Con allegati":"Senza allegati",r[5],r[6]];
    case "homework": return [r[5]?"Svolto":"Da svolgere",r[1]];
    case "payments": return [r[6]?"Scaduto":"",parseFloat(String(r[5]).replace(",","."))>0?"Con versamenti":""];
    case "absences": return [r[1],["Da giustificare","In attesa","Giustificato"].find(s=>r[2]?.includes(s))];
    case "grades": return [r[6],Number.isFinite(r[7]) && r[8]>0?"Con peso":"Escluso dalla media"];
    case "notes": case "lessons": return [r[1],r[2]];
    case "talks": case "reports": case "teachers": case "messages": return [r[1]];
    default:return [];
  }
}
function refineList(main,page) {
  const finder=main.querySelector(".finder");
  if(!finder)return;
  const rows=[...main.querySelectorAll("a.row")];
  const tags=new Set();
  for(const row of rows){
    const [key,id]=row.hash.slice(1).split("/");
    const r=profile[key][id];
    for(const label of recordFlags(key,r))if(label)tags.add(label);
  }
  const panel=document.createElement("details");
  panel.className="card refine";
  panel.innerHTML='<summary>Filtri avanzati <output></output></summary>'+
    '<div class="date-range"><label>Dal<input type="date"></label><label>Al<input type="date"></label></div>'+
    '<div class="refine-tags"></div><button type="button">Azzera filtri</button>';
  finder.after(panel);
  const group=panel.querySelector(".refine-tags");
  for(const tag of [...tags].sort((a,b)=>String(a).localeCompare(String(b),"it"))){
    const label=document.createElement("label");
    const box=document.createElement("input");
    box.type="checkbox";
    box.value=tag;
    label.append(box,document.createTextNode(tag));
    group.append(label);
  }
  panel.onchange=filterRows;
  panel.querySelector("button").onclick=()=>{
    main.querySelectorAll(".refine input, .finder input, #active-only").forEach(i=>{
      if(i.type==="checkbox")i.checked=false;
      else i.value="";
    });
    main.querySelectorAll(".section-filter,.agenda-kind").forEach(s=>s.selectedIndex=0);
    for(const [name,title] of [["month","Mese"],["subject","Materia"]]){
      const btn=main.querySelector(".pick-"+name);
      if(btn){delete btn.dataset[name];(btn.querySelector("span")||btn).textContent=title;}
    }
    filterRows();
  };
  updateResultCount();
}
function extraPredicate(){
  const panel=document.querySelector("main .refine");
  if(!panel)return ()=>true;
  const [from,to]=panel.querySelectorAll("input[type=date]");
  const tags=[...panel.querySelectorAll(":checked")].map(b=>b.value);
  const start=from.value,end=to.value;
  return (row,r)=>{
    const date=(r[0]||"").slice(0,10);
    if((start||end) && (!date || date<start || (end && date>end)))return false;
    if(!tags.length)return true;
    const flags=recordFlags(row.hash.slice(1).split("/")[0],r);
    return tags.every(tag=>flags.includes(tag));
  };
}
function updateResultCount(){
  const output=document.querySelector(".refine output");
  if(!output)return;
  const rows=[...document.querySelectorAll("main .row")];
  output.textContent=rows.filter(row=>!row.hidden).length+" / "+rows.length;
}
function refineDetail(sheet,key,r) {
  const fields=[];
  if(["homework","absences","board","payments"].includes(key))
    fields.push(...recordFlags(key,r).filter(t=>t && t!==r[1] && t!==r[2]));
  if(key==="materials")fields.push(r[5],r[6]);
  if(key==="grades" && profile.averages && Number.isFinite(r[7]) && r[7]>=0 && r[7]<=10){
    const gauge=document.createElement("progress");
    gauge.max=10;gauge.value=r[7];gauge.setAttribute("aria-label","Voto in decimi");
    sheet.append(gauge);
  }
  if(["materials","board"].includes(key) && Array.isArray(r[4]) && r[4].length){
    const list=document.createElement("details");
    list.className="file-summary";
    const title=document.createElement("summary");
    title.textContent="Allegati · "+r[4].length;
    list.append(title);
    for(const file of r[4]){
      const line=document.createElement("p");
      line.textContent=file[1];
      list.append(line);
    }
    sheet.append(list);
    if(profile.offline)fields.push("Download non disponibile offline");
  }
  for(const text of new Set(fields.filter(Boolean))){
    const chip=document.createElement("span");
    chip.className="record-chip";
    chip.textContent=text;
    sheet.append(chip);
  }
}
function mealReport(selected,week,reserved,dayName){
  const month=mealDays.filter(d=>(d>31)===(selected>31));
  const summary=(name,days)=>{
    const bookings=days.filter(d=>reserved.includes(d));
    return '<div class="between"><b>'+name+'</b><span>'+bookings.length+(bookings.length===1?' pasto · ':' pasti · ')+euro(bookings.length*4)+'</span></div>';
  };
  return '<details class="card meal-report"><summary>Consumi e menù del mese</summary>'+
    summary("Settimana",week)+summary("Mese",month)+
    month.map(d=>'<a class="between" href="#mensa/'+d+'"><span>'+dayName(d)+'<small>'+
      mealNames[(new Date(2024,9,d).getDay()+6)%7]+'</small></span><b>'+
      (reserved.includes(d)?"Prenotato":d<30?"Chiuso":"Disponibile")+'</b></a>').join("")+
      '<small>Simulazione · La prenotazione si modifica nella scheda del giorno.</small></details>';
}
function refineDemo(page){
  if(!["colloqui","pls","pagamenti","extra","materiali","bacheca"].includes(page))return;
  const main=document.querySelector("main");
  const cards=[...main.querySelectorAll(":scope > .card")];
  if(cards.length<2 || main.querySelector('input[type="search"]'))return;
  const label=document.createElement("label");
  label.className="card demo-filter";
  label.innerHTML='<input type="search" placeholder="Cerca in questa pagina" aria-label="Cerca in questa pagina"><output></output>';
  cards[0].before(label);
  const input=label.querySelector("input");
  input.oninput=()=>{
    const q=input.value.trim().toLocaleLowerCase("it");
    for(const card of cards)card.hidden=!card.textContent.toLocaleLowerCase("it").includes(q);
    label.querySelector("output").textContent=cards.filter(c=>!c.hidden).length+" / "+cards.length;
  };
  input.oninput();
}

function dailyIndex(main){
  const sections=[...main.querySelectorAll("section[data-daily]")];
  if(sections.length<2)return;
  const rail=document.createElement("div");
  rail.className="daily-index";
  rail.setAttribute("role","group");
  rail.setAttribute("aria-label","Attività del giorno");
  for(const section of sections){
    const button=document.createElement("button");
    button.textContent=section.querySelector("h3").firstChild.textContent.trim()+" · "+section.querySelectorAll(".row").length;
    button.setAttribute("aria-pressed","false");
    button.onclick=()=>{
      const active=button.getAttribute("aria-pressed")==="true";
      for(const b of rail.children)b.setAttribute("aria-pressed","false");
      button.setAttribute("aria-pressed",String(!active));
      for(const s of sections)s.hidden=!active && s!==section;
    };
    rail.append(button);
  }
  sections[0].before(rail);
}
function localDataSummary(main){
  const details=document.createElement("details");
  details.className="card data-usage";
  details.innerHTML="<summary>Dati sul dispositivo</summary><p></p>";
  details.querySelector("p").textContent=profile.copy?
    "Copia offline attiva. Le dimensioni indicano il contenuto caricato, esclusi gli allegati e la cifratura.":
    "Copia offline disattivata. Le dimensioni riguardano il registro aperto in memoria.";
  main.append(details);
  details.ontoggle=()=>{
    if(!details.open || details.querySelector("progress"))return;
    renderSizes(details);
  };
}
function renderSizes(details){
  const sizes=[];
  for(const [id,title] of Object.entries({...labels,...services,grades:"Valutazioni",agenda:"Agenda"})){
    if(!Array.isArray(profile[id]) || !profile[id].length)continue;
    sizes.push([title,new Blob([JSON.stringify(profile[id])]).size,profile[id].length]);
  }
  const total=sizes.reduce((a,b)=>a+b[1],0);
  for(const [title,size,count] of sizes.sort((a,b)=>b[1]-a[1])){
    const line=document.createElement("label");
    line.textContent=title+" ("+count+") · "+size.toLocaleString("it-IT")+" B";
    const bar=document.createElement("progress");
    bar.max=total;bar.value=size;
    line.append(bar);
    details.append(line);
  }
}
