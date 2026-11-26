// views/case.js: case file, progress track, timeline, entries
function openCaseFile(id){
  activeMatterId=id;
  const m=matters.find(x=>x.id===id);
  m.lastAccess=Date.now();
  document.getElementById('view-dashboard').style.display='none';
  document.getElementById('view-matters').style.display='none';
  document.getElementById('view-case').style.display='flex';
  document.getElementById('view-case').style.flexDirection='column';
  renderCaseFile(m);
  saveToStorage();renderToday();
}


function renderCaseFile(m){
  document.getElementById('cf-surname').textContent=m.surname||m.name;
  const si=detectStage(m);
  const current=STAGES[si];
  const next=STAGES[si+1];
  let stagesText='';
  if(m.earlyFinalised){
    stagesText=`<strong>Finalised</strong> — ${m.earlyLabel||'Early finalisation'}`;
  } else {
    stagesText=`Current: <strong>${current?current.label:'—'}</strong>`;
    if(next) stagesText+=` &nbsp;·&nbsp; Next: <strong>${next.label}</strong>`;
  }
  document.getElementById('cf-stages-auto').innerHTML=stagesText;
  document.getElementById('cf-casenum').textContent=m.caseNum?'Case no. '+m.caseNum:'';
  const d=m.nextDate?du(m.nextDate):null;
  let badges='';
  if(m.custody)badges+=`<span class="badge b-red">Custody</span>`;
  if(m.nextDate){
    if(d===0)badges+=`<span class="badge b-red">Court today</span>`;
    else if(d>0&&d<=7)badges+=`<span class="badge b-red">Court in ${d}d — ${fd(m.nextDate)}</span>`;
    else if(d>0&&d<=30)badges+=`<span class="badge b-amber">Court ${fd(m.nextDate)}</span>`;
    else if(d>0)badges+=`<span class="badge b-green">${fd(m.nextDate)}</span>`;
  }
  if(m.flagged)badges+=`<span class="badge b-amber">&#9873; Flagged</span>`;
  document.getElementById('cf-badges').innerHTML=badges;
  renderProgressTrack(m,si);
  renderTimeline(m);
}

// ── PROGRESS TRACKER ──
function renderProgressTrack(m,si){
  const isEarly=m.earlyFinalised;
  const steps=document.getElementById('pt-steps');
  const fill=document.getElementById('pt-line-fill');
  const collapsed=document.getElementById('pt-collapsed');

  // icons
  const checkSVG=`<svg viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2"><path d="M3 8l4 4 6-6"/></svg>`;
  const dotSVG=`<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3" fill="currentColor"/></svg>`;
  const warnSVG=`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 6v4M8 12h.01"/></svg>`;

  let html='';
  STAGES.forEach((s,i)=>{
    let cirCls='pt-circle pending',lblCls='pt-label',icon=dotSVG;
    if(isEarly){
      if(i<si){cirCls='pt-circle done';icon=checkSVG;lblCls='pt-label done';}
      else if(i===si){cirCls='pt-circle early-end';icon=warnSVG;lblCls='pt-label early-end';}
      else{cirCls='pt-circle pending';lblCls='pt-label';}
    } else {
      if(i<si){cirCls='pt-circle done';icon=checkSVG;lblCls='pt-label done';}
      else if(i===si){cirCls='pt-circle active';icon=dotSVG;lblCls='pt-label active';}
      else{cirCls='pt-circle pending';lblCls='pt-label';}
    }
    html+=`<div class="pt-step">
      <div class="${cirCls}" title="${s.label}">${icon}</div>
      <div class="${lblCls}">${s.label}</div>
    </div>`;
  });
  steps.innerHTML=html;

  // line fill width
  const pct=si===0?0:Math.min(100,Math.round((si/(STAGES.length-1))*100));
  fill.style.width=pct+'%';

  // early finalisation banner
  if(isEarly){
    collapsed.innerHTML=`<div class="pt-collapsed">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 6v4M8 12h.01M14 8A6 6 0 112 8a6 6 0 0112 0z"/></svg>
      ${m.earlyLabel||'Finalised early — remaining stages not applicable'}
    </div>`;
  } else {
    collapsed.innerHTML='';
  }
}

// ── STAGE MODAL ──
function openStageModal(){
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  const so=m.stageOverride!==null&&m.stageOverride!==undefined?String(m.stageOverride):'';
  document.getElementById('sm-stage').value=so;
  document.getElementById('sm-early').checked=m.earlyFinalised||false;
  document.getElementById('sm-early-label').value=m.earlyLabel||'';
  document.getElementById('sm-early-label').style.display=m.earlyFinalised?'block':'none';
  document.getElementById('stage-modal').classList.add('open');
}
document.getElementById('sm-early').addEventListener('change',function(){
  document.getElementById('sm-early-label').style.display=this.checked?'block':'none';
});
function saveStageOverride(){
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  const v=document.getElementById('sm-stage').value;
  m.stageOverride=v===''?null:parseInt(v);
  m.earlyFinalised=document.getElementById('sm-early').checked;
  m.earlyLabel=document.getElementById('sm-early-label').value.trim();
  closeModal('stage-modal');
  renderCaseFile(m);saveToStorage();
}

