/**
 * Tiny DOM and string helpers shared by every file.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function $(s) {
  return document.querySelector(s);
}
/** Escape text for safe insertion into HTML. */
function esc(s) {
  return String(s).replace(/[&<>"]/g, function(c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function hexRGB(h) {
  return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
}
