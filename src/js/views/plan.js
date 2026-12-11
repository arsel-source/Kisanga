/**
 * Plan tab: saved projects, shoot-day checklist and the optional set.a.light 3D companion
 * (Studio plan).
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

/** Build the default shoot-day checklist for a project. */
function mkItems(sub, gear) {
  var it = ["Wide establishing frame", "Hero angle", "Detail close-up", "Alternate angle", "Clean final variation"];
  if (gear) it.push("Pack: " + gear);
  it.push("Spare batteries and cards");
  if (SAFE[sub]) it.push("Safety: " + SAFE[sub]);
  it.push("Tell someone where you are");
  return it.map(function(x) {
    return { x, d: 0 };
  });
}
function plan() {
  var P = ld("projects", []);
  return '<section class="page"><h2>Plan</h2><a class="card" href="#studio" style="margin:12px 0"><h3>Virtual Studio</h3><span class="mut">Build a set, arrange lights and preview your photo before the shoot. Studio plan.</span></a><div class="box"><h3>New project</h3><div class="field"><input id="pn" placeholder="Project name"></div><div class="field"><select id="ps">'
      + IND.map(function(x) {
    return "<option>" + esc(x) + "</option>";
  }).join("")
      + '</select></div><div class="field"><textarea id="pg" placeholder="Goal and notes, e.g. 8 hero shots with one window"></textarea></div><button id="pmk">Add project</button></div>'
      + (P.length ? '<div class="grid">'
          + P.map(function(p, i) {
    var d = p.it.filter(function(x) {
      return x.d;
    }).length;
    return '<a class="card" href="#project-'
        + i
        + '"><div class="eye">'
        + esc(p.s)
        + " · "
        + esc(p.d)
        + "</div><h3>"
        + esc(p.n)
        + '</h3><div class="bar"><b style="width:'
        + Math.round(d / p.it.length * 100)
        + '%"></b></div><span class="mut sm">'
        + d
        + " of "
        + p.it.length
        + " done · Open shoot-day view</span></a>";
  }).join("")
          + "</div>" : '<div class="box soft">No projects yet. Saved on this device only, where your browser allows it.</div>')
      + "</section>";
}
var VSF = null;
/** Shoot brief text to copy into set.a.light 3D. */
function brief(p) {
  var pk = p.it.filter(function(x) {
    return /^Pack:/.test(x.x);
  }).map(function(x) {
    return x.x.replace(/^Pack:\s*/, "");
  }), shots = p.it.slice(0, 5).map(function(x, k) {
    return k + 1 + ". " + x.x;
  });
  return "SHOOT BRIEF — "
      + p.n
      + "\nSubject: "
      + p.s
      + "\nGoal / notes: "
      + p.t.split("\n")[0]
      + "\n\nEquipment: "
      + (pk[0] || "add your equipment in Profile")
      + "\n\nBuild in set.a.light 3D:\n- Stand-in model at centre; camera at subject eye level.\n- Key light about 45° to the side and slightly above; adjust distance until the shadow edge looks right.\n- White card or reflector opposite the key as fill.\n- Camera: lens 35–85 mm equivalent; aperture and ISO matching your real camera.\n\nShot list:\n"
      + shots.join("\n")
      + "\n\nExport the setplan as JPG or PDF and attach it below.";
}
function vsBox(i, p) {
  if (!planIs("Studio")) return '<div class="box"><div class="eye">Studio plan</div><h3>Virtual studio with set.a.light 3D</h3><p class="mut">Pre-visualize lights, camera and model before the shoot, then bring your plan back here for review. Included in the Studio plan preview.</p><a class="btn sec" href="#membership">See Studio plan</a></div>';
  return '<div class="box"><div class="eye">Studio plan · Virtual studio</div><h3>Pre-visualize in set.a.light 3D</h3><p class="mut sm">set.a.light 3D is a desktop app (Mac and Windows) by elixxier Software GmbH, licensed separately. Studio Protocol is not affiliated with elixxier.</p><textarea id="vsb" readonly style="min-height:210px">'
      + esc(brief(p))
      + '</textarea><div class="row"><button data-vscopy="1">Copy brief</button><a class="btn sec" href="https://www.elixxier.com/en/set-a-light-3d/" target="_blank" rel="noopener">Open set.a.light 3D</a></div><h3 style="margin-top:22px">Attach your setplan</h3><p class="mut sm">Export the setplan as an image from set.a.light 3D and attach it. It stays on this device.</p><input type="file" id="vsf" accept="image/*"><img id="vsimg" class="pv" alt="Your setplan" hidden><div class="row"><button id="vsrev" hidden>Review plan with AI</button></div><div class="bub" id="vsout" style="display:none"></div></div>';
}
/** AI review of an uploaded set.a.light 3D setplan image. */
async function vsReview() {
  var o = $("#vsout"), m = location.hash.match(/project-(\d+)/), p = m && ld("projects", [])[+m[1]];
  if (!p || !VSF) return;
  o.style.display = "block";
  if (!AI) {
    o.textContent = "Live AI isn’t available in this view.";
    return;
  }
  o.textContent = "Reviewing…";
  try {
    if (!(await AI.limits()).images) {
      o.textContent = "Image review isn’t available right now.";
      return;
    }
    var r = await AI([{ role: "user", content: SYS
        + "\n\nUSER DATA:\nProject: "
        + p.n
        + "\nNotes: "
        + p.t.slice(0, 600)
        + "\n\nQuestion: This image is a shoot plan exported from set.a.light 3D. Check the key and fill light positions, distances, camera angle, lens, aperture and ISO if shown. Give 3 specific improvements for a one-person shoot and a one-line safety note." }], { cache: false, images: [VSF], onText: function(x) {
      o.textContent = x.text;
    } });
    o.textContent = r.text;
  } catch (e) {
    o.textContent = "The AI couldn’t review the plan right now.";
  }
}
function project(i) {
  var p = ld("projects", [])[i];
  if (!p) return '<section class="page">Project not found. <a href="#plan">Back</a></section>';
  return '<section class="page"><a class="mut" href="#plan">← Plan</a><div class="eye" style="margin-top:14px">'
      + esc(p.s)
      + " · "
      + esc(p.d)
      + '</div><h1 style="font-size:38px">'
      + esc(p.n)
      + '</h1><div class="box soft" style="white-space:pre-wrap">'
      + esc(p.t)
      + "</div><h3>Shoot-day checklist</h3>"
      + p.it.map(function(x, k) {
    return '<div class="chk '
        + (x.d ? "d" : "")
        + '" data-ck="'
        + i
        + "-"
        + k
        + '"><i>'
        + (x.d ? "✓" : "")
        + "</i>"
        + esc(x.x)
        + "</div>";
  }).join("")
      + vsBox(i, p)
      + '<div class="row"><button class="sec" data-del="'
      + i
      + '">Delete project</button></div></section>';
}
