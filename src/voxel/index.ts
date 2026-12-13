/**
 * The voxel doll: the 6 x 16 pixel doll made solid, from the same identity and look. A body of ten jointed parts
 * (body.ts), a clock that moves its joints without a step (pose.ts), and a picture of it from any angle (sprite.ts).
 * Exported as the `VoxelDoll` namespace. One person, three ways to draw them: the pixel doll, this body in a 3D
 * renderer of your own, or voxelSprite for 2.5D and pixel games.
 */
export * from './body';
export * from './pose';
export * from './sprite';
