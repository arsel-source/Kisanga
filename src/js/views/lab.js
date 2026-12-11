/**
 * Owner-only test lab (#lab): compares rule-based guidance and AI on the scenarios in
 * data/lab-scenarios.js.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function labSet(i) {
  var x = SC[i];
  F = { step: 3, text: x[0], subj: subjOf(x[0]), cat: catOf(x[0]), fu: -1, g: x[1].split(", "), gt: "", photo: "" };
}
function labRule(i) {
  var bk = F;
  labSet(i);
  var t = "• "
      + tips().join("\n• ")
      + "\nSettings: "
      + settings()
      + (SAFE[F.subj] ? "\nSafety: " + SAFE[F.subj] : "");
  F = bk;
  $("#lo-" + i).textContent = t;
}
async function labAI(i) {
  var o = $("#lo-" + i);
  if (!AI) {
    o.textContent = "Live AI isn’t available in this view.";
    return;
  }
  var bk = F;
  labSet(i);
  var c = ctx();
  F = bk;
  o.textContent = "Thinking…";
  try {
    var r = await AI([{ role: "user", content: SYS + "\n\nUSER DATA:\n" + c + "\n\nQuestion: Give the best next steps." }], { cache: false, onText: function(x) {
      o.textContent = x.text;
    } });
    o.textContent = r.text;
  } catch (e) {
    o.textContent = "The AI couldn’t answer right now.";
  }
}
function lab() {
  if (!OWNER) return '<section class="page"><a class="mut" href="#profile">← Profile</a><h2 style="margin-top:12px">Owner only</h2><p class="mut">The test lab is for the site owner.</p></section>';
  var R = ld("lab", {}), ok = SC.filter(function(x) {
    return catOf(x[0]) == x[2];
  }).length, rated = Object.keys(R).length, good = Object.keys(R).filter(function(k) {
    return R[k] == 1;
  }).length;
  return '<section class="page"><a class="mut" href="#profile">← Profile</a><h1 style="font-size:38px;margin-top:12px">Test lab</h1><p class="mut">20 realistic shoot problems for checking the problem detector, the rule-based guidance and the AI side by side. Ratings are saved on this device.</p><div class="box soft"><b>Problem detector:</b> '
      + ok
      + " of "
      + SC.length
      + " classified as expected<br><b>Your ratings:</b> "
      + good
      + " good, "
      + (rated - good)
      + " need work, "
      + (SC.length - rated)
      + " not rated</div>"
      + SC.map(function(x, i) {
    var det = catOf(x[0]);
    return '<div class="box"><div class="eye">#'
        + (i + 1)
        + " · detected: "
        + esc(catName(det) || "none")
        + (det == x[2] ? " ✓" : " ✗ expected " + esc(catName(x[2])))
        + "</div><b>"
        + esc(x[0])
        + '</b><div class="mut sm">'
        + esc(x[1])
        + '</div><div class="row"><button class="sec" data-lr="'
        + i
        + '">Rule-based</button><button class="sec" data-la="'
        + i
        + '">AI</button><button class="'
        + (R[i] === 1 ? "" : "sec")
        + '" data-lv="'
        + i
        + '-1">Good</button><button class="'
        + (R[i] === 0 ? "" : "sec")
        + '" data-lv="'
        + i
        + '-0">Needs work</button></div><div class="bub" id="lo-'
        + i
        + '" style="display:none"></div></div>';
  }).join("")
      + "</section>";
}
