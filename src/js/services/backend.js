/**
 * Back-end client (Supabase Auth + Postgres through plain fetch, Stripe through the Netlify functions).
 * Only active when /.netlify/functions/config reports configured:true; otherwise the site stays in demo mode
 * and nothing here runs. Secrets are never in the browser: only the public Supabase URL and anon key.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var BACKEND = false, BCFG = null, SESS = null, ME = null;

/** Save or clear the session (access + refresh token). Uses localStorage with an in-memory fallback. */
function setSess(s) {
  SESS = s;
  try {
    if (s) localStorage.setItem("sp3_sess", JSON.stringify(s));
    else localStorage.removeItem("sp3_sess");
  } catch (e) {
  }
}
function readSess() {
  try {
    return JSON.parse(localStorage.getItem("sp3_sess") || "null");
  } catch (e) {
    return null;
  }
}
/** Normalize an auth response into a session object, or null if it has no token (e.g. email not confirmed yet). */
function toSess(j) {
  if (!j || !j.access_token) return null;
  return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000, email: j.user && j.user.email, id: j.user && j.user.id };
}
/** Call Supabase. auth:true adds the user's token (refreshing it first when it is about to expire). */
async function sb(path, o, auth) {
  o = o || {};
  var h = Object.assign({ apikey: BCFG.supabaseAnonKey, "Content-Type": "application/json" }, o.headers || {});
  if (auth) {
    if (!SESS) throw new Error("auth_required");
    if (SESS.expires_at - Date.now() < 60000) await refreshSess();
    h.Authorization = "Bearer " + SESS.access_token;
  }
  var r = await fetch(BCFG.supabaseUrl + path, { method: o.method || "GET", headers: h, body: o.body === void 0 ? void 0 : JSON.stringify(o.body) });
  var t = await r.text(), j = null;
  try {
    j = t ? JSON.parse(t) : null;
  } catch (e) {
  }
  if (!r.ok) {
    var err = new Error(j && (j.msg || j.error_description || j.message || j.error) || "Request failed");
    err.status = r.status;
    throw err;
  }
  return j;
}
async function refreshSess() {
  if (!SESS || !SESS.refresh_token) throw new Error("auth_required");
  var j = await sb("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: SESS.refresh_token } });
  var s = toSess(j);
  if (!s) throw new Error("auth_required");
  s.email = s.email || SESS.email;
  s.id = s.id || SESS.id;
  setSess(s);
}
/** Call one of our Netlify functions with the user's token. */
async function fn(name, body) {
  if (SESS && SESS.expires_at - Date.now() < 60000) await refreshSess();
  var r = await fetch("/.netlify/functions/" + name, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (SESS ? SESS.access_token : "") }, body: JSON.stringify(body || {}) });
  var j = {};
  try {
    j = await r.json();
  } catch (e) {
  }
  if (!r.ok) {
    var err = new Error(j.error || "Request failed");
    err.status = r.status;
    throw err;
  }
  return j;
}

async function signUp(email, pw) {
  var j = await sb("/auth/v1/signup", { method: "POST", body: { email: email, password: pw } });
  var s = toSess(j);
  if (s) await afterSignIn(s);
  return !!s; // false = confirm your email first
}
async function signIn(email, pw) {
  var j = await sb("/auth/v1/token?grant_type=password", { method: "POST", body: { email: email, password: pw } });
  await afterSignIn(toSess(j));
}
async function recoverPassword(email) {
  await sb("/auth/v1/recover", { method: "POST", body: { email: email } });
}
async function afterSignIn(s) {
  setSess(s);
  clearPaidLessons();
  await loadMe();
  await cloudPull();
  route();
}
async function signOut() {
  try {
    await sb("/auth/v1/logout", { method: "POST" }, true);
  } catch (e) {
  }
  setSess(null);
  ME = null;
  clearPaidLessons();
  route();
}
/** Load plan and unlock status from the database. */
async function loadMe() {
  try {
    ME = await sb("/rest/v1/rpc/my_status", { method: "POST", body: {} }, true);
  } catch (e) {
    ME = null;
  }
}
/** True when the signed-in account has this plan in force (back-end mode) or is previewing it (demo mode). */
function planIs(name) {
  if (!BACKEND) return ld("member", "") == name;
  return !!(ME && ME.plan && ME.plan.toLowerCase() == name.toLowerCase());
}
function signedIn() {
  return !!(BACKEND && SESS && ME);
}

