/**
 * Virtual Studio (Studio plan): top-down stage you can drag, a per-subject lighting preview
 * rendered per pixel on a canvas, auto lighting diagram and shoot plan. The simulation is
 * illustrative, not physically measured.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function K() {
  return KD[S3.kind || "Portrait"].k;
}
function mkL(a) {
  return a.map(function(x, i) {
    return { id: "L" + (i + 1), t: x[0], x: x[1], y: x[2], p: x[3], h: x[4], c: x[5] };
  });
}
/** Create a Virtual Studio scene with defaults for a subject kind. */
function newScene(k) {
  k = k || "Portrait";
  var d = KD[k];
  return { kind: k, subj: { x: d.sx, y: d.sy, turn: 0, pose: "Standing" }, cam: { x: d.cam[0], y: d.cam[1], lens: d.cam[2], ap: d.cam[3], iso: d.cam[4] }, lights: mkL(PREK[k][0][1]), props: d.props.map(function(q, i) {
    return { id: "P" + (i + 1), t: q[0], x: q[1], y: q[2], w: q[3], h: q[4] };
  }), bg: d.bg, sel: "L1", n: 10 };
}
var S3 = ld("scene", null) || newScene(), drag = null, rafT = 0, sT = 0, MET = { ratio: 1, stops: 0, lab: "" };
if (!S3.kind) S3.kind = "Portrait";
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) / K();
}
function gname(h) {
  var g = GEL.filter(function(x) {
    return x[1] == h;
  })[0];
  return g ? g[0] : h;
}
function curLight() {
  return S3.lights.filter(function(x) {
    return x.id == S3.sel;
  })[0];
}
function camInfo() {
  var sp = S3.subj, cm = S3.cam, s = dist(cm, sp), f = cm.lens, H = f * f / (cm.ap * 0.03) + f, sm = s * 1e3, near = sm * (H - f) / (H + sm - 2 * f), far = sm < H ? sm * (H - f) / (H - sm) : 1e9;
  return { s, fw: s * 36 / f, dof: far >= 1e8 ? "to infinity" : Math.max(1, Math.round((far - near) / 10)) + " cm" };
}
/** Draw the top-down stage (subject, camera, lights, props). */
function stageSVG() {
  var sp = S3.subj, cm = S3.cam, o = '<rect width="600" height="400" fill="var(--soft)"/><rect width="600" height="14" fill="'
      + S3.bg
      + '"/>', g;
  for (g = 100; g < 600; g += 100) o += '<line x1="' + g + '" y1="0" x2="' + g + '" y2="400" stroke="var(--line)"/>';
  for (g = 100; g < 400; g += 100) o += '<line x1="0" y1="' + g + '" x2="600" y2="' + g + '" stroke="var(--line)"/>';
  var ang = Math.atan2(sp.y - cm.y, sp.x - cm.x), hf = Math.atan(18 / cm.lens), sg;
  for (sg = -1; sg <= 1; sg += 2) o += '<line x1="'
      + cm.x
      + '" y1="'
      + cm.y
      + '" x2="'
      + (cm.x + Math.cos(ang + sg * hf) * 320)
      + '" y2="'
      + (cm.y + Math.sin(ang + sg * hf) * 320)
      + '" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="4 4"/>';
  S3.props.forEach(function(p) {
    o += '<g data-k="'
        + p.id
        + '" style="cursor:grab"><rect x="'
        + (p.x - p.w / 2)
        + '" y="'
        + (p.y - p.h / 2)
        + '" width="'
        + p.w
        + '" height="'
        + p.h
        + '" rx="4" fill="var(--bg)" stroke="'
        + (S3.sel == p.id ? "var(--fg)" : "currentColor")
        + '" stroke-width="'
        + (S3.sel == p.id ? 3 : 1.5)
        + '"/><text x="'
        + (p.x - 16)
        + '" y="'
        + (p.y + 4)
        + '" style="pointer-events:none">'
        + p.t
        + "</text></g>";
  });
  S3.lights.forEach(function(l) {
    var t = LT[l.t], a = Math.atan2(sp.y - l.y, sp.x - l.x) * 180 / Math.PI, sel = S3.sel == l.id;
    o += '<line x1="'
        + l.x
        + '" y1="'
        + l.y
        + '" x2="'
        + sp.x
        + '" y2="'
        + sp.y
        + '" stroke="'
        + l.c
        + '" stroke-opacity=".7" stroke-dasharray="3 5"/><text x="'
        + ((l.x + sp.x) / 2 + 4)
        + '" y="'
        + (l.y + sp.y) / 2
        + '">'
        + dist(l, sp).toFixed(1)
        + ' m</text><g data-k="'
        + l.id
        + '" transform="translate('
        + l.x
        + " "
        + l.y
        + ") rotate("
        + a
        + ')" style="cursor:grab"><circle r="40" fill="transparent"/><rect x="-7" y="'
        + -t.s * 0.75
        + '" width="14" height="'
        + t.s * 1.5
        + '" rx="3" fill="'
        + t.c
        + '" stroke="'
        + (sel ? "var(--fg)" : l.c)
        + '" stroke-width="'
        + (sel ? 3 : 2)
        + '"/></g><text x="'
        + (l.x - 30)
        + '" y="'
        + (l.y + 48)
        + '" style="pointer-events:none">'
        + l.t
        + "</text>";
  });
  var th = Math.atan2(cm.y - sp.y, cm.x - sp.x), fa = th + sp.turn * Math.PI / 180, sk = S3.sel == "S", stc = sk ? "var(--fg)" : "currentColor", sw = sk ? 3 : 2, kd = S3.kind || "Portrait", body;
  if (kd == "Food") body = '<circle cx="'
      + sp.x
      + '" cy="'
      + sp.y
      + '" r="30" fill="var(--bg)" stroke="'
      + stc
      + '" stroke-width="'
      + sw
      + '"/><circle cx="'
      + sp.x
      + '" cy="'
      + sp.y
      + '" r="16" fill="var(--soft)" stroke="currentColor"/>';
  else if (kd == "Product") body = '<rect x="'
      + (sp.x - 14)
      + '" y="'
      + (sp.y - 14)
      + '" width="28" height="28" rx="6" fill="var(--bg)" stroke="'
      + stc
      + '" stroke-width="'
      + sw
      + '" transform="rotate('
      + sp.turn
      + " "
      + sp.x
      + " "
      + sp.y
      + ')"/>';
  else if (kd == "Car") body = '<g transform="rotate('
      + (th * 180 / Math.PI - 90 + sp.turn)
      + " "
      + sp.x
      + " "
      + sp.y
      + ')"><rect x="'
      + (sp.x - 90)
      + '" y="'
      + (sp.y - 35)
      + '" width="180" height="70" rx="24" fill="var(--bg)" stroke="'
      + stc
      + '" stroke-width="'
      + sw
      + '"/><rect x="'
      + (sp.x - 36)
      + '" y="'
      + (sp.y - 26)
      + '" width="70" height="52" rx="10" fill="var(--soft)" stroke="currentColor"/><path d="M'
      + (sp.x + 90)
      + " "
      + sp.y
      + 'l-12 -8v16z" fill="currentColor"/></g>';
  else body = '<circle cx="'
      + sp.x
      + '" cy="'
      + sp.y
      + '" r="26" fill="var(--bg)" stroke="'
      + stc
      + '" stroke-width="'
      + sw
      + '"/><line x1="'
      + sp.x
      + '" y1="'
      + sp.y
      + '" x2="'
      + (sp.x + Math.cos(fa) * 40)
      + '" y2="'
      + (sp.y + Math.sin(fa) * 40)
      + '" stroke="currentColor" stroke-width="3"/>';
  o += '<g data-k="S" style="cursor:grab">'
      + body
      + '<text x="'
      + (sp.x - 30)
      + '" y="'
      + (sp.y - (kd == "Car" ? 46 : 36))
      + '">'
      + (kd == "Portrait" ? "Subject" : kd)
      + "</text></g>";
  o += '<g data-k="C" transform="translate('
      + cm.x
      + " "
      + cm.y
      + ") rotate("
      + (ang * 180 / Math.PI + 90)
      + ')" style="cursor:grab"><circle r="36" fill="transparent"/><path d="M0 -20L16 14H-16Z" fill="currentColor" stroke="'
      + (S3.sel == "C" ? "var(--fg)" : "none")
      + '" stroke-width="3"/></g><text x="'
      + (cm.x + 24)
      + '" y="'
      + (cm.y + 8)
      + '">Camera '
      + cm.lens
      + ' mm</text><text x="440" y="392" style="font-size:14px">1 square = '
      + 100 / K()
      + " m</text>";
  return o;
}
function setPos(k, x, y) {
  var o = k == "S" ? S3.subj : k == "C" ? S3.cam : S3.lights.concat(S3.props).filter(function(i) {
    return i.id == k;
  })[0];
  if (o) {
    o.x = x;
    o.y = y;
  }
}
/** Surface sample for the preview: normal, albedo, occlusion and gloss at (x, y). */
function objPix(kd, x, y) {
  var nx, ny, nz, nl, z;
  if (kd == "Portrait") {
    var r2 = x * x + y * y;
    if (r2 > 1) return null;
    z = Math.sqrt(1 - r2);
    var g = Math.exp(-(x * x + (y + 0.15) * (y + 0.15)) * 18);
    nx = x + x * 0.6 * g;
    ny = y + (y + 0.15) * 0.6 * g;
    nl = Math.hypot(nx, ny, z);
    var ax = Math.abs(x) - 0.38;
    return { n: [nx / nl, ny / nl, z / nl], a: [0.9, 0.72, 0.6], ao: (1 - 0.35 * Math.exp(-(ax * ax + (y - 0.15) * (y - 0.15)) * 60)) * (1 - 0.25 * Math.exp(-(x * x * 6 + (y + 0.45) * (y + 0.45) * 80))), ks: 0.04, sh: 20 };
  }
  if (kd == "Food") {
    var dy = y + 0.05, d2 = x * x + dy * dy;
    if (d2 <= 0.25) {
      z = Math.sqrt(0.25 - d2);
      var bm = Math.sin(x * 28) * Math.sin(y * 31) * 0.22 + Math.sin(x * 61 + y * 17) * 0.1;
      nx = x / 0.5 + bm;
      ny = dy / 0.5 + bm * 0.8;
      nz = z / 0.5;
      nl = Math.hypot(nx, ny, nz);
      var mx = Math.sin(x * 9 + y * 7) * 0.5 + 0.5;
      return { n: [nx / nl, ny / nl, nz / nl], a: [0.75 - 0.2 * mx, 0.45 - 0.15 * mx, 0.2 - 0.08 * mx], ao: Math.min(1, 0.7 + 0.5 * (dy + 0.5)), ks: 0.3, sh: 25 };
    }
    var px = x / 0.95, py = (y + 0.5) / 0.3, pd = px * px + py * py;
    if (pd <= 1) {
      var rs = pd > 0.7 ? (pd - 0.7) * 1.5 : 0;
      nl = Math.hypot(px * rs, 1, py * rs);
      return { n: [px * rs / nl, 1 / nl, -py * rs / nl], a: [0.92, 0.92, 0.9], ao: 1, ks: 0.5, sh: 60 };
    }
    return null;
  }
  if (kd == "Product") {
    var ax2 = Math.abs(x);
    if (y >= -0.8 && y <= 0.3 && ax2 <= 0.38) {
      var n2 = x / 0.38, lab = y > -0.45 && y < 0.05;
      return { n: [n2, 0, Math.sqrt(Math.max(0.02, 1 - n2 * n2))], a: lab ? [0.9, 0.9, 0.88] : [0.25, 0.5, 0.35], ao: 1, ks: lab ? 0.04 : 0.9, sh: lab ? 10 : 80 };
    }
    if (y > 0.3 && y <= 0.72 && ax2 <= 0.14) {
      var n3 = x / 0.14;
      return { n: [n3, 0, Math.sqrt(Math.max(0.02, 1 - n3 * n3))], a: y > 0.58 ? [0.08, 0.08, 0.08] : [0.25, 0.5, 0.35], ao: 1, ks: 0.6, sh: 50 };
    }
    return null;
  }
  if (kd == "Car") {
    for (var w = 0; w < 2; w++) {
      var wx = x - (w ? 0.58 : -0.58), wy = y + 0.3, wr = Math.hypot(wx, wy);
      if (wr <= 0.17) {
        var rim = wr < 0.09;
        return { n: [wx / 0.17 * 0.5, wy / 0.17 * 0.5, 1], a: rim ? [0.7, 0.7, 0.72] : [0.04, 0.04, 0.04], ao: 1, ks: rim ? 0.8 : 0.2, sh: rim ? 60 : 15 };
      }
    }
    if (Math.pow(Math.abs(x) / 0.95, 6) + Math.pow(Math.abs(y + 0.12) / 0.2, 6) <= 1) {
      nx = x * 0.3;
      ny = (y + 0.12) * 2.2;
      nl = Math.hypot(nx, ny, 1);
      return { n: [nx / nl, ny / nl, 1 / nl], a: [0.75, 0.08, 0.08], ao: 0.6 + 0.4 * Math.min(1, (y + 0.32) / 0.4), ks: 0.9, sh: 45 };
    }
    if (y > 0.08 && y <= 0.42 && Math.abs(x) <= 0.5 - (y - 0.08) * 0.9) {
      nx = x * 0.3;
      ny = 0.6 + (y - 0.08);
      nl = Math.hypot(nx, ny, 1);
      return { n: [nx / nl, ny / nl, 1 / nl], a: [0.05, 0.06, 0.08], ao: 1, ks: 1, sh: 70 };
    }
    return null;
  }
  return null;
}
/** Render the lighting preview to the canvas and compute exposure and lighting ratio. */
function render() {
  var cv = $("#cv");
  if (!cv) return;
  var N = 160, c = cv.getContext("2d"), im = c.createImageData(N, N), sp = S3.subj, cm = S3.cam, kd = S3.kind || "Portrait", D = KD[kd], KK = D.k, eye = kd == "Portrait" ? sp.pose == "Seated" ? 1.2 : 1.6 : D.e, fx = cm.x - sp.x, fy = cm.y - sp.y, fl = Math.hypot(fx, fy) || 1;
  fx /= fl;
  fy /= fl;
  var rx = fy, ry = -fx, yw = sp.turn * Math.PI / 180, cy = Math.cos(yw), sy = Math.sin(yw), base = 0, L = [], q;
  S3.lights.forEach(function(l2) {
    var dx = (l2.x - sp.x) / KK, dy = (l2.y - sp.y) / KK, dh = l2.h - eye, xr = dx * rx + dy * ry, zf = dx * fx + dy * fy, d = Math.max(0.3, Math.hypot(xr, zf, dh) / D.ds), X = xr * cy - zf * sy, Z = xr * sy + zf * cy, n = Math.hypot(X, dh, Z) || 1, e = Math.pow(2, l2.p - 7) / (d * d);
    if (l2.t != "Reflector" && l2.t != "Flag") base += e;
    L.push({ X: X / n, Y: dh / n, Z: Z / n, e, w: LT[l2.t].w, col: hexRGB(l2.c), k: l2.t, p: l2.p });
  });
  for (q = 0; q < L.length; q++) {
    if (L[q].k == "Reflector") L[q].e = 0.3 * base * Math.pow(2, L[q].p - 7);
    else if (L[q].k == "Flag") L[q].e = -0.2 * base * Math.pow(2, L[q].p - 7);
  }
  var ex = cm.iso / 100 * 31.36 / (cm.ap * cm.ap), bg = hexRGB(S3.bg), spill = Math.min(1, 0.15 + 0.15 * Math.max(0, base)), lm = 0, ln = 0, rm = 0, rn = 0, tot = 0, cnt = 0, i, j, k;
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
    var x = i / (N - 1) * 2 - 1, y = 1 - j / (N - 1) * 2, o = (j * N + i) * 4, rgb, ob = objPix(kd, x, y);
    if (!ob) {
      rgb = [bg[0] * spill, bg[1] * spill, bg[2] * spill];
    } else {
      var nx = ob.n[0], ny = ob.n[1], nz = ob.n[2], dr = 0.03, dg = 0.03, db = 0.03, er = 0, eg = 0, eb = 0;
      for (q = 0; q < L.length; q++) {
        var l = L[q], dt = (nx * l.X + ny * l.Y + nz * l.Z + l.w) / (1 + l.w);
        if (dt < 0) dt = 0;
        var v0 = l.e * dt;
        dr += v0 * l.col[0];
        dg += v0 * l.col[1];
        db += v0 * l.col[2];
        if (l.e > 0 && ob.ks) {
          var hx = l.X, hy = l.Y, hz = l.Z + 1, hl = Math.hypot(hx, hy, hz) || 1, nh = (nx * hx + ny * hy + nz * hz) / hl;
          if (nh > 0) {
            var s2 = Math.pow(nh, ob.sh / (1 + l.w * 3)) * ob.ks * l.e;
            er += s2 * l.col[0];
            eg += s2 * l.col[1];
            eb += s2 * l.col[2];
          }
        }
      }
      dr = Math.max(0, dr) * ob.ao;
      dg = Math.max(0, dg) * ob.ao;
      db = Math.max(0, db) * ob.ao;
      rgb = [dr * ob.a[0] + er, dg * ob.a[1] + eg, db * ob.a[2] + eb];
      var lum = (dr + dg + db) / 3;
      if (x < -0.25) {
        lm += lum;
        ln++;
      } else if (x > 0.25) {
        rm += lum;
        rn++;
      }
    }
    for (k = 0; k < 3; k++) {
      var v = Math.pow(1 - Math.exp(-1.4 * ex * rgb[k]), 1 / 2.2);
      im.data[o + k] = Math.round(v * 255);
    }
    im.data[o + 3] = 255;
    if (ob) {
      tot += im.data[o] + im.data[o + 1] + im.data[o + 2];
      cnt += 3;
    }
  }
  c.putImageData(im, 0, 0);
  var lr = lm / Math.max(ln, 1), rr = rm / Math.max(rn, 1), ratio = Math.max(lr, rr) / Math.max(Math.min(lr, rr), 1e-4), mean = cnt ? tot / cnt / 255 : 0;
  MET = { ratio, stops: Math.log(ratio) / Math.LN2, lab: mean < 0.3 ? "Underexposed" : mean > 0.75 ? "Overexposed" : "Well exposed" };
}
/** Text shoot plan generated from the scene. */
function planText() {
  var sp = S3.subj, cm = S3.cam, ci = camInfo(), ca = Math.atan2(cm.y - sp.y, cm.x - sp.x), t = "VIRTUAL STUDIO SHOOT PLAN\nShooting: "
      + S3.kind
      + (S3.kind == "Portrait" ? " (" + sp.pose + ", head turn " + sp.turn + "°)" : S3.kind == "Car" ? " (angle " + sp.turn + "°)" : "")
      + "\nBackdrop: "
      + S3.bg
      + "\n\nCAMERA\n- "
      + cm.lens
      + " mm, f/"
      + cm.ap
      + ", ISO "
      + cm.iso
      + "\n- Distance to subject "
      + ci.s.toFixed(1)
      + " m; frame width at subject "
      + ci.fw.toFixed(1)
      + " m\n- Depth of field about "
      + ci.dof
      + "\n\nLIGHTS\n", eq = {};
  S3.lights.forEach(function(l, i) {
    var df = ((Math.atan2(l.y - sp.y, l.x - sp.x) - ca) * 180 / Math.PI + 540) % 360 - 180, side = Math.abs(df) < 5 ? "on camera axis" : Math.round(Math.abs(df)) + "° " + (df > 0 ? "camera-left" : "camera-right");
    eq[l.t] = (eq[l.t] || 0) + 1;
    t += i
        + 1
        + ". "
        + l.t
        + " · power "
        + l.p
        + " · "
        + dist(l, sp).toFixed(1)
        + " m · height "
        + l.h.toFixed(1)
        + " m · "
        + side
        + " · "
        + gname(l.c)
        + "\n";
  });
  if (!S3.lights.length) t += "(none)\n";
  if (S3.props.length) {
    t += "\nPROPS\n";
    S3.props.forEach(function(p) {
      t += "- " + p.t + "\n";
    });
  }
  t += "\nEQUIPMENT\n"
      + (Object.keys(eq).map(function(k) {
    return "- " + k + " ×" + eq[k];
  }).join("\n") || "- none")
      + "\n\nRESULT (illustrative)\n- "
      + MET.lab
      + "; lighting ratio "
      + MET.ratio.toFixed(1)
      + ":1 ("
      + MET.stops.toFixed(1)
      + " stops)";
  return t;
}
function stageUpdate() {
  var s = $("#stage");
  if (s) s.innerHTML = stageSVG();
}
var PHOTOS = {};
function slug(t) {
  return t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
/** Show the real reference photo closest to the current light setup. */
function exUpdate() {
  var e = $("#ex");
  if (!e) return;
  var kd = S3.kind, P = PREK[kd], sp = S3.subj, l = S3.lights[0], d = KD[kd], best = 0, bd = 1e9;
  if (!l) {
    e.innerHTML = "";
    return;
  }
  P.forEach(function(p, i) {
    var k = p[1][0], dd = Math.hypot((k[1] - d.sx) / d.k - (l.x - sp.x) / d.k, (k[2] - d.sy) / d.k - (l.y - sp.y) / d.k, (k[4] - l.h) * 0.5);
    if (dd < bd) {
      bd = dd;
      best = i;
    }
  });
  var nm = P[best][0], key = kd.toLowerCase() + "-" + slug(nm), u = PHOTOS[key] || "photos/" + key + ".jpg";
  e.innerHTML = '<h3>Real example</h3><img class="pv" style="max-height:none;width:100%" alt="Real photo of the '
      + esc(nm)
      + ' setup" src="'
      + u
      + '"><p class="mut sm cap">Closest setup: '
      + esc(nm)
      + '. A real photograph shot with matching light positions.</p><p class="mut sm nox" hidden>A real photo for “'
      + esc(nm)
      + '” is coming soon.</p><p class="mut sm">The simulation above is illustrative: its colors are approximate, and real photos show true color.</p>';
  e.querySelector("img").addEventListener("error", function() {
    this.hidden = true;
    e.querySelector(".cap").hidden = true;
    e.querySelector(".nox").hidden = false;
  });
}
function studioRefresh() {
  stageUpdate();
  render();
  var ci = camInfo(), m = $("#sm");
  if (m) m.textContent = MET.lab
      + " · ratio "
      + MET.ratio.toFixed(1)
      + ":1 ("
      + MET.stops.toFixed(1)
      + " stops) · "
      + ci.s.toFixed(1)
      + " m to subject · frame "
      + ci.fw.toFixed(1)
      + " m wide · depth of field ~"
      + ci.dof;
  var p = $("#plantxt");
  if (p) p.textContent = planText();
  exUpdate();
  clearTimeout(sT);
  sT = setTimeout(function() {
    sv("scene", S3);
  }, 500);
}
function selPanel() {
  var e = $("#sp");
  if (!e) return;
  var l = curLight(), h;
  if (l) h = "<h3>"
      + esc(l.t)
      + ' selected</h3><div class="field"><label>Type</label><select data-f="t">'
      + Object.keys(LT).map(function(k) {
    return "<option" + (k == l.t ? " selected" : "") + ">" + k + "</option>";
  }).join("")
      + '</select></div><div class="field"><label>Power <b id="v-p">'
      + l.p
      + '</b></label><input type="range" min="1" max="10" step=".5" value="'
      + l.p
      + '" data-f="p"></div><div class="field"><label>Height <b id="v-h">'
      + l.h
      + '</b> m</label><input type="range" min=".3" max="3" step=".1" value="'
      + l.h
      + '" data-f="h"></div><div class="chips w">'
      + GEL.map(function(g) {
    return '<button class="' + (g[1] == l.c ? "" : "sec") + '" data-gel="' + g[1] + '">' + g[0] + "</button>";
  }).join("")
      + '</div><div class="row"><button class="sec" data-sdel="1">Remove</button></div>';
  else if (S3.sel && S3.sel[0] == "P") h = '<h3>Prop selected</h3><button class="sec" data-sdel="1">Remove</button>';
  else h = '<p class="mut">Tap an item on the stage to edit it, and drag to move it. The subject and camera turn toward each other automatically.</p>';
  e.innerHTML = h;
}
function opts(a, v) {
  return a.map(function(x) {
    return "<option" + (x == v ? " selected" : "") + ">" + x + "</option>";
  }).join("");
}
function studio() {
  if (!planIs("Studio")) return '<section class="page"><div class="eye">Studio plan</div><h1 style="font-size:38px">Virtual Studio</h1><p class="mut">Build a set, arrange lights and preview your photo before the shoot. Included in the Studio plan.</p><div class="box soft"><button data-mem="Studio">Preview the Studio plan to unlock</button></div></section>';
  var s = S3.subj, c = S3.cam;
  return '<section class="page"><a class="mut" href="#plan">← Plan</a><div class="eye" style="margin-top:14px">Studio plan</div><h1 style="font-size:38px">Virtual Studio</h1><p class="mut">Build a set, arrange lights and preview the result before the shoot. Drag items on the stage. This is an illustrative simulation, not a measured light calculation.</p><div class="chips" style="margin-bottom:6px">'
      + Object.keys(KD).map(function(k) {
    return '<button class="' + (S3.kind == k ? "" : "sec") + '" data-kind="' + k + '">' + k + "</button>";
  }).join("")
      + '</div><div class="stepbar" id="stepbar"><button data-step="1">1 Set</button><button class="sec" data-step="2">2 Camera</button><button class="sec" data-step="3">3 Preview</button></div><svg id="stage" viewBox="0 0 600 400" style="width:100%;aspect-ratio:3/2;touch-action:none;border:1px solid var(--line);border-radius:14px;color:var(--fg);margin:10px 0"></svg><div class="stp on" data-st="1"><div class="chips">'
      + PREK[S3.kind].map(function(p, i) {
    return '<button class="sec" data-pre="' + i + '">' + p[0] + "</button>";
  }).join("")
      + '</div><div class="chips w">'
      + Object.keys(LT).map(function(k) {
    return '<button class="sec" data-add="' + k + '">+ ' + k + "</button>";
  }).join("")
      + '<button class="sec" data-add="Table">+ Table</button><button class="sec" data-add="Chair">+ Chair</button></div><div id="sp" class="box"></div></div><div class="stp" data-st="2"><div class="box"><h3>Camera and subject</h3><div class="field"><label>Lens (mm)</label><select data-c="cam.lens">'
      + opts([24, 35, 50, 85, 105, 135], c.lens)
      + '</select></div><div class="field"><label>Aperture (f/)</label><select data-c="cam.ap">'
      + opts([1.4, 2, 2.8, 4, 5.6, 8, 11, 16], c.ap)
      + '</select></div><div class="field"><label>ISO</label><select data-c="cam.iso">'
      + opts([100, 200, 400, 800, 1600, 3200], c.iso)
      + "</select></div>"
      + (S3.kind == "Portrait" || S3.kind == "Car" ? '<div class="field"><label>'
          + (S3.kind == "Car" ? "Car angle" : "Head turn")
          + " <b>"
          + s.turn
          + '</b>°</label><input type="range" min="-90" max="90" step="5" value="'
          + s.turn
          + '" data-c="subj.turn"></div>' : "")
      + (S3.kind == "Portrait" ? '<div class="field"><label>Pose</label><select data-c="subj.pose">'
          + opts(["Standing", "Seated"], s.pose)
          + "</select></div>" : "")
      + '<div class="chips w">'
      + BGS.map(function(b) {
    return '<button class="sec" data-bg="' + b[1] + '">' + b[0] + " backdrop</button>";
  }).join("")
      + '</div></div></div><div class="stp" data-st="3"><div class="box"><h3>Preview</h3><canvas id="cv" width="160" height="160" style="width:100%;max-width:300px;border-radius:12px;background:#000"></canvas><p id="sm" class="mut sm"></p><div id="ex" style="margin-top:12px"></div></div><div class="box"><h3>Shoot plan</h3><div class="bub" id="plantxt"></div><div class="row"><button id="stcopy">Copy plan</button><button class="sec" id="stsave">Save as project</button><button class="sec" id="stai">Review with AI</button><button class="sec" id="streset">Reset set</button></div><div class="bub" id="stout" style="display:none"></div></div></div></section>';
}
function studioInit() {
  var st = $("#stage");
  if (!st) return;
  if (!S3.sel && S3.lights[0]) S3.sel = S3.lights[0].id;
  st.addEventListener("pointerdown", function(e) {
    var g = e.target.closest("[data-k]");
    if (!g) return;
    S3.sel = g.dataset.k;
    drag = g.dataset.k;
    e.preventDefault();
    selPanel();
    stageUpdate();
  });
  studioRefresh();
  selPanel();
}
function addItem(t) {
  if (LT[t]) {
    if (S3.lights.length >= 5) return;
    var id = "L" + ++S3.n;
    S3.lights.push({ id, t, x: S3.subj.x - 120, y: S3.subj.y + 90, p: 6, h: 1.8, c: "#ffffff" });
    S3.sel = id;
  } else {
    var pid = "P" + ++S3.n;
    S3.props.push({ id: pid, t, x: 470, y: 120, w: (t == "Table" ? 0.8 : 0.4) * K(), h: (t == "Table" ? 0.5 : 0.4) * K() });
    S3.sel = pid;
  }
  selPanel();
  studioRefresh();
}
function delSel() {
  S3.lights = S3.lights.filter(function(l) {
    return l.id != S3.sel;
  });
  S3.props = S3.props.filter(function(l) {
    return l.id != S3.sel;
  });
  S3.sel = null;
  selPanel();
  studioRefresh();
}
/** Load a lighting preset for the current subject kind. */
function preset(i) {
  var d = KD[S3.kind];
  S3.subj.x = d.sx;
  S3.subj.y = d.sy;
  S3.cam.x = d.cam[0];
  S3.cam.y = d.cam[1];
  S3.lights = mkL(PREK[S3.kind][i][1]);
  S3.n = S3.lights.length + 10;
  S3.sel = "L1";
  selPanel();
  studioRefresh();
}
async function studioAI() {
  var o = $("#stout");
  o.style.display = "block";
  if (!AI) {
    o.textContent = "Live AI isn’t available in this view.";
    return;
  }
  o.textContent = "Reviewing…";
  try {
    var r = await AI([{ role: "user", content: SYS
        + "\n\nUSER DATA:\n"
        + planText()
        + "\n\nQuestion: Review this virtual studio lighting plan for a solo shooter. Comment on key and fill positions, the lighting ratio, distances and camera settings. Give 3 concrete changes and a one-line safety note." }], { cache: false, onText: function(x) {
      o.textContent = x.text;
    } });
    o.textContent = r.text;
  } catch (e) {
    o.textContent = "The AI couldn’t review the plan right now.";
  }
}
/** Click handling for the Studio page. */
function studioClick(b) {
  var d = b.dataset;
  if (d.vsopen) {
    var vo = d.vsopen.split(":");
    S3 = newScene(vo[0]);
    preset(+vo[1]);
    sv("scene", S3);
    location.hash = "studio";
    return true;
  }
  if (d.kind) {
    S3 = newScene(d.kind);
    sv("scene", S3);
    route();
    return true;
  }
  if (d.step) {
    document.querySelectorAll(".stp").forEach(function(x) {
      x.classList.toggle("on", x.dataset.st == d.step);
    });
    document.querySelectorAll("#stepbar button").forEach(function(x) {
      x.classList.toggle("sec", x.dataset.step != d.step);
    });
    return true;
  }
  if (d.add) {
    addItem(d.add);
    return true;
  }
  if (d.pre !== void 0) {
    preset(+d.pre);
    return true;
  }
  if (d.gel) {
    var l = curLight();
    if (l) {
      l.c = d.gel;
      studioRefresh();
      selPanel();
    }
    return true;
  }
  if (d.sdel) {
    delSel();
    return true;
  }
  if (d.bg) {
    S3.bg = d.bg;
    studioRefresh();
    return true;
  }
  if (b.id == "stcopy") {
    var t = planText(), ok = function() {
      b.textContent = "Copied ✓";
    };
    try {
      navigator.clipboard.writeText(t).then(ok).catch(function() {
      });
    } catch (e) {
    }
    return true;
  }
  if (b.id == "stsave") {
    var P = ld("projects", []), eq = S3.lights.map(function(l2) {
      return l2.t;
    }).join(", ");
    P.unshift({ n: "Virtual studio plan", s: "General", d: (/* @__PURE__ */ new Date()).toLocaleDateString(), t: planText(), it: mkItems("General", eq) });
    sv("projects", P);
    location.hash = "project-0";
    return true;
  }
  if (b.id == "stai") {
    studioAI();
    return true;
  }
  if (b.id == "streset") {
    S3 = newScene(S3.kind);
    route();
    return true;
  }
  return false;
}
/** Input handling for sliders and selects on the Studio page. */
function studioInput(e) {
  var t = e.target, d = t.dataset, l;
  if (d.f) {
    l = curLight();
    if (!l) return;
    l[d.f] = d.f == "t" ? t.value : +t.value;
    var v = $("#v-" + d.f);
    if (v) v.textContent = t.value;
  } else if (d.c) {
    var a = d.c.split(".");
    S3[a[0]][a[1]] = a[1] == "pose" ? t.value : +t.value;
  } else return;
  studioRefresh();
  if (d.f == "t" && e.type == "change") selPanel();
}
document.addEventListener("input", studioInput);
document.addEventListener("change", studioInput);
document.addEventListener("pointermove", function(e) {
  if (!drag) return;
  var st = $("#stage");
  if (!st) {
    drag = null;
    return;
  }
  var r = st.getBoundingClientRect(), x = Math.max(14, Math.min(586, (e.clientX - r.left) / r.width * 600)), y = Math.max(20, Math.min(386, (e.clientY - r.top) / r.height * 400));
  setPos(drag, x, y);
  if (!rafT) rafT = requestAnimationFrame(function() {
    rafT = 0;
    studioRefresh();
  });
});
document.addEventListener("pointerup", function() {
  drag = null;
});
