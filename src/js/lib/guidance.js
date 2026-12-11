/**
 * Rule-based guidance engine: detects subject and problem from free text, builds tips and
 * starting settings from the chosen gear.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

/** Detect the shooting subject (industry) from free text. */
function subjOf(t) {
  t = t.toLowerCase();
  for (var i = 0; i < SUBJ.length; i++) if (SUBJ[i][1].test(t)) return SUBJ[i][0];
  return "";
}
/** Detect the problem category from free text. */
function catOf(t) {
  t = t.toLowerCase();
  for (var i = 0; i < CAT.length; i++) if (CAT[i][2].test(t)) return CAT[i][0];
  return "";
}
function catName(k) {
  for (var i = 0; i < CAT.length; i++) if (CAT[i][0] == k) return CAT[i][1];
  return "";
}
function gs() {
  return (F.g.join(", ") + ", " + F.gt).toLowerCase();
}
/** Rule-based tips for the current problem and equipment. */
function tips() {
  var g = gs(), L = /\bled\b|softbox|flash|strobe/.test(g), T = /tripod/.test(g), G = /gimbal|slider|stabil/.test(g), P = /polari/.test(g), c = F.cat, t = [];
  if (c == "light") t = [L ? "Use your light as the key: soft, about 45° to the side and slightly above the subject." : "Make the strongest window or open shade your key and turn the subject side-on to it.", "Fill with a white card opposite the key. Move it closer until shadows keep their shape but show detail."];
  if (c == "low") t = [T ? "Lock the camera on the tripod so you can slow the shutter. For video keep shutter near double your frame rate." : "No tripod: brace on a wall or rail and keep shutter no slower than you can hold steady.", "Open the lens to its widest aperture first, then raise ISO until exposure is right. Underexposing and lifting later adds more noise."];
  if (c == "motion") t = [G ? "Keep the stabilizer in follow mode and rehearse the path before recording." : "Hold with two hands, elbows tucked, and move by shifting your weight rather than your arms.", "Plan a start and end frame for each move and shoot at least three takes."];
  if (c == "focus") t = ["Use single-point autofocus on the nearest eye or edge.", "Handheld, keep shutter at least twice your focal length in fractions (50mm lens: 1/100 or faster).", "Zoom into the preview to confirm focus before moving on."];
  if (c == "refl") t = ["Change your angle before your light: move until the surface mirrors something dark or neutral.", P ? "Rotate your polarizer while watching the screen until the glare drops." : "A polarizer is the one low-cost addition worth making. Until then shoot in open shade or overcast light."];
  if (c == "comp") t = ["Choose one hero subject, place it on a third, and clear distractions from the edges.", "Shoot three heights: eye level, lower and higher."];
  if (F.fu >= 0) t.push(FUT[c][F.fu]);
  return t;
}
/** Starting camera settings, only when a camera is known. */
function settings() {
  if (!/camera|phone|lens|mirrorless|dslr/.test(gs())) return "Add your camera or phone and I’ll suggest starting settings. I won’t guess without them.";
  return { light: "Start near f/4 to f/5.6, base ISO, 1/125 s for stills. Adjust from the histogram.", low: "Widest aperture, ISO as needed, 1/60 to 1/125 s handheld stills (slower on a tripod).", motion: "24 or 30 fps, shutter near double the frame rate, white balance locked.", focus: "f/5.6 to f/8 for depth, 1/250 s or faster handheld.", refl: "f/5.6 to f/8, base ISO, tripod so you can fine-tune the angle.", comp: "f/4 to f/5.6, base ISO, 1/125 s. Spend your effort on position." }[F.cat];
}
/** Best-matching courses for the current subject and problem. */
function related() {
  var tech = (CAT.filter(function(c) {
    return c[0] == F.cat;
  })[0] || [])[3] || "", r = [];
  C.forEach(function(c, i) {
    var s = (c[1] == F.subj ? 2 : 0) + (tech && c[5].indexOf(tech) >= 0 ? 1 : 0);
    if (s) r.push([s, i]);
  });
  r.sort(function(a, b) {
    return b[0] - a[0];
  });
  return r.slice(0, 3).map(function(x) {
    return x[1];
  });
}