/** Start Stripe Checkout for a plan name and the current Monthly/Yearly toggle. */
async function subscribe(plan) {
  if (!SESS) return { needSignIn: true };
  var j = await fn("checkout", { plan: plan.toLowerCase(), interval: yearly ? "year" : "month" });
  location.href = j.url;
}
async function openBilling() {
  var j = await fn("billing-portal");
  location.href = j.url;
}
async function startTrialServer() {
  var ok = await sb("/rest/v1/rpc/start_trial", { method: "POST", body: {} }, true);
  await loadMe();
  route();
  return ok;
}

/* Paid lesson text: stored in the database, fetched only for entitled accounts. */
function missingBodies(i) {
  return COURSES[i] ? COURSES[i].lessons.some(function(l) {
    return l.body == null;
  }) : false;
}
var LOADING = {};
async function ensureLessons(i) {
  if (!BACKEND || !ME || !ME.entitled || !missingBodies(i) || LOADING[i]) return;
  LOADING[i] = 1;
  try {
    var rows = await sb("/rest/v1/lessons?course=eq." + i + "&select=lesson_no,body", {}, true);
    var got = 0;
    (rows || []).forEach(function(r) {
      var l = COURSES[i].lessons[r.lesson_no];
      if (l && r.body) {
        l.body = r.body;
        l.paid = true; // remember it came from the database so sign-out can clear it
        got++;
      }
    });
    if (got && location.hash == "#course-" + i) route(); // only re-render when something arrived
  } catch (e) {
  }
  delete LOADING[i];
}
/** Forget downloaded paid text (on sign-out or account change). */
function clearPaidLessons() {
  if (!BACKEND) return;
  Object.keys(COURSES).forEach(function(i) {
    COURSES[i].lessons.forEach(function(l, k) {
      if (k > 0 && l.paid) l.body = null;
    });
  });
}

/* Cloud copy of saved data (equipment, projects, progress). Newest timestamp wins. */
async function cloudPush() {
  if (!SESS) return;
  var o = { ts: ld("ts", Date.now()) };
  KEYS.forEach(function(k) {
    var v = ld(k, null);
    if (v !== null) o[k] = v;
  });
  try {
    await sb("/rest/v1/user_state?on_conflict=user_id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: { user_id: SESS.id, data: o, updated_at: new Date().toISOString() } }, true);
  } catch (e) {
  }
}
async function cloudPull() {
  try {
    var rows = await sb("/rest/v1/user_state?select=data", {}, true), r = rows && rows[0] && rows[0].data;
    if (r && (r.ts || 0) > ld("ts", 0)) {
      KEYS.forEach(function(k) {
        if (r[k] !== void 0) {
          store[k] = r[k];
          try {
            localStorage.setItem("sp3_" + k, JSON.stringify(r[k]));
          } catch (e) {
          }
        }
      });
      try {
        localStorage.setItem("sp3_ts", JSON.stringify(r.ts));
      } catch (e) {
      }
      PG = ld("gear", { g: [], t: "" });
      F.g = PG.g.slice();
      F.gt = PG.t;
    } else if (!r && ld("ts", 0)) cloudPush();
  } catch (e) {
  }
}

/** Probe the config function; switch to back-end mode when it is configured. Runs once at start-up. */
async function initBackend() {
  if (window.claude && claude.use) return; // Claude-hosted copy keeps its own AI and sync
  try {
    var r = await fetch("/.netlify/functions/config"), j = await r.json();
    if (!j || !j.configured) return;
    BCFG = j;
    BACKEND = true;
    SESS = readSess();
    if (SESS) {
      try {
        if (SESS.expires_at - Date.now() < 60000) await refreshSess();
        await loadMe();
        await cloudPull();
      } catch (e) {
        setSess(null);
      }
    }
    route();
  } catch (e) {
  }
}
