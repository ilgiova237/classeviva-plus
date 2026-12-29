// Fixed identifiers only. No names, grades or other school data in layout preferences.
const registerTiles = {
  m:["Media del periodo","chart-column"], v:["Ultimi voti","notebook-tabs"],
  a:["Assenze","user-round"], s:["Scorciatoie","layout-grid"],
  e:["In agenda","calendar-days"], l:["Lezioni della settimana","book-open"],
  h:["Compiti in scadenza","list-checks"], b:["Bacheca","mail"],
  t:["Prossimi colloqui","users"], n:["Note","pen-line"],
  r:["Pagelle e documenti","files"], g:["Medie per materia","graduation-cap"],
};
const originalOrder = "mvasel";
function readOrder(value) {
  return typeof value === "string" && value.length && value.length <= 12 &&
    [...value].every(k=>Object.hasOwn(registerTiles,k)) &&
    new Set(value).size===value.length ? value : originalOrder;
}
let dashboardOrder=originalOrder;
const quickDestinations=[
  ["agenda","Agenda"],["lessons","Lezioni"],["subjects","Materie"],["absences","Assenze"],
  ["board","Bacheca"],["stats","Statistiche"],["homework","Compiti"],["materials","Materiali"],
  ["talks","Colloqui"],["payments","PagoOnline"],["notes","Note"],["reports","Pagelle"]
];
const initialLinks="012345";
let quickLinks=initialLinks;
function checkedLinks(value){
  return typeof value==="string" && /^[0-9ab]{1,12}$/.test(value) &&
    new Set(value).size===value.length ? value : initialLinks;
}

function registerContent(all, latest) {
  const today=localDate(days[3]), end=localDate(days[9]);
  function preview(key,title,upcoming=false) {
    const rows=profile[key];
    let ids=(rows||[]).map((_,i)=>i);
    if(upcoming) {
      ids=ids.filter(i=>rows[i][0].slice(0,10)>=today &&
        (key==="talks" || rows[i][0].slice(0,10)<=end) &&
        (key!=="homework" || !rows[i][5]));
      ids.sort((i,j)=>rows[i][0].localeCompare(rows[j][0]));
    }
    const message = incompleteRead(key) ? "Lettura incompleta." :
      !rows ? "Sezione non disponibile." : "Nessun elemento nel periodo.";
    return '<section class="register-preview"><a class="between" href="#'+key+'"><h2>'+title+
      '</h2>'+arrow+'</a>'+(ids.length ? items(key,undefined,false,ids.slice(0,4)) :
      '<p class="card small">'+message+'</p>')+'</section>';
  }
  const render={
    m:()=>dashboardSummary(all),
    v:()=>latest,
    a:()=>attendanceCard() || link("absences","Assenze"),
    s:()=>'<div class="grid register-shortcuts">'+
      [...quickLinks].map(id=>link(...quickDestinations[parseInt(id,16)])).join("")+'</div>',
    e:()=>preview("agenda","In agenda",true),
    l:()=>preview("lessons","Lezioni della settimana",true),
    h:()=>preview("homework","Compiti in scadenza",true),
    b:()=>preview("board","Bacheca"),
    t:()=>preview("talks","Prossimi colloqui",true),
    n:()=>preview("notes","Note"),
    r:()=>preview("reports","Pagelle e documenti")+
      (profile.reports||[]).flatMap((r,i)=>r[4]==="report"&&r[5]?
        ['<a class="card school-doc" href="#reports/'+i+'"><b>'+esc(r[1])+'</b>'+esc(r[5])+'</a>']:[]).slice(0,2).join(""),
    g:()=>all.length ? subjectGrid(gradeSubjects(all),all) : link("subjects","Materie")
  };
  return '<div class="dashboard-top">'+[...dashboardOrder].map(id=>
    '<div data-widget="'+id+'">'+(render[id]() || link("stats","Media non disponibile"))+'</div>'
  ).join("")+'</div>';
}

