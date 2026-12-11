/**
 * Personal learning path (#path) and AI photo feedback with a saved history. Two reviews are
 * free.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var FBF = null;
/** Create a four-step learning path from the current question. */
function mkPath() {
  var sb = F.subj || "General", c = F.cat || "light";
  var PRACTICE = {
    light: "Shoot the same subject three times with your key light at 90°, 45° and behind. Compare the shadows.",
    low: "Shoot one still subject at three ISO values. Zoom in and compare noise and sharpness.",
    motion: "Record three takes of the same 5-second move: handheld, braced against your body, and on a support. Compare them.",
    focus: "Shoot five frames, moving your focus point each time. Zoom in to see which is sharpest.",
    refl: "Shoot the same subject from three angles. Note which angle shows the least reflection.",
    comp: "Shoot your hero subject from three heights: eye level, lower and higher. Pick the strongest."
  };
  // Subjects that have a written course. Others fall back to the closest free sample lesson.
  var COURSE_FOR = { "Food & restaurants": 0, Products: 4, "Clothing & fashion": 4, "Automotive detailing": 5 };
  var ci = COURSE_FOR[sb];
  // Food video questions go to the video course instead of the photo course.
  if (sb == "Food & restaurants" && /video|reel|instagram|cinematic|log/i.test(F.text || "")) ci = 1;
  var les =
    ci !== undefined
      ? { t: "Watch: " + C[ci][0] + ", lessons 1 to 3", h: "#course-" + ci }
      : { t: "Watch: the closest free lesson (Portrait lighting)", h: "#learn" };
  return {
    subj: sb,
    cat: c,
    goal: F.text || "",
    ts: Date.now(),
    lessonNote: ci !== undefined ? "" : "More lessons for this topic are coming soon.",
    steps: [
      { t: les.t, h: les.h, done: false },
      { t: "Practice: " + PRACTICE[c], done: false },
      { t: "Upload your best practice shot for feedback", done: false },
      { t: "Re-shoot using the feedback and compare", done: false }
    ]
  };
}
function pathTeaser() {
  var P = ld("path", null);
  if (!P) return '<div class="box soft sm">Not sure where to start? Ask a question on <a href="#shoot" style="text-decoration:underline">Shoot</a> and turn the answer into a personal learning path.</div>';
  var n = P.steps.filter(function(x) {
    return x.done;
  }).length;
  return '<a class="card" href="#path" style="margin:14px 0"><div class="eye">Your path</div><h3>'
      + esc(P.subj)
      + " · "
      + esc(catName(P.cat))
      + '</h3><div class="bar"><b style="width:'
      + n * 25
      + '%"></b></div><span class="mut sm">'
      + n
      + " of "
      + P.steps.length
      + " done · Continue →</span></a>";
}
function fbBox(P) {
  return '<div class="box"><h3>Get photo feedback</h3><p class="mut sm">Upload a practice shot and get notes on what works and one fix to try. Two reviews are free; after that, start the free preview or pick a plan.</p><div class="field"><input id="fbctx" placeholder="What were you practicing?" value="'
      + esc(P.steps[1].t.replace(/^Practice: /, "").slice(0, 120))
      + '"></div><input type="file" id="fbfile" accept="image/*"><img id="fbimg" class="pv" alt="Your photo" hidden><div class="row"><button id="fbgo" hidden>Get feedback</button></div><div class="bub" id="fbout" style="display:none"></div></div>';
}
function hist(H) {
  if (!H.length) return "";
  var r = H.slice().reverse(), cmp = H.length > 1 ? '<div class="box soft"><b>Your progress</b><div class="two" style="gap:12px;margin-top:10px"><div><div class="mut sm">First</div><img class="pv" src="'
      + H[0].thumb
      + '" alt="First photo"></div><div><div class="mut sm">Latest</div><img class="pv" src="'
      + H[H.length - 1].thumb
      + '" alt="Latest photo"></div></div></div>' : "";
  return cmp
      + '<h3 style="margin-top:22px">Your feedback</h3>'
      + r.map(function(h, i) {
    return "<details"
        + (i == 0 ? " open" : "")
        + "><summary>"
        + esc(h.d)
        + " · "
        + esc(h.ctx.slice(0, 40))
        + "</summary>"
        + (h.thumb ? '<img class="pv" src="' + h.thumb + '" alt="">' : "")
        + '<div class="bub" style="margin:8px 0">'
        + esc(h.text)
        + "</div></details>";
  }).join("");
}
function pathView() {
  var P = ld("path", null), H = ld("fbk", []);
  if (!P) return '<section class="page"><a class="mut" href="#learn">← Learn</a><h2 style="margin-top:12px">Your learning path</h2><p class="mut">You don’t have a path yet. Ask a question on Shoot, then tap “Build my learning path” under the answer.</p><a class="btn" href="#shoot">Ask a question</a></section>';
  var n = P.steps.filter(function(x) {
    return x.done;
  }).length;
  return '<section class="page"><a class="mut" href="#learn">← Learn</a><div class="eye" style="margin-top:14px">Your learning path</div><h1 style="font-size:34px">'
      + esc(P.subj)
      + " · "
      + esc(catName(P.cat))
      + '</h1><div class="bar"><b style="width:'
      + n * 25
      + '%"></b></div><p class="mut sm">'
      + n
      + " of "
      + P.steps.length
      + " steps done</p>"
      + P.steps.map(function(x, i) {
    return '<div class="chk '
        + (x.done ? "d" : "")
        + '" data-pk="'
        + i
        + '"><i>'
        + (x.done ? "✓" : "")
        + "</i>"
        + esc(x.t)
        + "</div>"
        + (x.h && i == 0 ? '<p style="margin:-4px 0 8px 40px"><a class="sm" style="text-decoration:underline" href="'
            + x.h
            + '">Open lesson →</a></p>' : "");
  }).join("")
      + (P.lessonNote ? '<p class="mut sm">' + esc(P.lessonNote) + "</p>" : "")
      + fbBox(P)
      + hist(H)
      + '<div class="row"><button class="sec" data-pnew="1">Start a new path</button></div></section>';
}
function thumbOf(file) {
  return new Promise(function(res) {
    var im = new Image(), u = URL.createObjectURL(file);
    im.onload = function() {
      var k = Math.min(1, 160 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      res(c.toDataURL("image/jpeg", 0.6));
    };
    im.onerror = function() {
      res("");
    };
    im.src = u;
  });
}
/** Send a practice photo to the AI and save the feedback with a thumbnail. */
async function fbRun() {
  var o = $("#fbout"), H = ld("fbk", []);
  o.style.display = "block";
  if (!FBF) return;
  if (H.length >= 2 && !unlocked()) {
    o.innerHTML = 'You’ve used your 2 free reviews. Start the free preview under <a href="#membership" style="text-decoration:underline">Membership</a> to keep going.';
    return;
  }
  if (!AI) {
    o.textContent = "Live AI isn’t available here yet, so photo feedback can’t run.";
    return;
  }
  o.textContent = "Reviewing your photo…";
  var P = ld("path", null), cx = ($("#fbctx").value || "").trim() || "a practice shot";
  try {
    if (!(await AI.limits()).images) {
      o.textContent = "Photo review isn’t available right now.";
      return;
    }
    var r = await AI([{ role: "user", content: SYS
        + "\n\nUSER DATA:\nPractice goal: "
        + cx.slice(0, 300)
        + "\nSubject: "
        + (P ? P.subj : "unspecified")
        + "\n\nQuestion: Review this practice photo. Give three short bullets: what works, the biggest issue, and one specific thing to try on the re-shoot. Don’t guess things you can’t see." }], { cache: false, images: [FBF], onText: function(x) {
      o.textContent = x.text;
    } });
    var th = await thumbOf(FBF);
    H.push({ d: (/* @__PURE__ */ new Date()).toLocaleDateString(), ctx: cx, thumb: th, text: r.text });
    sv("fbk", H.slice(-8));
    if (P) {
      P.steps[2].done = true;
      sv("path", P);
    }
    FBF = null;
    var y = scrollY;
    route();
    scrollTo(0, y);
  } catch (e) {
    o.textContent = e && e.code == "rate_limited" ? "You’ve reached the question limit for now. Please try again later." : "The AI couldn’t review the photo right now. Please try again.";
  }
}
/** Click handling for the learning path page. */
function pathClick(b) {
  var d = b.dataset;
  if (d.mkpath) {
    sv("path", mkPath());
    location.hash = "path";
    return true;
  }
  if (d.pnew) {
    sv("path", null);
    location.hash = "shoot";
    return true;
  }
  if (b.id == "fbgo") {
    fbRun();
    return true;
  }
  return false;
}
