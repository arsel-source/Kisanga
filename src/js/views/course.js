/**
 * Course detail page and lesson list. Courses with an entry in COURSES (data/courses.js) show
 * written lessons; lesson 1 is free and later lessons unlock with the free preview or any plan.
 * Other catalogue entries show a planned outline.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function diagWin() {
  var f = F.fu;
  F.fu = 0;
  var d = diagram("light");
  F.fu = f;
  return d;
}

/** Written lessons for a catalogue index, or null for a planned course. */
function lessonsOf(i) {
  return COURSES[i] ? COURSES[i].lessons : null;
}

/** "Day N: " for the guided program, "N. " for ordinary courses. */
function dayLabel(i, k) {
  return COURSES[i] && COURSES[i].program ? "Day " + (k + 1) + ": " : (k + 1) + ". ";
}

/** One unlocked lesson: video slot, text, practice task, Studio shortcut and Mark done. */
function lessonHTML(i, k, l, pr) {
  var done = pr[i + "-" + k];
  return (
    "<details" + (k == 0 ? " open" : "") + "><summary>" +
    dayLabel(i, k) + l.t +
    ' <span class="mut sm">· ' + l.min + " min</span>" + (done ? " ✓" : "") +
    "</summary>" +
    '<div class="box soft sm" style="margin:10px 0">🎬 Video for this lesson is being filmed. The written lesson and practice task below work on their own, so you can start now.</div>' +
    (OWNER && l.brief
      ? '<details class="sm"><summary>Recording brief (owner only)</summary><p>' + esc(l.brief) + "</p></details>"
      : "") +
    (l.body == null ? '<div class="box soft sm">Loading lesson…</div>' : l.body.replace("{{DIAG}}", diagWin())) +
    (l.practice ? '<div class="box"><b>Try it</b><br>' + esc(l.practice) + "</div>" : "") +
    '<div class="row">' +
    (l.fb ? '<a class="btn" href="#path">Get feedback on your photo</a>' : "") +
    (l.studio
      ? '<button class="sec" data-vsopen="' + l.studio[0] + ":" + l.studio[1] + '">See this setup in Virtual Studio</button>'
      : "") +
    '<button class="sec" data-dn="' + i + "-" + k + '">' + (done ? "Marked done ✓" : "Mark done") + "</button>" +
    "</div></details>"
  );
}

/** Lesson list: written lessons (with locks) or the planned outline checklist. */
function lessonList(i) {
  var pr = ld("prog", {}), u = unlocked(), L = lessonsOf(i);
  if (!L) {
    return LS.map(function (l, k) {
      return (
        '<div class="chk ' + (pr[i + "-" + k] ? "d" : "") + '" data-pr="' + i + "-" + k + '"><i>' +
        (pr[i + "-" + k] ? "✓" : "") + "</i>" + l + "</div>"
      );
    }).join("");
  }
  return L.map(function (l, k) {
    if (k > 0 && !u && !COURSES[i].free) {
      return (
        '<div class="box soft" style="margin:8px 0"><div style="display:flex;gap:12px;align-items:center">🔒 <span>' +
        dayLabel(i, k) + l.t + ' <span class="mut sm">· ' + l.min + ' min</span></span><span class="tag" style="margin-left:auto">Members</span></div>' +
        (l.practice ? '<p class="mut sm" style="margin:8px 0 0">You’ll practice: ' + esc(l.practice) + "</p>" : "") +
        '<div class="row" style="margin-top:10px">' +
        (previewOK() ? '<button class="sec" data-trial="1">Try free</button>' : "") +
        '<a class="btn sec" href="#membership">See plans</a></div></div>'
      );
    }
    return lessonHTML(i, k, l, pr);
  }).join("");
}

/** "You finished" screen: next steps and what a plan adds. */
function finishBox(i) {
  if (i == START_COURSE) {
    return '<div class="box"><div class="eye">Basics complete</div><h3>You finished the basics. Nice work.</h3><p>Pick the kind of photos you want to make next:</p><div class="grid">' + [PROGRAM_COURSE, 0, 4].map(cardH).join("") + '</div><p class="mut sm">Lesson 1 of each course is free. A plan unlocks every lesson, unlimited AI questions, photo feedback and the Virtual Studio.</p><div class="row"><a class="btn" href="#membership">See plans</a><a class="btn sec" href="#shoot">Ask the AI</a></div></div>';
  }
  if (i == PROGRAM_COURSE) {
    return '<div class="box"><div class="eye">Program complete</div><h3>You finished all 14 days.</h3><p>You now have a method you can repeat. Put your day 1 photo next to your final five and see how far you came. Then choose the course for what you shoot:</p><div class="grid">' + [0, 4, 5].map(cardH).join("") + "</div></div>";
  }
  return '<div class="box soft"><b>Course complete.</b> Ask a question on Shoot and build a learning path to practice what you learned. <a href="#membership">See what the plans add.</a></div>';
}

/** Render a course detail page. */
function course(i) {
  var c = C[i];
  if (!c) return '<section class="page">Not found.</section>';
  var pr = ld("prog", {}), L = lessonsOf(i), total = L ? L.length : LS.length, n = 0, k, mins = 0;
  for (k = 0; k < total; k++) if (pr[i + "-" + k]) n++;
  if (L) L.forEach(function (l) { mins += l.min; });
  return (
    '<section class="page"><a class="mut" href="#learn">← Learn</a>' +
    '<div class="eye" style="margin-top:14px">' + esc(c[1]) + " · " + c[2] + " · " + c[3] + "</div>" +
    '<h1 style="font-size:42px">' + esc(c[0]) + "</h1>" +
    '<div class="box soft">' +
    (L
      ? "Written course draft. Video lessons are not recorded yet, and the content needs expert verification before launch."
      : "Planned course. Original lessons and footage are not recorded yet; tick lessons to preview progress tracking.") +
    "</div>" +
    (L ? "<p><b>By the end:</b> " + esc(COURSES[i].outcome) + '</p><p class="mut sm">' + mins + " minutes · " + L.length + " lessons</p>" : "") +
    "<h3>Gear</h3><p>" + esc(c[6]) + ' <span class="tag">' + c[4] + "</span></p>" +
    "<h3>Techniques</h3><p>" + c[5].split(",").map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("") + "</p>" +
    "<h3>" + (L ? "Lessons" : "Planned lessons") + " (" + n + " of " + total + ')</h3><div class="bar"><b style="width:' + (n / total) * 100 + '%"></b></div>' +
    lessonList(i) +
    (L && n == total ? finishBox(i) : "") +
    '<h3 style="margin-top:20px">Minimal-equipment alternative</h3><p>' +
    (c[4] == "Minimal" ? "This course already runs on minimal gear." : "Learn the principles with a window or one light and a white card, then add gear.") +
    '</p><div class="row"><a class="btn" href="#shoot">Get guidance</a><a class="btn sec" href="#plan">Plan a project</a></div></section>'
  );
}
