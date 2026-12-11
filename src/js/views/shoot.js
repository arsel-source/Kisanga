/**
 * Shoot tab: the "What are you shooting today?" home page and the answer screen. Steps 1 and
 * 2 of shootView are a LEGACY wizard that is no longer reachable; see README.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

/** Render the Shoot tab for the current step. */
function shootView() {
  var s = F.step, h = "";
  if (s == 0) h = '<section class="hero"><div><div class="eye">Your personal production assistant</div><h1>What are you shooting today?</h1><p class="mut" style="font-size:18px">Tell us what you’re working on and what’s getting in your way. Less equipment. Better technique. Professional results.</p><div class="field"><textarea id="ask" placeholder="e.g. My portraits look flat, or my product photos have glare"></textarea></div><div class="chips w" style="margin-bottom:12px">'
      + ["A portrait of a friend", "My product has glare", "A car in the sun", "A plate of food", "A room or building", "An event at night", "I'm new, where do I start?"].map(function(x) {
    return '<button class="sec" data-ex="' + esc(x) + '">' + esc(x) + "</button>";
  }).join("")
      + '</div><button id="go">Get an answer →</button><a class="card" href="#course-15" style="margin-top:18px;display:block"><span class="tag">Free</span><h3>New to photography? Start here</h3><span class="mut">Six short lessons. Just a phone. No experience needed.</span></a><p class="mut sm" style="margin-top:12px"><a href="#membership">See plans and pricing</a></p></div><div class="mont" id="mont">'
      + [0, 1, 2, 3, 4, 5].map(function(i) {
    return '<div class="slide' + (i ? "" : " on") + '" style="background-image:var(--pic' + i + ')"></div>';
  }).join("")
      + '<button class="sec" id="pause">'
      + (paused ? "Play montage" : "Pause montage")
      + "</button></div></section>";
  else if (s == 1) h = '<section class="page"><div class="eye">Subject</div><h1 style="font-size:40px">'
      + esc(F.subj || F.text)
      + "</h1><h2>What do you need help with?</h2>"
      + chips(CAT.map(function(c) {
    return [c[0], c[1]];
  }), "data-cat", "w")
      + '<div class="field"><label class="mut">Or describe it</label><input id="help" placeholder="e.g. shadows too harsh on faces"></div><button id="helpgo">Continue</button> <button class="sec" id="restart">Back</button></section>';
  else if (s == 2) {
    var q = FU[F.cat];
    h = '<section class="page"><div class="eye">'
        + esc(F.subj || "Your shoot")
        + " · "
        + esc(catName(F.cat))
        + "</div><h2>Let’s understand your setup.</h2>"
        + (F.text ? '<div class="box soft"><span class="mut">Your problem:</span> ' + esc(F.text) + "</div>" : "")
        + "<h3>"
        + q[0]
        + '</h3><div class="chips w">'
        + q[1].map(function(o, i) {
      return '<button class="' + (F.fu == i ? "" : "sec") + '" data-fu="' + i + '">' + o + "</button>";
    }).join("")
        + '</div><h3 style="margin-top:22px">What equipment do you have?</h3>'
        + gearChips(F.g, "data-g")
        + '<div class="field"><textarea id="gt" placeholder="Anything else: camera model, lens, extra lights">'
        + esc(F.gt)
        + '</textarea></div><div class="field"><label>Setup or reference photo <span class="mut">(optional, stays on this device)</span></label><input type="file" id="photo" accept="image/*"><img id="pv" class="pv" alt="" '
        + (F.photo ? 'src="' + F.photo + '"' : "hidden")
        + '></div><p id="err" class="mut" role="alert"></p><button id="adv">Get guidance</button> <button class="sec" id="restart">Start over</button></section>';
  } else h = answerView();
  return h;
}
/** Handle the home question: detect subject/problem and open the answer screen. */
function submit(t) {
  t = t.trim();
  if (!t) return;
  F.fu = -1;
  F.text = t;
  F.subj = subjOf(t);
  F.cat = catOf(t);
  F.step = 3;
  AIH = [];
  route();
}
function rbHTML() {
  if (!F.cat) return '<p class="mut">What’s the main issue?</p>' + chips(CAT.map(function(c) {
    return [c[0], c[1]];
  }), "data-cat", "w");
  return '<ol class="tips">'
      + tips().map(function(x) {
    return "<li>" + x + "</li>";
  }).join("")
      + '</ol><p class="mut sm">'
      + settings()
      + "</p>";
}
/** Render the answer screen: AI answer, follow-up box, safety note, related course. */
function answerView() {
  var sf = SAFE[F.subj], r0 = related()[0];
  return '<section class="page"><div class="eye">Your answer</div><p id="aistat" class="mut sm" role="status"></p><div id="aion" hidden><div id="aiout"></div><div class="field"><textarea id="aiq" placeholder="Add a detail or ask a follow-up…" style="min-height:64px"></textarea></div><div class="row"><button id="aisend">Send</button><button class="sec" data-open="gear">Add equipment</button><label class="btn sec" style="font-size:16px">Add photo<input type="file" id="aiphoto" accept="image/*" hidden></label></div><div id="gearbox" hidden style="margin-top:14px">'
      + gearChips(F.g, "data-g")
      + '<div class="field"><textarea id="gt" placeholder="Camera model, lens, extra lights">'
      + esc(F.gt)
      + '</textarea></div><button id="gearsend">Update my answer</button></div></div><div id="aioff" hidden><p class="mut sm">Live AI answers aren’t available here yet. Here are quick tips:</p><div id="rbbody">'
      + rbHTML()
      + "</div></div>"
      + (sf ? '<div class="box" style="margin-top:18px"><b>Safety first</b><br>'
          + sf
          + " Tell someone where you are, and don’t shoot alone.</div>" : "")
      + (r0 !== void 0 ? '<p class="mut sm" style="margin-top:18px">Want to learn more? <a href="#course-'
          + r0
          + '" style="text-decoration:underline">'
          + esc(C[r0][0])
          + "</a></p>" : "")
      + '<div class="box soft" style="margin-top:18px"><b>Want to get better at this?</b><br><span class="mut sm">Turn this into a short learning path with a lesson, a practice task and photo feedback.</span><div class="row"><button data-mkpath="1">Build my learning path</button></div></div><div class="row" style="margin-top:22px"><button class="sec" id="saveproj">Save as project</button><button class="sec" id="restart">New question</button></div></section>';
}
function route_adv() {
  F.step = 3;
  AIH = [];
  route();
}
