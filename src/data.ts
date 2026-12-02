/**
 * Bundled avatar data (face templates, jobs, names, palettes, hair). Importing
 * this module injects it into the data holders; the package root imports it,
 * so `import { ... } from 'avatar-gen'` is ready to draw with no setup.
 * Call the holders' injectData() afterwards to swap in your own data.
 */
import faceTemplates from './data/face-templates.json';
import jobConfigs from './data/job-configs.json';
import namePools from './data/name-pools.json';
import proceduralConfig from './data/procedural-config.json';
import colorPalettes from './data/color-palettes.json';
import hairStyles from './data/hair-styles.json';
import facialHair from './data/facial-hair.json';
import { PortraitTemplatesData } from './portrait/PortraitTemplates';
import { PortraitPalettesData } from './portrait/PortraitPalettes';
import { PortraitStylesData } from './portrait/PortraitStyles';
import type {
  FaceTemplates, JobConfigs, NamePools, ProceduralConfig, ColorPalettes, HairStyles, FacialHairData,
} from './portrait/PortraitDataTypes';

export function loadBundledData(): void {
  PortraitTemplatesData.injectData(
    faceTemplates as unknown as FaceTemplates,
    jobConfigs as unknown as JobConfigs,
    namePools as unknown as NamePools,
    proceduralConfig as unknown as ProceduralConfig,
  );
  PortraitPalettesData.injectData(colorPalettes as unknown as ColorPalettes);
  PortraitStylesData.injectData(hairStyles as unknown as HairStyles, facialHair as unknown as FacialHairData);
}

loadBundledData();
