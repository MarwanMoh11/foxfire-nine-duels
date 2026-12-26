"use strict";
const c = ctx,
  cream = "#fff1cd",
  gold = "#eac17e",
  cyan = "#6afffa",
  ink = "#081416",
  red = "#f0412b";
function local(x, y, a = 0, scale = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale);
}
function fill(f, s, w = 1) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.lineWidth = w;
    c.strokeStyle = s;
    c.stroke();
  }
}
function path(p, f, s, w) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  if (f) c.closePath();
  fill(f, s, w);
}
function shape(data, f, s, w = 1) {
  let p = new Path2D(data);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke(p);
  }
}
function disc(x, y, r, f, s, w) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  fill(f, s, w);
}
function arc(x, y, r, a, b, col, w) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  fill(null, col, w);
}
function box(x, y, w, h, f, s, l = 1, r = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(f, s, l);
}
function shade(x, y, X, Y, ...colors) {
  const g = c.createLinearGradient(x, y, X, Y);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  return g;
}
function glow(x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  disc(x, y, r, g);
}
function label(
  t,
  x,
  y,
  size = 22,
  color = cream,
  align = "center",
  font = "Cinzel",
  spacing = 0,
) {
  c.save();
  c.font = size + "px " + font + ", Georgia, serif";
  c.textAlign = align;
  c.textBaseline = "middle";
  c.letterSpacing = spacing + "px";
  c.fillStyle = color;
  c.shadowColor = "#000";
  c.shadowBlur = 5;
  c.shadowOffsetY = 2;
  c.fillText(t, x, y);
  c.restore();
}
function gem(x, y, r, f, s, w) {
  path([x - r, y, x, y - r, x + r, y, x, y + r], f, s, w);
}
function ornament(x, y, dir, w) {
  local(x, y);
  c.scale(dir, 1);
  gem(0, 0, 4, gold);
  path([7, 0, 19, -1.7, w, 0, 19, 1.7], gold);
  c.restore();
}
function flame(x, y, k, col = cyan) {
  local(x, y, 0, k);
  glow(0, 0, 43, col + "72");
  shape(
    "M-3 22C-23 19-24 1-14-10Q-16 0-10 1C-13-15 8-18 4-36C23-18 3-10 13-3Q18-6 17-15C32 10 15 25-3 22Z",
    shade(0, -28, 0, 23, "#ffffff", col, "#007282"),
    col,
    1.2,
  );
  shape("M1 20 Q-11 15-7 4Q-6 9-3 9Q-4 1 6-8 C2 1 17 13 1 20", "#f9ffed");
  shape(
    "M-20 -11Q-23 -20-11 -26Q-12 -18-20 -11M12 -24Q14 -35 10 -39Q23 -31 12 -24",
    col,
  );
  c.restore();
}
function knife(x, y, a, k, b = 0) {
  local(x, y, a, k);
  const metal = shade(-15, 0, 0, 0, "#a16133", "#fff5ac", "#bc7537"),
    col = blades[b][2];
  box(-93, -4.5, 43, 9, "#200d12", gold, 1);
  for (let i = 0; i < 6; i++)
    path([-90 + i * 6, -4, -85 + i * 6, 4], null, b ? col : "#e03927", 3);
  disc(-99, 0, 7, "#10191f", gold, 3);
  disc(-99, 0, 4, null, "#fff0b3", 1);
  path(
    [-55, 0, -47, -13, -33, -11, 0, 0, -33, 11, -47, 13],
    b ? col : cream,
    "#110f13",
    2,
  );
  path([-52, 0, -46, -11, -2, 0, -44, 3], b ? col : "#fbf8ec");
  path(
    [-52, 0, -46, 11, -2, 0],
    b === 2 ? "#b62212" : b ? "#0c648e" : "#536174",
  );
  path(
    [-46, 0, -36, -4, -4, 0, -36, 3],
    b === 2 ? "#fff080" : b ? "#eaffff" : "#98a5ad",
  );
  gem(-45, 0, 4, "#342322", gold);
  if (b === 2)
    path(
      [-55, 0, -61, -16, -40, -7, -50, 0, -40, 7, -61, 16],
      metal,
      "#331613",
      1,
    );
  else box(-56, -10, 5, 20, metal, "#361600", 1, 2);
  if (b === 1)
    path(
      [-44, -8, -26, -16, -34, -6, 0, 0, -34, 6, -26, 16, -44, 8],
      null,
      cyan,
      2,
    );
  c.restore();
}
function tomoe(x, y, k, f) {
  local(x, y, 0, k);
  for (let i = 0; i < 3; i++) {
    c.rotate(TAU / 3);
    shape(
      "M-13 -11 A11.5 11.5 0 1 1 7 -21 Q24 -11 24 6 Q19 -9 4 -7 Q-6 -3 -13 -11Z",
      f,
    );
  }
  c.restore();
}
function boltPoint(f) {
  const b = duel.bolt;
  return {
    x: b.x + (scene.sx - scene.r - b.x) * f,
    y: b.y + (scene.sy - b.y) * f - sin(PI * f) * scene.size * b.arc,
  };
}
function cast() {
  const d = duel;
  d.bolt = {
    ...scene.mouth,
    f: 0,
    arc: { oni: -0.07, crow: 0.07, moth: -0.18, wyrm: 0.13 }[d.id],
  };
  tone(230, 53, 0.41, 0.32);
  tone(180, 2100, 0.56, 0.42, "noise");
}
function drawBolt() {
  const b = duel.bolt,
    color = ["#ff672a", "#ff4542", "#c654ff", "#79ffff"][
      ["oni", "crow", "moth", "wyrm"].indexOf(duel.id)
    ];
  for (let i = 20; i >= 0; i--) {
    const q = boltPoint(max(0, b.f - i * 0.009));
    glow(q.x, q.y, 56 - i * 2, color + "75");
    disc(q.x, q.y, 20 - i, shade(q.x - 20, q.y, q.x + 20, q.y, cream, color));
  }
  const q = boltPoint(b.f);
  disc(q.x, q.y, 13, "#fffee7");
  disc(q.x, q.y, 36 + sin(clock * 14) * 4, null, cream, 2);
  for (let i = 0; i < 4; i++)
    gem(
      q.x + cos((i * PI) / 2 + clock * 5) * 34,
      q.y + sin((i * PI) / 2 + clock * 5) * 34,
      5,
      gold,
    );
}
function world() {
  const { sx, sy, r } = scene,
    d = duel;
  c.clearRect(0, 0, W, H);
  box(
    0,
    0,
    W,
    H * 0.22,
    shade(0, 0, 0, H * 0.22, "#030717ed", "#030a175e", "#030f1900"),
  );
  c.save();
  if (!d.dead && !["won", "bless"].includes(mode))
    for (const s of d.targets) {
      if (!s.broken) {
        const { x, y } = s.screen;
        glow(x, y, r * 0.52, s.guarded ? "#ff391276" : "#0dffe660");
        if (!s.guarded && d.id === "oni")
          disc(x, y, r * 0.262, null, "#b9fff1a6", 1.8);
      }
    }
  if (d.bolt) drawBolt();
  else if (d.rage > 0.68)
    glow(scene.mouth.x, scene.mouth.y, 213 * (d.rage - 0.68), "#ff6937ee");
  if (d.focus > 0) glow(sx, sy, 112, "#18fffacc");
  if (mode === "play" && !d.dead) {
    const p = cursor(),
      dx = p.x - sx,
      dy = p.y - sy,
      len = hypot(dx, dy);
    if (len > 20 && (dx > 0 || aim || tall)) {
      local(sx, sy, atan2(dy, dx));
      if (!shot) {
        glow(0, 0, 32, blades[d.blade][2] + "77");
        for (let i = 17 + ((clock * 30) % 19); i < len - 22; i += 19) {
          disc(i, 0, 2.5, "#fff7dacc", "#52351466", 1);
        }
      }
      c.restore();
      local(p.x, p.y, 0, tall ? 1.55 : 1);
      disc(0, 0, 17, "#060c1440", "#15120dbb", 4);
      disc(0, 0, 17, null, cream, 2);
      disc(0, 0, 3, cream, ink, 1);
      for (let i = 0; i < 4; i++) {
        c.rotate(PI / 2);
        path([0, 10, 0, 25], null, ink, 4);
        path([0, 10, 0, 25], null, cream, 2.5);
      }
      c.restore();
    }
    if (shot) {
      let q = shot,
        b = q.b,
        X = q.fromX + (q.x - q.fromX) * q.f,
        Y = q.fromY + (q.y - q.fromY) * q.f;
      local(X, Y, q.angle);
      path(
        [-244, 0, -37, -8, 0, 0, -37, 8],
        shade(-220, 0, 0, 0, blades[b][2] + "00", blades[b][2] + "ef"),
      );
      c.restore();
    }
  }
  for (const p of particles) {
    c.globalAlpha = p.life / p.l;
    path(
      [p.x, p.y, p.x - p.dx * 0.044, p.y - p.dy * 0.044],
      null,
      p.color,
      p.w,
    );
  }
  c.globalAlpha = 1;
  c.restore();
  box(
    0,
    H * 0.78,
    W,
    H * 0.22,
    shade(0, H * 0.78, 0, H, "#03080e00", "#04080da6", "#010509f5"),
  );
  if (flash > 0) box(0, 0, W, H, "rgba(255,234,180," + flash * 1.55 + ")");
  if (damage > 0 || run.hp === 1) {
    const g = c.createRadialGradient(
      W / 2,
      H / 2,
      H * 0.32,
      W / 2,
      H / 2,
      max(W, H) * 0.56,
    );
    g.addColorStop(0, "#ee170000");
    g.addColorStop(1, "rgba(255,22,0," + (damage + 0.13) + ")");
    box(0, 0, W, H, g);
  }
}
function region(x, y, w, h, action) {
  buttons.push({ x, y, w, h, action, screen: mode });
  return aim && aim.x >= x && aim.x < x + w && aim.y >= y && aim.y < y + h;
}
function heart(x, y, on) {
  local(x, y, 0, 0.95);
  shape(
    "M0 15C-5 10-23 0-17-11Q-10-21 0-11Q10-21 17-11C23 0 5 10 0 15Z",
    on ? shade(0, -17, 0, 11, "#ff9371", "#fa3524", "#b90618") : "#251e22",
    on ? "#ff9a72" : "#ad8b62",
    1.6,
  );
  if (on) shape("M-14 -6Q-12 -14-5 -10L-14 -6", "#ffe2b7");
  c.restore();
}
function portrait(x, y) {
  local(x, y);
  disc(0, 0, 52, "#080e10", gold, 2);
  disc(0, 0, 47, "#801619", "#e0ac59", 1.5);
  c.save();
  c.clip();
  path(
    [-41, -34, -9, -22, 0, -25, 11, -22, 40, -34, 34, 0, 0, 39, -34, 0],
    cream,
    gold,
    2,
  );
  for (const side of [-1, 1]) {
    local(0, 0);
    c.scale(side, 1);
    path([11, -16, 35, -29, 25, -5], "#ba271f");
    path([4, 9, 27, -3, 18, 9], ink);
    path([7, 15, 25, 10, 12, 20], "#ba271f");
    c.restore();
  }
  gem(0, -7, 7, red);
  gem(0, 25, 5, ink);
  c.restore();
  arc(0, 0, 56, -0.32, 2.26, gold, 1);
  arc(0, 0, 56, PI - 0.32, PI + 2.26, gold, 1);
  gem(0, 53, 6, gold);
  c.restore();
}
function control(x, y, type, k) {
  const over = region(
    x - 34 * k,
    y - 34 * k,
    68 * k,
    68 * k,
    type === "pause" ? pause : mute,
  );
  local(x, y, 0, k);
  disc(0, 0, 28, over ? "#62422b" : "#081214af", gold, 1.5);
  if (type === "pause") {
    for (let u of [-9, 3]) box(u, -10, 6, 21, cream, null, 1, 1);
  } else {
    path([-14, -5, -9, -5, -2, -12, -2, 12, -9, 5, -14, 5], cream);
    if (!muted) {
      arc(-2, 0, 9, -1, 1, cream, 2.5);
      arc(-2, 0, 15, -0.89, 0.89, cream, 2.5);
    } else {
      path([4, -6, 15, 6], null, cream, 2.5);
      path([4, 6, 15, -6], null, cream, 2.5);
    }
  }
  c.restore();
}
function coin(x, y, k = 1) {
  local(x, y, 0, k);
  disc(
    0,
    0,
    16,
    shade(0, -18, 0, 15, "#fff0a1", "#edab46", "#c4721b"),
    "#ffc955",
    2,
  );
  disc(0, 0, 12, null, "#99521b", 1.5);
  box(-5, -5, 10, 10, "#42271a", "#ffe283", 1.5);
  c.restore();
}
function badge(x, y, t, size = 17) {
  const w = 15 + t.length * size * 0.66;
  box(x - w / 2, y - 13, w, 26, "#0d161a", "#c4b292", 1, 4);
  label(t, x, y + 1, size, cream);
}
function hud() {
  const d = duel,
    mid = W / 2,
    cy = (tall ? 160 : 42) + safeTop,
    k = tall ? 1.1 : 1;
  local((tall ? 26 : 42) + safeEdge, 27 + safeTop, 0, k);
  box(
    38,
    6,
    368,
    92,
    shade(50, 0, 407, 0, "#06090bf7", "#06090b9a", "#06090b00"),
  );
  portrait(54, 51);
  label("Rei", 127, 31, 30, cream, "left", "Cinzel", 2);
  for (let i = 0; i < run.cap; i++)
    heart(143 + min(43, 239 / run.cap) * i, 72, i < run.hp);
  if (d.ward) label("✦", 215, 30, 29, cyan);
  c.restore();
  label(
    "DUEL  " + String(run.level + 1).padStart(2, "0") + " / 09",
    mid,
    cy,
    18 * k,
    gold,
    "center",
    "Cinzel",
    3,
  );
  for (const dir of [-1, 1]) ornament(mid + dir * 99, cy, dir, 85);
  label(d.name, mid, cy + 42 * k, 37 * k, "#fff3d5");
  const bar = 418 * k;
  local(mid, cy + 79 * k);
  box(-bar / 2, -7, bar, 14, "#180e0d", "#b49861", 1.4, 2);
  const step = (bar - 6) / d.n;
  for (let i = 0; i < d.targets.filter((s) => !s.broken).length; i++)
    box(
      -bar / 2 + 4 + i * step,
      -4.5,
      step - 2,
      9,
      shade(0, -5, 0, 5, "#ffae78", "#f13c26", "#b51317"),
    );
  for (let i of [-1, 1]) {
    gem(i * (bar / 2 + 4), 0, 9, "#5a1a10", gold, 2);
    gem(i * (bar / 2 + 4), 0, 4, "#ff6f32");
  }
  if (d.active)
    box(
      -bar / 2,
      13,
      bar * min(1, d.rage),
      4,
      d.rage > 0.76 ? "#ff5336" : gold,
    );
  c.restore();
  const yy = (tall ? 80 : 69) + safeTop;
  coin(W - 330 - safeEdge, yy, 1.1);
  label(run.coins, W - 301 - safeEdge, yy + 1, 30, cream, "left");
  control(W - 172 - safeEdge, yy, "sound", touch ? 1.35 : k);
  control(W - 70 - safeEdge, yy, "pause", touch ? 1.35 : k);
  const by = H - (tall ? 92 : 78) - safeBottom,
    sz = tall ? 1.27 : touch ? 1.12 : 1;
  for (let i = 0; i < 3; i++) {
    const x = (tall ? 81 : 91) + safeEdge + i * 103 * sz,
      active = d.blade === i;
    const over = region(x - 49 * sz, by - 57 * sz, 98 * sz, 114 * sz, () =>
      select(i),
    );
    local(x, by, 0, sz);
    if (!d.blades[i]) c.globalAlpha = 0.48;
    if (active) glow(0, 0, 81, "#ffa42155");
    box(
      -43,
      -43,
      86,
      86,
      shade(0, -44, 0, 44, "#0d191f", active ? "#573319" : "#172123"),
      active ? "#ffdb87" : over ? cream : "#937d5b",
      active ? 2.7 : 1.5,
      7,
    );
    if (active) {
      box(-39, -39, 78, 78, null, "#f9b95899", 1, 4);
      for (let j of [-1, 1])
        for (let l of [-1, 1]) gem(j * 40, l * 40, 4, "#ffe8ac");
    }
    glow(0, 0, 42, blades[i][2] + "3a");
    knife(32, -32, -PI / 4, 0.83, i);
    label(String(i + 1), -27, -24, 18, active ? gold : cream);
    label(
      i ? d.blades[i] : "∞",
      26,
      27,
      i ? 21 : 26,
      cream,
      "center",
      "Garamond",
    );
    c.restore();
  }
  const fx = W - (tall ? 333 : 316) - safeEdge;
  const hot = region(fx - 62, by - 57, W - fx + 46, 116, spirit);
  local(fx, by);
  const full = run.spirit >= 100 || d.focus > 0;
  disc(0, 0, 45, "#071c20", hot ? cream : gold, 1.8);
  disc(0, 0, 39, null, "#427478", 2);
  flame(0, 5, 1.12);
  if (full) glow(0, 0, 80, "#62ffff55");
  label("Foxfire", 62, -15, 25, cream, "left", "Cinzel", 1);
  if (!tall && !touch) badge(229, -16, "Space", 15);
  box(60, 10, 203, 12, "#081919", "#967b50", 1.2, 3);
  box(
    63,
    13,
    197 * (d.focus > 0 ? d.focus / (4 + perk("focus") * 2) : run.spirit / 100),
    6,
    shade(60, 0, 260, 0, "#0fa4b2", "#86ffff"),
    null,
    1,
    1,
  );
  if (full) label(d.focus > 0 ? "Active" : "Ready", 157, 43, 17, cyan);
  c.restore();
  const warning = d.rage > 0.76 && d.active;
  const note = notice?.left > 0 ? notice : null;
  const title = d.bolt
    ? "Throw at the spirit to parry!"
    : note
      ? note.text
      : warning
        ? "Incoming strike!"
        : d.rule;
  const hintY = tall ? H - 217 - safeBottom : by - 10;
  if (tall) box(0, hintY - 42, W, 105, "#030c11bf");
  if (!d.dead) {
    label(
      title,
      mid,
      hintY - 6,
      tall ? 34 : W < 1440 ? 22 : 26,
      note ? note.color : warning ? "#ff8b67" : cream,
      "center",
      "Garamond",
    );
    let sub =
      touch || tall
        ? d.active
          ? "Avoid lodged blades"
          : "Tap or drag and release to throw"
        : d.active
          ? "Avoid lodged blades"
          : "Click to throw";
    const s = tall ? 24 : touch ? 20 : 17;
    if (!touch && !tall && !d.active) {
      local(mid - 111, hintY + 30);
      box(-7, -11, 14, 22, null, gold, 1.6, 7);
      path([0, -11, 0, -3, -7, -3], null, gold, 1.5);
      box(-5, -9, 4, 5, gold);
      c.restore();
    }
    label(
      sub,
      mid + (!tall && !d.active ? 11 : 0),
      hintY + 31,
      s,
      gold,
      "center",
      "Cinzel",
      1.6,
    );
  }
}
function menuButton(x, y, w, text, fn, active = false) {
  const hover = region(
    x - w / 2,
    y - (touch ? 42 : 33),
    w,
    touch ? 84 : 66,
    fn,
  );
  box(
    x - w / 2,
    y - (touch ? 36 : 30),
    w,
    touch ? 72 : 60,
    hover || active ? "#862219" : "#101e21",
    hover || active ? "#ffe4a6" : "#ac9360",
    2,
    5,
  );
  label(text, x, y + 2, touch ? 27 : 24);
  gem(x - w / 2, y, 5, gold);
  gem(x + w / 2, y, 5, gold);
}
function menu() {
  const mid = W / 2,
    y = H / 2,
    paused = mode === "pause",
    gift = mode === "bless",
    won = mode === "won";
  box(0, 0, W, H, "#020811c9");
  let top = y - (tall ? (gift ? 497 : 324) : 300);
  label("F O X F I R E   ✦   N I N E   D U E L S", mid, top, 19, gold);
  label(
    paused
      ? "Duel paused"
      : gift
        ? "Choose a blessing"
        : won
          ? "Nine spirits freed"
          : "Spirit fallen",
    mid,
    top + 75,
    tall ? 54 : 56,
  );
  if (gift) {
    label(
      "Duel " +
        run.won +
        " won     •     " +
        run.hp +
        " / " +
        run.cap +
        " hearts     •     " +
        run.coins +
        " gold",
      mid,
      top + 138,
      27,
      gold,
      "center",
      "Garamond",
    );
    const w = tall ? 747 : 336,
      h = tall ? 190 : 285;
    options.forEach(([name, desc, key], i) => {
      const x = mid + (tall ? 0 : (i - 1) * (w + 27)),
        Y = top + (tall ? 290 + i * 215 : 332);
      const hover = region(x - w / 2, Y - h / 2, w, h, () => choose(i));
      const hot = hover || (!aim && choice === i);
      box(
        x - w / 2,
        Y - h / 2,
        w,
        h,
        shade(
          0,
          Y - h / 2,
          0,
          Y + h / 2,
          hot ? "#62332a" : "#203338",
          "#081114",
        ),
        hot ? cream : gold,
        hot ? 3 : 1.5,
        7,
      );
      box(
        x - w / 2 + 7,
        Y - h / 2 + 7,
        w - 14,
        h - 14,
        null,
        "#dfa3525c",
        1,
        4,
      );
      const col = ["fire", "thread", "life", "heal"].includes(key)
        ? "#ff7857"
        : ["ice", "winter", "charge", "slow", "focus"].includes(key)
          ? cyan
          : gold;
      const X = x - (tall ? 269 : 0),
        Z = Y - (tall ? 0 : 69);
      disc(X, Z, 43, "#0b171a", col, 2);
      if (["ice", "fire", "speed"].includes(key))
        knife(
          X + 27,
          Z - 27,
          -PI / 4,
          0.74,
          key === "fire" ? 2 : key === "ice" ? 1 : 0,
        );
      else if (["life", "heal"].includes(key)) heart(X, Z, true);
      else if (key === "gold") coin(X, Z, 1.6);
      else if (col === cyan) flame(X, Z + 4, 1.05);
      else tomoe(X, Z, 1, col);
      label(
        name,
        x + (tall ? 55 : 0),
        Y + (tall ? -39 : 6),
        tall ? 33 : 27,
        cream,
      );
      const lines = [""];
      for (const word of desc.split(" ")) {
        if (lines.at(-1).length + word.length > (tall ? 36 : 26))
          lines.push("");
        lines[lines.length - 1] += word + " ";
      }
      lines.forEach((line, l) =>
        label(
          line.trim(),
          x + (tall ? 55 : 0),
          Y + (tall ? 11 : 48) + l * (tall ? 32 : 27),
          tall ? 30 : 23,
          "#e9d8bc",
          "center",
          "Garamond",
        ),
      );
      label(i + 1, x - w / 2 + 33, Y - h / 2 + 33, 18, gold);
    });
    if (run.coins >= 20)
      menuButton(
        mid,
        top + (tall ? 929 : 550),
        345,
        "Reroll  ·  20 gold",
        rollAgain,
      );
    else label("Reroll costs 20 gold", mid, top + (tall ? 929 : 550), 23, gold);
  } else if (paused) {
    const lines = [
      duel.rule,
      "Break blue seals before the gold rage bar fills.",
      "Avoid lodged blades. Red guards deflect ordinary knives.",
      "1   Kunai     •     2   Frost slows     •     3   Ember pierces",
      touch || tall
        ? "Tap Foxfire when full to slow time."
        : "Space slows time when Foxfire is full.",
      touch || tall
        ? "Tap an incoming spirit to parry."
        : "Arrows track a seal. Enter throws or parries.",
    ];
    lines.forEach((s, i) =>
      label(
        s,
        mid,
        top + 143 + i * 39,
        27,
        i === 0 ? gold : cream,
        "center",
        "Garamond",
      ),
    );
    const names = blessings
      .filter((b) => perk(b[2]) && b[2] !== "heal")
      .map((b) => b[0] + (perk(b[2]) > 1 ? " ×" + perk(b[2]) : ""));
    for (let i = 0; i < names.length; i += 4)
      label(
        names.slice(i, i + 4).join("   •   "),
        mid,
        top + 391 + i * 7,
        21,
        cyan,
        "center",
        "Garamond",
      );
    menuButton(mid - 168, top + 485, 300, "Resume", pause, true);
    menuButton(mid + 168, top + 485, 300, "Model viewer", gallery);
    menuButton(
      mid - 168,
      top + 570,
      300,
      muted ? "Sound off" : "Sound on",
      mute,
    );
    menuButton(
      mid + 168,
      top + 570,
      300,
      reduced ? "Motion low" : "Motion full",
      () => (reduced = !reduced),
    );
  } else {
    tomoe(mid, top + 212, 2.3, won ? gold : red);
    label(run.won + " / 9 duels won", mid, top + 340, 41);
    label(
      run.hits +
        " seals broken   •   " +
        run.throws +
        " throws   •   Best " +
        record +
        "/9",
      mid,
      top + 401,
      27,
      gold,
      "center",
      "Garamond",
    );
    menuButton(mid, top + 525, 351, "New run", restart, true);
  }
}
function frame(stamp) {
  let dt = clamp((stamp - last) / 1000, 0, 0.07);
  last = stamp;
  buttons = [];
  update(dt);
  if (mode === "gallery") {
    if (!pressed && !reduced) yaw += dt * 0.297;
    stage.fit(canvas.width, canvas.height);
    stage.inspect(modelIndex, yaw, pitch, W / H);
    c.clearRect(0, 0, W, H);
    label(
      "MODEL   " + (modelIndex + 1) + "   /   8",
      W / 2,
      55 + safeTop,
      19,
      gold,
    );
    label(
      [
        "Rei, the Nine-Tailed Fox",
        ...Object.values(bossTypes).map((t) => t.name),
        ...blades.map((t) => t[0]),
      ][modelIndex],
      W / 2,
      101 + safeTop,
      38,
    );
    label(
      "Drag to rotate",
      W / 2,
      H - 133 - safeBottom,
      26,
      cream,
      "center",
      "Garamond",
    );
    menuButton(W / 2 - 256, H - 68 - safeBottom, 220, "Previous", () =>
      turn(-1),
    );
    menuButton(W / 2, H - 68 - safeBottom, 220, "Back", pause, true);
    menuButton(W / 2 + 256, H - 68 - safeBottom, 220, "Next", () => turn(1));
  } else {
    scene = layout();
    world();
    if (mode === "play") hud();
    else menu();
  }
  canvas.style.cursor = buttons.some((b) => inside(b, aim))
    ? "pointer"
    : mode === "play"
      ? "none"
      : "default";
  requestAnimationFrame(frame);
}
function restart() {
  music.volume = 0.29;
  newRun();
}
function rollAgain() {
  if (run.coins >= 20) {
    run.coins -= 20;
    roll();
  }
}
function inside(b, p) {
  return p && p.x >= b.x && p.y >= b.y && p.x <= b.x + b.w && p.y <= b.y + b.h;
}
function pointer(e) {
  keys = -1;
  aim = {
    x: (e.clientX * W) / canvas.clientWidth,
    y: (e.clientY * H) / canvas.clientHeight,
  };
}
canvas.onpointermove = (e) => {
  if (!e.isPrimary) return;
  if (mode === "gallery" && pressed && !pressed.button && aim) {
    yaw += ((e.clientX * W) / canvas.clientWidth - aim.x) * 0.009;
    pitch = clamp(
      pitch + ((e.clientY * H) / canvas.clientHeight - aim.y) * 0.008,
      -1.45,
      1.45,
    );
  }
  pointer(e);
};
canvas.onpointerdown = (e) => {
  if (!ready || !e.isPrimary || e.button !== 0) return;
  if (!["pause", "gallery"].includes(mode)) soundOn();
  pointer(e);
  canvas.setPointerCapture(e.pointerId);
  pressed = {
    mode,
    button: buttons.find((b) => b.screen === mode && inside(b, aim)),
  };
};
canvas.onpointerup = (e) => {
  if (!e.isPrimary || !pressed) return;
  pointer(e);
  const p = pressed;
  pressed = null;
  if (p.mode !== mode) return;
  if (p.button) {
    if (inside(p.button, aim)) p.button.action();
  } else if (mode === "play") fire(aim);
  if (e.pointerType === "touch") aim = null;
};
canvas.onpointercancel = () => {
  pressed = aim = null;
};
canvas.onlostpointercapture = () => {
  pressed = null;
};
canvas.onpointerleave = () => {
  if (!pressed) aim = null;
};
canvas.oncontextmenu = (e) => e.preventDefault();
window.onkeydown = (e) => {
  if (!ready || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const key = e.key.toLowerCase(),
    idx = Number(key) - 1;
  if (
    !["escape", "p", "m", "1", "2", "3", "enter", " ", "r"].includes(key) &&
    !key.startsWith("arrow")
  )
    return;
  e.preventDefault();
  if (!["pause", "gallery"].includes(mode)) soundOn();
  if (key === "m") return mute();
  if (key === "escape" || key === "p") return pause();
  const dir = key === "arrowleft" || key === "arrowup" ? -1 : 1;
  if (mode === "play") {
    if (idx >= 0 && idx < 3) select(idx);
    if (key === " ") spirit();
    if (key.startsWith("arrow")) {
      if (duel.dead) return;
      do {
        keys = (keys + dir + duel.n) % duel.n;
      } while (duel.targets[keys].broken);
      aim = null;
    }
    if (key === "enter") fire(duel.bolt ? boltPoint(duel.bolt.f) : cursor());
  } else if (mode === "gallery") {
    if (key.startsWith("arrow")) turn(dir);
    else if (key === "enter") pause();
  } else if (mode === "bless") {
    if (key.startsWith("arrow")) {
      choice = (choice + dir + 3) % 3;
      aim = null;
    }
    if (key === "enter") choose(choice);
    if (idx >= 0 && idx < 3) choose(idx);
    if (key === "r") rollAgain();
  } else if (key === "enter") {
    if (mode === "pause") pause();
    else restart();
  }
};
window.addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (mode === "play" && duel.active) pause();
    music.pause();
    pressed = null;
    aim = null;
  }
});
let last;
resize();
Promise.all([
  document.fonts.load("24px Cinzel"),
  document.fonts.load("24px Garamond"),
])
  .then(() => {
    stage = createShrine(document.getElementById("stage"));
    newRun();
    document.getElementById("boot").remove();
    ready = true;
    last = performance.now();
    requestAnimationFrame(frame);
  })
  .catch((err) => {
    console.error(err);
    document.getElementById("boot").innerText =
      "A WebGL 2 browser is required. Enable hardware acceleration and reload.";
  });
