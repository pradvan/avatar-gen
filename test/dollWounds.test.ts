/**
 * The doll's wound model (src/doll/wounds.ts), with the body tests carried over from the game it was built for.
 * They ran on a doll centred on a collision circle, 2 world pixels a cell, soles 8 below the centre; the adapter
 * below places the doll the same way through standAt, so the tests read as they did.
 */
import * as Grid from '../src/doll/grid';
import * as Wounds from '../src/doll/wounds';
import { describe, expect, it } from 'vitest';

const PX = 2;
const FEET = 8;
const at = (body: Uint8Array, x: number, y: number) => Wounds.standAt(body, x, y + FEET, PX);
const Body = {
    ...Grid,
    ...Wounds,
    PX,
    ZONE: Wounds.DEFAULT_RULES.zones,
    drop: Grid.sink,
    origin: (body: Uint8Array, x: number, y: number) => { const p = at(body, x, y); return { left: p.left, top: p.top }; },
    cellCentre: (body: Uint8Array, x: number, y: number, cell: number) => Wounds.cellCentre(at(body, x, y), cell),
    nearestCell: (body: Uint8Array, x: number, y: number, px: number, py: number) => Wounds.nearestCell(body, at(body, x, y), px, py),
    trace: (body: Uint8Array, x: number, y: number, x0: number, y0: number, x1: number, y1: number, half = 0) => Wounds.trace(body, at(body, x, y), x0, y0, x1, y1, half),
};

const { cellAt } = Body;

/** Cells of one part, in a whole body. */
function cellsOf(part: Grid.Part): number[] {
    return Body.living(Body.fresh()).filter((cell) => Body.partOf(cell) === part);
}

/** A body with these cells gone (nothing falls off by itself). */
function without(cells: number[]): Uint8Array {
    const body = Body.fresh();
    cells.forEach((cell) => {
        body[cell] = 0;
    });
    return body;
}

const row = (y: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (unused, i) => cellAt(from + i, y));

/*
 * The body, for reading the tests (columns 0 to 5, rows 0 to 15):
 *
 *    0  .HHHH.      6  ATTTTB     11  .LLRR.
 *    1  HHHHHH      :  ATTTTB      :  .LLRR.
 *    4  HHHHHH     10  ATTTTB     15  .LLRR.
 *    5  .HHHH.
 *
 * A pilot at 100, 100 is drawn from x 94 to 106 and from y 76 (top of the head) to 108 (the soles).
 */

describe('the body grid', () => {
    it('is 6 wide and 16 tall: a head, a torso, two arms one pixel wide and two legs', () => {
        expect([Body.WIDTH, Body.HEIGHT, Body.CELLS]).toEqual([6, 16, 96]);
        expect(cellsOf('head').length).toBe(32);
        expect(cellsOf('torso').length).toBe(20);
        expect(cellsOf('armL').length).toBe(Body.ARM_SIZE);
        expect(cellsOf('armR').length).toBe(5);
        expect(cellsOf('legL').length).toBe(10);
        expect(cellsOf('legR').length).toBe(10);
        expect(Body.living(Body.fresh()).length).toBe(32 + 20 + 5 + 5 + 10 + 10);

        // The corners of the head and the outside of the legs are empty
        expect(Body.partOf(cellAt(0, 0))).toBe('');
        expect(Body.partOf(cellAt(0, 12))).toBe('');
        expect(Body.partOf(cellAt(0, 8))).toBe('armL');
        expect(Body.partOf(cellAt(5, 8))).toBe('armR');
        expect(Body.partOf(cellAt(2, 8))).toBe('torso');
        expect(Body.partOf(cellAt(2, 12))).toBe('legL');
        expect(Body.partOf(cellAt(3, 12))).toBe('legR');
    });

    it('names cells by column and row, and nothing outside the grid', () => {
        expect(cellAt(0, 0)).toBe(0);
        expect(cellAt(5, 15)).toBe(95);
        expect([Body.cellX(52), Body.cellY(52)]).toEqual([4, 8]);
        expect(cellAt(-1, 3)).toBe(-1);
        expect(cellAt(6, 3)).toBe(-1);
        expect(cellAt(2, 16)).toBe(-1);
        expect(Body.partOf(-1)).toBe('');
    });

    it('takes the head hardest, then the torso, and limbs least', () => {
        expect(Body.ZONE).toEqual({ head: 1.7, torso: 1, armL: 0.55, armR: 0.55, legL: 0.6, legR: 0.6 });
    });
});

