// views/calendar.js: sidebar calendar + today list
// ── CALENDAR ──
function calEv(){
  const ev={};
  function add(ds,t,l){if(!ds)return;if(!ev[ds])ev[ds]=[];ev[ds].push({t,l});}
  matters.forEach(m=>{
    if(m.nextDate){const t=m.flagged?'flag':isCS(m.stage)?'court':'office';add(m.nextDate,t,m.name);}
    if(m.officeDate&&m.officeLabel)add(m.officeDate,'office',m.officeLabel);
  });
  return ev;
}
function renderCalendar(){
  const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('cal-lbl').textContent=MN[calMonth]+' '+calYear;
  const ev=calEv();
  const first=new Date(calYear,calMonth,1);
  let sd=first.getDay();sd=sd===0?6:sd-1;
  const dim=new Date(calYear,calMonth+1,0).getDate();
  const diPrev=new Date(calYear,calMonth,0).getDate();
  const total=Math.ceil((sd+dim)/7)*7;
  let html='';
  for(let i=0;i<total;i++){
    let day,mo,yr,other=false;
    if(i<sd){day=diPrev-sd+i+1;mo=calMonth-1;yr=calYear;if(mo<0){mo=11;yr--;}other=true;}
    else if(i>=sd+dim){day=i-sd-dim+1;mo=calMonth+1;yr=calYear;if(mo>11){mo=0;yr++;}other=true;}
    else{day=i-sd+1;mo=calMonth;yr=calYear;}
    const ds=`${yr}-${String(mo+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const isT=ds===TS;
    const de=ev[ds]||[];const types=de.map(e=>e.t);
    const tip=de.map(e=>e.l).join(', ');
    let cls='cday';
    if(other)cls+=' other';
    if(isT)cls+=' today';
    else if(types.includes('flag'))cls+=' has-flag';
    else if(types.includes('court'))cls+=' has-court';
    else if(types.includes('office'))cls+=' has-office';
    html+=`<div class="${cls}" title="${tip}">${day}</div>`;
  }
  document.getElementById('cal-days').innerHTML=html;
}
function calNav(d){
  if(d===0){calYear=TODAY.getFullYear();calMonth=TODAY.getMonth();}
  else{calMonth+=d;if(calMonth>11){calMonth=0;calYear++;}if(calMonth<0){calMonth=11;calYear--;}}
  renderCalendar();
}

// ── TODAY PANEL ──
function renderToday(){
  const dn=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const mn=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('today-title').textContent=dn[TODAY.getDay()]+', '+TODAY.getDate()+' '+mn[TODAY.getMonth()];
  const items=[];const seen=new Set();
  matters.forEach(m=>{
    if(!m.nextDate||seen.has(m.id))return;
    const d=Math.round((new Date(m.nextDate)-TODAY)/86400000);
    if(d>=0&&d<=7){items.push({p:0,m,cls:'urg',tag:'tg-urg',tl:d===0?'TODAY':d+'d',det:m.stage});seen.add(m.id);}
  });
  matters.forEach(m=>{
    if(!m.officeDate||!m.officeLabel||seen.has(m.id))return;
    const d=Math.round((new Date(m.officeDate)-TODAY)/86400000);
    if(d<=1&&d>=-3){items.push({p:1,m,cls:'off',tag:'tg-off',tl:'Office',det:m.officeLabel});seen.add(m.id);}
  });
  matters.forEach(m=>{
    if(!m.flagged||seen.has(m.id))return;
    items.push({p:2,m,cls:'soon',tag:'tg-soon',tl:'Flagged',det:'Needs attention'});seen.add(m.id);
  });
  matters.forEach(m=>{
    if(!m.nextDate||seen.has(m.id))return;
    const d=Math.round((new Date(m.nextDate)-TODAY)/86400000);
    if(d>7&&d<=21){items.push({p:3,m,cls:'soon',tag:'tg-soon',tl:d+'d',det:m.stage});seen.add(m.id);}
  });
  const rec=[...matters].sort((a,b)=>(b.lastAccess||0)-(a.lastAccess||0));
  let rc=0;
  rec.forEach(m=>{
    if(seen.has(m.id)||rc>=5)return;
    items.push({p:4,m,cls:'',tag:'tg-rec',tl:'Recent',det:m.currentTask||m.stage});
    seen.add(m.id);rc++;
  });
  const show=items.slice(0,10);
  if(!show.length){document.getElementById('today-list').innerHTML='<div class="empty-ti">Nothing urgent today</div>';return;}
  document.getElementById('today-list').innerHTML=show.map(it=>`
    <div class="ti ${it.cls}" onclick="openCaseFile(${it.m.id})">
      <div class="ti-name">${it.m.name}</div>
      <div class="ti-det">${it.det||''}</div>
      <span class="ti-tag ${it.tag}">${it.tl}</span>
    </div>`).join('');
}

// ── STATS ──
