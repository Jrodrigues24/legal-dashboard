// views/dashboard.js: stats, widgets, my matters, assisted
function renderStats(){
  const active=matters.length;
  const custody=matters.filter(m=>m.custody).length;
  const thisMonth=matters.filter(m=>{
    if(!m.nextDate)return false;
    const d=new Date(m.nextDate);
    return d.getFullYear()===TODAY.getFullYear()&&d.getMonth()===TODAY.getMonth()&&d>=TODAY;
  }).length;
  const urgent=matters.filter(m=>{
    if(!m.nextDate)return false;
    const diff=Math.round((new Date(m.nextDate)-TODAY)/86400000);
    return diff>=0&&diff<=7;
  }).length;
  const cards=[
    {n:urgent,l:'Due this week',color:urgent>0?'var(--red)':'var(--accent)',iconBg:urgent>0?'var(--red-bg)':'var(--purple-bg)',glow:urgent>0?'var(--red)':'var(--purple)',icon:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="8"/><path d="M10 6v4l3 2"/></svg>'},
    {n:thisMonth,l:'Court this month',color:'var(--blue)',iconBg:'var(--blue-bg)',glow:'var(--blue)',icon:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="14" height="14" rx="2"/><path d="M3 9h14M7 2v4M13 2v4"/></svg>'},
    {n:custody,l:'In custody',color:custody>0?'var(--red)':'var(--green)',iconBg:custody>0?'var(--red-bg)':'var(--green-bg)',glow:custody>0?'var(--red)':'var(--green)',icon:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 2a4 4 0 014 4v1h1a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h1V6a4 4 0 014-4z"/></svg>'},
    {n:active,l:'Active matters',color:'var(--teal)',iconBg:'var(--teal-bg)',glow:'var(--teal)',icon:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 6h12M4 10h8M4 14h10"/></svg>'},
  ];
  document.getElementById('stats-grid').innerHTML=cards.map(c=>
    '<div class="stat-card">'+
    '<div class="stat-card-icon" style="background:'+c.iconBg+';color:'+c.color+'">'+c.icon+'</div>'+
    '<div class="stat-n" style="color:'+c.color+'">'+c.n+'</div>'+
    '<div class="stat-l">'+c.l+'</div>'+
    '<div class="stat-card-glow" style="background:'+c.glow+'"></div>'+
    '</div>'
  ).join('');
  // welcome
  const h=new Date().getHours();
  const gr=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  const dn=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const mn=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const el=document.getElementById('welcome-heading');
  const sub=document.getElementById('welcome-sub');
  const dt=document.getElementById('welcome-date');
  if(el) el.textContent=gr+', Jason';
  if(sub) sub.textContent=urgent>0?(urgent+' matter'+(urgent>1?'s':'')+' need'+(urgent===1?'s':'')+' attention this week.'):'Your caseload is up to date.';
  if(dt) dt.innerHTML=dn[TODAY.getDay()]+'<br>'+TODAY.getDate()+' '+mn[TODAY.getMonth()]+' '+TODAY.getFullYear();
  renderWidgets();
}

function renderWidgets(){
  const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  // Upcoming hearings - next 60 days
  const upcoming=matters
    .filter(m=>m.nextDate)
    .map(m=>({m,d:Math.round((new Date(m.nextDate)-TODAY)/86400000)}))
    .filter(x=>x.d>=0&&x.d<=60)
    .sort((a,b)=>a.d-b.d)
    .slice(0,6);
  const upEl=document.getElementById('widget-upcoming');
  if(upEl){
    if(!upcoming.length){upEl.innerHTML='<div class="no-widget-items">No hearings in the next 60 days</div>';}
    else{
      upEl.innerHTML=upcoming.map(x=>{
        const dt=new Date(x.m.nextDate);
        const urgCls=x.d===0?'b-red':x.d<=7?'b-red':x.d<=14?'b-amber':'b-grey';
        const urgLbl=x.d===0?'Today':x.d===1?'Tomorrow':x.d+'d';
        return '<div class="hearing-item" onclick="openCaseFile('+x.m.id+')">'+
          '<div class="hearing-day"><div class="hearing-dd">'+dt.getDate()+'</div><div class="hearing-mo">'+MN[dt.getMonth()]+'</div></div>'+
          '<div class="hearing-info"><div class="hearing-name">'+(x.m.surname||x.m.name)+'</div><div class="hearing-stage">'+x.m.stage+'</div></div>'+
          '<div class="hearing-badge"><span class="badge '+urgCls+'">'+urgLbl+'</span></div>'+
          '</div>';
      }).join('');
    }
  }
  // In custody
  const custodyMatters=matters.filter(m=>m.custody);
  const cusEl=document.getElementById('widget-custody');
  if(cusEl){
    if(!custodyMatters.length){cusEl.innerHTML='<div class="no-widget-items">No clients in custody</div>';}
    else{
      cusEl.innerHTML=custodyMatters.map(m=>{
        const initials=(m.surname||m.name).split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
        return '<div class="custody-item" onclick="openCaseFile('+m.id+')">'+
          '<div class="custody-avatar">'+initials+'</div>'+
          '<div><div class="custody-name">'+(m.surname||m.name)+'</div><div class="custody-court">'+m.court+'</div></div>'+
          '</div>';
      }).join('');
    }
  }
  // Bundle progress
  const BK2=['psych','affidavit','apology','employment','supporting','submissions','crown'];
  const bundleMatters=matters.filter(m=>['dc_sentence','lc_sentence'].includes(m.type)&&m.bundle);
  const bunEl=document.getElementById('widget-bundles');
  if(bunEl){
    if(!bundleMatters.length){bunEl.innerHTML='<div class="no-widget-items">No sentence matters</div>';}
    else{
      const sorted=[...bundleMatters].sort((a,b)=>{
        const pa=BK2.filter(k=>a.bundle[k]).length/BK2.length;
        const pb=BK2.filter(k=>b.bundle[k]).length/BK2.length;
        return pa-pb;
      }).slice(0,5);
      bunEl.innerHTML=sorted.map(m=>{
        const done=BK2.filter(k=>m.bundle[k]).length;
        const total=BK2.length;
        const pct=Math.round((done/total)*100);
        const col=pct===100?'var(--green)':pct>50?'var(--amber)':'var(--red)';
        return '<div class="bundle-item" onclick="openCaseFile('+m.id+')">'+
          '<div class="bundle-name">'+(m.surname||m.name)+'</div>'+
          '<div class="bundle-bar-wrap"><div class="bundle-bar-fill" style="width:'+pct+'%;background:'+col+'"></div></div>'+
          '<div class="bundle-prog-label">'+done+'/'+total+' documents</div>'+
          '</div>';
      }).join('');
    }
  }
}

// ── DASHBOARD LIST ──

function renderMyMatters(){
  let html='';
  TYPES.forEach(t=>{
    const group=matters.filter(m=>m.type===t.key);
    if(!group.length)return;
    html+=`<div class="type-group">
      <div class="type-hd">
        <div class="type-dot" style="background:${t.color}"></div>
        ${t.label}
        <span class="type-count">${group.length}</span>
      </div>`;
    group.forEach(m=>{
      const ec=m.entries?m.entries.length:0;
      const si=detectStage(m);
      const sl=STAGES[si]?STAGES[si].label:'—';
      html+=`<div class="matter-row" onclick="openCaseFile(${m.id})">
        <div class="mr-type-bar" style="background:${t.color}"></div>
        <div class="mr-main">
          <div class="mr-name">${m.surname||m.name}${m.flagged?' <span style="color:var(--amber);font-size:11px">&#9873;</span>':''}</div>
          <div class="mr-sub">
            <span class="mr-court">${m.court}</span>
            <span class="mr-sep">·</span>
            <span>${m.nextStep||m.stage}</span>
            ${m.caseNum?`<span class="mr-sep">·</span><span style="font-family:DM Mono,monospace;font-size:10px;color:var(--text3)">${m.caseNum}</span>`:''}
          </div>
        </div>
        <div class="mr-right">
          ${ub(m)}
          ${m.custody?'<span class="badge b-red">Custody</span>':''}
          <span class="badge b-grey">${sl}</span>
          ${ec>0?`<span class="mr-entries">${ec}</span>`:''}
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" style="color:var(--text3)"><path d="M6 4l4 4-4 4"/></svg>
        </div>
      </div>`;
    });
    html+='</div>';
  });
  html+='<button class="add-btn" onclick="openAddModal()"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 2v12M2 8h12"/></svg> New matter</button>';
  document.getElementById('my-root').innerHTML=html;
}
function renderAssisted(){
  document.getElementById('assisted-root').innerHTML=assistedMatters.map(m=>`
    <div class="a-row">
      <div><div class="a-name">${m.name}</div><div class="a-court">${m.court}</div></div>
      <div class="a-stage">${m.stage}</div>
    </div>`).join('');
}

// ── CASE FILE ──
