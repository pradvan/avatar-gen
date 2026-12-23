// The still pictures: one face per value, the crew, the looks, the bodies. Every one is wider than a README column,
// so they all show at one width, and every face is drawn at a whole-number scale.
import { A, BG, HOT, canvas, grid, identity, portrait, restOf, text } from './kit.mjs';

const plain = { backgroundType: 'gradient' };
const bare = { headwear: 'none', accessories: [], facialHair: 'none' };

export function stills(save) {
  const { Doll, DollWounds, HeldItem, VoxelDoll: V } = A;
  const jobs = Object.keys(A.SPACE_CONFIG.jobs), factions = Object.keys(A.SPACE_CONFIG.factions);

  // ---- a crew: eighteen seeds ----
  {
    // a mix on purpose: jobs, factions and plain seeds, so the sheet shows the range and not one corner of it
    const cells = [];
    for (let n = 0; n < 18; n++) {
      const o = n % 3 === 0 ? { factionArchetype: factions[(n / 3) % factions.length], job: jobs[(n * 5) % jobs.length] } : n % 3 === 1 ? { job: jobs[(n * 2) % jobs.length] } : {};
      cells.push(['', portrait(2600 + n * 4099, o)]);
    }
    save('crew.png', grid(cells, { cols: 6, scale: 3, labels: false }));
  }

  // ---- one face per value ----
  const hairColors = ['black', 'brown', 'auburn', 'blonde', 'ginger', 'gray'];
  const per = (values, make) => values.map((v, i) => [v, make(v, i)]);
  save('skin.png', grid(per(['pale', 'fair', 'light', 'olive', 'medium', 'tan', 'brown', 'dark', 'deep'],
    (t, i) => portrait(4242, { ...bare, skinTone: t, hairStyle: ['curly', 'locs', 'bun', 'afro', 'wavy', 'braids', 'coils', 'long', 'cornrows'][i] }, plain)), { cols: 9, scale: 2 }));
  save('hair.png', grid(per(A.drawableHairStyles(),
    (h, i) => portrait(300 + i, { ...bare, hairStyle: h, hairColor: hairColors[i % hairColors.length] }, plain)), { cols: 10, scale: 2 }));
  save('hats.png', grid(per(A.DRAWABLE_HEADWEAR.filter((h) => h !== 'none'),
    (h, i) => portrait(500 + i, { headwear: h, accessories: [] }, plain)), { cols: 10, scale: 2 }));
  {
    // the small things: beards, eye shapes, age, marks, what is worn on the face
    const beards = A.drawableFacialHair().filter((f) => f !== 'none');
    const cells = [
      ...per(beards, (f, i) => portrait(700 + i, { gender: 'male', facialHair: f, headwear: 'none', accessories: [] }, plain)),
      ...per(A.DRAWABLE_EYE_SHAPES, (e, i) => [e + ' eyes', portrait(4242, { ...bare, eyeShape: e, eyeColor: ['blue', 'green', 'hazel', 'amber', 'gray'][i % 5] }, plain)]).map(([, c]) => c),
      ['older', portrait(808, { ...bare, age: 'older', hairColor: 'gray' }, plain)],
      ...per(['freckles', 'mole', 'beauty_mark'], (m) => portrait(2024, { ...bare, skinMark: m }, plain)),
      ...per(A.DRAWABLE_ACCESSORIES.filter((a) => a !== 'none'), (a, i) => portrait(900 + i * 3, { headwear: 'none', facialHair: 'none', accessories: [a] }, plain)),
    ];
    save('details.png', grid(cells, { cols: 10, scale: 2 }));
  }
  {
    // clothes: every garment, each in a colourway
    const ways = A.COLORWAY_KEYS.filter((k) => !k.startsWith('faction_'));
    save('clothes.png', grid(per(A.DRAWABLE_GARMENTS, (g, i) => portrait(1200 + i, { ...bare, clothing: g, clothingColor: ways[i % ways.length] }, plain)), { cols: 10, scale: 2 }));
  }

  // ---- every backdrop: the ten a seed rolls, then the nine picked by name ----
  {
    const cast = [[2024, {}], [808, { job: 'pilot' }], [4242, { job: 'salvager' }], [31337, { job: 'pirate' }], [303, { job: 'patrol_guard' }], [90210, { job: 'miner' }], [777, { job: 'escort' }], [5150, { job: 'trader' }], [1234, { job: 'smuggler' }], [66, { job: 'bounty_hunter' }]];
    const labels = A.SPACE_CONFIG.sceneLabels ?? {};
    const names = [...A.SCENE_BACKGROUNDS, ...Object.keys(A.SPACE_CONFIG.scenes).filter((s) => !A.SCENE_BACKGROUNDS.includes(s))];
    save('scenes.png', grid(names.map((s, i) => [labels[s] ?? s, portrait(cast[i % cast.length][0], cast[i % cast.length][1], { backgroundType: s })]), { cols: 7, scale: 3 }));
  }

  // ---- the six factions: three people each, in the faction's colours ----
  {
    const cells = [];
    for (let r = 0; r < 3; r++) factions.forEach((f, i) => cells.push([r === 2 ? A.SPACE_CONFIG.factions[f].label ?? f : '', portrait(40 + r * 17 + i * 5, { factionArchetype: f, job: jobs[(i + r * 4) % jobs.length] })]));
    save('factions.png', grid(cells, { cols: 6, scale: 3, gap: 8 }));
  }

  // ---- three looks, the same six seeds ----
  {
    const seeds = [11, 22, 33, 44, 55, 66], rows = [];
    const row = (cfg) => { const js = Object.keys(cfg.jobs); return seeds.map((s, i) => portrait(s, { job: js[i % js.length] })); };
    rows.push(['space, the default', row(A.SPACE_CONFIG)]);
    A.setAvatarConfig(A.VILLAGE_CONFIG); rows.push(['a village, examples/village.ts', row(A.VILLAGE_CONFIG)]);
    A.setAvatarConfig(A.SEA_CONFIG); rows.push(['the sea, SEA_CONFIG', row(A.SEA_CONFIG)]);
    A.resetAvatarConfig();
    const S = 3, T = 64 * S, gap = 12, pad = 24, lh = 26;
    const [cv, ctx] = canvas(pad * 2 + 6 * T + 5 * gap, pad * 2 + 3 * (T + lh) + 2 * gap, BG);
    rows.forEach(([label, faces], r) => {
      const y = pad + r * (T + lh + gap);
      text(ctx, label, pad, y + 4, 2, HOT);
      faces.forEach((f, i) => ctx.drawImage(f, pad + i * (T + gap), y + lh, T, T));
    });
    save('worlds.png', cv);
  }

  // ---- one face through every living cue ----
  {
    const id = identity(4242), params = A.portraitParamsOf(id), t0 = restOf(id.seed);
    const cues = [
      ['at rest', {}], ['blink', { shut: true }], ['wink', { wink: true, mouth: 'smile' }], ['a glance', { look: { x: 1, y: 0 } }], ['looks down', { look: { x: 0, y: 1 } }], ['smile', { mouth: 'smile', brows: 'raised' }],
      ['says a', { open: A.mouthOpenFor('A'), talking: true }], ['says o', { open: A.mouthOpenFor('O'), talking: true }], ['doubt', { brows: 'one_raised' }],
      ['hit once', { dmg: 1 }], ['hit twice', { dmg: 2 }], ['going down', { dmg: 3 }],
    ];
    const face = (cue, dmg = 0, t = t0) => { const [cv, ctx] = canvas(64, 64); ctx.drawImage(new A.LivingFace({ ...params, damage: dmg }).at(t, cue), 0, 0); return cv; };
    save('living.png', grid(cues.map(([label, cue]) => [label, face(cue, cue.dmg ?? 0)]), { cols: 6, scale: 3 }));
  }

  // ---- the full body: one person through the poses ----
  {
    const g = new A.AvatarWalkerGenerator();
    const rows = [[808, { job: 'pilot' }], [101, { job: 'pirate' }]].map(([seed, o]) => {
      const look = A.walkerAppearanceOf(identity(seed, o)), f = g.generateFrames(look), s = g.generateStride(look), m = g.generateMoveFrames(look), o4 = g.generateOrthoFrames(look);
      return [['idle', f.idle], ['walk', s[1]], ['', s[3]], ['', s[5]], ['sit', f.sit], ['lean', f.lean], ['work', f.work?.[1]], ['console', f.console?.[0]], ['cheer', f.cheer?.[0]], ['sleep', f.sleep],
        ['guard', m.guard], ['punch', m.punch[3]], ['kick', m.kick[4]], ['front', o4.front], ['back', o4.back], ['top', o4.top]].filter(([, c]) => c);
    });
    save('body.png', grid(rows.flat().map(([label, c], i) => [label || (i % 16 < 4 ? 'walk' : ''), c]), { cols: 8, scale: 6, gap: 4 }));
  }

  // ---- the 6 x 16 doll: facings, a step, at work, armed, shot, crawling ----
  {
    const S = 8, FW = Doll.FRAME_WIDTH, FH = Doll.FRAME_HEIGHT;
    const hurt = () => { const b = Doll.fresh(); DollWounds.shoot(b, Doll.cellAt(0, 7), 1, 0, 1, 2.5, () => 0); DollWounds.carve(b, Doll.cellAt(4, 2), -1, 0, 2, 2.5, () => 0); return b; };
    const legless = () => { const b = Doll.fresh(); for (const c of Doll.living(b)) if (Doll.partOf(c).startsWith('leg')) b[c] = 0; return b; };
    const work = (w, beat) => () => Doll.workPose(Doll.restPose('right'), w, beat, 1);
    const poses = [
      ['front', null, () => Doll.restPose('front')], ['back', null, () => Doll.restPose('back')], ['left', null, () => Doll.restPose('left')], ['right', null, () => Doll.restPose('right')],
      ['a step', null, () => Doll.walkPose(Doll.restPose('right'), 1, 1)], ['climb', null, work('climb', 0)], ['weld', null, work('weld', 1)], ['carry', null, work('carry', 1)], ['kneel', null, work('kneel', 0)], ['reach', null, work('reach', 0)],
      ['armed', null, () => ({ ...Doll.restPose('right'), aim: 0 }), true], ['shot', hurt, () => Doll.restPose('front')], ['crawling', legless, () => Doll.crawlPose(Doll.restPose('right'), 0, 1, true)],
    ];
    const cast = [[808, {}], [101, { job: 'pirate' }], [2024, { job: 'miner' }]], cells = [];
    cast.forEach(([seed, o], r) => {
      const id = identity(seed, o), look = Doll.dollLook(id);
      const [face, fx] = canvas(FW * 2, FH);
      fx.drawImage(new A.CharacterPortraitGenerator(id.seed).generateCanvas(A.portraitParamsOf(id)), 0, 0, 64, 64, 0, 0, FW * 2, FW * 2);
      for (const [label, body, pose, armed] of poses) {
        const [cv, ctx] = canvas(FW, FH), p = pose();
        // (what it aims goes under the doll: the hand closes on the grip)
        if (armed) { const at = Doll.gripOf(null, p); HeldItem.drawHeld(ctx, HeldItem.BLASTER, at.direction, at.x, at.y, 1); }
        Doll.drawDoll(ctx, body ? body() : null, look, p, 0, 0, 1);
        cells.push([r === cast.length - 1 ? label : '', cv]);
      }
    });
    save('doll.png', grid(cells, { cols: poses.length, scale: S, gap: 8 }));
  }

  // ---- the voxel doll: turned, from above, at work ----
  {
    const Z = 4, cw = 34 * Z, ch = 42 * Z;
    const views = [
      ...[0.5, 0.25, 0, -0.25, -0.5, -0.75, 1, 0.75].map((f, i) => [i === 0 ? 'turned' : '', { yaw: Math.PI * f }, { calm: true }]),
      ['from above', { yaw: Math.PI * 0.3, tilt: 0.55 }, { calm: true }], ['walk', { yaw: 0.25 }, { moving: true, walked: 3.5 }], ['climb', { yaw: -Math.PI * 0.35 }, { work: 'climb', moving: true, walked: 1.75 }],
      ['weld', { yaw: 0.3 }, { work: 'weld' }], ['carry', { yaw: 0.3 }, { work: 'carry', moving: true, walked: 3.5 }], ['kneel', { yaw: 0.3 }, { work: 'kneel' }], ['reach', { yaw: Math.PI * 0.3 }, { work: 'reach' }],
    ];
    const cells = [];
    for (const [seed, o] of [[808, {}], [2024, { job: 'miner' }]]) {
      const look = Doll.dollLook(identity(seed, o)), body = V.voxelBody(look);
      const [doll, dx] = canvas(cw, ch);
      Doll.drawDoll(dx, null, look, Doll.restPose('front'), (cw - Doll.FRAME_WIDTH * Z * 2) / 2, ch - 2 * Z - (Doll.SOLES_ROW + 1) * Z * 2, Z * 2);
      const row = [['the pixel doll', doll]];
      for (const [label, view, cue] of views) {
        const [cv, ctx] = canvas(cw, ch);
        V.drawVoxelSprite(ctx, V.voxelSprite(body, V.voxelPoseAt(body, seed, 1234, cue), { scale: Z, ...view }), cw / 2, ch - 2 * Z, 1);
        row.push([label, cv]);
      }
      cells.push(...row);
    }
    save('voxel.png', grid(cells, { cols: 8, scale: 1, gap: 8 }));
  }
}
