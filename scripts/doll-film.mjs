// The doll's film: eight people walk and turn, then the same eight stand and follow a slow sweep with the blaster and fire.
// Every pixel is the kit's, a frame at a time on its own clock; the same seeds give the same film.
// usage: node scripts/doll-film.mjs <out.mp4> [bundle=bundle/avatar-gen.js]     (1280x720, 30 a second, needs ffmpeg; also a .jpg)
import { createCanvas } from 'canvas';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'doll.mp4', bundle = 'bundle/avatar-gen.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const { Doll, HeldItem } = A;
const W = 1280, H = 720, S = 11, FPS = 30, WALK = 5 * FPS, AIM = 5 * FPS, TAU = Math.PI * 2;
const people = [101, 7, 23, 58, 77, 142, 210, 333].map((seed, i) => ({ seed, at: i / 8,
  look: Doll.dollLook(A.resolveIdentity(seed, i === 0 ? { job: 'pirate' } : {}), {}) }));
const cv = createCanvas(W, H), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;

/** One frame: two rows of four, each on its own stretch of deck. */
function frame(i) {
  g.fillStyle = '#141a26'; g.fillRect(0, 0, W, H);
  people.forEach((p, k) => {
    const cx = 160 + (k % 4) * 320, foot = k < 4 ? 300 : 640, now = 1000 + i * 1000 / FPS;
    g.fillStyle = '#222c3d'; g.fillRect(cx - 130, foot, 260, S);
    const walking = i < WALK;
    // each walks one way for a while, then turns a quarter; then all of them aim round the whole circle
    const way = walking ? (Math.floor(i / (WALK / 4)) + k) % 4 * (TAU / 4) : ((i - WALK) / AIM + p.at) * TAU;
    const shotAt = !walking && (i + k * 5) % 24 < 4 ? now - 20 : null;
    const pose = Doll.dollPoseAt(p.seed, now, { facing: Doll.facingOf(way), moving: walking, dirX: Math.cos(way), dirY: Math.sin(way),
      walked: walking ? i * 0.42 : 0, ...(walking ? {} : { aim: way, shotAt }) });
    const x = cx - Math.round(Doll.FRAME_WIDTH / 2) * S, y = foot - (Doll.SOLES_ROW + 1) * S;
    const doll = () => Doll.drawDoll(g, null, p.look, pose, x, y, S);
    if (walking) return doll();
    const grip = Doll.gripOf(null, pose), dir = grip.direction ?? HeldItem.heldDirection(way);
    const gun = () => HeldItem.drawHeld(g, HeldItem.BLASTER, dir, x + Math.round(grip.x) * S, y + Math.round(grip.y) * S, S);
    if (grip.behind) { gun(); doll(); } else { doll(); gun(); }
  });
}

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', process.env.CRF || '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < WALK + AIM; i++) {
  frame(i);
  if (i === WALK + 40) writeFileSync(out.replace(/\.mp4$/, '.jpg'), cv.toBuffer('image/jpeg', { quality: 0.88 }));
  if (!ff.stdin.write(cv.toBuffer('raw'))) await once(ff.stdin, 'drain');
}
ff.stdin.end();
await once(ff, 'close');
console.log(out);
