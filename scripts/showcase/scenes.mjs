// The moving scenes. Each is made by a function that returns draw(ctx, ms, u): a picture of the scene at that time on
// a 960 x 540 stage (the caller scales the stage by the whole number u; `u` is passed for the few things drawn finer
// than the stage, the voxel dolls). Frames are asked for in order, so a scene may keep state between them.
import { A, BG, DIM, HOT, INK, LINE, PANEL, WHITE, canvas, identity, portrait, restOf, stream, text } from './kit.mjs';

const W = 960, H = 540;
const clear = (ctx) => { ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); };
const jobs = () => Object.keys(A.SPACE_CONFIG.jobs);

/** A living face that starts at rest at stage time `from`. */
function living(seed, o = {}, params = {}) {
  const id = identity(seed, o);
  return { id, face: new A.LivingFace({ ...A.portraitParamsOf(id), ...params }), t0: restOf(id.seed) };
}

// ---- a wall of faces: they roll, settle, and come alive ----
function wall() {
  const S = 2, T = 64 * S, gap = 8, cols = 7, rows = 4, x0 = 8, y0 = 2, rnd = stream(7), js = jobs();
  const LINE1 = 'HELLO THERE PILOT. READY TO FLY?';
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const flips = [];
    let t = rnd() * 120;
    const stop = 1500 + ((i * 37) % 28) * 32;
    for (let k = 0; t < stop; k++) { flips.push([t, 5000 + i * 131 + k * 17]); t += 70 + k * (14 + rnd() * 10); }
    const seed = 101 + i * 7919, o = i % 3 ? { job: js[(i * 2) % js.length] } : {};
    cells.push({ flips, settle: t, live: null, seed, o });
  }
  const still = new Map();
  const roll = (seed) => { if (!still.has(seed)) still.set(seed, portrait(seed)); return still.get(seed); };
  return (ctx, ms) => {
    clear(ctx);
    cells.forEach((c, i) => {
      const x = x0 + (i % cols) * (T + gap), y = y0 + Math.floor(i / cols) * (T + gap);
      if (ms < c.settle) {
        let seed = c.flips[0][1];
        for (const [t, s] of c.flips) if (t <= ms) seed = s;
        ctx.drawImage(roll(seed), x, y, T, T);
        return;
      }
      c.live ??= living(c.seed, c.o);
      const t = ms - c.settle, cue = {};
      if (i === 9) { const shown = Math.floor(((ms - 2900) / 1000) * 14); if (shown > 0 && shown <= LINE1.length + 4) { cue.talking = true; cue.open = A.mouthAt(LINE1, Math.min(shown, LINE1.length)); } }
      if (i === 4 && ms > 3300 && ms < 4200) { cue.wink = true; cue.mouth = 'smile'; cue.brows = 'one_raised'; }
      if (i === 17 && ms > 3800) { cue.dmg = 2; cue.hitAt = c.live.t0 + 3800 - c.settle; }
      if (i === 12 && ms > 4300 && ms < 5300) cue.look = { x: -1, y: 0 };
      if (i === 22 && ms > 3000 && ms < 4000) cue.look = { x: 0, y: 1 };
      if (i === 1 && ms > 4600 && ms < 5600) { cue.mouth = 'smile'; cue.brows = 'raised'; }
      if (i === 26 && ms > 5200) { cue.dmg = 1; cue.hitAt = c.live.t0 + 5200 - c.settle; }
      ctx.drawImage(c.live.face.at(c.live.t0 + t, cue), x, y, T, T);
    });
  };
}

