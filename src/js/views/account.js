/**
 * Account UI (back-end mode only): sign in / create account, plan status, billing, 7-day trial.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

/** Sign-in form or signed-in summary. Empty string in demo mode. */
function accountBox() {
  if (!BACKEND) return "";
  if (signedIn()) {
    var plan = ME.plan == "free" ? "Free" : ME.plan.charAt(0).toUpperCase() + ME.plan.slice(1);
    return '<div class="box"><h3>Your account</h3><p class="mut">' + esc(SESS.email || "") + " · Plan: <b>" + plan + "</b></p>"
        + '<div class="row"><button class="sec" data-acct="billing">Manage billing</button> <button class="sec" data-acct="out">Sign out</button></div><p id="acmsg" class="mut sm" role="status"></p></div>';
  }
  return '<div class="box"><h3>Sign in or create an account</h3><p class="mut sm">Your plan, equipment and progress follow you to any device.</p>'
      + '<div class="field"><label class="mut">Email</label><input id="acem" type="email" autocomplete="email"></div>'
      + '<div class="field"><label class="mut">Password (8+ characters)</label><input id="acpw" type="password" autocomplete="current-password"></div>'
      + '<div class="row"><button data-acct="in">Sign in</button> <button class="sec" data-acct="up">Create account</button> <button class="sec" data-acct="forgot">Forgot password</button></div><p id="acmsg" class="mut sm" role="status"></p></div>';
}
/** Server-side 7-day trial box (replaces the demo trial). */
function serverTrialBox() {
  if (!signedIn()) return '<div class="box soft"><b>Try everything free for 7 days</b><br><span class="mut">Create a free account to start. One trial per account, no card needed.</span></div>';
  var end = ME.trial_ends_at ? new Date(ME.trial_ends_at) : null;
  if (ME.plan != "free" && end && end > new Date() && !ME.status) return '<div class="box soft"><b>Free trial active</b><br>Until ' + end.toLocaleDateString() + ". All lessons are unlocked.</div>";
  if (ME.plan != "free") return '<div class="box soft"><b>Your plan is active.</b> All lessons are unlocked.</div>';
  return end ? '<div class="box soft"><b>Your free trial has ended.</b><br><span class="mut">Choose a plan to keep every lesson.</span></div>'
      : '<div class="box soft"><b>Try everything free for 7 days</b><br><span class="mut">No card needed. Unlocks every lesson.</span><div class="row"><button data-trial="1">Start free trial</button></div></div>';
}
/** Plan button on the Membership page: choose (back-end mode) or preview (demo mode). */
function planButton(p, m) {
  if (BACKEND) {
    var cur = planIs(p[0]);
    return '<button class="' + (cur ? "" : "sec") + '" data-mem="' + p[0] + '"' + (cur ? " disabled" : "") + ">" + (cur ? "Your plan ✓" : "Choose " + p[0]) + "</button>";
  }
  var link = BUY[p[0]] && BUY[p[0]][yearly ? "year" : "month"];
  if (link) return '<a class="btn" href="' + esc(link) + '" target="_blank" rel="noopener">Buy ' + p[0] + "</a>";
  if (WAITLIST_URL) return '<a class="btn sec" href="' + esc(WAITLIST_URL) + '" target="_blank" rel="noopener">Join the waitlist</a>';
  if (!previewOK()) return '<button class="sec" disabled>Coming soon</button>';
  return '<button class="' + (m == p[0] ? "" : "sec") + '" data-mem="' + p[0] + '">' + (m == p[0] ? "Preview selected ✓" : "Preview this plan") + "</button>";
}
function acMsg(t) {
  var e = $("#acmsg");
  if (e) e.textContent = t;
}
/**
 * Capture-phase click handler: in back-end mode it takes over trial / plan / account buttons and stops the
 * demo handlers in app.js from running.
 */
document.addEventListener("click", function(e) {
  if (!BACKEND) return;
  var b = e.target.closest("[data-acct],[data-trial],[data-mem]");
  if (!b) return;
  e.stopImmediatePropagation();
  var a = b.dataset.acct;
  var run = async function() {
    var em = $("#acem") && $("#acem").value.trim(), pw = $("#acpw") && $("#acpw").value;
    if (a == "in" || a == "up") {
      if (!em || !pw) return acMsg("Enter your email and password.");
      if (a == "up" && pw.length < 8) return acMsg("Use at least 8 characters.");
      acMsg("One moment…");
      if (a == "in") await signIn(em, pw);
      else if (!await signUp(em, pw)) acMsg("Check your email to confirm your account, then sign in.");
    } else if (a == "forgot") {
      if (!em) return acMsg("Enter your email first.");
      await recoverPassword(em);
      acMsg("If that email has an account, a reset link is on its way.");
    } else if (a == "out") await signOut();
    else if (a == "billing") await openBilling();
    else if (b.dataset.trial) {
      if (!signedIn()) location.hash = "profile";
      else await startTrialServer();
    } else if (b.dataset.mem) {
      if (!signedIn()) {
        location.hash = "profile";
        return;
      }
      await subscribe(b.dataset.mem);
    }
  };
  run().catch(function(err) {
    acMsg(err && err.message == "auth_required" ? "Please sign in again." : err && err.message || "Something went wrong. Try again.");
  });
}, true);
