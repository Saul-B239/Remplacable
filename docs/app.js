/* Remplaçable — générateur d'affiche. Tout est dessiné dans un <canvas>, sans bibliothèque ni appel réseau.
   Le gabarit est original (typographique) : il ne reproduit aucune affiche existante. */
(function () {
  "use strict";

  var W = 1000, H = 1414;
  var C = { paper: "#f1e3c3", paper2: "#f8eed6", ink: "#1c1511", red: "#b02b19", redB: "#c4311e", ochre: "#dfa534", ochreL: "#ecc46a" };
  var FONT_NAME = '"Abril Fatface", "Playfair Display", Georgia, serif';
  var FONT_TXT = '"Playfair Display", Georgia, serif';
  var BAND = { x: 70, y: 800, w: 860, h: 330 };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Utilitaires ----------
  function prng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function layer() {
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    return c;
  }
  function spaced(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px"; }
  function centerText(ctx, txt, y, spacing) {
    spaced(ctx, spacing || 0);
    ctx.textAlign = "center";
    // le letterSpacing décale le centre : on compense
    ctx.fillText(txt, W / 2 + (spacing || 0) / 2, y);
    spaced(ctx, 0);
  }

  // ---------- Couche fixe : tout sauf le nom ----------
  function buildBase() {
    var c = layer(), g = c.getContext("2d"), rnd = prng(1891);

    g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
    // grain du papier
    for (var i = 0; i < 9000; i++) {
      var a = rnd() * 0.06;
      g.fillStyle = rnd() > 0.5 ? "rgba(90,60,30," + a + ")" : "rgba(255,255,255," + a + ")";
      g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2);
    }

    // panneau à rayons
    var px = 70, py = 168, pw = 860, ph = 600, cx = 500, cy = 560;
    g.save();
    g.beginPath(); g.rect(px, py, pw, ph); g.clip();
    g.fillStyle = C.paper2; g.fillRect(px, py, pw, ph);
    var rays = 40;
    for (var r = 0; r < rays; r++) {
      var a0 = (r / rays) * Math.PI * 2, a1 = ((r + 1) / rays) * Math.PI * 2;
      g.fillStyle = r % 2 ? C.ochre : C.ochreL;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1200, a0, a1); g.closePath(); g.fill();
    }
    var grd = g.createRadialGradient(cx, cy, 20, cx, cy, 420);
    grd.addColorStop(0, "rgba(248,238,214,.95)"); grd.addColorStop(.45, "rgba(248,238,214,.35)"); grd.addColorStop(1, "rgba(176,43,25,.28)");
    g.fillStyle = grd; g.fillRect(px, py, pw, ph);
    // disque vermillon central + étoile
    g.fillStyle = C.redB; g.beginPath(); g.arc(cx, cy - 20, 150, 0, Math.PI * 2); g.fill();
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    dancer(g, 205, 690, 1.12, false);
    gentleman(g, 118, 700, 1.0, false);
    lady(g, 800, 700, 1.0, true);
    gentleman(g, 905, 700, 0.9, true);
    g.restore();
    g.lineWidth = 6; g.strokeStyle = C.ink; g.strokeRect(px, py, pw, ph);

    // ruban « Ce soir, la célèbre »
    g.fillStyle = C.paper2; g.fillRect(190, 692, 620, 84);
    g.lineWidth = 4; g.strokeStyle = C.ink; g.strokeRect(190, 692, 620, 84);
    g.fillStyle = C.ink; g.font = 'italic 700 46px ' + FONT_TXT; g.textBaseline = "alphabetic";
    centerText(g, "Ce soir, la célèbre", 748, 1);

    // en-tête fixe
    g.fillStyle = C.ink; g.font = "700 50px " + FONT_TXT;
    centerText(g, "GRAND CABARET", 128, 14);
    g.lineWidth = 3; g.strokeStyle = C.ink;
    g.beginPath(); g.moveTo(110, 148); g.lineTo(890, 148); g.stroke();

    // bandeau du nom (fond)
    g.fillStyle = C.ink; g.fillRect(BAND.x, BAND.y, BAND.w, BAND.h);
    g.strokeStyle = C.ochre; g.lineWidth = 3; g.strokeRect(BAND.x + 14, BAND.y + 14, BAND.w - 28, BAND.h - 28);

    // textes fixes sous le bandeau
    g.fillStyle = C.red; g.font = "700 40px " + FONT_TXT;
    centerText(g, "CONCERT  ·  BAL  ·  TOUS LES SOIRS", 1192, 4);
    g.fillStyle = C.ink; g.font = "italic 400 22px " + FONT_TXT;
    centerText(g, "Imprimerie fictive — affiche générée, sans valeur historique", 1230, 0);

    // foule anonyme
    g.save();
    g.beginPath(); g.rect(46, 1250, W - 92, 120); g.clip();
    crowd(g, rnd, 1388, "#4a3a2e", 0.82, 26);
    crowd(g, rnd, 1410, C.ink, 1, 30);
    g.restore();

    // double cadre
    g.lineWidth = 8; g.strokeStyle = C.ink; g.strokeRect(26, 26, W - 52, H - 52);
    g.lineWidth = 2.5; g.strokeRect(44, 44, W - 88, H - 88);
    [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]].forEach(function (p) {
      g.save(); g.translate(p[0], p[1]); g.rotate(Math.PI / 4);
      g.fillStyle = C.red; g.fillRect(-13, -13, 26, 26); g.lineWidth = 3; g.strokeStyle = C.ink; g.strokeRect(-13, -13, 26, 26);
      g.restore();
    });
    return c;
  }


  // ---------- Silhouettes à plat (originales, dans l'esprit des aplats de la lithographie) ----------
  function limb(g, pts, w) {
    g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }
  function poly(g, pts) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); g.fill();
  }
  // danseuse, jambe levée
  function dancer(g, x, y, s, flip) {
    g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * s, s);
    g.fillStyle = C.ink; g.strokeStyle = C.ink;
    limb(g, [[-8, -108], [-14, -50], [-16, -6]], 18);           // jambe d'appui
    g.beginPath(); g.ellipse(-8, -2, 19, 7, 0, 0, Math.PI * 2); g.fill();
    limb(g, [[8, -132], [62, -192], [100, -252]], 17);          // jambe levée
    g.beginPath(); g.ellipse(108, -262, 18, 7, -1.0, 0, Math.PI * 2); g.fill();
    // jupons : forme évasée, ourlet à festons
    var sk = [[-14, -158], [16, -158], [44, -134], [74, -112]];
    for (var i = 0; i <= 8; i++) sk.push([70 - i * 18, -96 + Math.sin(i * 1.4) * 9]);
    sk.push([-76, -118]); sk.push([-44, -150]);
    poly(g, sk);
    g.fillStyle = C.paper2;                                       // liseré clair d'un jupon
    g.beginPath(); g.moveTo(-72, -104); for (var k = 0; k <= 7; k++) g.lineTo(-72 + k * 21, -96 + Math.sin(k * 1.4) * 8); g.lineTo(78, -100); g.lineWidth = 3; g.strokeStyle = C.paper2; g.stroke();
    g.fillStyle = C.ink; g.strokeStyle = C.ink;
    poly(g, [[-18, -154], [18, -154], [12, -222], [-12, -222]]);  // buste
    limb(g, [[-8, -214], [-52, -236], [-66, -280]], 11);          // bras levé
    limb(g, [[8, -214], [46, -196], [66, -170]], 12);             // bras sur la jupe
    g.beginPath(); g.arc(0, -246, 17, 0, Math.PI * 2); g.fill();  // tête
    g.beginPath(); g.arc(-12, -256, 12, 0, Math.PI * 2); g.fill();// chignon
    g.fillStyle = C.red; g.beginPath(); g.ellipse(2, -262, 22, 7, -0.2, 0, Math.PI * 2); g.fill(); // ruban rouge
    g.restore();
  }
  // monsieur en haut-de-forme et canne
  function gentleman(g, x, y, s, flip) {
    g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * s, s);
    g.fillStyle = C.ink; g.strokeStyle = C.ink;
    limb(g, [[-10, -118], [-13, -4]], 20); limb(g, [[10, -118], [15, -4]], 20);
    g.beginPath(); g.ellipse(-14, -1, 17, 6, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(18, -1, 17, 6, 0, 0, Math.PI * 2); g.fill();
    poly(g, [[-24, -230], [24, -230], [34, -110], [-34, -110]]);   // redingote
    poly(g, [[-34, -150], [34, -150], [52, -96], [-52, -96]]);     // basques
    limb(g, [[-22, -222], [-40, -170], [-34, -130]], 11);
    limb(g, [[22, -222], [46, -180], [62, -150]], 11);
    limb(g, [[62, -150], [70, -4]], 5);                            // canne
    g.beginPath(); g.arc(70, -152, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0, -252, 15, 0, Math.PI * 2); g.fill();   // tête
    g.fillRect(-4, -240, 8, 14);
    g.fillRect(-15, -300, 30, 46);                                 // haut-de-forme
    g.fillRect(-26, -258, 52, 7);
    g.fillStyle = C.red; g.fillRect(-15, -270, 30, 6);
    g.restore();
  }
  // dame au grand chapeau à plume
  function lady(g, x, y, s, flip) {
    g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * s, s);
    g.fillStyle = C.ink; g.strokeStyle = C.ink;
    poly(g, [[-16, -170], [16, -170], [14, -222], [-14, -222]]);   // corsage
    var sk = [[-14, -172], [14, -172], [44, -130], [64, -40], [40, -2], [-40, -2], [-62, -44], [-70, -78], [-44, -140]];
    poly(g, sk);
    g.beginPath(); g.ellipse(-58, -60, 26, 38, 0.3, 0, Math.PI * 2); g.fill(); // faux-cul
    limb(g, [[-12, -214], [-40, -186], [-30, -160]], 10);
    limb(g, [[12, -214], [36, -186], [30, -162]], 10);
    g.beginPath(); g.arc(0, -244, 16, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(0, -256, 46, 13, -0.12, 0, Math.PI * 2); g.fill(); // chapeau
    g.beginPath(); g.ellipse(-4, -272, 20, 14, 0, Math.PI, 0); g.fill();
    g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = C.red;     // plume
    g.beginPath(); g.moveTo(14, -272); g.quadraticCurveTo(58, -312, 70, -262); g.stroke();
    g.restore();
  }

  function star(g, x, y, R, r, n, fill, stroke) {
    g.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var rad = i % 2 ? r : R, a = (i * Math.PI) / n - Math.PI / 2;
      g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = stroke; g.stroke();
  }

  // silhouettes génériques : têtes, chapeaux, épaules. Aucun individu représenté.
  function crowd(g, rnd, baseY, color, scale, step) {
    g.fillStyle = color;
    for (var x = 40; x < W - 30; x += step + rnd() * step * 0.7) {
      var s = (0.8 + rnd() * 0.5) * scale;
      var y = baseY - 118 * s;
      // épaules
      g.beginPath(); g.ellipse(x, baseY - 20 * s, 34 * s, 56 * s, 0, Math.PI, 0); g.fill();
      g.fillRect(x - 34 * s, baseY - 20 * s, 68 * s, 80);
      // cou + tête
      g.fillRect(x - 6 * s, y + 20 * s, 12 * s, 24 * s);
      g.beginPath(); g.arc(x, y + 8 * s, 16 * s, 0, Math.PI * 2); g.fill();
      // chapeau
      var k = Math.floor(rnd() * 5);
      if (k === 0) { g.fillRect(x - 15 * s, y - 28 * s, 30 * s, 28 * s); g.fillRect(x - 24 * s, y - 2 * s, 48 * s, 6 * s); }
      else if (k === 1) { g.beginPath(); g.ellipse(x, y - 4 * s, 18 * s, 14 * s, 0, Math.PI, 0); g.fill(); g.fillRect(x - 22 * s, y - 4 * s, 44 * s, 5 * s); }
      else if (k === 2) { g.beginPath(); g.ellipse(x, y - 2 * s, 34 * s, 8 * s, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x, y - 8 * s, 15 * s, 12 * s, 0, Math.PI, 0); g.fill(); }
      else if (k === 3) { g.beginPath(); g.arc(x + 4 * s, y - 14 * s, 10 * s, 0, Math.PI * 2); g.fill(); }
      // k === 4 : tête nue
    }
  }

  // ---------- Couche de finition (par-dessus le nom) ----------
  function buildOver() {
    var c = layer(), g = c.getContext("2d");
    var v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.82);
    v.addColorStop(0, "rgba(60,35,10,0)"); v.addColorStop(1, "rgba(60,35,10,.30)");
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    var rnd = prng(42);
    for (var i = 0; i < 2500; i++) {
      g.fillStyle = "rgba(28,21,17," + (rnd() * 0.05) + ")";
      g.fillRect(rnd() * W, rnd() * H, 1, 1 + rnd() * 2);
    }
    return c;
  }

  // ---------- Nom : mise en page automatique ----------
  function layouts(words) {
    var out = [], n = words.length;
    out.push([words.join(" ")]);
    if (n >= 2) for (var i = 1; i < n; i++) out.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
    if (n >= 3 && n <= 7) for (var i2 = 1; i2 < n - 1; i2++) for (var j = i2 + 1; j < n; j++)
      out.push([words.slice(0, i2).join(" "), words.slice(i2, j).join(" "), words.slice(j).join(" ")]);
    return out;
  }
  function fitName(g, text) {
    var maxW = BAND.w - 90, maxH = BAND.h - 70, best = null;
    var words = text.split(/\s+/).filter(Boolean);
    layouts(words).forEach(function (lines) {
      g.font = "400 100px " + FONT_NAME;
      var widest = 0;
      lines.forEach(function (l) { widest = Math.max(widest, g.measureText(l).width); });
      var size = Math.min(210, (maxW / widest) * 100, (maxH / (lines.length * 1.04)));
      if (!best || size > best.size) best = { lines: lines, size: size };
    });
    return best;
  }
  function initials(t) {
    var w = t.split(/\s+/).filter(Boolean), keep = w.filter(function (x, i) { return i === 0 || x.length > 2; });
    return keep.slice(0, 3).map(function (x) { return x.charAt(0); }).join("");
  }
  function drawName(g, text, sub) {
    var t = text.toUpperCase();
    var ini = initials(t), isz = ini.length > 2 ? 96 : 120;
    g.fillStyle = C.paper2; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "400 " + isz + "px " + FONT_NAME;
    g.fillText(ini, W / 2, 545);
    g.textBaseline = "alphabetic";
    var fit = fitName(g, t);
    var lh = fit.size * 1.04, total = lh * fit.lines.length;
    var top = BAND.y + (BAND.h - total) / 2 - (sub ? 14 : 0);
    g.fillStyle = C.paper2; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.font = "400 " + fit.size + "px " + FONT_NAME;
    fit.lines.forEach(function (l, i) { g.fillText(l, W / 2, top + lh * i + fit.size * 0.82); });
    if (sub) {
      g.fillStyle = C.ochre; g.font = "italic 400 30px " + FONT_TXT;
      g.fillText(sub, W / 2, BAND.y + BAND.h - 34);
    }
  }

  // ---------- Affiche ----------
  var base, over;
  function render(canvas, text, sub) {
    var g = canvas.getContext("2d");
    g.clearRect(0, 0, W, H);
    g.drawImage(base, 0, 0);
    drawName(g, text, sub);
    g.drawImage(over, 0, 0);
  }

  function clean(s) {
    return (s || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  }
  function slug(s) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "affiche";
  }

  // ---------- Interface ----------
  function init() {
    base = buildBase(); over = buildOver();

    var cv = document.getElementById("poster");
    var cv2 = document.getElementById("poster-weber");
    var input = document.getElementById("nom");
    var status = document.getElementById("status");
    var codeName = document.getElementById("code-name");
    var go = document.getElementById("remplacer");
    var dl = document.getElementById("telecharger");
    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-nom]"));
    var current = "La Goulue", prev = "", count = 0, anim = null;

    cv.width = W; cv.height = H;
    render(cv, current);
    if (cv2) { cv2.width = W; cv2.height = H; render(cv2, "Louise Weber", "Clichy, 1866 – Paris, 1929"); }
    codeName.textContent = '"' + current + '"';

    function setStatus(html) { status.innerHTML = html; }
    function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

    function replaceName(raw) {
      var name = clean(raw);
      if (!name) { setStatus("Tapez un nom : c'est la seule case du gabarit."); input.focus(); return; }
      if (anim) cancelAnimationFrame(anim);
      codeName.textContent = '"' + name + '"';
      var finish = function () {
        var t0 = performance.now();
        render(cv, name);
        var ms = performance.now() - t0;
        prev = current; current = name; count++;
        setStatus("<b>" + esc(name) + "</b> remplace " + esc(prev) + " en " + (ms < 1 ? "moins d'1" : ms.toFixed(0)) + " ms. Salle, horaire, décor : <b>inchangés</b>.");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-nom") === name)); });
      };
      if (reduce) { finish(); return; }
      var start = performance.now(), dur = 650, letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      (function frame(now) {
        var p = Math.min(1, (now - start) / dur);
        if (p >= 1) { finish(); return; }
        var shown = name.toUpperCase().split("").map(function (ch, i) {
          if (!/[A-ZÀ-ÿ]/i.test(ch)) return ch;
          return i / name.length < p ? ch : letters[Math.floor(Math.random() * 26)];
        }).join("");
        render(cv, shown);
        anim = requestAnimationFrame(frame);
      })(performance.now());
    }

    go.addEventListener("click", function () { replaceName(input.value); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); replaceName(input.value); } });
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        var n = c.getAttribute("data-nom");
        input.value = n; replaceName(n);
      });
    });
    var mine = document.getElementById("chip-mine");
    if (mine) mine.addEventListener("click", function () { input.value = ""; input.focus(); setStatus("Tapez votre nom, puis « Remplacer »."); });

    dl.addEventListener("click", function () {
      cv.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "affiche-" + slug(current) + ".png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, "image/png");
    });
  }

  var loads = [
    '100px "Abril Fatface"', '700 40px "Playfair Display"', 'italic 700 40px "Playfair Display"', 'italic 400 30px "Playfair Display"'
  ].map(function (f) { return document.fonts && document.fonts.load ? document.fonts.load(f, "Aé") : Promise.resolve(); });
  Promise.all(loads).catch(function () {}).then(init);
})();