// ---- three big faces: one talks, one plays, one takes hits ----
function alive({ labels }) {
  const S = 5, T = 64 * S, gap = 0, x0 = 0, y0 = 110;
  const cast = [living(2024, { job: 'pilot' }, { backgroundType: 'cockpit4' }), living(777, {}), living(5150, { job: 'trader' })];
  const lines = ['HELLO THERE PILOT.', 'READY TO FLY?'];
  return (ctx, ms) => {
    clear(ctx);
    cast.forEach((c, i) => {
      const cue = {}, x = x0 + i * (T + gap);
      let say = '';
      if (i === 0) {
        const n = ms < 2400 ? 0 : 1, line = lines[n], shown = Math.floor(((ms - (n ? 2500 : 300)) / 1000) * 13);
        if (shown > 0) { say = line.slice(0, shown); if (shown <= line.length + 2) { cue.talking = true; cue.open = A.mouthAt(line, Math.min(shown, line.length)); } }
      }
      if (i === 1) {
        if (ms > 500 && ms < 1300) cue.look = { x: -1, y: 0 };
        if (ms > 1600 && ms < 2500) { cue.wink = true; cue.mouth = 'smile'; cue.brows = 'one_raised'; }
        if (ms > 2900 && ms < 3700) { cue.brows = 'raised'; cue.mouth = 'smile'; }
        if (ms > 4000 && ms < 4700) cue.look = { x: 0, y: 1 };
        if (ms > 5000) cue.look = { x: 1, y: 0 };
      }
      if (i === 2) { const hits = [900, 2100, 3300].filter((t) => ms >= t); cue.dmg = hits.length; if (hits.length) cue.hitAt = c.t0 + hits.at(-1); }
      ctx.drawImage(c.face.at(c.t0 + ms, cue), x, y0, T, T);
      if (labels) {
        text(ctx, ['lip sync from text', 'wink, glance, smile', 'flinch and damage'][i], x + T / 2, y0 + T + 24, 3, INK, 'center');
        if (say) text(ctx, say, x + T / 2, y0 - 52, 3, WHITE, 'center');
      }
    });
  };
}

// ---- one person, one part changed at a time ----
function parts({ labels, seconds }) {
  const base = { seed: 4242, o: { gender: 'female', headwear: 'none', accessories: [], facialHair: 'none' } };
  const ways = A.COLORWAY_KEYS.filter((k) => !k.startsWith('faction_'));
  const sets = [
    ['hair', ['bob', 'afro', 'long_wavy', 'mohawk', 'locs', 'space_buns', 'pompadour', 'braids', 'pixie'].map((v) => [v, { hairStyle: v }, {}])],
    ['hair colour', ['auburn', 'blonde', 'cyan', 'pink', 'black'].map((v) => [v, { hairStyle: 'long_wavy', hairColor: v }, {}])],
    ['hat', ['beret', 'cowboy', 'pilot_cap', 'turban', 'top_hat', 'hijab', 'goggles_up'].map((v) => [v, { headwear: v }, {}])],
    ['skin', ['pale', 'olive', 'tan', 'brown', 'deep'].map((v) => [v, { skinTone: v, hairStyle: 'coils' }, {}])],
    ['clothes', ['flightsuit', 'coat', 'armor', 'hoodie', 'vacsuit', 'poncho'].map((v, i) => [v, { clothing: v, clothingColor: ways[(i * 3) % ways.length], hairStyle: 'bun' }, {}])],
    ['backdrop', ['cockpit1', 'cantina', 'nebula', 'dust', 'car', 'freeport', 'cockpit5', 'nightcity'].map((v) => [(A.SPACE_CONFIG.sceneLabels ?? {})[v] ?? v, { hairStyle: 'bob' }, { backgroundType: v }])],
  ];
  const steps = sets.flatMap(([set, list], s) => list.map(([label, o, p], n) => ({ set, s, n, label, pic: portrait(base.seed, { ...base.o, ...o }, p) })));
  const each = (seconds * 1000) / steps.length, S = 6, T = 64 * S, x = (W - T) / 2, y = labels ? 12 : 38;
  return (ctx, ms) => {
    clear(ctx);
    const k = Math.min(steps.length - 1, Math.floor(ms / each)), st = steps[k];
    ctx.drawImage(st.pic, x, y, T, T);
    // the row of choices for this part, the one worn marked
    const row = steps.filter((q) => q.s === st.s), tile = 64, gap = 8, rx = (W - row.length * tile - (row.length - 1) * gap) / 2, ry = y + T + (labels ? 52 : 16);
    row.forEach((q, i) => {
      const tx = rx + i * (tile + gap);
      if (q === st) { ctx.fillStyle = HOT; ctx.fillRect(tx - 3, ry - 3, tile + 6, tile + 6); }
      ctx.drawImage(q.pic, tx, ry, tile, tile);
    });
    if (labels) { text(ctx, `${st.set}: ${st.label}`, W / 2, y + T + 14, 3, WHITE, 'center'); }
  };
}

