// auth.js: sign-in.
//  LIVE: Firebase Authentication (email + password). Access to the data is enforced by
//        Firestore security rules (see firestore.rules / SETUP.md), not by this page.
//  DEMO: no account; fictional data only (also reachable with ?demo in the URL).

let currentUser = null;

function setLoginError(msg){
  const el = document.getElementById('l-err');
  if (!el) return;
  el.textContent = msg || '';
  el.style.display = msg ? 'block' : 'none';
}
function showApp(){
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
}
function showLogin(){
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
}
function setUserLabel(){
  const el = document.getElementById('user-name');
  if (!el) return;
  el.textContent = Store.mode === 'demo' ? 'Demo mode' : (currentUser && (currentUser.displayName || currentUser.email)) || OWNER_NAME;
  document.body.classList.toggle('is-demo', Store.mode === 'demo');
}

function authMessage(er){
  switch (er && er.code) {
    case 'auth/invalid-credential': case 'auth/invalid-login-credentials':
    case 'auth/wrong-password': case 'auth/user-not-found': case 'auth/invalid-email':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests': return 'Too many attempts. Wait a minute and try again.';
    case 'auth/network-request-failed': return "Can't reach the sign-in service. Check your connection.";
    case 'auth/operation-not-allowed': return 'Email sign-in is not enabled for this project yet (see SETUP.md).';
    case 'auth/user-disabled': return 'This account has been disabled.';
    default: return 'Sign-in failed. Please try again.';
  }
}

async function doLogin(){
  const email = document.getElementById('lu').value.trim();
  const pw = document.getElementById('lp').value;
  if (!email || !pw) { setLoginError('Enter your email and password.'); return; }
  if (!initFirebase()) { setLoginError("Can't reach the sign-in service. Check your connection, or explore the demo."); return; }
  const btn = document.getElementById('l-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
  setLoginError('');
  try {
    await firebase.auth().signInWithEmailAndPassword(email, pw);
    // onAuthStateChanged (watchAuth) opens the app.
  } catch (er) {
    setLoginError(authMessage(er));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
  }
}

function startDemoSession(){
  currentUser = null;
  showApp();
  startDemo();
  setUserLabel();
}

async function doLogout(){
  if (Store.mode === 'live' && firebaseReady()) {
    try { await firebase.auth().signOut(); } catch (_) {}
  }
  Store.mode = null; Store.loaded = false;
  matters = []; assistedMatters = [];
  currentUser = null;
  document.getElementById('lp').value = '';
  setLoginError('');
  if (location.search.includes('demo')) history.replaceState(null, '', location.pathname);
  showLogin();
}

function watchAuth(){
  if (!initFirebase()) { showLogin(); setLoginError("Can't reach the sign-in service right now. You can still explore the demo."); return; }
  firebase.auth().onAuthStateChanged(user => {
    if (user) {
      currentUser = user;
      showApp();
      startLive().then(setUserLabel);
      setUserLabel();
    } else if (Store.mode !== 'demo') {
      showLogin();
    }
  });
}
