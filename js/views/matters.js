// views/matters.js: All matters list + navigation
// ── NAVIGATION ──
function goToMatters(){
  document.getElementById('view-dashboard').style.display='none';
  document.getElementById('view-case').style.display='none';
  document.getElementById('view-matters').style.display='block';
  activeMatterId=null;
  document.querySelectorAll('.topbar-nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('nav-matters').classList.add('active');
  renderAllMatters();
}

function renderAllMatters(){
  const q=(document.getElementById('matters-search')||{}).value||'';
  const filter=(document.getElementById('matters-filter')||{}).value||'all';
  const sort=(document.getElementById('matters-sort')||{}).value||'urgency';
  const ql=q.toLowerCase();

  const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const typeMap={trial:{label:'Trial',color:'#c0a8ff'},dc_sentence:{label:'DC sentence',color:'#f080cc'},lc_sentence:{label:'LC sentence',color:'#44d490'},bail:{label:'Bail',color:'#f0a050'}};

  function fmtD(ds){
    if(!ds)return'—';
    const[y,m,d]=ds.split('-');
    return parseInt(d)+' '+MN[parseInt(m)-1];
  }
  function daysDiff(ds){
    if(!ds)return 9999;
    return Math.round((new Date(ds)-TODAY)/86400000);
  }

  // Filter my matters
  let myList=[...matters];
  if(ql) myList=myList.filter(m=>(m.name||'').toLowerCase().includes(ql)||(m.court||'').toLowerCase().includes(ql)||(m.surname||'').toLowerCase().includes(ql));
  if(filter!=='all'&&filter!=='assisted') myList=myList.filter(m=>m.type===filter);
  if(filter==='assisted') myList=[];

  // Sort
  if(sort==='urgency') myList.sort((a,b)=>{
    const da=a.nextDate?daysDiff(a.nextDate):9999;
    const db=b.nextDate?daysDiff(b.nextDate):9999;
    return da-db;
  });
  else if(sort==='name') myList.sort((a,b)=>(a.surname||a.name).localeCompare(b.surname||b.name));
  else if(sort==='date') myList.sort((a,b)=>{
    if(!a.nextDate&&!b.nextDate)return 0;
    if(!a.nextDate)return 1;
    if(!b.nextDate)return -1;
    return new Date(a.nextDate)-new Date(b.nextDate);
  });

  // Filter assisted
  let aList=[...assistedMatters];
  if(ql) aList=aList.filter(m=>(m.name||'').toLowerCase().includes(ql)||(m.court||'').toLowerCase().includes(ql));
  if(filter!=='all'&&filter!=='assisted') aList=[];

  const root=document.getElementById('all-matters-root');
  if(!root)return;

  if(!myList.length&&!aList.length){
    root.innerHTML='<div class="amt-empty">No matters match your search.</div>';
    return;
  }

  let html='<div class="all-matters-table">';

  // Header
  html+='<div class="amt-header"><div class="amt-header-cell">Matter</div><div class="amt-header-cell">Court</div><div class="amt-header-cell">Type</div><div class="amt-header-cell">Next date</div><div class="amt-header-cell">Status</div><div class="amt-header-cell">Entries</div></div>';

  if(myList.length){
    html+='<div class="amt-section-label"><span>My matters</span><span class="amt-count">'+myList.length+'</span></div>';
    myList.forEach(m=>{
      const t=typeMap[m.type]||{label:'Other',color:'#9088b0'};
      const dd=m.nextDate?daysDiff(m.nextDate):null;
      const urgCls=dd===null?'b-grey':dd<0?'b-red':dd<=7?'b-red':dd<=21?'b-amber':'b-green';
      const urgLbl=dd===null?'No date':dd<0?'Overdue':dd===0?'Today':dd+'d';
      const ec=(m.entries||[]).length;
      html+='<div class="amt-row" onclick="openCaseFile('+m.id+')">'+
        '<div><div class="amt-name">'+(m.surname||m.name)+(m.flagged?' &#9873;':'')+'</div><div class="amt-name-sub">'+(m.nextStep||m.stage||'')+(m.caseNum?' · '+m.caseNum:'')+'</div></div>'+
        '<div class="amt-cell">'+m.court+'</div>'+
        '<div><span class="amt-type-pill" style="background:'+t.color+'18;color:'+t.color+'">'+t.label+'</span></div>'+
        '<div class="amt-cell">'+(m.nextDate?fmtD(m.nextDate):'—')+'</div>'+
        '<div><span class="badge '+urgCls+'">'+urgLbl+'</span>'+(m.custody?' <span class="badge b-red" style="margin-left:4px">Custody</span>':'')+'</div>'+
        '<div class="amt-cell" style="font-family:DM Mono,monospace;font-size:11px;color:var(--text3)">'+( ec>0?ec+' entries':'—')+'</div>'+
        '</div>';
    });
  }

  if(aList.length){
    html+='<div class="amt-section-label"><span>Assisted / agency</span><span class="amt-count">'+aList.length+'</span></div>';
    aList.forEach(m=>{
      html+='<div class="amt-row amt-row-assisted" style="opacity:.75">'+
        '<div><div class="amt-name">'+m.name+'</div></div>'+
        '<div class="amt-cell">'+m.court+'</div>'+
        '<div><span class="amt-type-pill" style="background:var(--surface3);color:var(--text3)">Assisted</span></div>'+
        '<div class="amt-cell">—</div>'+
        '<div class="amt-cell">'+m.stage+'</div>'+
        '<div class="amt-cell" style="color:var(--text3)">—</div>'+
        '</div>';
    });
  }

  html+='</div>';
  root.innerHTML=html;
}

function goToDashboard(){
  document.getElementById('view-dashboard').style.display='block';
  document.getElementById('view-case').style.display='none';
  document.getElementById('view-matters').style.display='none';
  activeMatterId=null;
  document.querySelectorAll('.topbar-nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('nav-dashboard').classList.add('active');
  render();
}