// ---- one seed, every size: portrait, body, doll, crowd doll, voxels ----
function sizes({ labels, seconds }) {
  const { Doll, VoxelDoll: V } = A, g = new A.AvatarWalkerGenerator();
  const cast = [[808, { job: 'pilot' }], [101, { job: 'pirate' }], [2024, { job: 'miner' }], [4242, {}]].map(([seed, o]) => {
    const l = living(seed, o), look = Doll.dollLook(l.id);
    return { ...l, stride: g.generateStride(A.walkerAppearanceOf(l.id)), look, body: V.voxelBody(look) };
  });
  const each = (seconds * 1000) / cast.length, floor = labels ? 440 : 460;
  return (ctx, ms, u) => {
    clear(ctx);
    ctx.fillStyle = LINE; ctx.fillRect(24, floor, W - 48, 2);
    const c = cast[Math.min(cast.length - 1, Math.floor(ms / each))], walked = ms / 190;
    const cue = { facing: 'right', moving: true, dirX: 1, walked };
    ctx.drawImage(c.face.at(c.t0 + ms, {}), 32, floor - 320, 320, 320);
    ctx.drawImage(c.stride[Math.floor(ms / 100) % c.stride.length], 470 - 108, floor - 28 * 9, 24 * 9, 28 * 9);
    Doll.drawDoll(ctx, null, c.look, Doll.dollPoseAt(c.id.seed, ms, cue), 640 - 60, floor - (Doll.SOLES_ROW + 1) * 12, 12);
    Doll.drawCrowd(ctx, c.look, Doll.dollPoseAt(c.id.seed, ms, cue), 745 - 72, floor - (Doll.CROWD_GROUND + 1) * 12, 12);
    const sprite = V.voxelSprite(c.body, V.voxelPoseAt(c.body, c.id.seed, ms, { moving: true, strides: ms / 2660 }), { yaw: Math.PI / 2 - ms / 900, scale: 7 * u });
    ctx.drawImage(V.voxelCanvas(sprite), 860 - sprite.ox / u, floor - sprite.oy / u, sprite.w / u, sprite.h / u);
    if (labels) {
      [['64 x 64 portrait', 192], ['24 x 28 body', 470], ['6 x 16 doll', 640], ['3 x 8', 745], ['voxels', 860]].forEach(([l, x]) => text(ctx, l, x, floor + 22, 3, INK, 'center'));
      text(ctx, `seed ${c.id.seed}: one person, five sizes`, W / 2, 40, 4, HOT, 'center');
    }
  };
}

