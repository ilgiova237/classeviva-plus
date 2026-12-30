// Translate fixed controls only. Never rewrite a subject, grade, message or user name.
const controlsEN={
  "Tutti i documenti":"All documents","Tutti i compiti":"All homework","Tutti gli eventi":"All events",
  "Tutte le comunicazioni":"All notices","Materia":"Subject","Profilo":"Profile","Assistenza":"Help",
  "Scansiona QR Code":"Scan QR code","Visualizza Badge":"Show badge","Anno precedente web":"Previous year online",
  "Presentazione Scuola":"School overview","Aspetto del registro":"Register appearance",
  "Vedi tutti":"View all","Azzera filtri":"Reset filters","Filtri avanzati":"Advanced filters",
  "Torna a oggi":"Back to today","Mese corrente":"Current month","Ultime valutazioni":"Latest grades",
  "Da svolgere":"To do","Svolti":"Completed","Raggruppa per docente":"Group by teacher",
  "Raggruppa per cartella":"Group by folder","Pagina vuota":"Empty page",
  "Tutti i colloqui":"All meetings","Generali":"General","Individuali":"Individual","Tipo di colloquio":"Meeting type",
  "Oggi":"Today","Dashboard":"Dashboard","Funzioni":"Features","Extra":"More","Agenda":"Planner",
  "Registro personale":"My register","Lezioni":"Lessons","Valutazioni":"Grades","Materie":"Subjects",
  "Assenze":"Attendance","Statistiche":"Statistics","Compiti":"Homework","Materiali":"Materials",
  "Colloqui":"Meetings","Note":"Notes","Pagelle":"Reports","Bacheca":"Noticeboard","Servizi":"Services",
  "Sincronizzazione":"Sync","Messaggi":"Messages","Docenti":"Teachers","Pagamenti":"Payments",
  "Progettazione didattica":"Curriculum plans","Pagelle e documenti":"Reports and documents",
  "Bacheca Ministeriale":"Ministry notices","Mensa":"Canteen","Impostazioni":"Settings","Scuro":"Dark",
  "Tema":"Theme","Come all’apertura":"System default","Chiaro":"Light","Aspetto":"Appearance",
  "Lingua dei comandi":"Interface language","Lingua degli strumenti locali":"Tool language",
  "Controlla aggiornamenti su GitHub":"Check for updates on GitHub","Aggiorna":"Refresh",
  "Apri web.spaggiari.eu":"Open web.spaggiari.eu","Esci e rimuovi la sessione":"Sign out and remove session",
  "Scegli profilo":"Select profile","Cerca e filtra":"Search and filter","Cerca":"Search","Filtra":"Filter",
  "Indietro":"Back","Esci":"Sign out","Chiudi":"Close","Annulla":"Cancel","Salva":"Save",
  "Cerca su tre mesi":"Search three months","Cerca in agenda":"Search planner","Agenda · 3 mesi":"Three-month planner",
  "Seleziona data":"Select date","Personalizza Dashboard":"Edit dashboard","Tutte le attività":"All activities",
  "Tutti gli stati":"All statuses","Documento":"Document","Documenti":"Documents","Scrutini":"Results",
  "Libretto Web":"Justifications","Tutte le materie":"All subjects","Tutti i mesi":"All months",
  "Erogazioni liberali":"Donations","Scadenze":"Deadlines","Aggiornamento":"Refreshing","Riprova ora":"Retry now",
  "Privacy e dati sul telefono":"Privacy and local data","Docenti e disponibilità":"Teachers and availability",
  "Stato del colloquio":"Meeting status","Stato della giustificazione":"Justification status",
  "Altre valutazioni":"More grades","Allegati":"Attachments","Mostra meno":"Show less","Vedi di più":"Show more"
};
function localizeControls(root){
  if(toolUI.ctx().lang!=="en"){
    for(const node of root.querySelectorAll("[data-it-aria-label]"))node.setAttribute("aria-label",node.dataset.itAriaLabel);
    return;
  }
  const translate=s=>Object.hasOwn(controlsEN,s.trim())?s.replace(s.trim(),controlsEN[s.trim()]):s;
  const fixed='.pick-month:not([data-month]) span,.agenda-subject span,.pick-subject:not([data-subject]) span,.refine summary,.refine button,.profile-switch span:last-child,.group-folders,.jump-today,.chart-empty span,.daily-index a,.daily-index button,.work-picks option,nav a,header .title,header .leave,header a[href="cvplus://exit"],.tabs a,.action,.appearance h3,.appearance b,.tool-language,.tile-refresh span,.privacy-control summary,.term-events h2,.between>button,.meeting-kind option,.meeting-status option:first-child,.absence-status option:first-child,.agenda-kind option,.section-filter option:first-child,.read-homework,main a[href^="#"]:not([href*="/"]):not(.row):not(.monogram)>b';
  for(const node of root.querySelectorAll(fixed)){
    if(node.closest(".row,.summary,.accounts,.school-doc"))continue;
    for(const text of node.childNodes)if(text.nodeType===3)text.data=translate(text.data);
  }
  for(const el of root.querySelectorAll("nav,header a,header button,main select,input[type=search]")){
    for(const attr of ["aria-label","placeholder"])if(el.hasAttribute(attr)){
      if(!el.hasAttribute("data-it-"+attr))el.setAttribute("data-it-"+attr,el.getAttribute(attr));
      el.setAttribute(attr,translate(el.getAttribute("data-it-"+attr)));
    }
  }
}
// The register receives only data accessible in the selected school profile.
function showAgendaRange(encoded){
  if(document.body.dataset.screen!=="agenda"||document.querySelector("dialog[open]"))return;
  const rows=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))));
  const panel=document.createElement("dialog");
  panel.className="filters-sheet term-events";
  panel.innerHTML='<div class="between"><h2>Agenda · 3 mesi</h2><button>Chiudi</button></div>'+
    '<p class="small">Mese precedente, selezionato e successivo</p>'+
    '<input type="search" placeholder="Cerca in agenda" aria-label="Cerca in agenda"><output aria-live="polite"></output><section></section>';
  const input=panel.querySelector("input");
  input.oninput=()=>{
    const query=input.value.toLocaleLowerCase("it").trim();
    const matches=rows.filter(r=>r.join(" ").toLocaleLowerCase("it").includes(query));
    panel.querySelector("output").textContent=matches.length+" / "+rows.length;
    const list=panel.querySelector("section");
    list.replaceChildren();
    for(const row of matches){
      const item=document.createElement("article");
      item.className="card";
      const head=document.createElement("b");
      head.textContent=[dateLabel(row[0]),row[1]].join(" · ");
      const content=document.createElement("p");
      content.textContent=row.slice(2).filter(Boolean).join(" · ");
      item.append(head,content);
      list.append(item);
    }
  };
  panel.querySelector("button").onclick=()=>panel.dismiss();
  panel.onclose=()=>panel.remove();
  document.body.append(panel);
  input.oninput();
  localizeControls(panel);
  openPanel(panel);
}
const tileReads={m:"grades",v:"grades",g:"grades",e:"agenda",l:"lessons",h:"homework",a:"absences",b:"board",t:"talks",n:"notes",r:"reports"};
function arrangeRegister(main,page){
  if(page==="absences" || page==="attendance"){
    const libretto=document.querySelector('header .tabs a[href="#justify"]');
    if(libretto){
      libretto.className="action outline";
      main.append(libretto);
    }
  }
  const first=main.querySelector(".pick-subject");
  if(page==="homework" && first){
    const row=document.createElement("div");
    row.className="work-picks";
    first.before(row);
    row.append(first,main.querySelector(".pick-month"),main.querySelector(".section-filter"));
  }
  const filters=main.querySelector(".agenda-filters");
  if(page==="agenda" && filters){
    filters.before(filters.querySelector(".agenda-kind"));
    const month=main.querySelector(".month-picker");
    if(month)filters.append(month);
  }
}
function addRegisterTools(main,page){
  if(page==="canteen"||page==="pls")bindSchoolViews(main);
  if(page==="payments" && stack[stack.length-1]==="payments" && profile.payments?.length){
    const cents=profile.payments.map(r=>{
      const match=/^([0-9]+)(?:,([0-9]{1,2}))? €$/.exec(r[7]);
      return match?Number(match[1])*100+Number((match[2]||"").padEnd(2,"0")):null;
    });
    const known=cents.filter(Number.isSafeInteger);
    if(known.length){
      const amount=(known.reduce((sum,n)=>sum+n,0)/100).toLocaleString(toolUI.ctx().lang==="en"?"en-IE":"it-IT",{style:"currency",currency:"EUR"});
      const label=toolUI.ctx().lang==="en"?"Estimated outstanding amount":"Residuo stimato";
      main.insertAdjacentHTML("afterbegin",'<aside class="card payment-total"><b>'+label+' · '+amount+'</b><p>'+known.length+' / '+cents.length+
        (toolUI.ctx().lang==="en"?" instalments with known amounts":" rate con importi disponibili")+'</p></aside>');
    }
  }
  if(page==="register"&&!profile.offline){
    for(const tile of main.querySelectorAll("[data-widget]")){
      const id=tile.dataset.widget,key=tileReads[id];
      if(!key)continue;
      const button=document.createElement("a");
      button.className="tile-refresh";
      button.href="cvplus://tile/"+key;
      button.setAttribute("aria-label","Aggiorna "+registerTiles[id][0]);
      button.innerHTML=schoolIcon("refresh")+"<span>Aggiorna</span>";
      const when=profile.stale?.[key]||profile.fetchedAt?.[key];
      if(when){
        const stamp=document.createElement("small");
        stamp.className="tile-time";
        stamp.textContent=(profile.stale?.[key]?"⚠ ":"")+when;
        button.prepend(stamp);
      }
      tile.append(button);
    }
  }
  if(page==="agenda"&&!profile.offline)
    main.insertAdjacentHTML("afterbegin",'<a class="action outline range-button" href="cvplus://tile/range">Cerca su tre mesi</a>');
  if(page==="preferences"||page==="account"){
    main.insertAdjacentHTML("beforeend",'<details class="card privacy-control"><summary>Privacy e dati sul telefono</summary>'+
      '<p>La sessione è gestita sul dispositivo. Con il salvataggio attivo puoi riaprire il registro finché la scuola consente l’accesso.</p>'+
      '<p>Copia offline · '+(profile.copy?"Attiva":"Disattivata")+'<br>Controlli in background · '+(profile.background?"Attivi":"Disattivati")+'</p>'+
      '<p>Esci e rimuovi cancella la sessione e la copia del registro di questo profilo. I file già esportati restano nella destinazione scelta. Per le informative della scuola consulta il portale.</p>'+
      (remembered?link("sync","Sincronizzazione"):"")+portalLink()+'</details>'+
      '<a class="action outline" href="cvplus://updates">Controlla aggiornamenti su GitHub</a>');
  }
  if(page==="talks" && profile.talks?.length){
    const select=document.createElement("select");
    select.setAttribute("aria-label","Stato del colloquio");
    select.className="meeting-status";
    for(const state of new Set(["Tutti gli stati",...profile.talks.map(r=>r[5]||"Stato non indicato")]))
      select.add(new Option(state,state));
    const kind=document.createElement("select");
    kind.className="meeting-kind";
    for(const [id,title] of [["","Tutti i colloqui"],["Individuale","Individuali"],["Generale","Generali"]])kind.add(new Option(title,id));
    kind.setAttribute("aria-label","Tipo di colloquio");
    kind.onchange=()=>filterRows();
    select.onchange=()=>filterRows();
    main.prepend(kind);
    main.prepend(select);
  }
  if(page==="justify"){
    const select=document.createElement("select");
    select.className="absence-status";
    select.setAttribute("aria-label","Stato della giustificazione");
    const groups=[...main.querySelectorAll(".event-group")];
    select.add(new Option("Tutti gli stati",""));
    groups.forEach((g,i)=>select.add(new Option(g.querySelector("h3").textContent,String(i))));
    select.onchange=()=>groups.forEach((g,i)=>g.hidden=!!select.value&&String(i)!==select.value);
    if(groups.length>1)main.prepend(select);
  }
  if(page==="register"){
    const logo=document.querySelector("header .title");
    const mark=document.createElement("span");
    mark.className="dashboard-sign";
    mark.textContent="CV+";
    mark.setAttribute("aria-label","ClasseViva+");
    logo.prepend(mark);
  }
}
function additionalFields(sheet,key,r){
  const line=(label,value)=>{
    if(value===null||value===undefined||value==="")return;
    const row=document.createElement("p");
    row.className="school-field";
    const name=document.createElement("b");
    name.textContent=label;
    if(toolUI.ctx().lang==="en" && !(key==="reports"&&label!=="Esito"&&label!=="Materie valutate")){
      const labels={"Esito":"Outcome","Materie valutate":"Assessed subjects","Stato indicato dalla scuola":"School status",
        "Risposta della scuola":"School reply","Materia":"Subject","Prenotazione":"Booking","Posti indicati":"Available seats","Residuo calcolato":"Estimated balance"};
      if(Object.hasOwn(labels,label))name.textContent=labels[label];
    }
    row.append(name,document.createTextNode(String(value)));
    sheet.append(row);
  };
  if(key==="reports"&&r[4]==="report"){
    line("Esito",r[5]||(toolUI.ctx().lang==="en"?"See official document":"Consulta il documento ufficiale"));
    if(Array.isArray(r[6])&&r[6].length)line("Materie valutate",r[6].length);
    if(Array.isArray(r[6]))for(const [subject,value] of r[6])line(subject,value);
  }
  if(key==="absences"){
    line("Stato indicato dalla scuola",r[5]);
    line("Risposta della scuola",r[6]);
  }
  if(key==="talks"){
    line("Materia",r[7]);
    line("Prenotazione",r[5]||(toolUI.ctx().lang==="en"?"Check school portal":"Da verificare sul portale"));
    if(Number.isInteger(r[6]))line("Posti indicati",r[6]);
    const en=toolUI.ctx().lang==="en";
    const hint=document.createElement("p");
    hint.className="booking-guidance";
    if(r[5]==="Prenotato")hint.textContent=en?"Check the booking on the portal before changing it.":"Controlla la prenotazione sul portale prima di modificarla.";
    else if(r[5]==="Annullato")hint.textContent=en?"Cancelled. Check new dates on the portal.":"Prenotazione annullata. Verifica le nuove date sul portale.";
    else if(r[6]===0)hint.textContent=en?"No seats shown. Check again on the portal.":"Nessun posto indicato come libero. Ricontrolla sul portale.";
    if(hint.textContent)sheet.append(hint);
  }
  if(key==="payments")line("Residuo calcolato",r[7]);
}
function schoolFiles(page){
  const meals=page==="canteen";
  const en=toolUI.ctx().lang==="en";
  const pattern=meals?/\b(mensa|refezione|men[uù] scolastic[oi]|buoni pasto|men[uù]|ristorazione scolastica)(?=$|[ ._-])/i:
    /\b(pls|progettazione didattica|programmazione didattica|piano di lavoro|patto formativo)\b/i;
  const matches=[];
  for(const key of ["board","materials","reports"]){
    for(const [i,row] of (profile[key]||[]).entries()){
      const files=Array.isArray(row[4])?row[4].map(f=>f[1]):[];
      if(pattern.test([row[1],row[2],...files].join(" ")))
        matches.push({key,i,row,files});
    }
  }
  matches.sort((a,b)=>b.row[0].localeCompare(a.row[0]));
  const cards=matches.map(({key,i,row,files})=>{
    const downloads=profile.offline?"":files.map((name,n)=>'<a class="action outline" href="cvplus://file/'+key+'/'+i+'/'+n+'">'+
      (en?"Download":"Scarica")+' · '+esc(name)+'</a>').join("");
    return '<article class="school-links" data-files="'+Number(files.length>0)+'"><a class="card school-doc" href="#'+key+'/'+i+'"><small>'+esc(dateLabel(row[0]))+'</small><b>'+
      esc(row[1])+'</b><small>'+files.map(esc).join(" · ")+'</small></a>'+downloads+'</article>';
  }).join("");
  const note=meals?"Per il saldo e le prenotazioni apri il servizio mensa sul portale.":
    "Per confermare la presa visione o firmare apri il documento sul portale.";
  const buttons=en?["All","Files","Service"]:["Tutti","Allegati","Servizio"];
  return '<div class="school-views">'+buttons.map((name,i)=>'<button aria-pressed="'+(i===0)+'">'+name+'</button>').join("")+'</div>'+
    '<p class="small school-note">'+(en?"Matches in loaded notices, materials and documents.":"Risultati tra avvisi, materiali e documenti caricati.")+'</p>'+
    cards+'<p class="card school-none" '+(cards?"hidden":"")+'>'+(en?"No matches in loaded data.":"Nessuna corrispondenza nei dati caricati.")+'</p>'+
    '<article class="card school-portal" hidden><h3>'+ (en?"School service":"Servizio scolastico")+'</h3><p>'+
    (en?(meals?"Check your balance and bookings on the school portal.":"Open the school portal to acknowledge or sign documents."):note)+'</p>'+portalLink()+'</article>';
}
function bindSchoolViews(main){
  const buttons=[...main.querySelectorAll(".school-views button")];
  const docs=[...main.querySelectorAll(".school-links")];
  const en=toolUI.ctx().lang==="en";
  const search=document.createElement("input");
  search.type="search";
  search.placeholder=en?"Search by title or file":"Cerca per titolo o file";
  search.setAttribute("aria-label",search.placeholder);
  search.className="document-search";
  const count=document.createElement("output");
  const note=main.querySelector(".school-note");
  note.after(search,count);
  const index=docs.map(d=>d.querySelector(".school-doc").textContent.toLocaleLowerCase("it"));
  let tab=0;
  function refresh(){
    const service=tab===2;
    const query=search.value.trim().toLocaleLowerCase("it");
    main.querySelector(".school-portal").hidden=!service;
    note.hidden=search.hidden=count.hidden=service;
    let visible=0;
    docs.forEach((d,i)=>{
      d.hidden=service||(tab===1&&d.dataset.files==="0")||!index[i].includes(query);
      if(!d.hidden)visible++;
    });
    count.textContent=visible+" / "+docs.length;
    main.querySelector(".school-none").hidden=service||visible>0;
  }
  buttons.forEach((button,i)=>button.onclick=()=>{
    tab=i;
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    refresh();
  });
  search.oninput=refresh;
  refresh();
}
function installSummary(main,page){
  if(!["talks","justify","absences","results","payments"].includes(page))return;
  const first=main.querySelector(".row");
  if(!first)return;
  const summary=document.createElement("details");
  summary.className="card section-summary";
  summary.innerHTML="<summary></summary><div></div>";
  (first.closest(".event-group")||first).before(summary);
  refreshSummary();
  main.querySelector(".absence-status")?.addEventListener("change",refreshSummary);
}
function refreshSummary(){
  const summary=document.querySelector(".section-summary");
  if(!summary)return;
  const en=toolUI.ctx().lang==="en";
  const counts=new Map();
  const add=label=>counts.set(label,(counts.get(label)||0)+1);
  let total=0;
  for(const row of document.querySelectorAll("main a.row")){
    if(row.closest("[hidden]"))continue;
    const [key,id]=row.hash.slice(1).split("/");
    const r=profile[key][id];
    const missing=en?"Not specified":"Non indicato";
    if(key==="talks")add([r[4],r[5]].filter(Boolean).join(" · ")||missing);
    if(key==="absences")add(absenceState(r));
    if(key==="reports")add(r[5]||missing);
    if(key==="payments"){
      const balance=/^(\d+(?:,\d{1,2})?) €$/.exec(r[7]);
      add(!balance?missing:Number(balance[1].replace(",","."))>0?
        (en?"Outstanding balance":"Con residuo"):(en?"Zero balance":"Residuo zero"));
    }
    total++;
  }
  summary.querySelector("summary").textContent=(en?"Visible entries":"Riepilogo voci visibili")+" · "+total;
  const list=summary.querySelector("div");
  list.replaceChildren();
  for(const [label,n] of counts){
    const p=document.createElement("p");
    p.textContent=label+" · "+n;
    list.append(p);
  }
}
function schoolUpdates(before,after){
  if(!before?.identity||before.identity!==after.identity||after.offline||before.offline)return [];
  const changes=[];
  for(const [key,id,state] of [["absences",4,2],["talks",8,5]]){
    const valid=p=>Array.isArray(p[key])&&!p.stale?.[key]&&!p.partial?.includes(key)&&!p.interrupted?.includes(key);
    if(!valid(before)||!valid(after))continue;
    const identity=r=>JSON.stringify([r[id],r[0],r[1],key==="talks"?r[4]:""]);
    const statusOf=r=>key==="absences"?absenceState(r):r[state];
    const old=new Map(before[key].filter(r=>r[id]).map(r=>[identity(r),statusOf(r)]));
    for(const r of after[key]){
      const prev=old.get(identity(r));
      if(prev&&statusOf(r)&&prev!==statusOf(r))changes.push([r[1],statusOf(r)]);
    }
  }
  return changes;
}
function showSchoolUpdates(changes){
  document.querySelector(".school-changes")?.remove();
  if(!changes.length)return;
  const panel=document.createElement("aside");
  panel.className="card school-changes";
  panel.setAttribute("role","status");
  const en=toolUI.ctx().lang==="en";
  panel.textContent=(en?"Status changes":"Cambi di stato")+" · "+changes.length;
  for(const pair of changes.slice(0,5)){
    const row=document.createElement("p");
    row.textContent=pair.join(" · ");
    panel.append(row);
  }
  const close=document.createElement("button");
  close.className="action outline";
  close.textContent=en?"Close":"Chiudi";
  close.onclick=()=>panel.remove();
  panel.append(close);
  document.querySelector("main").prepend(panel);
}
