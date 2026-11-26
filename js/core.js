// core.js: constants, shared state and small helpers (loaded first)
// ── STAGE DEFINITIONS ──
const STAGES=[
  {key:'mention',label:'First mention'},
  {key:'brief',label:'Brief / negotiations'},
  {key:'plea',label:'Plea / committal'},
  {key:'hearing',label:'Hearing / trial'},
  {key:'sentence',label:'Sentence'},
  {key:'appeal',label:'Appeal'},
  {key:'finalised',label:'Finalised'},
];

// keywords to auto-detect stage from entries
const STAGE_KW=[
  ['mention','first mention','court date','adjourned'],
  ['brief','service','served','negotiations','conference','case conference'],
  ['plea','guilty','not guilty','committal','election'],
  ['hearing','trial','voir dire'],
  ['sentence','sentenced','sentencing'],
  ['appeal'],
  ['finalised','withdrawn','dismissed','acquitted','s10','s14','s4'],
];

function detectStage(m){
  if(m.stageOverride!==undefined&&m.stageOverride!==null&&m.stageOverride!=='') return parseInt(m.stageOverride);
  if(!m.entries||!m.entries.length) return 0;
  const sorted=[...m.entries].sort((a,b)=>new Date(b.date)-new Date(a.date));
  for(const e of sorted){
    const txt=(e.note||'').toLowerCase();
    for(let i=STAGE_KW.length-1;i>=0;i--){
      if(STAGE_KW[i].some(k=>txt.includes(k))) return i;
    }
  }
  return 0;
}

const OWNER_NAME='Jason Rodrigues';
// Local-date helpers. Never use toISOString() for calendar dates: it converts to UTC, which in
// Sydney (UTC+10/+11) gives the previous day before 10–11am.
function localISO(d){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function parseLocalDate(ds){if(!ds)return null;const[y,m,d]=String(ds).slice(0,10).split('-').map(Number);return new Date(y,(m||1)-1,d||1);}
const TODAY=new Date();TODAY.setHours(0,0,0,0);
const TS=localISO(TODAY);
const CKW=['hearing','sentence','committal','mention','trial','callover','arraignment','bail','application','certification','revocation','variation','appeal','voir dire'];
function isCS(s){if(!s)return false;const l=s.toLowerCase();return CKW.some(k=>l.includes(k));}

const TYPES=[
  {key:'trial',label:'Trial matters',color:'#7F77DD'},
  {key:'dc_sentence',label:'District Court sentence',color:'#D4537E'},
  {key:'lc_sentence',label:'Local Court sentence',color:'#1D9E75'},
  {key:'bail',label:'Bail applications & variations',color:'#BA7517'},
];

const ET={
  court:{label:'Court appearance',dotCls:'dot-court',badgeCls:'type-court'},
  note:{label:'File note',dotCls:'dot-note',badgeCls:'type-note'},
  doc:{label:'Document',dotCls:'dot-doc',badgeCls:'type-doc'},
  task:{label:'Task completed',dotCls:'dot-task',badgeCls:'type-task'},
  client:{label:'Client comm.',dotCls:'dot-client',badgeCls:'type-client'},
  corr:{label:'Correspondence',dotCls:'dot-corr',badgeCls:'type-corr'},
};

// ── STATE ──
let matters=[];
let assistedMatters=[];
let nextId=200,editingId=null,calYear=TODAY.getFullYear(),calMonth=TODAY.getMonth(),flagState=false;
let activeMatterId=null,compType='court',pendingFile=null,pendingFileName=null,editingEntryId=null;

function du(ds){if(!ds)return null;return Math.round((parseLocalDate(ds)-TODAY)/86400000);}
function fd(ds){
  if(!ds)return'—';
  const[y,m,d]=ds.split('-');
  const mn=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return parseInt(d)+' '+mn[parseInt(m)-1]+' '+y;
}
function ub(m){
  if(!m.nextDate)return'<span class="badge b-grey">No date</span>';
  const d=du(m.nextDate);
  if(d<0)return'<span class="badge b-red">Overdue</span>';
  if(d===0)return'<span class="badge b-red">Today</span>';
  if(d<=7)return`<span class="badge b-red">${d}d</span>`;
  if(d<=30)return`<span class="badge b-amber">${d}d</span>`;
  return`<span class="badge b-green">${d}d</span>`;
}


function escHtml(s){if(!s)return'';return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