// ---- the doll shot apart, pixel by pixel ----
function shot() {
  const { Doll, DollWounds } = A, S = 12, floor = 460, rnd = stream(99), js = jobs();
  const dolls = [0, 1, 2, 3, 4].map((i) => {
    const id = identity(808 + i * 707, i % 2 ? { job: js[(i * 3) % js.length] } : {});
    return { id, look: Doll.dollLook(id), body: Doll.fresh(), x: 80 + i * 170, facing: i === 2 ? 'front' : 'left', hitAt: null, walked: 0, dead: false };
  });
  // the shots: a time, a doll, a row of its body; they come from the left
  const shots = [];
  // each doll has a part the fire finds most: legs (it crawls on), the middle or the head (it falls)
  const zones = [[11, 15], [7, 9], [6, 10], [0, 4], [11, 15]];
  for (let t = 800, n = 0; n < 110; n++, t += 30 + rnd() * 60) {
    const d = Math.floor(rnd() * 5), [lo, hi] = zones[d];
    shots.push({ t, d, row: rnd() < 0.8 ? lo + Math.floor(rnd() * (hi - lo + 1)) : Math.floor(rnd() * 16), amount: 1 + Math.floor(rnd() * 2) });
  }
  const pieces = [], sprays = [], tracers = [];
  let sim = 0, next = 0;
  const originY = () => floor - (Doll.SOLES_ROW + 1) * S;
  const drop = (d, fallen, vx) => {
    for (const p of DollWounds.fallenPieces(d.body, fallen, d.look, d.facing)) {
      const maxY = Math.max(...p.pixels.map((q) => q.y));
      pieces.push({ pixels: p.pixels, x: d.x + Doll.MARGIN * S, y: originY() + Doll.MARGIN * S, vx: vx * (0.3 + rnd() * 0.9), vy: -1.5 - rnd() * 2.5, maxY, rest: false });
    }
  };
  const step = (now) => {
    while (next < shots.length && shots[next].t <= now) {
      const s = shots[next++], d = dolls[s.d];
      if (d.dead) continue;
      let cell = -1;
      for (let x = 0; x < Doll.WIDTH && cell < 0; x++) { const c = Doll.cellAt(x, Math.min(15, s.row)); if (d.body[c]) cell = c; }
      const y = originY() + (Doll.MARGIN + Math.min(15, s.row)) * S + S / 2;
      tracers.push({ x: d.x - 120, y, to: cell < 0 ? W + 40 : d.x + Doll.MARGIN * S, life: 5 });
      if (cell < 0) continue;
      const out = DollWounds.shoot(d.body, cell, 1, 0, s.amount, 2.5, rnd);
      for (const c of out.gone) for (let k = 0; k < 3; k++) sprays.push({ x: d.x + (Doll.MARGIN + (c % Doll.WIDTH)) * S, y: originY() + (Doll.MARGIN + Math.floor(c / Doll.WIDTH)) * S, vx: 1.5 + rnd() * 4, vy: -3 * rnd() + 0.5, life: 26 + rnd() * 20 });
      if (out.fallen.length) drop(d, out.fallen, 2);
      if (DollWounds.condition(d.body).fatal) { const rest = Doll.living(d.body); for (const c of rest) d.body[c] = 0; drop(d, rest, 1); d.dead = true; }
    }
    for (const p of pieces) if (!p.rest) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; if (p.vy > 0 && p.y + (p.maxY + 1) * S >= floor) { p.y = floor - (p.maxY + 1) * S; p.rest = true; } }
    for (const q of sprays) { q.vy += 0.3; q.x += q.vx; q.y += q.vy; q.life--; if (q.y > floor - 6) { q.y = floor - 6; q.vx = 0; q.vy = 0; } }
    for (const tr of tracers) tr.life--;
    for (const d of dolls) if (!d.dead && DollWounds.condition(d.body).legs === 2) d.walked += 0.008;
  };
  return (ctx, ms) => {
    while (sim <= ms) { step(sim); sim += 1000 / 60; }
    clear(ctx);
    ctx.fillStyle = PANEL; ctx.fillRect(0, floor, W, H - floor);
    ctx.fillStyle = LINE; ctx.fillRect(0, floor, W, 2);
    for (const q of sprays) if (q.life > 0 || q.vy === 0) { ctx.fillStyle = '#b0202a'; ctx.fillRect(Math.round(q.x / 6) * 6, Math.round(q.y / 6) * 6, 6, 6); }
    for (const p of pieces) for (const q of p.pixels) { ctx.fillStyle = q.colour; ctx.fillRect(Math.round(p.x / S) * S + q.x * S, Math.round(p.y / S) * S + q.y * S, S, S); }
    for (const d of dolls) {
      if (d.dead) continue;
      const crawl = DollWounds.condition(d.body).legs === 2;
      const pose = Doll.dollPoseAt(d.id.seed, ms, { facing: crawl ? 'right' : d.facing, crawl, moving: crawl, dirX: 1, walked: d.walked });
      Doll.drawDoll(ctx, d.body, d.look, pose, d.x + (crawl ? Math.round(d.walked * 6) * S : 0), originY(), S);
    }
    for (const tr of tracers) if (tr.life > 0) { const k = 1 - tr.life / 5, x = tr.x + (tr.to - tr.x) * k; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(Math.round(x) - 42, Math.round(tr.y / 6) * 6, 42, 6); }
  };
}

