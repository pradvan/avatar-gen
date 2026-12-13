/**
 * avatar-gen doll entry: the face (face.ts) plus the 6 x 16 and 3 x 8 dolls, without the 24 x 28 walker.
 * For a game that draws small people: the bundle avatar-doll.js.
 */
export * from './face';
export * as Doll from './doll/index';
export * as DollWounds from './doll/hurt';
export * as HeldItem from './doll/held';
export * as PixelFont from './doll/font';
// the voxel doll: the same person as a body of voxels (ten jointed parts), posed without steps, drawn from any angle
export * as VoxelDoll from './voxel/index';
