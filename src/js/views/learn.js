/**
 * Learn tab: free sample lessons, learning-path teaser and the course list with filters.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function learn() {
  var samples = [["Product lighting", "Control reflections and reveal form.", "Observe what the product reflects. Move a large white surface and watch how the highlight changes."], ["Portrait lighting", "Build flattering, intentional light.", "Observe the shadows around the eyes and nose as you change the height and angle of your light."], ["Food photography", "Shape light, texture and appetite.", "Start by identifying the most important texture in the dish. Compare side light with backlight before changing camera settings."]].map(function(x) {
    return "<details><summary>Free sample lesson: " + x[0] + '</summary><p class="mut">' + x[1] + "</p><p>" + x[2] + "</p></details>";
  }).join("");
  return '<section class="page"><h2>Learn</h2><p class="mut">New here? Follow these two steps in order. Everything else can wait.</p>'
      + '<a class="card" href="#course-' + START_COURSE + '" style="display:block;margin:14px 0"><span class="tag">Step 1 · Free</span><h3>' + esc(C[START_COURSE][0]) + '</h3><span class="mut">Six short lessons. A phone is enough.</span></a>'
      + '<a class="card" href="#course-' + PROGRAM_COURSE + '" style="display:block;margin:14px 0"><span class="tag">Step 2 · Day 1 free</span><h3>' + esc(C[PROGRAM_COURSE][0]) + '</h3><span class="mut">One small task a day for 14 days.</span></a>'
      + '<p class="mut sm"><a href="#glossary">Confused by a word? Open the glossary.</a></p>'
      + '<details id="allc" style="margin-top:26px"><summary><b>Browse all courses</b> <span class="mut sm">· by subject</span></summary>'
      + '<input id="q" placeholder="Search courses" style="margin-top:12px"><div class="chips" style="margin-top:12px" id="fi"></div><div id="res" style="margin-top:16px"></div>'
      + '<div style="margin-top:20px">' + pathTeaser() + samples + "</div></details></section>";
}
function lres() {
  var q = ($("#q").value || "").toLowerCase(), a = "", b = "", n = 0;
  C.forEach(function(c, i) {
    if (LF != "All" && c[1] != LF) return;
    if (q && c.join(" ").toLowerCase().indexOf(q) < 0) return;
    if (COURSES[i]) a += cardH(i);
    else {
      b += cardH(i);
      n++;
    }
  });
  $("#res").innerHTML = (a ? '<div class="grid">' + a + "</div>" : "") + (n ? '<details style="margin-top:16px"'
      + (q || LF != "All" ? " open" : "")
      + "><summary>Coming soon · "
      + n
      + " planned course"
      + (n > 1 ? "s" : "")
      + '</summary><div class="grid" style="margin-top:12px">'
      + b
      + "</div></details>" : "") || '<div class="box soft">No courses match. Try another filter.</div>';
  $("#fi").innerHTML = ["All"].concat(IND).map(function(x) {
    return '<button data-lf="' + esc(x) + '" class="' + (x == LF ? "" : "sec") + '">' + esc(x) + "</button>";
  }).join("");
}
