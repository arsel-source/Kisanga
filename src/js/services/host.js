/**
 * Host detection and bootstrap. Claude host: sample (AI), db (sync) and user (owner check)
 * capabilities. Other hosts: probe the Netlify AI function.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

if (!(window.claude && claude.use)) {
  fetch("/.netlify/functions/ask").then(function(r) {
    return r.json();
  }).then(function(j) {
    if (j && j.ok && j.configured) {
      AI = mkAI();
      showAI();
      maybeStart();
    }
  }).catch(function() {
  });
}
var OWNER = false;
function showOwner() {
  var l = $("#labl");
  if (l) l.hidden = !OWNER;
  var m = $("#mode");
  if (m) m.hidden = !OWNER;
}
if (window.claude && claude.use) {
  claude.use("sample").then(function(x) {
    AI = x;
    showAI();
    maybeStart();
  }).catch(function() {
  });
  claude.use("db").then(function(d) {
    if (!d) return;
    DB = d;
    return claude.use("user").then(function(u) {
      return u && u.id();
    }).then(function(id) {
      if (!id) return;
      UID = id;
      return DB.doc("data/users/" + id + "/state").get();
    }).then(function(snap) {
      if (!snap) return;
      var r = snap.exists ? snap.data() : null;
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
        route();
      } else if (!r && ld("ts", 0)) pushSync();
      SYNC = true;
      showSync();
    });
  }).catch(function() {
  });
  claude.use("user").then(function(u) {
    return u && u.isOwner();
  }).then(function(v) {
    OWNER = !!v;
    showOwner();
    if (location.hash == "#lab") route();
  }).catch(function() {
  });
}
