/**
 * Shared HTML snippets: chips, equipment chips, course cards, and the equipment toggle.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function chips(items, attr, cls) {
  return '<div class="chips '
      + (cls || "")
      + '">'
      + items.map(function(x) {
    return '<button class="sec" ' + attr + '="' + esc(x[0]) + '">' + esc(x[1]) + "</button>";
  }).join("")
      + "</div>";
}
function gearChips(sel, attr) {
  return '<div class="chips w">'
      + GEAR.map(function(g, i) {
    return '<button class="'
        + (sel.indexOf(g) >= 0 ? "" : "sec")
        + '" '
        + attr
        + '="'
        + i
        + '">'
        + g
        + "</button>";
  }).join("")
      + "</div>";
}
function cardH(i) {
  var c = C[i];
  return '<a class="card" href="#course-'
      + i
      + '"><span class="tag">'
      + c[2]
      + '</span><span class="tag">'
      + c[4]
      + " gear</span><h3>"
      + esc(c[0])
      + '</h3><span class="mut">'
      + esc(c[1])
      + " · "
      + c[3]
      + (COURSES[i] ? (COURSES[i].free ? " · Free" : " · Lesson 1 free") : " · Coming soon")
      + "</span></a>";
}
function tog(arr, i) {
  var g = GEAR[i], k = arr.indexOf(g);
  if (k >= 0) arr.splice(k, 1);
  else arr.push(g);
}
