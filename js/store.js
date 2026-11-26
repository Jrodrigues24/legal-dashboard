// store.js: where the data lives.
//
//  DEMO mode: fictional data from demo-data.js, saved only in this browser (localStorage).
//             It never touches Firestore.
//  LIVE mode: signed in with Firebase Auth. The Firestore document `dashboard/<DATA_DOC>` is the
//             single source of truth. Nothing is seeded or mixed in from the code.
//
// Safety rules:
//  - Live data is only written after a successful load, so a failed load can never overwrite the
//    online copy with an empty or partial list.
//  - Saves use {merge:true}, so fields this version does not know about are kept.
//  - Attachments stay on this device (localStorage), as before; they are not uploaded.

const FB_CONFIG = {
  apiKey: "AIzaSyCK-Jc7YRJ61kzWNARBbmr-CLq_SOf3S9w",
  authDomain: "gg-legal-dashboard.firebaseapp.com",
  projectId: "gg-legal-dashboard",
  storageBucket: "gg-legal-dashboard.firebasestorage.app",
  messagingSenderId: "364906931657",
  appId: "1:364906931657:web:c80b5050377fd765c4b418"
};
const DATA_DOC = 'jason';          // existing Firestore document: keeps the current data
const DEMO_KEY = 'gg_demo_v1';
const FILE_KEY = id => 'gg_f_' + id;
const SAVE_SYNC_WAIT_MS = 4000;

const Store = { mode: null, db: null, ref: null, loaded: false, saving: false, queued: false };

function firebaseReady(){ return typeof firebase !== 'undefined' && !!firebase.initializeApp; }
function initFirebase(){
  if (!firebaseReady()) return false;
  try { if (!firebase.apps.length) firebase.initializeApp(FB_CONFIG); return true; }
  catch (er) { console.error('Firebase init failed:', er); return false; }
}

function showSaveStatus(msg, col){
  const el = document.getElementById('save-status');
  if (!el) return;
  el.textContent = msg;
  el.style.color = col || 'var(--text3)';
}

function deepClone(x){ return JSON.parse(JSON.stringify(x)); }

function applyData(data){
  const d = data || {};
  matters = Array.isArray(d.matters) ? d.matters : [];
  assistedMatters = Array.isArray(d.assisted) ? d.assisted : [];
  matters.forEach(m => {
    m.entries = Array.isArray(m.entries) ? m.entries : [];
    m.entries.forEach(e => {
      if (!e.fileData) { try { const f = localStorage.getItem(FILE_KEY(e.id)); if (f) e.fileData = f; } catch (_) {} }
    });
  });
  nextId = Math.max(200, ...matters.map(m => Number(m.id) || 0)) + 1;
}

// Data without attachment blobs (those stay on this device).
function snapshot(){
  return {
    matters: matters.map(m => ({ ...m, entries: (m.entries || []).map(e => ({ ...e, fileData: null })) })),
    assisted: assistedMatters
  };
}
function stashFiles(){
  matters.forEach(m => (m.entries || []).forEach(e => {
    if (e.fileData) { try { localStorage.setItem(FILE_KEY(e.id), e.fileData); } catch (_) {} }
  }));
}

// ── DEMO ──
function buildDemoData(){
  return {
    matters: deepClone(DEMO_MATTERS).map(m => ({ ...m, entries: deepClone(DEMO_ENTRIES[m.id] || []) })),
    assisted: deepClone(DEMO_ASSISTED)
  };
}
function startDemo(){
  Store.mode = 'demo'; Store.loaded = true;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (_) {}
  applyData(saved || buildDemoData());
  render();
}

// ── LIVE ──
async function startLive(){
  Store.mode = 'live'; Store.loaded = false;
  if (!Store.db) {
    Store.db = firebase.firestore();
    try { await Store.db.enablePersistence({ synchronizeTabs: true }); } catch (_) { /* private window or old browser: network only */ }
    Store.ref = Store.db.collection('dashboard').doc(DATA_DOC);
  }
  showSaveStatus('Loading…', 'var(--amber)');
  try {
    const snap = await Store.ref.get();
    applyData(snap.exists ? snap.data() : {});
    Store.loaded = true;
    showSaveStatus('', '');
  } catch (er) {
    console.error('Load error:', er);
    applyData({});
    showSaveStatus(er && er.code === 'permission-denied' ? 'No access to data' : 'Offline — not loaded', 'var(--red)');
  }
  render();
}

