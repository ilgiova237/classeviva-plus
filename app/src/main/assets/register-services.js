// Translate fixed controls only. Never rewrite a subject, grade, message or user name.
const controlsEN={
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
  const fixed='nav a,header .title,header .leave,header a[href="cvplus://exit"],.tabs a,.action,.appearance h3,.appearance b,.tool-language,.tile-refresh span,.privacy-control summary,.term-events h2,.between>button,.meeting-status option:first-child,.absence-status option:first-child,.agenda-kind option,.section-filter option:first-child,.read-homework,main a[href^="#"]:not([href*="/"]):not(.row):not(.monogram)>b';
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
function addRegisterTools(main,page){
  if(page==="register"&&!profile.offline){
    for(const tile of main.querySelectorAll("[data-widget]")){
      const id=tile.dataset.widget,key=tileReads[id];
      if(!key)continue;
      const button=document.createElement("a");
      button.className="tile-refresh";
      button.href="cvplus://tile/"+key;
      button.setAttribute("aria-label","Aggiorna "+registerTiles[id][0]);
      button.innerHTML=schoolIcon("refresh")+"<span>Aggiorna</span>";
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
    select.onchange=()=>filterRows();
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
    row.append(name,document.createTextNode(String(value)));
    sheet.append(row);
  };
  if(key==="reports"&&r[4]==="report"){
    line("Esito",r[5]||"Consulta il documento ufficiale");
    if(Array.isArray(r[6]))for(const [subject,value] of r[6])line(subject,value);
  }
  if(key==="absences"){
    line("Stato indicato dalla scuola",r[5]);
    line("Risposta della scuola",r[6]);
  }
  if(key==="talks"){
    line("Materia",r[7]);
    line("Prenotazione",r[5]||"Da verificare sul portale");
    if(Number.isInteger(r[6]))line("Posti indicati",r[6]);
  }
  if(key==="payments")line("Residuo calcolato",r[7]);
}
function schoolFiles(page){
  const meals=page==="canteen";
  const pattern=meals?/\b(mensa|refezione|men[uù] scolastic[oi]|buoni pasto)\b/i:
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
  const cards=matches.map(({key,i,row,files})=>
    '<a class="card school-doc" href="#'+key+'/'+i+'"><small>'+esc(dateLabel(row[0]))+'</small><b>'+
    esc(row[1])+'</b><small>'+files.map(esc).join(" · ")+'</small></a>').join("");
  const note=meals?"Per il saldo e le prenotazioni apri il servizio mensa sul portale.":
    "Per confermare la presa visione o firmare apri il documento sul portale.";
  return '<p class="small">Risultati per titolo, categoria o nome del file tra gli avvisi e i documenti caricati.</p>'+
    (cards||emptyState("Nessuna corrispondenza nei dati caricati.",profile.offline))+
    '<article class="card"><h3>Servizio scolastico</h3><p>'+note+'</p>'+portalLink()+'</article>';
}
