/**
 * The labelled option lists for an avatar editor (skin, hair colour, eye
 * colour), as SPACE_CONFIG has them. They live in the config now
 * (`options`); attributeChoices() gives every editor list for any config.
 */
import { SPACE_CONFIG } from '../config/space';

export const SKIN_OPTIONS = SPACE_CONFIG.options.skin;
export const HAIR_COLOR_OPTIONS = SPACE_CONFIG.options.hairColor;
export const EYE_COLOR_OPTIONS = SPACE_CONFIG.options.eyeColor;