// ── TIMELINE ──
function renderTimeline(m){
  const entries=m.entries||[];
  const sorted=[...entries].sort((a,b)=>new Date(b.date)-new Date(a.date));
  document.getElementById('tl-count').textContent=sorted.length+' '+(sorted.length===1?'entry':'entries');
  if(!sorted.length){
    document.getElementById('case-timeline').innerHTML='<div class="empty-tl">No entries yet. Add the first entry above.</div>';
    return;
  }
  const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('case-timeline').innerHTML=sorted.map(e=>{
    const et=ET[e.type]||ET.note;
    const d=new Date(e.date);
    const ds=d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear();
    const ts=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    const fileHtml=e.fileName?`<div class="tl-file" onclick="openFile('${e.id}')">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 2h6l3 3v9a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M10 2v3h3"/></svg>
      <span class="tl-file-name">${e.fileName}</span>
      <span style="font-size:10px;margin-left:auto">View</span>
    </div>`:'';
    return `<div class="tl-entry" id="tl-${e.id}">
      <div class="tl-dot ${et.dotCls}"></div>
      <div class="tl-card">
        <div class="tl-card-top">
          <div class="tl-meta">
            <span class="tl-type-badge ${et.badgeCls}">${et.label}</span>
            <div class="tl-note">${escHtml(e.note)}</div>
          </div>
          <div class="tl-right">
            <div class="tl-date">${ds}<br>${ts}</div>
            <div class="tl-staff-dot" title="${e.staff||'JR'}">${e.staff||'JR'}</div>
            <div class="tl-actions">
              <button class="tl-action-btn" onclick="openEntryEdit('${e.id}')" title="Edit entry">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 2l3 3-9 9H2v-3L11 2z"/></svg>
              </button>
            </div>
          </div>
        </div>
        ${fileHtml}
      </div>
    </div>`;
  }).join('');
}


// ── ENTRY EDIT ──
function openEntryEdit(eid){
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  const e=m.entries.find(x=>x.id===eid);if(!e)return;
  editingEntryId=eid;
  document.getElementById('em-type').value=e.type;
  document.getElementById('em-note').value=e.note||'';
  document.getElementById('em-staff').value=e.staff||'JR';
  // format date for datetime-local
  const d=new Date(e.date);
  const pad=n=>String(n).padStart(2,'0');
  const local=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  document.getElementById('em-date').value=local;
  document.getElementById('entry-modal').classList.add('open');
}
function saveEntryEdit(){
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  const e=m.entries.find(x=>x.id===editingEntryId);if(!e)return;
  e.type=document.getElementById('em-type').value;
  e.note=document.getElementById('em-note').value.trim();
  e.staff=document.getElementById('em-staff').value;
  const dv=document.getElementById('em-date').value;
  if(dv) e.date=new Date(dv).toISOString();
  closeModal('entry-modal');
  renderTimeline(m);saveToStorage();
}
function deleteEntry(){
  if(!confirm('Delete this entry?'))return;
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  m.entries=m.entries.filter(x=>x.id!==editingEntryId);
  closeModal('entry-modal');
  renderCaseFile(m);saveToStorage();
}

// ── COMPOSER ──
function setCompType(btn){
  document.querySelectorAll('.comp-type-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');compType=btn.dataset.type;
  const ph={court:'Describe the court appearance — what happened, orders made, adj date…',note:'Write your file note or memo…',doc:'Describe the document being uploaded…',task:'Describe the task completed…',client:'Describe the communication — call, meeting, email…',corr:'Describe the correspondence sent or received…'};
  document.getElementById('comp-text').placeholder=ph[compType]||'Add a note…';
}
function handleFileSelect(input){
  if(input.files&&input.files[0]){
    const file=input.files[0];
    pendingFileName=file.name;
    const reader=new FileReader();
    reader.onload=e=>{pendingFile=e.target.result;};
    reader.readAsDataURL(file);
    document.getElementById('comp-file-name').textContent=file.name;
    if(compType!=='doc'){
      document.querySelectorAll('.comp-type-btn').forEach(b=>{b.classList.remove('active');if(b.dataset.type==='doc')b.classList.add('active');});
      compType='doc';
    }
  }
}
function addEntry(){
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  const note=document.getElementById('comp-text').value.trim();
  const staff=document.getElementById('comp-staff').value;
  if(!note&&!pendingFile){alert('Please write a note or attach a file.');return;}
  if(!m.entries)m.entries=[];
  m.entries.push({id:'e'+Date.now(),type:compType,note:note||'(File attached)',staff,date:new Date().toISOString(),fileName:pendingFileName||null,fileData:pendingFile||null});
  document.getElementById('comp-text').value='';
  document.getElementById('comp-file-name').textContent='';
  document.getElementById('comp-file-input').value='';
  pendingFile=null;pendingFileName=null;
  m.lastAccess=Date.now();
  // auto update stage override if not set
  if(m.stageOverride===null||m.stageOverride===undefined){
    const ns=detectStage(m);
    if(ns>0) m.stageOverride=null; // keep auto
  }
  saveToStorage();
  renderCaseFile(m);renderMyMatters();
}
function openFile(eid){
  const m=matters.find(x=>x.id===activeMatterId);if(!m)return;
  const e=m.entries.find(x=>x.id===eid);
  if(!e||!e.fileData)return;
  const win=window.open();
  if(win)win.document.write(`<iframe src="${e.fileData}" style="width:100%;height:100%;border:none"></iframe>`);
}

// ── MATTER MODALS ──
function toggleFlag(){
  flagState=!flagState;
  document.getElementById('ef-flag').checked=flagState;
  document.getElementById('ef-flag-row').classList.toggle('on',flagState);
}
