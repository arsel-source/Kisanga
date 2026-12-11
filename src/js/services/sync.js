/**
 * Cross-device sync of saved data through the host database (Claude-hosted builds only).
 * Stored per user at data/users/<id>/state.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var DB = null, UID = null, SYNC = false, syncT = null, KEYS = ["gear", "projects", "prog", "member", "fb", "trial", "scene", "path", "fbk"];
/** Debounced write of saved data to the host database. */
function pushSync() {
  if (BACKEND && SESS) {
    clearTimeout(syncT);
    syncT = setTimeout(cloudPush, 800);
    return;
  }
  if (!DB || !UID) return;
  clearTimeout(syncT);
  syncT = setTimeout(function() {
    var o = { ts: ld("ts", Date.now()) };
    KEYS.forEach(function(k) {
      var v = ld(k, null);
      if (v !== null) o[k] = v;
    });
    try {
      DB.doc("data/users/" + UID + "/state").set(o).catch(function() {
      });
    } catch (e) {
    }
  }, 800);
}
function showSync() {
  var e = $("#syncst");
  if (e) e.textContent = SYNC ? "Synced to your Claude account, so your equipment and projects follow you across devices." : "Saved on this device only.";
}
