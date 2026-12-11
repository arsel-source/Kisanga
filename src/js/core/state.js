/**
 * Global UI state: PG (saved equipment profile), F (current Shoot flow), plus billing
 * toggle, course filter and montage flags.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var PG = ld("gear", { g: [], t: "" }), F = { step: 0, text: "", subj: "", cat: "", fu: -1, g: PG.g.slice(), gt: PG.t, photo: "" }, yearly = false, LF = "All", montT = null, paused = false;