describe('a body on the wire', () => {
    it('is an empty text when whole', () => {
        expect(Body.encode(Body.fresh())).toBe('');
        expect(Array.from(Body.decode(''))).toEqual(Array.from(Body.fresh()));
    });

    it('comes back the same after encode and decode, whatever is lost', () => {
        const hurt = without([cellAt(0, 8), cellAt(3, 3), cellAt(4, 15), cellAt(1, 11), cellAt(5, 10)]);
        const text = Body.encode(hurt);
        expect(text).toHaveLength(Body.CELLS / 4);
        expect(text).toMatch(/^[0-9a-f]+$/);
        expect(Array.from(Body.decode(text))).toEqual(Array.from(hurt));

        const nothing = without(Body.living(Body.fresh()));
        expect(Array.from(Body.decode(Body.encode(nothing)))).toEqual(Array.from(nothing));
        expect(Body.living(Body.decode(Body.encode(nothing)))).toEqual([]);
    });

    it('says one lost cell with one bit', () => {
        // Cell 48 (column 0, row 8) is the first of the thirteenth group of four
        const text = Body.encode(without([cellAt(0, 8)]));
        expect(text).toBe('000000000000100000000000');
    });

    it('reads anything that is not such a text as a whole body', () => {
        const whole = Array.from(Body.fresh());
        expect(Array.from(Body.decode(undefined))).toEqual(whole);
        expect(Array.from(Body.decode(42))).toEqual(whole);
        expect(Array.from(Body.decode('ff'))).toEqual(whole);
        expect(Array.from(Body.decode('z'.repeat(24)))).toEqual(whole);
    });

    it('never grows a cell where the template has none', () => {
        const body = Body.decode('0'.repeat(24));
        expect(body[cellAt(0, 0)]).toBe(0);
        expect(body[cellAt(0, 12)]).toBe(0);
    });
});

describe('where the body stands', () => {
    it('is drawn from 6 left of the centre to 6 right, and from 24 above it down to 8 below', () => {
        expect(Body.origin(Body.fresh(), 100, 100)).toEqual({ left: 94, top: 76 });
        expect(Body.cellCentre(Body.fresh(), 100, 100, cellAt(0, 0))).toEqual({ x: 95, y: 77 });
        expect(Body.cellCentre(Body.fresh(), 100, 100, cellAt(5, 15))).toEqual({ x: 105, y: 107 });
    });

    it('sinks by the rows the longer leg has lost, and the gun with it', () => {
        // One leg cut at the knee: the other still carries the body
        const oneShort = without([...row(13, 1, 2), ...row(14, 1, 2), ...row(15, 1, 2)]);
        expect(Body.legLength(oneShort, 'legL')).toBe(2);
        expect(Body.legLength(oneShort, 'legR')).toBe(5);
        expect(Body.drop(oneShort)).toBe(0);

        // Both cut: down by three rows
        const bothShort = without([...row(13, 1, 4), ...row(14, 1, 4), ...row(15, 1, 4)]);
        expect(Body.drop(bothShort)).toBe(3);
        expect(Body.origin(bothShort, 100, 100).top).toBe(76 + 3 * Body.PX);

        // No legs at all: the torso sits on the deck
        const legless = without([...cellsOf('legL'), ...cellsOf('legR')]);
        expect(Body.drop(legless)).toBe(Body.LEG_ROWS);
        expect(Body.origin(legless, 100, 100)).toEqual({ left: 94, top: 86 });
    });

    it('counts a leg down from the hip, as far as it is whole', () => {
        expect(Body.legLength(Body.fresh(), 'legL')).toBe(5);
        // Half a row still holds
        expect(Body.legLength(without([cellAt(1, 12)]), 'legL')).toBe(5);
        expect(Body.legLength(without(row(12, 1, 2)), 'legL')).toBe(1);
        expect(Body.legLength(without(row(11, 3, 4)), 'legR')).toBe(0);
    });

    it('finds the living cell nearest to a point', () => {
        const body = Body.fresh();
        expect(Body.nearestCell(body, 100, 100, 0, 77)).toBe(cellAt(0, 1));
        expect(Body.nearestCell(body, 100, 100, 200, 93)).toBe(cellAt(5, 8));
        // With that one gone: the next one up the arm, not the torso behind it
        expect(Body.nearestCell(without([cellAt(5, 8)]), 100, 100, 200, 92)).toBe(cellAt(5, 7));
        expect(Body.nearestCell(without(Body.living(body)), 100, 100, 0, 0)).toBe(-1);
    });
});

