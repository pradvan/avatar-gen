/**
 * avatar-gen: seeded pixel-art avatars. The face (see face.ts) plus the
 * full-body sprite generator (walk, run, jump, gestures, combat moves, four
 * ortho views) driven by the same identity.
 */
export * from './face';
export { dressWalkerCreed } from './factions/factionDress';
export * from './body/AvatarWalkerGenerator';