function applyLayoutOrder(order,links=initialLinks) {
  quickLinks=checkedLinks(links);
  if(typeof profile.layoutOrder==="string")profile.quickLinks=quickLinks;
  dashboardOrder=readOrder(order);
  if(typeof profile.layoutOrder==="string")profile.layoutOrder=dashboardOrder;
  document.querySelector("dialog.edit-dashboard[open]")?.close();
  liveRender();
}

function editDashboard() {
  let draft=[...dashboardOrder],links=quickLinks;
  const panel=document.createElement("dialog");
  panel.className="filters-sheet edit-dashboard";
  panel.setAttribute("aria-label","Personalizza Dashboard");
  panel.innerHTML='<div class="between"><h2>Personalizza Dashboard</h2><button data-dismiss>Annulla</button></div>'+
    '<p class="small">Trascina per riordinare o usa le frecce. Puoi aggiungere e rimuovere i riquadri.</p>'+
    '<details class="layout-guide"><summary>Guida alla Dashboard</summary><p>Usa + per aggiungere una scheda e − per rimuoverla. Apri Personalizza scorciatoie per scegliere i collegamenti. Ripristina annulla anche la scelta delle scorciatoie. Salva applica le modifiche a questo profilo.</p></details>'+
    '<div class="tile-catalog"></div><div class="editor-footer"><button data-reset>Ripristina</button>'+
    '<a class="action" data-save>Salva</a></div>';
  const list=panel.querySelector(".tile-catalog"),save=panel.querySelector("[data-save]");
  function redraw(focusKey,action) {
    const button=(act,label,symbol,disabled=false)=>
      '<button data-op="'+act+'" aria-label="'+label+'" '+(disabled?"disabled":"")+'>'+symbol+'</button>';
    list.innerHTML=draft.map((id,i)=>{
      const [name,icon]=registerTiles[id];
      return '<div class="tile-line" data-id="'+id+'"><span class="drag-handle" aria-hidden="true">'+
        schoolIcon("grip-vertical")+'</span><b>'+name+'</b>'+
        button("up","Sposta su "+name,"↑",i===0)+button("down","Sposta giù "+name,"↓",i===draft.length-1)+
        button("remove","Rimuovi "+name,"−",draft.length===1)+'</div>';
    }).join("");
    const available=Object.keys(registerTiles).filter(id=>!draft.includes(id));
    if(available.length) list.innerHTML+='<h3>Aggiungi riquadri</h3>'+available.map(id=>
      '<button class="add-tile" data-op="add" data-id="'+id+'">'+schoolIcon(registerTiles[id][1])+
      '<b>'+registerTiles[id][0]+'</b><span>+</span></button>').join("");
    if(draft.includes("s")){
      const options=document.createElement("details");
      options.className="quick-options";
      options.innerHTML='<summary>Personalizza scorciatoie</summary><div class="refine-tags">'+
        quickDestinations.map(([,title],index)=>{
          const id=index.toString(16);
          return '<label><input type="checkbox" value="'+id+'" '+(links.includes(id)?"checked":"")+'>'+title+'</label>';
        }).join("")+'</div>';
      options.onchange=()=>{
        const selected=[...options.querySelectorAll("input:checked")].map(b=>b.value);
        if(!selected.length) {options.querySelector("input").checked=true;selected.push("0");}
        links=selected.join("");
        setLink();
      };
      list.querySelector('[data-id="s"]').after(options);
    }
    setLink();
    function setLink(){
      save.href="cvplus://layout/"+draft.join("")+(links===initialLinks?"":"/"+links);
    }
    if(focusKey) list.querySelector('[data-id="'+focusKey+'"] [data-op="'+action+'"]')?.focus({preventScroll:true});
  }
  function move(id,to,action) {
    const from=draft.indexOf(id);
    if(from<0 || to<0 || to>=draft.length || to===from)return;
    draft.splice(from,1);draft.splice(to,0,id);redraw(id,action);
  }
  list.addEventListener("pointerdown",e=>{
    const grip=e.target.closest(".drag-handle");
    if(!grip)return;
    const line=grip.closest(".tile-line");
    grip.setPointerCapture(e.pointerId);
    line.classList.add("dragging");
    let target=line;
    grip.onpointermove=event=>{
      const y=event.clientY;
      const bounds=list.getBoundingClientRect();
      if(y<bounds.top+36)list.scrollTop-=14;
      if(y>bounds.bottom-36)list.scrollTop+=14;
      const next=document.elementFromPoint(event.clientX,y)?.closest(".tile-line");
      if(!next || next===target)return;
      target.classList.remove("drop-target");
      target=next;
      target.classList.add("drop-target");
    };
    grip.onpointerup=grip.onpointercancel=event=>{
      line.classList.remove("dragging");
      target.classList.remove("drop-target");
      grip.onpointermove=grip.onpointerup=grip.onpointercancel=null;
      if(event.type==="pointerup")move(line.dataset.id,draft.indexOf(target.dataset.id));
    };
  });
  panel.addEventListener("click",e=>{
    const btn=e.target.closest("button,a");
    if(!btn)return;
    if(btn.hasAttribute("data-dismiss"))return panel.dismiss();
    if(btn.hasAttribute("data-reset")){draft=[...originalOrder];links=initialLinks;redraw();list.scrollTop=0;return;}
    if(btn===save){
      // Keep native link activation in the same user gesture. Browser previews are local only.
      if(typeof profile.layoutOrder!=="string"){
        e.preventDefault();
        applyLayoutOrder(draft.join(""),links);
      }
      return;
    }
    const id=btn.closest("[data-id]")?.dataset.id;
    if(!id)return;
    const op=btn.dataset.op;
    if(op==="add" && !draft.includes(id)) {draft.push(id);redraw();list.querySelector('[data-id="'+id+'"]').scrollIntoView({block:"nearest"});}
    else if(op==="remove" && draft.length>1){draft=draft.filter(k=>k!==id);redraw();}
    else if(op==="up" || op==="down")move(id,draft.indexOf(id)+(op==="up"?-1:1),op);
  });
  redraw();
  panel.onclose=()=>panel.remove();
  document.body.append(panel);
  openPanel(panel);
}