describe('a shot traced through the body', () => {
    const body = Body.fresh();

    it('hits the head from the side at head height', () => {
        const hit = Body.trace(body, 100, 100, 50, 82, 150, 82);
        expect(hit).toMatchObject({ cell: cellAt(0, 3), part: 'head', y: 82 });
        expect(hit!.x).toBeGreaterThanOrEqual(94);
        expect(hit!.x).toBeLessThan(96);
        expect(hit!.at).toBe(hit!.x - 50);

        // From the other side: the other cheek
        expect(Body.trace(body, 100, 100, 150, 82, 50, 82)).toMatchObject({ cell: cellAt(5, 3), part: 'head' });
    });

    it('hits an arm at gun height, a leg lower down, and the head from above', () => {
        expect(Body.trace(body, 100, 100, 50, 93, 150, 93)).toMatchObject({ cell: cellAt(0, 8), part: 'armL' });
        expect(Body.trace(body, 100, 100, 150, 93, 50, 93)).toMatchObject({ cell: cellAt(5, 8), part: 'armR' });
        // The legs stand one pixel in from the arms
        const leg = Body.trace(body, 100, 100, 50, 105, 150, 105);
        expect(leg).toMatchObject({ cell: cellAt(1, 14), part: 'legL' });
        expect(leg!.x).toBeGreaterThanOrEqual(96);
        expect(Body.trace(body, 100, 100, 99, 40, 99, 140)).toMatchObject({ cell: cellAt(2, 0), part: 'head' });
        expect(Body.trace(body, 100, 100, 101, 140, 101, 40)).toMatchObject({ cell: cellAt(3, 15), part: 'legR' });
    });

    it('touches nothing when aimed wide', () => {
        // Over the head, under the soles, to either side, and short of the body
        expect(Body.trace(body, 100, 100, 50, 74, 150, 74)).toBeNull();
        expect(Body.trace(body, 100, 100, 50, 110, 150, 110)).toBeNull();
        expect(Body.trace(body, 100, 100, 92, 40, 92, 140)).toBeNull();
        expect(Body.trace(body, 100, 100, 108, 40, 108, 140)).toBeNull();
        expect(Body.trace(body, 100, 100, 50, 82, 90, 82)).toBeNull();
        // Through the empty corner beside the crown, and down the outside of a leg
        expect(Body.trace(body, 100, 100, 50, 77, 95.5, 77)).toBeNull();
        expect(Body.trace(body, 100, 100, 95, 98.5, 95, 140)).toBeNull();
    });

    it('reaches as wide as the shot is', () => {
        // One pixel above the crown: a thin shot misses, a shot 2 wide each way grazes the head
        expect(Body.trace(body, 100, 100, 50, 75, 150, 75)).toBeNull();
        expect(Body.trace(body, 100, 100, 50, 75, 150, 75, 2)).toMatchObject({ part: 'head', cell: cellAt(1, 0) });
        // The middle of the shot counts before its edges
        expect(Body.trace(body, 100, 100, 50, 93, 150, 93, 2)).toMatchObject({ cell: cellAt(0, 8) });
    });

    it('goes through a hole to the next living cell', () => {
        const holed = without([cellAt(0, 8)]);
        expect(Body.trace(holed, 100, 100, 50, 93, 150, 93)).toMatchObject({ cell: cellAt(1, 8), part: 'torso' });
        const tunnel = without(row(8, 0, 5));
        expect(Body.trace(tunnel, 100, 100, 50, 93, 150, 93)).toBeNull();
    });

    it('passes over a body whose legs are gone, because it has sunk', () => {
        const legless = without([...cellsOf('legL'), ...cellsOf('legR')]);
        // y 80 is the middle of a standing pilot's head; the legless one's crown is at 86
        expect(Body.trace(body, 100, 100, 50, 80, 150, 80)).toMatchObject({ part: 'head' });
        expect(Body.trace(legless, 100, 100, 50, 80, 150, 80)).toBeNull();
        expect(Body.trace(legless, 100, 100, 50, 85, 150, 85)).toBeNull();
        // The same height that was the arm is now the head
        expect(Body.trace(legless, 100, 100, 50, 93, 150, 93)).toMatchObject({ part: 'head', cell: cellAt(0, 3) });
        // And the torso is where the legs were
        expect(Body.trace(legless, 100, 100, 50, 105, 150, 105)).toMatchObject({ part: 'armL', cell: cellAt(0, 9) });
    });

    it('says how far along the path the hit is, so the nearest of two pilots can be told', () => {
        const near = Body.trace(body, 100, 100, 50, 93, 250, 93);
        const far = Body.trace(body, 200, 100, 50, 93, 250, 93);
        expect(near!.at).toBeLessThan(far!.at);
        expect(far!.at - near!.at).toBe(100);
    });
});

