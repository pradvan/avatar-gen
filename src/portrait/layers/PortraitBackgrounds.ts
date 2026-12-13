/**
 * PortraitBackgrounds: picks and paints the portrait back plate.
 *
 * The scene painters live in scenes.ts; which scenes exist and which ones a
 * job rolls come from the active AvatarConfig (config/space.ts by default).
 * Built in on top of any config: 'gradient', 'solid', 'blur', 'none'.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { SeededRNG } from '../../core/SeededRNG';
import type { BackgroundType } from '../PortraitTypes';
import type { FactionArchetype } from '../../factions/factions';
import { dressFactionBackdrop } from '../../factions/factionDress';
import { getAvatarConfig } from '../../config/active';
import { SPACE_CONFIG } from '../../config/space';
import { fill, paintBlur, paintGradient } from './scenes';
import { SEA_SCENES } from './scenesSea';

/**
 * The space scenes a seed can roll (SPACE_CONFIG): the ones in a job's or the civilian `backgrounds`. The scenes
 * picked only by name are in UNIVERSE_SCENES; the active list of all is Object.keys(getAvatarConfig().scenes).
 */
export const SCENE_BACKGROUNDS: BackgroundType[] = (() => {
  const rolled = new Set([...SPACE_CONFIG.civilian.backgrounds, ...Object.values(SPACE_CONFIG.jobs).flatMap((j) => j.backgrounds)]);
  return Object.keys(SPACE_CONFIG.scenes).filter((s) => rolled.has(s)) as BackgroundType[];
})();

/** Seed-stable scene pick used when no backgroundType is passed. */
export function defaultBackgroundFor(seed: number, job?: string): BackgroundType {
  const cfg = getAvatarConfig();
  const rng = new SeededRNG((seed ^ 0x5bd1e995) || 1);
  const pool = (job && Object.prototype.hasOwnProperty.call(cfg.jobs, job) && cfg.jobs[job]!.backgrounds) || cfg.civilian.backgrounds;
  return (rng.pick(pool) ?? 'nebula') as BackgroundType;
}

export function paintPortraitBackground(
  buf: PixelBuffer,
  type: string,
  seed: number,
  solidColor?: string,
  factionArchetype?: FactionArchetype,
): void {
  switch (type) {
    case 'none':
      return;
    case 'solid':
      fill(buf, solidColor || '#1a2030');
      break;
    case 'gradient':
      paintGradient(buf, solidColor);
      break;
    case 'blur':
      paintBlur(buf, seed);
      break;
    default: {
      const scenes = getAvatarConfig().scenes;
      const own = Object.prototype.hasOwnProperty.call(scenes, type) ? scenes[type] : undefined;
      // The sea scenes are picked by name under any config (no other config rolls them).
      const scene = own ?? (Object.prototype.hasOwnProperty.call(SEA_SCENES, type) ? SEA_SCENES[type as keyof typeof SEA_SCENES] : undefined);
      if (scene) scene(buf, seed);
      else paintBlur(buf, seed);
      break;
    }
  }
  if (factionArchetype && type !== 'none' && type !== 'solid') {
    dressFactionBackdrop(buf, factionArchetype, seed);
  }
}
