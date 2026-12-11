/**
 * Application shell: hash router, layout modes, global event delegation and start-up. Loaded
 * last.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

/** Fade through the home-page photo montage (pausable). */
function montage() {
  if (montT) clearInterval(montT);
  montT = null;
  if (!$("#mont")) return;
  var i = 0, S = document.querySelectorAll(".slide");
  if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) paused = true;
  var b = $("#pause");
  if (b) b.textContent = paused ? "Play montage" : "Pause montage";
  montT = setInterval(function() {
    if (paused || !$("#mont")) return;
    S[i].classList.remove("on");
    i = (i + 1) % S.length;
    S[i].classList.add("on");
  }, 3500);
}
/** Render the page for location.hash and update navigation. */
function route() {
  var h = location.hash.slice(1) || "shoot", m = h.match(/^course-(\d+)$/), p = h.match(/^project-(\d+)$/), T = { glossary: glossaryView, path: pathView, studio, ai: aiPage, shoot: shootView, learn, plan, membership, profile, lab };
  if (m) ensureLessons(+m[1]);
  $("#app").innerHTML = m ? course(+m[1]) : p ? project(+p[1]) : T[h] ? T[h]() : shootView();
  var cur = m || h == "path" || h == "glossary" ? "learn" : p || h == "studio" ? "plan" : h == "membership" || h == "lab" ? "profile" : h;
  $("#links").innerHTML = [["learn", "Learn"], ["shoot", "Shoot"], ["plan", "Plan"]].map(function(n) {
    return '<a href="#' + n[0] + '" class="' + (n[0] == cur ? "on" : "") + '">' + n[1] + "</a>";
  }).join("");
  $("#pf").className = "pf" + (h == "profile" || h == "lab" ? " on" : "");
  $("#pr").className = "pf" + (h == "membership" ? " on" : "");
  if (h == "learn") lres();
  montage();
  if (h == "studio") studioInit();
  if (h == "ai") AIH = [];
  showAI();
  showOwner();
  showSync();
  maybeStart();
  window.scrollTo(0, 0);
}
document.addEventListener("click", function(e) {
  var c = e.target.closest(".chk");
  if (c) {
    var d = c.dataset, P;
    if (d.pr) {
      P = ld("prog", {});
      P[d.pr] = !P[d.pr];
      sv("prog", P);
    } else if (d.pk !== void 0) {
      P = ld("path", null);
      P.steps[+d.pk].done = !P.steps[+d.pk].done;
      sv("path", P);
    } else {
      var a = d.ck.split("-");
      P = ld("projects", []);
      P[a[0]].it[a[1]].d ^= 1;
      sv("projects", P);
    }
    var y = scrollY;
    route();
    scrollTo(0, y);
    return;
  }
  var b = e.target.closest("button");
  if (!b) return;
  var d = b.dataset;
  if (studioClick(b) || pathClick(b)) return;
  if (b.id == "go") submit($("#ask").value);
  else if (d.ex) submit(d.ex);
  else if (b.id == "pause") {
    paused = !paused;
    b.textContent = paused ? "Play montage" : "Pause montage";
  } else if (d.cat) {
    F.cat = d.cat;
    F.fu = -1;
    F.step = 3;
    route();
  } else if (b.id == "helpgo") {
    var v = $("#help").value.trim(), k = catOf(v);
    if (!k) {
      $("#help").placeholder = "Pick a topic above or add a few more words";
      return;
    }
    F.cat = k;
    F.text = v;
    F.fu = -1;
    F.step = 2;
    route();
  } else if (b.id == "restart") {
    F = { step: 0, text: "", subj: "", cat: "", fu: -1, g: PG.g.slice(), gt: PG.t, photo: "" };
    route();
  } else if (d.fu !== void 0) {
    F.fu = +d.fu;
    b.parentNode.querySelectorAll("button").forEach(function(x) {
      x.classList.add("sec");
    });
    b.classList.remove("sec");
  } else if (d.g !== void 0) {
    tog(F.g, +d.g);
    b.classList.toggle("sec");
  } else if (d.pg !== void 0) {
    tog(PG.g, +d.pg);
    b.classList.toggle("sec");
  } else if (b.id == "adv") {
    F.gt = $("#gt").value;
    if (F.fu < 0 || !F.g.length && !F.gt.trim()) {
      $("#err").textContent = F.fu < 0 ? "Please answer the question above so the advice fits your shoot." : "Please add at least your camera or phone.";
      return;
    }
    route_adv();
  } else if (b.id == "saveproj") {
    var P2 = ld("projects", []), sub = F.subj || "General";
    P2.unshift({ n: sub + " — " + (F.cat ? catName(F.cat) : F.text.slice(0, 30)), s: sub, d: (/* @__PURE__ */ new Date()).toLocaleDateString(), t: "Problem: "
        + (F.text || catName(F.cat))
        + "\n\n"
        + (function() {
      var a2 = AIH.filter(function(m) {
        return m.role == "assistant";
      });
      return a2.length ? a2[a2.length - 1].content : F.cat ? tips().join("\n\n") : "";
    })(), it: mkItems(sub, gs().replace(/^, |, $/g, "")) });
    sv("projects", P2);
    location.hash = "project-0";
  } else if (b.id == "pmk") {
    var P3 = ld("projects", []);
    P3.unshift({ n: $("#pn").value.trim() || "Untitled project", s: $("#ps").value, d: (/* @__PURE__ */ new Date()).toLocaleDateString(), t: $("#pg").value || "No goal yet", it: mkItems($("#ps").value, (PG.g.join(", ") + " " + PG.t).trim()) });
    sv("projects", P3);
    route();
  } else if (d.del) {
    var P4 = ld("projects", []);
    P4.splice(+d.del, 1);
    sv("projects", P4);
    location.hash = "plan";
  } else if (b.id == "sgear") {
    PG.t = $("#pgt").value;
    sv("gear", PG);
    $("#gm").textContent = "Saved on this device.";
  } else if (d.bill) {
    yearly = d.bill == "1";
    route();
  } else if (d.mem) {
    sv("member", d.mem);
    route();
  } else if (b.id == "aisend") {
    var tq = $("#aiq").value.trim();
    $("#aiq").value = "";
    aiSend(tq);
  } else if (d.aiq) aiSend(d.aiq);
  else if (d.aifu !== void 0) {
    F.fu = +d.aifu;
    b.parentNode.querySelectorAll("button").forEach(function(x) {
      x.classList.add("sec");
    });
    b.classList.remove("sec");
    $("#rbbody").innerHTML = rbHTML();
    aiSend("Answer to “" + FU[F.cat][0] + "”: " + FU[F.cat][1][F.fu]);
  } else if (d.open == "gear") {
    var gb = $("#gearbox");
    gb.hidden = !gb.hidden;
  } else if (b.id == "gearsend") {
    F.gt = $("#gt").value;
    if (F.cat) $("#rbbody").innerHTML = rbHTML();
    aiSend("My equipment: "
        + (gs().replace(/^, |, $/g, "") || "not given")
        + ". Update your advice for this gear.");
  } else if (d.lr !== void 0) {
    $("#lo-" + d.lr).style.display = "block";
    labRule(+d.lr);
  } else if (d.la !== void 0) {
    $("#lo-" + d.la).style.display = "block";
    labAI(+d.la);
  } else if (d.lv) {
    var a = d.lv.split("-"), R = ld("lab", {});
    R[a[0]] = +a[1];
    sv("lab", R);
    var y = scrollY;
    route();
    scrollTo(0, y);
  } else if (d.trial) {
    sv("trial", { start: Date.now() });
    var y3 = scrollY;
    route();
    scrollTo(0, y3);
  } else if (d.dn) {
    var Q = ld("prog", {});
    Q[d.dn] = !Q[d.dn];
    sv("prog", Q);
    b.textContent = Q[d.dn] ? "Marked done ✓" : "Mark done";
  } else if (d.vscopy) {
    var vt = $("#vsb");
    vt.select();
    var ok = function() {
      b.textContent = "Copied ✓";
    };
    try {
      navigator.clipboard.writeText(vt.value).then(ok).catch(function() {
        try {
          document.execCommand("copy");
          ok();
        } catch (x) {
        }
      });
    } catch (e2) {
      try {
        document.execCommand("copy");
        ok();
      } catch (x) {
      }
    }
  } else if (b.id == "vsrev") vsReview();
  else if (d.lf) {
    LF = d.lf;
    lres();
  } else if (d.fb) {
    var fb = ld("fb", []);
    fb.push({ h: d.fb, c: F.cat });
    sv("fb", fb);
    $("#fb").innerHTML = d.fb == "1" ? "Thanks, that helps us improve the guidance." : '<b>What was missing?</b><div class="field"><input id="fbt" placeholder="A few words"></div><button id="fbs">Send</button>';
  } else if (b.id == "fbs") {
    var f2 = ld("fb", []);
    f2[f2.length - 1].n = $("#fbt").value;
    sv("fb", f2);
    $("#fb").innerHTML = "Thanks. Saved on this device for this prototype.";
  }
});
document.addEventListener("input", function(e) {
  if (e.target.id == "q") lres();
  if (e.target.id == "gq") $("#gl").innerHTML = glossaryList(e.target.value);
});
document.addEventListener("change", function(e) {
  if (e.target.id == "fbfile") {
    var f2 = e.target.files[0];
    if (!f2) return;
    FBF = f2;
    var im2 = $("#fbimg");
    im2.src = URL.createObjectURL(f2);
    im2.hidden = false;
    $("#fbgo").hidden = false;
    return;
  }
  if (e.target.id == "vsf") {
    var f1 = e.target.files[0];
    if (!f1) return;
    VSF = f1;
    var im1 = $("#vsimg");
    im1.src = URL.createObjectURL(f1);
    im1.hidden = false;
    $("#vsrev").hidden = false;
    return;
  }
  if (e.target.id == "aiphoto") {
    var f0 = e.target.files[0];
    if (!f0) return;
    F.file = f0;
    if (F.photo) URL.revokeObjectURL(F.photo);
    F.photo = URL.createObjectURL(f0);
    var bb = addB("me"), im = new Image();
    im.src = F.photo;
    im.alt = "Your setup photo";
    im.style.maxWidth = "100%";
    bb.appendChild(im);
    aiSend("I’ve added a photo of my setup. What would you change?", true);
    return;
  }
  if (e.target.id == "photo") {
    var f = e.target.files[0];
    if (!f) return;
    F.gt = $("#gt").value;
    if (F.photo) URL.revokeObjectURL(F.photo);
    F.file = f;
    F.photo = URL.createObjectURL(f);
    var p = $("#pv");
    p.src = F.photo;
    p.hidden = false;
  }
});
document.addEventListener("keydown", function(e) {
  if (e.key == "Enter" && e.target.id == "help") {
    e.preventDefault();
    $("#helpgo").click();
  }
});
/** Apply Auto / Phone / Laptop layout mode (owner-only switch). */
function applyMode() {
  var m = ld("mode", "auto"), w = innerWidth, ph = m == "phone" || m == "auto" && w <= 760, b = document.body;
  b.classList.toggle("phone", ph);
  b.classList.toggle("frame", m == "phone" && w > 760);
  b.classList.toggle("laptop", m == "laptop");
  document.querySelector("meta[name=viewport]").content = m == "laptop" ? "width=1100, viewport-fit=cover" : "width=device-width, initial-scale=1, viewport-fit=cover";
  document.querySelectorAll("#mode button").forEach(function(x) {
    x.classList.toggle("sec", x.dataset.m != m);
  });
}
document.addEventListener("click", function(e) {
  var ex = e.target.closest("[data-ex]");
  if (ex) {
    if (/new, where/.test(ex.dataset.ex)) location.hash = "course-" + START_COURSE;
    else {
      $("#ask").value = ex.dataset.ex;
      $("#ask").focus();
    }
    return;
  }
  var b = e.target.closest("#mode button");
  if (b) {
    sv("mode", b.dataset.m);
    applyMode();
  }
});
window.addEventListener("resize", applyMode);
window.addEventListener("hashchange", route);
applyMode();
route();
initBackend();
