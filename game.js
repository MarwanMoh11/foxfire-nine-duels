"use strict";
const canvas = document.getElementById("game"),
  ctx = canvas.getContext("2d");
const TAU = Math.PI * 2,
  { sin, cos, hypot, atan2, min, max, abs, random, PI } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const touch =
  navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches;
let safeTop = 0,
  safeBottom = 0,
  safeEdge = 0;
let stage,
  modelIndex = 0,
  yaw = -0.56,
  pitch = 0.082;
const bossTypes = {
  oni: {
    name: "Guren, the Ash Oni",
    cy: 0.662,
    r: 0.277,
    rule: "Strike the blue beads on Guren’s necklace.",
  },
  crow: {
    name: "Kuro, the Raven Lord",
    cy: 0.678,
    r: 0.265,
    rule: "Strike the flight feathers. Ember pierces guards.",
  },
  moth: {
    name: "Aya, the Moon Moth",
    cy: 0.66,
    r: 0.276,
    rule: "Follow the eyespots as her wings fold.",
  },
  wyrm: {
    name: "Sui, the Tide Dragon",
    cy: 0.657,
    r: 0.27,
    rule: "Follow the glowing scales along Sui’s spine.",
  },
};
const blades = [
  ["Kunai", "Fast, unlimited throws.", "#f9e6bd"],
  ["Frost Fang", "Slows the enemy on a hit.", "#6affff"],
  ["Ember", "Pierces guards and breaks two seals.", "#ff7843"],
];
const blessings = [
  ["Snowfall", "Carry one more Frost Fang into each duel.", "ice", 2],
  ["Twin Suns", "Carry an extra Ember into each duel.", "fire", 2],
  ["Still Water", "Slow enemy attacks and rotation by 12%.", "slow", 2],
  ["True Sight", "Widen the strike zone of each seal by 15%.", "reach", 3],
  ["Hollow Bell", "Block the first wound of each duel.", "ward", 1],
  ["Golden Rain", "Earn twice as much gold from each seal.", "gold", 1],
  ["Wild Spirit", "Gain 10 extra Foxfire per seal.", "charge", 2],
  [
    "Long Winter",
    "Frost Fang slows the enemy for 2 extra seconds.",
    "winter",
    2,
  ],
  ["Swift Wind", "All knives fly 30% faster.", "speed", 2],
  ["Moon Well", "Restore three hearts now.", "heal", Infinity],
  ["Nine Lives", "Add one heart and restore two.", "life", 3],
  [
    "Red Thread",
    "Each third consecutive hit breaks another seal.",
    "thread",
    1,
  ],
  ["Deep Focus", "Foxfire lasts 2 seconds longer.", "focus", 2],
];
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let W,
  H,
  tall,
  ratio,
  scene,
  run,
  duel,
  mode,
  options,
  choice,
  shot,
  buffer,
  keys,
  clock = 0,
  uiTime = 0,
  aim = null,
  pressed = null,
  buttons = [],
  particles = [],
  notice,
  damage = 0,
  kick = 0,
  flash = 0,
  hitStop = 0,
  throwTime = 0,
  muted = false,
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches,
  record = 0,
  ready = false;
