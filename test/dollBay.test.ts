/** The studio's Doll tab, headless: shooting pixels, limbs that fall and stay, the crawl, reset, a new person. */
import { describe, it, expect } from 'vitest';
import { resolveIdentity, Doll } from '../src/index';
import { DollBay, DOLL_X, DOLL_Y, FLOOR, STAGE_W, STAGE_H, CROWD_W, CROWD_H } from '../demo/dollBay';

const bay = () => new DollBay(808, resolveIdentity(808), 'Bubba', () => 0.5);
/** The stage spot of a grid cell on a doll standing still and whole (no breath at time 0 for this seed is not assumed). */
const spot = (b: DollBay, x: number, y: number, now: number) => {
  const p = Doll.dollPixels(b.body, b.look, b.pose(now)).find((q) => q.cell === Doll.cellAt(x, y))!;
  return { x: DOLL_X + p.x + 0.5, y: DOLL_Y + p.y + 0.5 };
};

describe('the Doll tab', () => {
  it('starts whole, with everything on the stage', () => {
    const b = bay();
    expect(b.wounds).toBe('');
    expect(b.status()).toBe('Whole.');
    for (const p of b.stagePixels(0)) {
      expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThan(STAGE_W);
      expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThan(STAGE_H);
    }
  });

  it('shoots one pixel where clicked, and the arm falls when the shoulder goes', () => {
    const b = bay();
    const at = spot(b, 0, 6, 0);
    const shot = b.shootAt(at.x, at.y, 0)!;
    expect(shot.gone).toEqual([Doll.cellAt(0, 6)]);
    expect(shot.fallen.length).toBe(Doll.ARM_SIZE - 1);
    expect(b.status()).toBe('One arm lost.');
    expect(b.pieces.length).toBe(1);
    expect(b.shootAt(0, 0, 0)).toBeNull();
  });

  it('lets what fell land on the floor and stay there', () => {
    const b = bay();
    const at = spot(b, 5, 6, 0);
    b.shootAt(at.x, at.y, 0);
    for (let t = 0; t <= 3000; t += 16) b.step(t);
    const piece = b.pieces[0]!;
    expect(piece.resting).toBe(true);
    expect(piece.y + Math.max(...piece.pixels.map((q) => q.y)) + 1).toBe(FLOOR);
    const where = [piece.x, piece.y];
    for (let t = 3000; t <= 6000; t += 16) b.step(t);
    expect([piece.x, piece.y]).toEqual(where);
  });

  it('crawls with the legs taken, goes down with the head, and comes back whole on reset', () => {
    const b = bay();
    b.takeLegs();
    expect(b.crawling).toBe(true);
    expect(b.status()).toBe('No legs, crawling.');
    const pose = b.pose(0);
    expect([pose.armL, pose.armR]).toEqual([1, 1]);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) b.body[Doll.cellAt(x, y)] = 0;
    expect(b.status()).toMatch(/Down\.$/);
    b.reset();
    expect([b.wounds, b.pieces.length, b.crawling]).toEqual(['', 0, false]);
  });

  it('holds nothing with no arms, and a new person comes whole', () => {
    const b = bay();
    for (const c of Doll.living(b.body)) if (Doll.partOf(c).startsWith('arm')) b.body[c] = 0;
    expect(b.armed).toBe(false);
    b.fire(0);
    expect(b.pose(10).x).toBe(0);
    b.setPerson(77, resolveIdentity(77), 'Nova');
    expect(b.wounds).toBe('');
    expect(b.look).toEqual(Doll.dollLook(resolveIdentity(77)));
  });

  it('looks and holds where the pointer is, until a facing is picked', () => {
    const b = bay();
    b.pointAt(STAGE_W, DOLL_Y + 10);
    expect(b.facing).toBe('right');
    b.pointAt(0, DOLL_Y + 10);
    expect(b.facing).toBe('left');
    b.face('back');
    b.pointAt(STAGE_W, DOLL_Y + 10);
    expect([b.facing, b.aim]).toEqual(['back', false]);
  });

  it('shows a crowd of eight, this person first, all on the strip, the same at the same moment', () => {
    const b = bay();
    expect(b.crowd.length).toBe(8);
    expect(b.crowd[0]).toBe(b.look);
    const a = b.crowdPixels(5000);
    expect(a.length).toBeGreaterThan(8 * 20);
    for (const p of a) { expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThan(CROWD_W); expect(p.y).toBeLessThan(CROWD_H); }
    expect(b.crowdPixels(5000)).toEqual(a);
    expect(b.crowdPixels(6000)).not.toEqual(a);
    b.calm = true;
    expect(b.crowdPixels(1000)).toEqual(b.crowdPixels(9000));
  });
});
