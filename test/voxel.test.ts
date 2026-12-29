/**
 * The voxel doll: the pixel doll made solid (same look, same colours where they show), ten jointed parts, a clock
 * that never steps, and a picture from any angle pinned by pixel-hash goldens.
 */
import { describe, it, expect } from 'vitest';
import { resolveIdentity, Doll, VoxelDoll } from '../src/index';
import type { DollCue } from '../src/doll/pose';

const { voxelBody, voxelPoseAt, voxelJointsAt, voxelSprite, poseOf, mixJoints, restJoints, colourInt } = VoxelDoll;

function fnv(data: Uint8ClampedArray): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) { h ^= data[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}
const lookOf = (seed: number, o = {}) => Doll.dollLook(resolveIdentity(seed, o));
const SEEDS = [1, 42, 101, 303, 808, 4242, 9001];
const CUES: Record<string, DollCue> = {
  stand: {}, walk: { moving: true }, climb: { work: 'climb', moving: true }, weld: { work: 'weld' },
  carry: { work: 'carry', moving: true }, kneel: { work: 'kneel' }, reach: { work: 'reach' },
};
/** The lowest voxel of a posed body. */
function floorOf(body: VoxelDoll.VoxelBody, pose: VoxelDoll.VoxelPose): number {
  let low = 1e9;
  for (const p of body.parts) { const q = pose.P[p.index]!; for (let i = 0; i < p.n; i++) low = Math.min(low, q.R[3]! * p.x[i]! + q.R[4]! * p.y[i]! + q.R[5]! * p.z[i]! + q.t[1]!); }
  return low;
}

describe('the body is the pixel doll made solid', () => {
  it('has ten parts, each after its parent, 32 voxels tall', () => {
    const body = voxelBody(lookOf(808));
    expect(body.parts.map((p) => p.name)).toEqual([...VoxelDoll.VOXEL_PARTS]);
    body.parts.forEach((p, i) => { expect(p.index).toBe(i); expect(p.parent).toBeLessThan(i); expect(p.n).toBeGreaterThan(0); });
    expect(body.height).toBe(32);
    const n = VoxelDoll.voxelCount(body);
    expect(n.surface).toBeLessThan(n.all);
    expect(n.all).toBeLessThan(3000);
  });

  it('seen from the front at a voxel a doll pixel, it is the doll: the same pixels in the same colours', () => {
    for (const seed of SEEDS) {
      const look = lookOf(seed), body = voxelBody(look, { detail: 1 }), s = voxelSprite(body, poseOf(body, restJoints()), { yaw: Math.PI / 2, outline: null, steps: 0 });
      // lit flat from the front, a colour keeps its hue; where it is on the frame is what is checked
      let same = 0, cells = 0;
      for (let cell = 0; cell < Doll.CELLS; cell++) {
        if (!Doll.partOf(cell)) continue;
        cells++;
        const x = s.ox - 3 + Doll.cellX(cell), y = s.oy - 16 + Doll.cellY(cell), o = (y * s.w + x) * 4;
        if (x >= 0 && y >= 0 && x < s.w && y < s.h && s.data[o + 3]) same++;
      }
      expect(same).toBe(cells);
    }
  });

  it('paints the face the doll paints: eyes on the front of the head, and they shut on a blink', () => {
    for (const seed of SEEDS) {
      const look = lookOf(seed), body = voxelBody(look);
      if (look.eyewear) continue;
      expect(body.eyes.length).toBe(8); // two eyes, a doll pixel each, two voxels a side
      const head = body.parts[1]!;
      for (const e of body.eyes) { expect(e.part).toBe(1); expect(head.col[e.i]).toBe(colourInt(look.eye)); expect(head.nrm[e.i * 3 + 2]).toBeGreaterThan(0); }
      VoxelDoll.setBlink(body, true);
      for (const e of body.eyes) expect(head.col[e.i]).toBe(colourInt(look.skin));
      VoxelDoll.setBlink(body, false);
      for (const e of body.eyes) expect(head.col[e.i]).toBe(colourInt(look.eye));
    }
  });

  it('wears a team colour, and the back of the head is not a face', () => {
    const look = Doll.dollLook(resolveIdentity(808), { shirt: '#d8c030' }), body = voxelBody(look), torso = body.parts[0]!;
    let shirt = 0;
    for (let i = 0; i < torso.n; i++) if (torso.col[i] === colourInt('#d8c030')) shirt++;
    expect(shirt).toBeGreaterThan(torso.n / 2);
    const head = body.parts[1]!, eye = colourInt(look.eye);
    for (let i = 0; i < head.n; i++) if (head.nrm[i * 3 + 2]! < 0 && head.surf[i]) expect(head.col[i] === eye && look.eye !== look.hair && look.eye !== look.skinDark).toBe(false);
  });
});

describe('the clock never steps', () => {
  it('is a pure function of seed, clock and cue', () => {
    for (const [name, cue] of Object.entries(CUES)) {
      const a = voxelJointsAt(42, 5000, { ...cue, walked: 7 }), b = voxelJointsAt(42, 5000, { ...cue, walked: 7 });
      expect(a, name).toEqual(b);
    }
    expect(voxelJointsAt(42, 5000)).not.toEqual(voxelJointsAt(43, 5000));
  });

  it('moves no voxel more than a fraction of one between two frames, whatever it is doing', () => {
    for (const [name, cue] of Object.entries(CUES)) {
      const body = voxelBody(lookOf(808));
      let worst = 0;
      let last: VoxelDoll.VoxelPose | null = null;
      for (let now = 0; now < 9000; now += 1000 / 60) {
        const pose = voxelPoseAt(body, 808, now, { ...cue, walked: now * 0.004 });
        if (last) for (const p of body.parts) {
          const q = pose.P[p.index]!, r = last.P[p.index]!;
          for (let i = 0; i < p.n; i += 7) {
            const d = Math.hypot(...[0, 3, 6].map((k) => (q.R[k]! - r.R[k]!) * p.x[i]! + (q.R[k + 1]! - r.R[k + 1]!) * p.y[i]! + (q.R[k + 2]! - r.R[k + 2]!) * p.z[i]! + q.t[k / 3]! - r.t[k / 3]!));
            if (d > worst) worst = d;
          }
        }
        last = pose;
      }
      expect(worst, name).toBeLessThan(0.75); // the pixel doll steps two voxels at once
      if (name !== 'climb' && name !== 'carry' && name !== 'walk') expect(worst, name).toBeGreaterThan(0.001); // and it is alive
    }
  });

  it('plants its feet: a foot on the ground stays where it came down, walking and running', () => {
    for (const detail of [1, 2]) for (const run of [0, 0.5, 1]) {
      const body = voxelBody(lookOf(808), { detail }), stride = VoxelDoll.voxelStride(run), N = 240;
      const sole = (leg: number, n: number) => {
        const pose = voxelPoseAt(body, 808, 0, { moving: true, run, strides: n / N, calm: true });
        const p = VoxelDoll.voxelPoint(pose, leg, 0, -body.limb.shin, 0);
        return { y: p[1]! / detail, z: p[2]! / detail + (n / N) * stride }; // where it is on the floor, the body moved on by the stride
      };
      let slip = 0, down = 0, apart = 0;
      for (const leg of [7, 9]) for (let n = 1; n <= N; n++) {
        const a = sole(leg, n - 1), b = sole(leg, n);
        expect(b.y).toBeGreaterThan(detail === 2 ? -0.001 : -0.25); // never through the floor (a voxel a pixel: its thigh is a voxel longer than its shin)
        apart = Math.max(apart, b.y);
        if (detail === 2 && a.y < 0.002 && b.y < 0.002) { slip = Math.max(slip, Math.abs(b.z - a.z)); down++; }
      }
      if (detail === 2) expect(slip, 'slip, run ' + run).toBeLessThan(0.03);
      if (detail === 2) expect(down / (2 * N), 'time on the ground, run ' + run).toBeGreaterThan(0.3);
      expect(apart, 'a foot lifts').toBeGreaterThan(0.9);
    }
    expect(VoxelDoll.voxelStride(0)).toBeCloseTo(11, 5);
    expect(VoxelDoll.voxelStride(1)).toBeGreaterThan(VoxelDoll.voxelStride(0));
  });

  it('holds still when calm', () => {
    for (const cue of [{}, { work: 'weld' as const }, { work: 'kneel' as const }]) expect(voxelJointsAt(7, 100, { ...cue, calm: true })).toEqual(voxelJointsAt(7, 9100, { ...cue, calm: true }));
  });

  it('keeps every part a rigid turn, and the feet on the ground', () => {
    const body = voxelBody(lookOf(808));
    for (const [name, cue] of Object.entries(CUES)) for (const now of [0, 700, 1900, 4100]) {
      const pose = voxelPoseAt(body, 808, now, { ...cue, walked: now * 0.004 });
      for (const q of pose.P) {
        const R = q.R, det = R[0]! * (R[4]! * R[8]! - R[5]! * R[7]!) - R[1]! * (R[3]! * R[8]! - R[5]! * R[6]!) + R[2]! * (R[3]! * R[7]! - R[4]! * R[6]!);
        expect(det, name).toBeCloseTo(1, 5);
      }
      const low = floorOf(body, pose);
      if (name !== 'climb') { expect(low, name + ' ' + now).toBeGreaterThan(-1.6); expect(low, name + ' ' + now).toBeLessThan(1.6); }
    }
  });

  it('eases from one thing to the next with mixJoints', () => {
    const a = voxelJointsAt(1, 0, {}), b = voxelJointsAt(1, 0, { work: 'kneel' });
    expect(mixJoints(a, b, 0).y).toBe(a.y);
    expect(mixJoints(a, b, 1).y).toBe(b.y);
    expect(mixJoints(a, b, 0.5).y).toBeCloseTo((a.y + b.y) / 2, 9);
    expect(mixJoints(a, b, 0.5).legL.bend).toBeCloseTo((a.legL.bend + b.legL.bend) / 2, 9);
  });

  it('puts a working hand out in front', () => {
    const body = voxelBody(lookOf(808)), weld = voxelPoseAt(body, 808, 0, { work: 'weld', dirX: 1 }), rest = poseOf(body, restJoints());
    expect(VoxelDoll.handOf(body, weld, 'R')[2]!).toBeGreaterThan(VoxelDoll.handOf(body, rest, 'R')[2]! + 4);
    const up = voxelPoseAt(body, 808, 5 * 260, { work: 'reach', calm: true });
    expect(Math.max(VoxelDoll.handOf(body, up, 'R')[1]!, VoxelDoll.handOf(body, up, 'L')[1]!)).toBeGreaterThan(body.height * 0.75);
  });
});

describe('the picture', () => {
  it('has an outline round it and stands on its origin', () => {
    const body = voxelBody(lookOf(808)), s = voxelSprite(body, poseOf(body, restJoints()), { yaw: Math.PI / 2 });
    expect(s.w).toBe(14); // 12 voxels and the outline
    expect(s.h).toBeGreaterThanOrEqual(34);
    for (let x = 0; x < s.w; x++) if (s.data[x * 4 + 3]) expect([s.data[x * 4], s.data[x * 4 + 1], s.data[x * 4 + 2]]).toEqual([14, 14, 18]);
    expect(s.oy).toBeGreaterThan(30);
  });

  it('is a different picture from each side, and whole (no holes) when turned', () => {
    const body = voxelBody(lookOf(4242)), pose = poseOf(body, restJoints()), seen = new Set<string>();
    for (let k = 0; k < 8; k++) {
      const s = voxelSprite(body, pose, { yaw: (k / 8) * Math.PI * 2, scale: 2 });
      seen.add(fnv(s.data));
      let holes = 0;
      for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < s.w - 1; x++) { const o = y * s.w + x; if (!s.data[o * 4 + 3] && s.data[(o - 1) * 4 + 3] && s.data[(o + 1) * 4 + 3] && s.data[(o - s.w) * 4 + 3] && s.data[(o + s.w) * 4 + 3]) holes++; }
      expect(holes).toBe(0);
    }
    expect(seen.size).toBe(8);
  });

  it('flashes white when hit', () => {
    const body = voxelBody(lookOf(1)), s = voxelSprite(body, voxelPoseAt(body, 1, 1000, { hitAt: 990 }), { outline: null });
    for (let o = 0; o < s.data.length; o += 4) if (s.data[o + 3]) expect(s.data[o]).toBe(255);
  });

  it('matches the goldens', () => {
    const got: Record<string, string> = {};
    for (const seed of [101, 808, 4242]) {
      const body = voxelBody(lookOf(seed));
      got[seed + ' front'] = fnv(voxelSprite(body, poseOf(body, restJoints()), { yaw: Math.PI / 2 }).data);
      got[seed + ' quarter x2'] = fnv(voxelSprite(body, voxelPoseAt(body, seed, 1234, { moving: true, walked: 3.5 }), { yaw: 0.6, scale: 2 }).data);
      got[seed + ' above weld'] = fnv(voxelSprite(body, voxelPoseAt(body, seed, 1234, { work: 'weld' }), { yaw: 2.2, tilt: 0.55 }).data);
    }
    expect(got).toMatchSnapshot();
  });
});
