// views/modals.js: add/edit matter modals
function openAddModal(){
  ['af-name','af-casenum','af-court','af-nextstep','af-stage','af-task','af-odate','af-olabel'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('af-custody').checked=false;
  document.getElementById('add-modal').classList.add('open');
}
function addMatter(){
  const name=document.getElementById('af-name').value.trim();
  if(!name){alert('Matter name is required.');return;}
  const parts=name.split(' ');
  const surname=parts.length>2?parts.slice(2).join(' '):name;
  matters.push({id:nextId++,name,surname,caseNum:document.getElementById('af-casenum').value.trim(),court:document.getElementById('af-court').value.trim(),type:document.getElementById('af-type').value,nextDate:document.getElementById('af-date').value||null,custody:document.getElementById('af-custody').checked,stage:document.getElementById('af-stage').value.trim(),currentTask:document.getElementById('af-task').value.trim(),nextStep:document.getElementById('af-nextstep').value.trim(),officeDate:document.getElementById('af-odate').value||null,officeLabel:document.getElementById('af-olabel').value.trim(),flagged:false,lastAccess:Date.now(),stageOverride:null,earlyFinalised:false,earlyLabel:'',entries:[]});
  closeModal('add-modal');render();saveToStorage();
}
function openEditModal(id){
  editingId=id;
  const m=matters.find(x=>x.id===id);
  document.getElementById('edit-title').textContent=m.name;
  document.getElementById('ef-name').value=m.name;
  document.getElementById('ef-casenum').value=m.caseNum||'';
  document.getElementById('ef-court').value=m.court;
  document.getElementById('ef-type').value=m.type;
  document.getElementById('ef-date').value=m.nextDate||'';
  document.getElementById('ef-nextstep').value=m.nextStep||'';
  document.getElementById('ef-stage').value=m.stage;
  document.getElementById('ef-task').value=m.currentTask||'';
  document.getElementById('ef-odate').value=m.officeDate||'';
  document.getElementById('ef-olabel').value=m.officeLabel||'';
  document.getElementById('ef-custody').checked=m.custody;
  flagState=m.flagged||false;
  document.getElementById('ef-flag').checked=flagState;
  document.getElementById('ef-flag-row').classList.toggle('on',flagState);
  document.getElementById('edit-modal').classList.add('open');
}
function saveEdit(){
  const m=matters.find(x=>x.id===editingId);if(!m)return;
  m.name=document.getElementById('ef-name').value.trim()||m.name;
  const parts=m.name.split(' ');m.surname=parts.length>2?parts.slice(2).join(' '):m.name;
  m.caseNum=document.getElementById('ef-casenum').value.trim();
  m.court=document.getElementById('ef-court').value.trim();
  m.type=document.getElementById('ef-type').value;
  m.nextDate=document.getElementById('ef-date').value||null;
  m.nextStep=document.getElementById('ef-nextstep').value.trim();
  m.stage=document.getElementById('ef-stage').value.trim();
  m.currentTask=document.getElementById('ef-task').value.trim();
  m.officeDate=document.getElementById('ef-odate').value||null;
  m.officeLabel=document.getElementById('ef-olabel').value.trim();
  m.custody=document.getElementById('ef-custody').checked;
  m.flagged=flagState;m.lastAccess=Date.now();
  closeModal('edit-modal');
  if(activeMatterId===editingId)renderCaseFile(m);
  render();saveToStorage();
}
