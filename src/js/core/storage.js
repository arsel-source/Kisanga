/**
 * Persistence: ld(key, default) / sv(key, value) wrap localStorage (key prefix "sp3_") with
 * an in-memory fallback. sv() also stamps "sp3_ts" and triggers cloud sync.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var store = {};
/** Read a saved value (JSON) or return the default. */
function ld(k, d) {
  try {
    var v = localStorage.getItem("sp3_" + k);
    return v ? JSON.parse(v) : d;
  } catch (e) {
    return store[k] !== void 0 ? store[k] : d;
  }
}
/** Save a value, stamp the time and queue a cloud sync. */
function sv(k, v) {
  store[k] = v;
  try {
    localStorage.setItem("sp3_" + k, JSON.stringify(v));
    localStorage.setItem("sp3_ts", JSON.stringify(Date.now()));
  } catch (e) {
  }
  pushSync();
}
