/**
 * Membership page, Profile page and the free-preview helpers. Checkout is NOT connected.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

/** True during the 7-day free preview or when any plan is previewed. */
function previewOK() {
  try {
    if (/[?&]preview=1/.test(location.search)) sv("devpreview", true);
  } catch (e) {
  }
  return ALLOW_DEMO_TRIAL || OWNER || !!ld("devpreview", false);
}
function unlocked() {
  if (BACKEND) return !!(ME && ME.entitled);
  var t = ld("trial", null);
  return !!(t && Date.now() - t.start < 7 * 864e5 || ld("member", ""));
}
function trialBox() {
  var t = ld("trial", null), left = t ? Math.ceil((t.start + 7 * 864e5 - Date.now()) / 864e5) : 0;
  return '<div class="box soft">'
      + (left > 0 ? "<b>Free preview active</b><br>"
          + left
          + " day"
          + (left == 1 ? "" : "s")
          + " left. All lessons in the draft course are unlocked." : '<b>Try everything free for 7 days</b><br><span class="mut">No payment needed in this prototype. Unlocks every lesson in the draft course.</span><div class="row"><button data-trial="1">Start free preview</button></div>')
      + "</div>";
}
/** What the free tier includes, shown above the plans when the preview shortcut is off. */
function freeBox() {
  return '<div class="box soft"><b>Free, no account needed</b><ul class="sm"><li>Beginner course: all 6 lessons</li><li>Glossary</li><li>' + FREE_AI_DAILY + ' AI questions a day</li><li>Lesson 1 of every course</li></ul><span class="mut sm">Plans unlock every course, unlimited AI, photo feedback and the Virtual Studio.</span></div>';
}
function profile() {
  return '<section class="page"><h2>Profile</h2>' + accountBox() + '<div class="box"><h3>My equipment</h3><p class="mut sm">Used to prefill your setup in Shoot.</p>'
      + gearChips(PG.g, "data-pg")
      + '<div class="field"><textarea id="pgt" placeholder="Camera model, lenses, extra lights">'
      + esc(PG.t)
      + '</textarea></div><button id="sgear">Save equipment</button> <span id="gm" class="mut"></span><p id="syncst" class="mut sm"></p></div><div class="box soft"><h3>Membership</h3><p class="mut">'
      + (BACKEND ? (signedIn() ? "Plan: " + esc(ME.plan) : "Sign in below to manage your plan.") : ld("member", "") ? "Previewing: " + esc(ld("member", "")) : "No plan selected.")
      + '</p><a class="btn sec" href="#membership">See plans and pricing</a> <a class="btn sec" id="labl" href="#lab" hidden>Test lab (owner)</a></div></section>';
}
function membership() {
  var m = ld("member", "");
  return '<section class="page"><div class="eye">Membership</div><a class="mut" href="#profile">← Profile</a><h2 style="margin-top:12px">Start exploring. Go deeper when you need to.</h2><p class="mut">Start free. Upgrade when you want every course and more AI help.</p><details class="sm"><summary class="mut">Fine print</summary><p class="mut sm">Prices are proposed and not final. Checkout is not connected yet. set.a.light 3D is a separate desktop app by elixxier Software GmbH; no partnership or bundled license is implied.</p></details>'
      + (BACKEND ? accountBox() + serverTrialBox() : previewOK() ? trialBox() : freeBox())
      + '<div class="row"><button data-bill="0" class="'
      + (yearly ? "sec" : "")
      + '">Monthly</button><button data-bill="1" class="'
      + (yearly ? "" : "sec")
      + '">Yearly (2 months free)</button></div><div class="plans" style="margin-top:16px">'
      + PLANS.map(function(p) {
    return '<div class="box" style="margin:0"><h3>'
        + p[0]
        + '</h3><div class="price">$'
        + (yearly ? p[2] : p[1])
        + '<span class="mut" style="font-size:14px">'
        + (yearly ? "/yr" : "/mo")
        + "</span></div>"
        + (yearly ? '<p class="mut sm">Saves $' + (p[1] * 12 - p[2]) + " a year</p>" : "")
        + "<ul>"
        + p[3].map(function(x) {
      return "<li>" + x + "</li>";
    }).join("")
        + '</ul>'
        + planButton(p, m)
        + "</div>";
  }).join("")
      + "</div></section>";
}
