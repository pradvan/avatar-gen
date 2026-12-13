/**
 * avatar-gen: seeded pixel-art avatars. The face (see face.ts) plus the
 * full-body sprite generator (walk, run, jump, gestures, combat moves, four
 * ortho views) driven by the same identity, and the 6 x 16 pixel doll.
 */
export * from './face';
export { dressWalkerCreed } from './factions/factionDress';
export * from './body/AvatarWalkerGenerator';
// the doll, 6 x 16 pixels: Doll (grid, look, poses, clock, drawing); optional DollWounds, HeldItem, PixelFont
export * as Doll from './doll/index';
export * as DollWounds from './doll/hurt';
export * as HeldItem from './doll/held';
export * as PixelFont from './doll/font';
// the voxel doll: the same person as a body of voxels (ten jointed parts), posed without steps, drawn from any angle
export * as VoxelDoll from './voxel/index';