describe('carving', () => {
    const zero = () => 0;

    it('destroys the struck cell, and only it when one is asked', () => {
        const body = Body.fresh();
        const gone = Body.carve(body, cellAt(0, 8), 1, 0, 1);
        expect(gone).toEqual([cellAt(0, 8)]);
        expect(body[cellAt(0, 8)]).toBe(0);
        expect(Body.living(body).length).toBe(Body.living(Body.fresh()).length - 1);
    });

    it('never destroys more than asked, whatever the dice say', () => {
        for (let amount = 1; amount <= 12; amount++) {
            for (const random of [zero, () => 0.999, Math.random]) {
                const body = Body.fresh();
                const struck = cellAt(1, 3);
                const gone = Body.carve(body, struck, 1, 0, amount, 4, random);
                expect(gone.length).toBe(amount);
                expect(gone[0]).toBe(struck);
                expect(new Set(gone).size).toBe(amount);
                gone.forEach((cell) => expect(body[cell]).toBe(0));
                expect(Body.living(body).length).toBe(Body.living(Body.fresh()).length - amount);
            }
        }
    });

    it('stays within its reach of the struck cell', () => {
        const body = Body.fresh();
        const gone = Body.carve(body, cellAt(2, 8), 1, 0, 1000, 1.5);
        gone.forEach((cell) => {
            expect(Math.hypot(Body.cellX(cell) - 2, Body.cellY(cell) - 8)).toBeLessThanOrEqual(1.5);
        });
        // The cell, its four neighbours and the four diagonals
        expect(gone.length).toBe(9);
    });

    it('eats further in along the shot before it eats to the side', () => {
        const fromLeft = Body.carve(Body.fresh(), cellAt(0, 8), 1, 0, 3, 2.5, zero);
        expect(fromLeft).toEqual([cellAt(0, 8), cellAt(1, 8), cellAt(2, 8)]);

        const fromRight = Body.carve(Body.fresh(), cellAt(5, 8), -1, 0, 3, 2.5, () => 0.999);
        expect(fromRight).toEqual([cellAt(5, 8), cellAt(4, 8), cellAt(3, 8)]);

        const fromAbove = Body.carve(Body.fresh(), cellAt(2, 0), 0, 1, 3, 2.5, zero);
        expect(fromAbove).toEqual([cellAt(2, 0), cellAt(2, 1), cellAt(2, 2)]);
    });

    it('leaves cells already gone alone, and does nothing for no cell or no amount', () => {
        const body = without([cellAt(1, 8)]);
        const gone = Body.carve(body, cellAt(0, 8), 1, 0, 3, 2.5, zero);
        expect(gone).not.toContain(cellAt(1, 8));
        expect(gone.length).toBe(3);

        const whole = Body.fresh();
        expect(Body.carve(whole, -1, 1, 0, 5)).toEqual([]);
        expect(Body.carve(whole, cellAt(0, 8), 1, 0, 0)).toEqual([]);
        expect(Body.encode(whole)).toBe('');
    });
});