// Same name as before so existing callers keep working.
async function saveToStorage(){
  if (Store.mode === 'demo') {
    stashFiles();
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(snapshot())); } catch (_) {}
    showSaveStatus('Saved (demo)', 'var(--green)');
    setTimeout(() => showSaveStatus('', ''), 1500);
    return;
  }
  if (Store.mode !== 'live') return;
  if (!Store.loaded) { showSaveStatus('Not saved — data not loaded', 'var(--red)'); return; }
  if (Store.saving) { Store.queued = true; return; }
  Store.saving = true;
  showSaveStatus('Saving…', 'var(--amber)');
  stashFiles();
  try {
    const write = Store.ref.set({ ...snapshot(), updatedAt: new Date().toISOString() }, { merge: true });
    const result = await Promise.race([
      write.then(() => 'synced'),
      new Promise(res => setTimeout(() => res('pending'), SAVE_SYNC_WAIT_MS))
    ]);
    if (result === 'synced') {
      showSaveStatus('Saved', 'var(--green)');
      setTimeout(() => showSaveStatus('', ''), 2000);
    } else {
      showSaveStatus('Saved on this device — syncing…', 'var(--amber)');
      write.then(() => showSaveStatus('Synced', 'var(--green)'))
           .catch(er => { console.error('Sync error:', er); showSaveStatus('Sync failed', 'var(--red)'); });
    }
  } catch (er) {
    console.error('Save error:', er);
    showSaveStatus(er && er.code === 'permission-denied' ? 'Save blocked — no access' : 'Save failed', 'var(--red)');
  }
  Store.saving = false;
  if (Store.queued) { Store.queued = false; saveToStorage(); }
}

// ── BACKUP: export / import (JSON) ──
function exportBackup(){
  const data = { format: 'gg-legal-backup', version: 1, exportedAt: new Date().toISOString(), mode: Store.mode, ...snapshot() };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `gg-legal-backup-${localISO(new Date())}${Store.mode === 'demo' ? '-demo' : ''}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Merge a backup into the current data: new matters are added; for existing matters (same id)
// the current fields are kept and only missing entries (by entry id) are added.
function mergeBackup(data){
  const res = { newMatters: 0, newEntries: 0, newAssisted: 0 };
  (data.matters || []).forEach(bm => {
    const ex = matters.find(m => m.id === bm.id);
    if (!ex) { matters.push({ ...bm, entries: bm.entries || [] }); res.newMatters++; res.newEntries += (bm.entries || []).length; return; }
    ex.entries = ex.entries || [];
    (bm.entries || []).forEach(be => { if (!ex.entries.some(e => e.id === be.id)) { ex.entries.push(be); res.newEntries++; } });
  });
  (data.assisted || []).forEach(ba => {
    if (!assistedMatters.some(a => a.name === ba.name && a.court === ba.court)) { assistedMatters.push(ba); res.newAssisted++; }
  });
  nextId = Math.max(nextId, ...matters.map(m => (Number(m.id) || 0) + 1));
  return res;
}

function importBackupFile(file){
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    const r = new FileReader();
    r.onerror = () => reject(new Error('Could not read the file.'));
    r.onload = () => {
      let data;
      try { data = JSON.parse(r.result); } catch (_) { return reject(new Error('This is not a valid backup file (invalid JSON).')); }
      if (!data || data.format !== 'gg-legal-backup' || !Array.isArray(data.matters)) return reject(new Error('This is not a GG Legal backup file.'));
      if (Store.mode === 'live' && !Store.loaded) return reject(new Error('Data has not loaded yet, so importing now could overwrite it. Try again when online.'));
      const res = mergeBackup(data);
      render();
      saveToStorage();
      resolve(res);
    };
    r.readAsText(file);
  });
}

// Demo only: restore the original demo data. Live data has no "reset" on purpose.
function resetToDefaults(){
  if (Store.mode !== 'demo') { alert('Reset is only available in the demo.'); return; }
  if (!confirm('Reset the demo to its original data?')) return;
  try { localStorage.removeItem(DEMO_KEY); } catch (_) {}
  startDemo();
  if (typeof goToDashboard === 'function') goToDashboard();
}
