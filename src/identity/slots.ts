/**
 * Editor helpers brought back from Scrapship's pilot editor. They sit over the identity
 * and add no new identity field: resolveIdentity still takes `accessories` and the two head stretches.
 *
 * - Eyewear and an extra: the identity carries one accessories list; an editor offers one thing on the eyes and one
 *   other thing. Setting one keeps what the seed rolled of the other kind.
 * - Width and length: the head's two stretches by name (narrow, normal, wide; short, normal, long).
 * - A face from a name: someone with no face of their own looks the same wherever their name shows.
 */

/** Accessories that sit on the eyes (only one at a time). */
export const EYEWEAR: readonly string[] = ['glasses', 'shades', 'visor', 'goggles', 'monocle', 'eyepatch', 'eyepatch_right'];
const isEye = (a: string) => EYEWEAR.includes(a);

/** What is on the eyes ('none' when nothing). */
export const eyewearOf = (accessories: readonly string[] = []): string => accessories.find(isEye) ?? 'none';
/** The one other accessory an editor shows ('none' when nothing). */
export const extraOf = (accessories: readonly string[] = []): string => accessories.find((a) => !isEye(a) && a !== 'none') ?? 'none';

/**
 * The accessories list with the eyewear and/or the extra set (undefined leaves that kind as rolled; 'none' takes it
 * off). The rest of the rolled list stays, eyewear first.
 */
export function withAccessories(rolled: readonly string[] = [], set: { eyewear?: string; extra?: string }): string[] {
  const acc = rolled.filter((a) => a !== 'none');
  const eye = set.eyewear != null ? [set.eyewear] : acc.filter(isEye);
  const rest = set.extra != null ? [set.extra] : acc.filter((a) => !isEye(a));
  return eye.concat(rest).filter((a) => a !== 'none');
}

/** The head's width stretch by name (resolveIdentity's faceWidthJitter, -0.05..0.05). */
export const FACE_WIDTHS: Readonly<Record<string, number>> = { narrow: -0.05, normal: 0, wide: 0.05 };
/** The head's length stretch by name (faceHeightJitter, -0.03..0.03). */
export const FACE_LENGTHS: Readonly<Record<string, number>> = { short: -0.03, normal: 0, long: 0.03 };
const third = (v: number | undefined, end: number, names: [string, string, string]) =>
  !Number.isFinite(v) ? names[1] : v! < -end / 3 ? names[0] : v! > end / 3 ? names[2] : names[1];
/** A rolled width stretch as its name: the outer thirds of the range are narrow and wide. */
export const widthName = (jitter: number | undefined): string => third(jitter, 0.05, ['narrow', 'normal', 'wide']);
/** A rolled length stretch as its name. */
export const lengthName = (jitter: number | undefined): string => third(jitter, 0.03, ['short', 'normal', 'long']);

/**
 * A seed from a name (32-bit FNV-1a over the name trimmed and in capitals, so "Ada " and "ADA" are one person).
 * The same hash Scrapship uses, so a name gives the same face in both.
 */
export function seedFromName(name: string | null | undefined): number {
  let h = 2166136261;
  for (const ch of String(name ?? '').trim().toUpperCase()) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h >>> 0;
}