describe('what falls off', () => {
    it('drops nothing from a whole body, or from a hole that cuts nothing loose', () => {
        expect(Body.detach(Body.fresh())).toEqual([]);
        expect(Body.detach(without([cellAt(2, 2), cellAt(2, 8), cellAt(1, 12)]))).toEqual([]);
    });

    it('drops the lower leg when a shot goes through the leg at the knee', () => {
        const body = Body.fresh();
        // A shot from the left through row 13 takes both pixels of the left leg there
        const gone = Body.carve(body, cellAt(1, 13), 1, 0, 2, 2.5, () => 0);
        expect(gone).toEqual(row(13, 1, 2));

        const fallen = Body.detach(body);
        expect(fallen).toEqual([...row(14, 1, 2), ...row(15, 1, 2)]);
        fallen.forEach((cell) => expect(body[cell]).toBe(0));
        expect(Body.legLength(body, 'legL')).toBe(2);
        // The other leg is not held by this one
        expect(Body.legLength(body, 'legR')).toBe(5);
        // Nothing more falls the second time
        expect(Body.detach(body)).toEqual([]);
    });

    it('keeps a leg that is only half cut', () => {
        const body = without([cellAt(1, 13)]);
        expect(Body.detach(body)).toEqual([]);
    });

    it('drops the arm when the shoulder cell is destroyed', () => {
        const left = without([cellAt(0, 6)]);
        expect(Body.detach(left)).toEqual([cellAt(0, 7), cellAt(0, 8), cellAt(0, 9), cellAt(0, 10)]);
        expect(Body.condition(left).arms).toBe(1);

        // One row below the shoulder: only the shoulder pixel is left, and that is no arm either
        const upper = without([cellAt(0, 7)]);
        expect(Body.detach(upper)).toEqual([cellAt(0, 8), cellAt(0, 9), cellAt(0, 10)]);
        expect(Body.condition(upper).arms).toBe(1);

        const right = without([cellAt(5, 6)]);
        expect(Body.detach(right)).toEqual([cellAt(5, 7), cellAt(5, 8), cellAt(5, 9), cellAt(5, 10)]);
    });

    it('holds an arm at the shoulder only: cut in the middle, the hand end falls', () => {
        const body = without([cellAt(0, 8)]);
        expect(Body.detach(body)).toEqual([cellAt(0, 9), cellAt(0, 10)]);
        // The torso beside it does not hold it
        expect(body[cellAt(0, 7)]).toBe(1);
        // The hand is gone, the arm still works
        expect(Body.condition(body)).toMatchObject({ arms: 0, stumps: 0 });
    });

    it('drops the head when the neck row is destroyed', () => {
        const body = without(row(5, 1, 4));
        const fallen = Body.detach(body);
        expect(fallen.length).toBe(32 - 4);
        fallen.forEach((cell) => expect(Body.partOf(cell)).toBe('head'));
        expect(Body.living(body).some((cell) => Body.partOf(cell) === 'head')).toBe(false);
        expect(Body.condition(body)).toMatchObject({ headless: true, fatal: true });
    });

    it('keeps the head on one pixel of neck', () => {
        const body = without(row(5, 1, 3));
        expect(Body.detach(body)).toEqual([]);
    });

    it('drops nothing when the torso is cut through: both halves hold torso pixels, the cut itself kills', () => {
        const body = without([...row(8, 1, 4), ...row(9, 1, 4)]);
        expect(Body.detach(body)).toEqual([]);
        expect(Body.condition(body)).toMatchObject({ cut: true, fatal: true });
    });

    it('drops everything when no torso is left to hold it', () => {
        const body = without(cellsOf('torso'));
        const fallen = Body.detach(body);
        expect(fallen.length).toBe(32 + 5 + 5 + 10 + 10);
        expect(Body.living(body)).toEqual([]);
    });
});