try {
  record = Number(localStorage.foxRecord) || 0;
  muted = localStorage.foxMute === "1";
} catch {}
const music = new Audio("assets/moon.mp3");
music.loop = true;
music.volume = 0.29;
let ac, noise;
function soundOn() {
  if (muted) return;
  if (music.paused && !["gallery", "pause"].includes(mode))
    music.play().catch(() => {});
  if (!window.AudioContext) return;
  if (!ac) {
    ac = new AudioContext();
    noise = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume();
}
function tone(a, b, time, level, kind = "sine", delay = 0) {
  if (!ac || muted) return;
  const start = ac.currentTime + delay,
    g = ac.createGain(),
    isNoise = kind === "noise";
  const src = isNoise ? ac.createBufferSource() : ac.createOscillator();
  let out = src;
  if (isNoise) {
    src.buffer = noise;
    out = ac.createBiquadFilter();
    out.type = "bandpass";
    src.connect(out);
  } else src.type = kind;
  out.frequency.setValueAtTime(a, start);
  out.frequency.exponentialRampToValueAtTime(b, start + time);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(level, start + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, start + time);
  out.connect(g);
  g.connect(ac.destination);
  src.start(start);
  src.stop(start + time);
}
function chime() {
  tone(840, 825, 0.28, 0.08);
  tone(1680, 1650, 0.34, 0.03);
}
function mute() {
  muted = !muted;
  if (muted) music.pause();
  else {
    soundOn();
    chime();
  }
  try {
    localStorage.foxMute = muted ? "1" : "0";
  } catch {}
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  ratio = min(
    touch ? 1.7 : 2,
    devicePixelRatio || 1,
    (touch ? 1620 : 2400) / max(w, h),
  );
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  tall = w / h < 1.09;
  W = tall ? 900 : clamp((900 * w) / h, 1250, 1960);
  H = tall ? clamp((900 * h) / w, 1200, 1950) : 900;
  const css = getComputedStyle(document.body);
  safeTop = ((parseFloat(css.getPropertyValue("--top")) || 0) * H) / h;
  safeBottom = ((parseFloat(css.getPropertyValue("--bottom")) || 0) * H) / h;
  safeEdge = max(
    0,
    ((parseFloat(css.paddingLeft) || 0) * W) / w - 15,
  );
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  aim = null;
  pressed = null;
}
function newRun() {
  const early = shuffle(["crow", "wyrm", "moth"]),
    late = shuffle(["oni", "moth", "crow", "wyrm"]);
  if (early.at(-1) === late[0]) [late[0], late[1]] = [late[1], late[0]];
  if (late.at(-1) === "oni") [late[2], late[3]] = [late[3], late[2]];
  run = {
    path: ["oni", ...early, ...late, "oni"],
    hp: 5,
    cap: 5,
    coins: 0,
    level: 0,
    spirit: 60,
    combo: 0,
    perks: {},
    hits: 0,
    throws: 0,
    won: 0,
  };
  startDuel();
}
const perk = (k) => run.perks[k] || 0;
function startDuel() {
  const lvl = run.level,
    id = run.path[lvl],
    n = [5, 5, 6, 6, 6, 7, 7, 8, 9][lvl];
  const boss = bossTypes[id],
    elite = lvl >= 4,
    final = lvl === 8;
  duel = {
    id,
    ...boss,
    n,
    elite,
    final,
    name: final ? "Guren, the Undying" : boss.name,
    rule: final ? "Watch for the curse moving through the beads." : boss.rule,
    angle: 0,
    t: 0,
    spin: Math.sign(random() - 0.5) || 1,
    blades: [Infinity, 2 + perk("ice"), 1 + perk("fire")],
    blade: 0,
    targets: Array.from({ length: n }, (_, i) => ({ i, broken: false })),
    ward: perk("ward"),
    attacks: 0,
    active: false,
    frost: 0,
    focus: 0,
    rage: 0,
    hit: 0,
    dead: 0,
    miss: 0,
    guard: id === "crow" || final || (elite && id === "wyrm"),
  };
  mode = "play";
  aim = null;
  pressed = null;
  shot = null;
  buffer = null;
  keys = -1;
  particles = [];
  notice = null;
  kick = damage = flash = hitStop = throwTime = 0;
  scene = layout();
}
function layout() {
  stage.fit(canvas.width, canvas.height);
  return stage.draw(
    duel,
    W,
    H,
    tall,
    clock,
    throwTime,
    shot,
    damage,
    reduced,
    aim,
  );
}
function point(s) {
  return {
    x: (s.screen.x - scene.cx) / scene.r,
    y: (s.screen.y - scene.cy) / scene.r,
  };
}
function guarded(x, y) {
  return duel.targets.some(
    (s) => s.guarded && hypot(point(s).x - x, point(s).y - y) < 0.41,
  );
}
function cursor() {
  if (keys >= 0) {
    const p = point(duel.targets[keys]);
    return { x: scene.cx + p.x * scene.r, y: scene.cy + p.y * scene.r };
  }
  return (
    aim || { x: tall ? W * 0.5 : W * 0.467, y: tall ? H * 0.571 : H * 0.497 }
  );
}
function message(text, color = "#ffebbd", span = 1.25) {
  notice = { text, color, left: span };
}
function burst(x, y, color, count = 24) {
  for (let i = 0; i < count; i++) {
    const a = random() * TAU,
      v = 80 + random() * 510,
      l = 0.25 + random() * 0.52;
    particles.push({
      x,
      y,
      color,
      dx: v * cos(a),
      dy: v * sin(a),
      life: l,
      l,
      w: 1 + random() * 3,
    });
  }
}
function select(i) {
  if (!duel.blades[i]) {
    message("Refills next duel");
    return;
  }
  duel.blade = i;
  message(blades[i][1], blades[i][2], 2.1);
  tone(470, 840, 0.12, 0.07);
}
function spirit() {
  if (duel.focus > 0) return;
  if (run.spirit < 100) {
    message("Break seals to charge Foxfire");
    return;
  }
  run.spirit = 0;
  duel.focus = 4 + 2 * perk("focus");
  tone(180, 790, 0.6, 0.18);
  message("Foxfire  •  Time slowed", "#86fffc");
  burst(scene.sx, scene.sy, "#50ffff", 42);
}
function fire(p) {
  if (mode !== "play" || duel.dead) return;
  if (shot) {
    buffer = { ...p };
    return;
  }
  const d = duel,
    b = d.blade;

  d.active = true;
  run.throws++;
  notice = null;
  if (d.bolt) {
    const q = boltPoint(d.bolt.f);
    if (hypot(p.x - q.x, p.y - q.y) < (tall ? 104 : 77)) {
      burst(q.x, q.y, cyan, 46);
      d.bolt = null;
      d.rage = 0;
      d.hit = 0.18;
      chime();
      message("Parried  •  +10 gold", cyan);
      run.coins += 10;
      throwTime = 0.24;
      return;
    }
  }
  // Only assist a tap close to a visible target. Picking the nearest also preserves blade clashes.
  if (touch) {
    const distance = (s) => hypot(s.screen.x - p.x, s.screen.y - p.y);
    const near = [...d.targets].sort((a, b) => distance(a) - distance(b))[0];
    if (distance(near) < max(scene.r * 0.47, (21 * W) / canvas.clientWidth))
      p = { ...near.screen };
  }
  const dx = p.x - scene.sx,
    dy = p.y - scene.sy;
  if (--d.blades[b] === 0) d.blade = 0;
  const shotGuard = d.targets.find(
    (s) =>
      !s.broken &&
      !s.guarded &&
      hypot(s.screen.x - p.x, s.screen.y - p.y) < scene.r * 0.38,
  )?.i;
  shot = {
    x: p.x,
    y: p.y,
    shotGuard,
    fromX: scene.sx,
    fromY: scene.sy,
    angle: atan2(dy, dx),
    b,
    f: 0,
    duration:
      clamp(hypot(dx, dy) / 4900, 0.09, 0.19) / (1 + perk("speed") * 0.3),
  };
  throwTime = 0.24;
  tone(6000, 480, 0.19, 0.24, "noise");
  tone(1080, 180, 0.105, 0.035, "triangle");
}
function wound(reason) {
  const d = duel;
  run.combo = 0;
  d.rage = 0;
  d.bolt = null;
  d.counter = false;
  if (d.ward) {
    d.ward = 0;
    message("Hollow Bell  •  Blocked");
    chime();
    return;
  }
  damage = 0.59;
  kick = 12;
  run.hp--;
  message(reason + "  −1", "#ff9479");
  tone(148, 33, 0.49, 0.48);
  tone(1000, 81, 0.32, 0.45, "noise");
  if (run.hp <= 0) end(false);
}
function breakSeal(s, b) {
  const d = duel,
    p = point(s);
  s.broken = true;
  s.b = b;
  run.hits++;
  run.coins += perk("gold") ? 10 : 5;
  run.spirit = min(100, run.spirit + 10 + 10 * perk("charge"));
  burst(scene.cx + scene.r * p.x, scene.cy + scene.r * p.y, blades[b][2]);
  burst(scene.cx + scene.r * p.x, scene.cy + scene.r * p.y, "#52fff7", 15);
  if (d.targets.filter((t) => t.broken).length === 2 && !d.bolt) {
    d.rage = 0.73;
    d.counter = true;
    tone(117, 55, 0.43, 0.31);
  }
  d.hit = 0.18;
  kick = 5;
}
function resolve() {
  const d = duel,
    { x, y, b, shotGuard } = shot;
  shot = null;
  const u = (x - scene.cx) / scene.r,
    v = (y - scene.cy) / scene.r;
  const dist = (s) => {
    const p = point(s);
    return hypot(p.x - u, p.y - v);
  };
  const sorted = d.targets
    .filter((s) => !s.broken)
    .sort((a, b) => dist(a) - dist(b));
  const blocked = b !== 2 && sorted[0].guarded && !(shotGuard === sorted[0].i),
    collision = d.targets.some((s) => s.broken && dist(s) < 0.3);
  const hit =
    dist(sorted[0]) <
    (0.413 + (b === 2 ? 0.083 : 0)) * (1 + perk("reach") * 0.15);
  if (b === 1 && hit && !blocked) d.frost = 2.8 + 2 * perk("winter");
  if (hit && !blocked) {
    run.combo++;
    breakSeal(sorted[0], b);
    if ((b === 2 || (perk("thread") && run.combo % 3 === 0)) && sorted[1])
      breakSeal(sorted[1], b);
    tone(195, 54, 0.23, 0.28);
    tone(3000, 550, 0.22, 0.38, "noise");
    chime();
    if (d.targets.every((s) => s.broken)) {
      d.dead = 1.15;
      d.bolt = null;
      buffer = null;
      hitStop = 0.065;
      flash = 0.22;
      kick = 14;
      run.won++;
      burst(scene.cx, scene.cy, "#ffe3a0", 110);
      tone(124, 24, 0.85, 0.54);
      tone(2200, 72, 0.6, 0.36, "noise");
      if (run.won > record) {
        record = run.won;
        try {
          localStorage.foxRecord = record;
        } catch {}
      }
    } else if (run.spirit === 100 && d.focus <= 0)
      message("Foxfire ready", "#80ffff");
  } else {
    run.combo = 0;
    burst(x, y, "#ff893b", 12);
    tone(1460, 740, 0.2, 0.085, "triangle");
    tone(4600, 1200, 0.13, 0.19, "noise");
    if ((blocked && hit) || collision)
      wound(blocked && hit ? "Guarded" : "Blade clash");
    else {
      const stuck = stage.lodge(x / W, y / H, b);
      d.rage += 0.16;
      message(
        stuck ? "Armor  •  Rage rises" : "Miss  •  Rage rises",
        "#ffd196",
        0.79,
      );
    }
  }
  if (buffer) {
    const p = buffer;
    buffer = null;
    fire(p);
  }
}
function end(win) {
  mode = win ? "won" : "lost";
  choice = 0;
  pressed = shot = buffer = null;
  music.volume = 0.17;
}
function roll() {
  const pool = blessings.filter(
    (b) => perk(b[2]) < b[3] && (b[2] !== "heal" || run.hp < run.cap),
  );
  options = shuffle(pool.filter((b) => !options?.includes(b))).slice(0, 3);
  if (run.hp <= 2 && !options.some((b) => ["heal", "life"].includes(b[2])))
    options[2] = blessings[9];
  choice = 0;
  chime();
}
function choose(i) {
  const k = options[i][2];
  run.perks[k] = perk(k) + 1;
  if (k === "life") run.cap++;
  run.hp = min(run.cap, run.hp + (k === "life" ? 2 : k === "heal" ? 3 : 0));
  run.level++;
  chime();
  startDuel();
}
function gallery() {
  mode = "gallery";
  pressed = null;
  modelIndex = 0;
  yaw = -0.56;
  pitch = 0.082;
}
function turn(direction) {
  modelIndex = (modelIndex + direction + 8) % 8;
  yaw = -0.56;
  pitch = 0.082;
}
function pause() {
  if (mode === "gallery") {
    mode = "pause";
    return;
  }
  if (mode === "pause") {
    mode = "play";
    music.volume = 0.29;
    soundOn();
  } else if (mode === "play" && !duel.dead) {
    mode = "pause";
    music.pause();
    pressed = buffer = null;
    choice = 0;
  }
}
function update(dt) {
  uiTime += dt;
  if (mode !== "play") return;
  clock += dt;
  for (const p of particles) {
    p.life -= dt;
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.dy += 410 * dt;
  }
  particles = particles.filter((p) => p.life > 0);
  kick *= Math.exp(-dt * 16);
  flash = max(0, flash - dt);
  damage = max(0, damage - dt);
  throwTime = max(0, throwTime - dt);
  if (notice) notice.left -= dt;
  if (hitStop > 0) {
    hitStop -= dt;
    return;
  }
  const d = duel;
  d.hit = max(0, d.hit - dt);
  if (d.dead) {
    d.dead -= dt;
    if (d.dead <= 0) {
      if (d.final) end(true);
      else {
        mode = "bless";
        options = null;
        roll();
      }
    }
    return;
  }
  d.focus = max(0, d.focus - dt);
  d.frost = max(0, d.frost - dt);
  const step =
    dt *
    (d.focus > 0 ? 0.18 : d.frost > 0 ? 0.35 : 1) *
    (1 - perk("slow") * 0.12);
  d.t += step;
  let speed = 0.54 + run.level * 0.073;
  if (d.id === "oni") speed += d.targets.filter((s) => s.broken).length * 0.061;
  if (d.id === "wyrm") speed *= 1.43 * cos(d.t * (d.elite ? 1.62 : 1.1));
  if (d.elite && d.id === "moth") speed *= 1 + sin(d.t * 2.1) * 0.64;
  d.angle += d.spin * step * speed;
  if (shot) {
    shot.f += dt / shot.duration;
    if (shot.f >= 1) resolve();
  }
  if (d.bolt && !d.dead && mode === "play") {
    d.bolt.f += step / (1.25 - 0.042 * run.level);
    if (d.bolt.f >= 1) {
      const q = boltPoint(1);
      burst(q.x, q.y, "#ff582e", 45);
      d.bolt = null;
      wound("Spirit strike");
    }
  } else if (d.active && !d.dead && mode === "play") {
    const prev = d.rage;
    d.rage += step / (d.counter ? 2.74 : 10 - run.level * 0.68);
    if (prev < 0.78 && d.rage >= 0.78) tone(107, 61, 0.39, 0.32);
    if (d.rage >= 1) {
      d.rage = 1;
      d.counter = false;
      cast();
    }
  }
}