function noticeRow(row,i) {
  const state = row[6] ? '<span class="unread">'+schoolIcon("mail")+' Da leggere</span>' :
    row[8]===true ? '<span class="read">'+schoolIcon("mail-open")+' Letto</span>' : "";
  const category=(row[2]||"").replace(/(?: · )?Da leggere$/,"");
  return '<a class="row" href="#board/'+i+'"><div><b>'+esc(row[1])+'</b><small>'+state+
    (row[0]?'<span>'+schoolIcon("calendar")+' '+esc(dateLabel(row[0]).slice(0,5))+'</span>':"")+
    (category?'<span>'+esc(category)+'</span>':"")+
    (row[4]?.length?'<span>'+schoolIcon("files")+' '+row[4].length+'</span>':"")+
    '</small></div></a>';
}

function agendaSubjects() {
  const select=document.querySelector(".section-filter");
  if(!select)return;
  const panel=document.createElement("dialog");
  panel.className="filters-sheet agenda-sheet";
  panel.setAttribute("aria-label","Materia");
  panel.innerHTML='<h3>Materia</h3>'+Array.from(select.options,(option,i)=>
    '<button data-option="'+i+'" aria-pressed="'+(select.selectedIndex===i)+'">'+
    schoolIcon("book-open")+'<b>'+esc(i?option.textContent:"Tutte le materie")+'</b>'+
    (select.selectedIndex===i?schoolIcon("check"):"")+'</button>').join("");
  panel.addEventListener("click",event=>{
    const button=event.target.closest("[data-option]");
    if(!button)return;
    select.selectedIndex=Number(button.dataset.option);
    filterRows();
    panel.dismiss();
  });
  panel.onclose=()=>panel.remove();
  document.body.append(panel);
  openPanel(panel);
}

function showRefreshNotice(){
  document.querySelector(".refresh-success")?.remove();
  const el=document.createElement("div");
  el.className="refresh-success";
  el.setAttribute("role","status");
  el.innerHTML="Dati aggiornati con successo"+schoolIcon("check-circle");
  document.body.append(el);
  setTimeout(()=>el.remove(),2200);
}