describe('what a body can still do', () => {
    it('can do everything when whole', () => {
        expect(Body.condition(Body.fresh())).toEqual({ legs: 0, arms: 0, headless: false, cut: false, fatal: false, stumps: 0 });
    });

    it('loses a leg when no more than three rows of it stand', () => {
        // Four rows standing: still a leg
        expect(Body.condition(without(row(15, 1, 2))).legs).toBe(0);
        expect(Body.condition(without([...row(14, 1, 2), ...row(15, 1, 2)])).legs).toBe(1);
        expect(Body.condition(without([...row(14, 3, 4), ...row(15, 3, 4)])).legs).toBe(1);
        expect(Body.condition(without([...row(14, 1, 4), ...row(15, 1, 4)]))).toMatchObject({ legs: 2, stumps: 2, fatal: false });
    });

    it('loses an arm when no more than its shoulder pixel is left', () => {
        expect(Body.condition(without([cellAt(0, 10), cellAt(0, 9)])).arms).toBe(0);
        expect(Body.condition(without([cellAt(0, 10), cellAt(0, 9), cellAt(0, 8)])).arms).toBe(0);
        expect(Body.condition(without([cellAt(0, 10), cellAt(0, 9), cellAt(0, 8), cellAt(0, 7)])).arms).toBe(1);
        expect(Body.condition(without([cellAt(5, 10), cellAt(5, 9), cellAt(5, 8), cellAt(5, 7)]))).toMatchObject({ arms: 1, stumps: 1 });
        expect(Body.condition(without(cellsOf('armL'))).arms).toBe(1);
        expect(Body.condition(without([...cellsOf('armL'), ...cellsOf('armR')]))).toMatchObject({ arms: 2, stumps: 2, fatal: false });
    });

    it('is headless, and dead, when fewer than 11 pixels of the head are left', () => {
        const head = cellsOf('head');
        expect(Body.condition(without(head.slice(0, 21)))).toMatchObject({ headless: false, fatal: false });
        expect(Body.condition(without(head.slice(0, 22)))).toMatchObject({ headless: true, fatal: true });
        expect(Body.condition(without(head))).toMatchObject({ headless: true, fatal: true });
    });

    it('lives with one row of the torso gone from side to side: a deep wound, not a cut', () => {
        for (let y = Body.TORSO_TOP; y <= Body.TORSO_BOTTOM; y++) {
            expect(Body.condition(without(row(y, 1, 4)))).toMatchObject({ cut: false, fatal: false });
        }
        // Two emptied rows with a whole one between them are still not a cut
        expect(Body.condition(without([...row(6, 1, 4), ...row(8, 1, 4), ...row(10, 1, 4)]))).toMatchObject({ cut: false, fatal: false });
    });

    it('is cut, and dead, when two rows of the torso, one over the other, are gone from side to side', () => {
        for (let y = Body.TORSO_TOP; y < Body.TORSO_BOTTOM; y++) {
            expect(Body.condition(without([...row(y, 1, 4), ...row(y + 1, 1, 4)]))).toMatchObject({ cut: true, fatal: true });
            // One pixel left in either row: it holds
            expect(Body.condition(without([...row(y, 1, 4), ...row(y + 1, 1, 3)]))).toMatchObject({ cut: false, fatal: false });
            expect(Body.condition(without([...row(y, 2, 4), ...row(y + 1, 1, 4)]))).toMatchObject({ cut: false, fatal: false });
        }
        // The arms are not the torso: it is cut with them still on
        expect(Body.condition(without([...row(8, 1, 4), ...row(9, 1, 4)])).arms).toBe(0);
        // Holes in different rows do not add up to a cut
        expect(Body.condition(without([cellAt(1, 6), cellAt(2, 7), cellAt(3, 8), cellAt(4, 9)])).cut).toBe(false);
    });

    it('counts a stump for every limb lost', () => {
        const body = without([...cellsOf('armL'), ...cellsOf('legR')]);
        expect(Body.condition(body)).toMatchObject({ legs: 1, arms: 1, stumps: 2, fatal: false });
        const torsoOnly = without([...cellsOf('armL'), ...cellsOf('armR'), ...cellsOf('legL'), ...cellsOf('legR')]);
        expect(Body.condition(torsoOnly)).toMatchObject({ legs: 2, arms: 2, stumps: 4, fatal: false });
    });

    it('walks at full speed on two legs, 0.65 on one, 0.35 on none', () => {
        expect(Body.speedFactor(0)).toBe(1);
        expect(Body.speedFactor(1)).toBe(0.65);
        expect(Body.speedFactor(2)).toBe(0.35);
        expect(Body.speedFactor(3)).toBe(0.35);
    });
});

describe('pieces', () => {
    const sorted = (groups: number[][]) => groups.map((group) => group.slice().sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);

    it('is nothing for no cells and one piece for one cell', () => {
        expect(Body.pieces([])).toEqual([]);
        expect(Body.pieces([7])).toEqual([[7]]);
    });

    it('keeps cells that touch side to side or up and down in one piece', () => {
        const lowerLeg = [...row(14, 1, 2), ...row(15, 1, 2)];
        expect(sorted(Body.pieces(lowerLeg))).toEqual([lowerLeg]);
    });

    it('splits cells that do not touch, and corners do not count as touching', () => {
        const hand = [cellAt(0, 9), cellAt(0, 10)];
        const foot = row(15, 3, 4);
        expect(sorted(Body.pieces([...foot, ...hand]))).toEqual([hand, foot]);
        expect(sorted(Body.pieces([cellAt(1, 1), cellAt(2, 2)]))).toEqual([[cellAt(1, 1)], [cellAt(2, 2)]]);
    });

    it('does not join the end of one row to the start of the next', () => {
        expect(Body.pieces([cellAt(5, 3), cellAt(0, 4)]).length).toBe(2);
    });

    it('gives every cell to exactly one piece', () => {
        const head = cellsOf('head');
        const arm = cellsOf('armR');
        const groups = Body.pieces([...head, ...arm]);
        expect(groups.length).toBe(2);
        expect(groups.flat().sort((a, b) => a - b)).toEqual([...head, ...arm].sort((a, b) => a - b));
    });
});

