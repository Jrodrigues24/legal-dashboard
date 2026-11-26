// app.js: render entry point and boot (loaded last).
function render(){ renderStats(); renderCalendar(); renderToday(); renderMyMatters(); renderAssisted(); }

function boot(){
  const params = new URLSearchParams(location.search);
  if (params.has('demo')) { startDemoSession(); return; }
  watchAuth();
}
boot();
