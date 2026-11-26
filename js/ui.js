// ui.js: modal + tab helpers
function closeModal(id){document.getElementById(id).classList.remove('open');}
document.querySelectorAll('.modal-backdrop').forEach(el=>{el.addEventListener('click',e=>{if(e.target===el)el.classList.remove('open');});});
function showTab(t){
  document.querySelectorAll('.tab-btn').forEach(el=>el.classList.remove('active'));
  document.querySelectorAll('.tab-section').forEach(el=>el.classList.remove('active'));
  document.querySelector(`.tab-btn[onclick="showTab('${t}')"]`).classList.add('active');
  document.getElementById('tab-'+t).classList.add('active');
}