describe('rules a game can change', () => {
    it('keeps the defaults when nothing is changed, and changes only what is asked', () => {
        expect(Wounds.rulesWith({})).toEqual(Wounds.DEFAULT_RULES);
        const headHurtsMore = Wounds.rulesWith({ zones: { head: 3 } as never });
        expect(headHurtsMore.zones).toEqual({ ...Wounds.DEFAULT_RULES.zones, head: 3 });
        expect(Wounds.zoneOf('head', headHurtsMore)).toBe(3);
        expect(Wounds.zoneOf('torso', headHurtsMore)).toBe(1);
        expect(Object.isFrozen(Wounds.DEFAULT_RULES)).toBe(true);
    });

    it('cuts on one row when a game says one row is enough', () => {
        const oneRow = without(row(8, 1, 4));
        expect(Wounds.condition(oneRow).cut).toBe(false);
        expect(Wounds.condition(oneRow, Wounds.rulesWith({ cutRows: 1 }))).toMatchObject({ cut: true, fatal: true });
        // Three rows needed: two are not enough
        const twoRows = without([...row(8, 1, 4), ...row(9, 1, 4)]);
        expect(Wounds.condition(twoRows, Wounds.rulesWith({ cutRows: 3 })).cut).toBe(false);
    });

    it('loses limbs and the head where the rules say', () => {
        const shortLeg = without([...row(14, 1, 2), ...row(15, 1, 2)]); // three rows standing
        expect(Wounds.condition(shortLeg, Wounds.rulesWith({ legLostAt: 2 })).legs).toBe(0);
        const noHand = without([cellAt(0, 10), cellAt(0, 9)]); // three arm cells left
        expect(Wounds.condition(noHand, Wounds.rulesWith({ armLostAt: 3 })).arms).toBe(1);
        expect(Wounds.condition(without(cellsOf('head').slice(0, 5)), Wounds.rulesWith({ headlessUnder: 28 })).headless).toBe(true);
        expect(Wounds.speedFactor(1, Wounds.rulesWith({ speed: [1, 0.5, 0.2] }))).toBe(0.5);
    });
});

describe('one shot, start to end', () => {
    it('carves and lets go of what is no longer held', () => {
        const body = Grid.fresh();
        const { gone, fallen } = Wounds.shoot(body, cellAt(1, 13), 1, 0, 2, 2.5, () => 0);
        expect(gone).toEqual(row(13, 1, 2));
        expect(fallen).toEqual([...row(14, 1, 2), ...row(15, 1, 2)]);
        expect(Wounds.encode(body)).not.toBe('');
    });

    it('scales the placement: a doll at 1 world pixel a cell is hit where it is drawn', () => {
        const body = Grid.fresh();
        const place = Wounds.standAt(body, 50, 100);
        expect(place).toEqual({ left: 47, top: 84, px: 1 });
        expect(Wounds.trace(body, place, 0, 87.5, 100, 87.5)).toMatchObject({ cell: cellAt(0, 3), part: 'head' });
        expect(Wounds.trace(body, Wounds.standAt(body, 50, 100, 4), 0, 87.5, 100, 87.5)).toMatchObject({ part: 'legL', cell: cellAt(1, 12) });
    });
});

describe('a server can take the wound model alone', () => {
    it('wounds.ts imports nothing but grid.ts, and grid.ts imports nothing', async () => {
        const { readFileSync } = await import('node:fs');
        const imports = (f: string) => [...readFileSync(new URL(`../src/doll/${f}`, import.meta.url), 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]);
        expect(imports('wounds.ts')).toEqual(['./grid']);
        expect(imports('grid.ts')).toEqual([]);
    });
});
