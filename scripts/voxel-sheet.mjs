// Voxel doll sheet: for a few seeds the pixel doll, then the voxel doll turned through eight facings, from above,
// and at its work (walk, climb, weld, carry, kneel, reach).
// usage: node scripts/voxel-sheet.mjs <out.png> [zoom=3] [bundle=bundle/avatar-gen.js] [detail=2]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'voxel.png', zoom = '3', bundle = 'bundle/avatar-gen.js', detail = '2'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const { Doll, VoxelDoll: V, resolveIdentity } = A;
const Z = +zoom, U = +detail, seeds = (process.env.SEEDS ? process.env.SEEDS.split(',').map((s) => s.split(':')).map(([a, b]) => [+a, b || '']) : null) || [[808, ''], [101, 'pirate'], [4242, ''], [303, 'patrol_guard'], [77, 'miner'], [9001, 'trader'], [5150, 'engineer'], [12, '']];
const cellW = 16 * U * Z, cellH = 20 * U * Z, pad = 6;
const views = [
  ...[0.5, 0.25, 0, -0.25, -0.5, -0.75, 1, 0.75].map((f) => ['turn', { yaw: Math.PI * f }, {}]),
  ['above', { yaw: Math.PI * 0.3, tilt: 0.55 }, {}],
  ['walk', { yaw: 0.25 }, { moving: true, strides: 0.02 }], ['run', { yaw: 0.25 }, { moving: true, run: 1, strides: 0.42 }],
  ['climb', { yaw: -Math.PI * 0.35 }, { work: 'climb', moving: true, walked: 1.75 }],
  ['weld', { yaw: 0.3 }, { work: 'weld' }], ['carry', { yaw: 0.3 }, { work: 'carry', moving: true, strides: 0.02 }],
  ['kneel', { yaw: 0.3 }, { work: 'kneel' }], ['reach', { yaw: Math.PI * 0.3 }, { work: 'reach' }],
];
const W = pad + 12 * Z * U + pad + views.length * (cellW + pad), H = pad + seeds.length * (cellH + pad);
const cv = createCanvas(W, H), c = cv.getContext('2d');
c.fillStyle = '#2a2e38'; c.fillRect(0, 0, W, H);
seeds.forEach(([seed, job], r) => {
  const id = resolveIdentity(seed, job ? { job } : {}), look = Doll.dollLook(id), body = V.voxelBody(look, { detail: U }), y = pad + r * (cellH + pad);
  Doll.drawDoll(c, null, look, Doll.restPose('front'), pad, y + cellH - 20 * Z * U + Z * U, Z * U);
  views.forEach(([, view, cue], i) => {
    const pose = V.voxelPoseAt(body, seed, 1234, cue), x = pad + 12 * Z * U + pad + i * (cellW + pad);
    c.fillStyle = '#343a46'; c.fillRect(x, y, cellW, cellH);
    V.drawVoxelSprite(c, V.voxelSprite(body, pose, view), x + cellW / 2, y + cellH - 2 * Z, Z);
  });
});
writeFileSync(out, cv.toBuffer('image/png'));
const n = V.voxelCount(V.voxelBody(Doll.dollLook(resolveIdentity(808)), { detail: U }));
console.log(`voxel-sheet: ${out} ${W}x${H}; a body is ${n.all} voxels, ${n.surface} showing`);