// ---- the voxel crew: the same dolls as jointed bodies, turning, at work ----
function voxel({ labels, seconds }) {
  const { Doll, VoxelDoll: V } = A, js = jobs(), floor = labels ? 420 : 440;
  const acts = [['walk', { moving: true }], ['climb', { work: 'climb', moving: true }], ['weld', { work: 'weld' }], ['carry', { work: 'carry', moving: true }], ['kneel', { work: 'kneel' }], ['reach', { work: 'reach' }]];
  const crew = acts.map(([label, cue], i) => { const id = identity(303 + i * 505, { job: js[(i * 2 + 1) % js.length] }); return { label, cue, id, body: V.voxelBody(Doll.dollLook(id)), x: 105 + i * 150 }; });
  return (ctx, ms, u) => {
    clear(ctx);
    const k = Math.max(0, Math.min(1, (ms / 1000 - seconds * 0.45) / (seconds * 0.25))), tilt = 0.55 * k * k * (3 - 2 * k);
    crew.forEach((c, i) => {
      if (!i) { ctx.fillStyle = LINE; ctx.fillRect(24, floor, W - 48, 2); }
      const pose = V.voxelPoseAt(c.body, c.id.seed, ms + i * 400, { ...c.cue, walked: ms / 210, strides: c.cue.work === 'climb' ? undefined : ms / 1500 });
      V.setBlink(c.body, pose.blink);
      const sprite = V.voxelSprite(c.body, pose, { yaw: Math.PI / 2 - ms / 1100 - i * 0.5, tilt, scale: 7 * u });
      ctx.drawImage(V.voxelCanvas(sprite), c.x - sprite.ox / u, floor - sprite.oy / u, sprite.w / u, sprite.h / u);
      if (labels) text(ctx, c.label, c.x, floor + 50, 3, INK, 'center');
    });
  };
}

// ---- a street of crowd dolls, 3 x 8 pixels each ----
function crowd() {
  const { Doll, HeldItem } = A, S = 8, rnd = stream(5), lanes = [96, 204, 312, 420, 528];
  const people = [];
  lanes.forEach((y, l) => { for (let i = 0; i < 16; i++) people.push({ look: Doll.dollLook(identity(1000 + l * 100 + i * 13)), seed: 1000 + l * 100 + i, y, dir: l % 2 ? -1 : 1, x: rnd() * (W + 80), speed: 34 + rnd() * 30, armed: rnd() < 0.15, crawl: false }); });
  return (ctx, ms) => {
    clear(ctx);
    for (const y of lanes) { ctx.fillStyle = PANEL; ctx.fillRect(0, y - 4, W, 16); }
    for (const p of people) {
      const speed = p.crawl ? p.speed / 4 : p.speed, gone = (speed * ms) / 1000, span = W + 80;
      const x = Math.round((((p.x + p.dir * gone) % span) + span) % span - 60), facing = p.dir > 0 ? 'right' : 'left';
      const pose = Doll.dollPoseAt(p.seed, ms, { facing, moving: true, dirX: p.dir, walked: gone / (S * 2) });
      const top = p.y - (Doll.CROWD_GROUND + 1) * S;
      if (p.crawl) { Doll.drawCrowd(ctx, p.look, pose, x, top, S, { crawl: true, phase: Math.floor(gone / 6) % 4 }); continue; }
      Doll.drawCrowd(ctx, p.look, pose, x, top, S);
      if (p.armed) { const at = Doll.crowdGripOf(pose); HeldItem.drawHeld(ctx, HeldItem.TINY_BLASTER, p.dir > 0 ? 0 : 8, x + at.x * S, top + at.y * S, S); }
    }
  };
}

export const SCENES = { wall, alive, parts, sizes, shot, voxel, crowd };
