// Views of the current profile. Keep original indices for details and downloads.
function sectionSubset(key,filter,empty){
  const list=profile[key];
  if(!Array.isArray(list))return emptyState("Sezione non disponibile.",profile.offline);
  const ids=list.flatMap((row,i)=>filter(row)?[i]:[]);
  if(!ids.length)return emptyState(incompleteRead(key)?"Lettura incompleta.":empty,profile.offline);
  return items(key,undefined,false,ids);
}
function serviceTabs(active,choices){
  return '<div class="tabs work-tabs">'+choices.map(([id,text])=>
    '<a href="#'+id+'" '+(active===id?'class="active" aria-current="page"':'')+'>'+text+'</a>').join("")+'</div>';
}
const excuseTabs=[["absences","Assenze"],["attendance","Statistiche"],["justify","Libretto Web"]];
const stages=["Da giustificare","Rifiutata","In attesa","Da verificare","Giustificato"];
function absenceState(row){
  const parts=row[2]?.split(" · ")||[];
  return stages.find(s=>parts.includes(s))||"Altri eventi";
}
function justifications(){
  if(!profile.absences?.length)return sectionSubset("absences",()=>true,"Nessun evento nel periodo.");
  const groups=new Map([...stages,"Altri eventi"].map(s=>[s,[]]));
  profile.absences.forEach((row,i)=>{
    const state=absenceState(row);
    groups.get(state||"Altri eventi").push(i);
  });
  return [...groups].map(([label,ids])=>!ids.length?"":'<section class="event-group'+
    (label==="Rifiutata"?" denied":"")+'"><h3>'+label+" · "+ids.length+'</h3>'+
    items("absences",undefined,false,ids)+'</section>').join("")+
    '<p class="card small">Apri un evento e verifica sul portale se il tuo profilo può giustificarlo.</p>';
}
function serviceDetails(sheet,key,r){
  const type=r[4]==="Generale"?"generale":r[4]==="Individuale"?"individuale":"";
  const prompts={
    talks:["Colloquio "+type,"Verifica disponibilità e prenotazione sul portale della scuola. Al ritorno aggiorna l’elenco."],
    absences:["Libretto Web","Controlla lo stato e completa l’eventuale giustificazione nel Libretto Web ufficiale."],
    reports:[r[4]==="report"?"Scrutinio":"Documento","Consulta il documento nella sezione ufficiale della scuola."],
    homework:["Compito",r[5]?"Il registro indica il compito come svolto.":"Per aggiornare lo stato usa la sezione Compiti del portale, se abilitata."],
  };
  if(!prompts[key])return;
  const english={
    talks:[type==="individuale"?"Individual meeting":type==="generale"?"General meeting":"Meeting","Check availability and manage your booking on the school portal."],
    absences:["Justifications","Check the status and submit any justification on the school portal."],
    reports:[r[4]==="report"?"Results":"Document","Open the original document on the school portal."],
    homework:["Homework",r[5]?"Marked as done.":"Update the task on the school portal if enabled."]
  };
  const [title,description]=(toolUI.ctx().lang==="en"?english:prompts)[key];
  const info=document.createElement("details");
  info.className="school-action card";
  info.open=key==="talks"||key==="reports";
  const summary=document.createElement("summary");
  summary.textContent=title;
  const hint=document.createElement("p");
  hint.textContent=description;
  info.append(summary,hint);
  info.insertAdjacentHTML("beforeend",portalLink());
  sheet.append(info);
}
function changedHomework(previous,next){
  if(!previous?.identity || previous.identity!==next.identity || next.offline || next.stale?.homework ||
     next.interrupted?.includes("homework") || !previous.homework || !next.homework)return [];
  const key=r=>JSON.stringify([r[4],r[0],r[1],r[3]]);
  const prior=new Map(previous.homework.filter(r=>r[4]).map(r=>[key(r),r[5]]));
  return next.homework.filter(r=>r[4] && prior.has(key(r)) && typeof prior.get(key(r))==="boolean" &&
    typeof r[5]==="boolean" && prior.get(key(r))!==r[5]);
}
function homeworkNotice(changes){
  document.querySelector(".task-change")?.remove();
  if(!changes.length)return;
  const bar=document.createElement("aside");
  bar.className="task-change card";
  bar.setAttribute("role","status");
  const title=document.createElement("b");
  title.textContent="Compiti aggiornati · "+changes.length;
  bar.append(title);
  for(const row of changes.slice(0,5)){
    const line=document.createElement("p");
    line.textContent=row[1]+" · "+(row[5]?"Svolto":"Da svolgere");
    bar.append(line);
  }
  const close=document.createElement("button");
  close.className="action outline";
  close.textContent="Chiudi";
  close.onclick=()=>bar.remove();
  bar.append(close);
  document.querySelector("main").prepend(bar);
}
