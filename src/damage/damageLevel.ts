/**
 * damageLevel — the ONE HP-fraction → battle-damage level (0–3) mapping,
 * shared by every avatar renderer.
 *
 * The walker's baked blood/bruise/tear buckets and the portrait's face
 * damage both read it, so they can never disagree. Bucketed so a frame
 * set only re-renders a few times per fight.
 *
 * PURE — no DOM, no RNG. Mark vocabulary for both painters lives in
 * `faceDamage.ts` (cheek cut → socket bruise → mottled black eye on ONE side).
 */
export function damageLevelFor(hp: number, maxHp: number): number {
  // Guard non-finite inputs (undefined/NaN) so a transient never flashes a
  // critical face on a full-health pilot. The walker only ever passes finite
  // positive sim HP, so this is byte-identical for every real frame.
  if (!(maxHp > 0) || !Number.isFinite(hp)) return 0;
  const f = hp / maxHp;
  return f > 0.66 ? 0 : f > 0.4 ? 1 : f > 0.18 ? 2 : 3;
}

/** The render-input damage level accepted across the portrait/walker painters. */
export type DamageLevel = 0 | 1 | 2 | 3;

export type { FaceDamageMark } from './faceDamage';
export { FACE_DAMAGE, faceDamageMarks, hasFaceMark } from './faceDamage';
