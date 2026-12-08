/**
 * CharacterPortraitGenerator - Procedural pixel-art character portrait generation
 *
 * Generates deterministic character portraits using seeded RNG and canvas-based
 * pixel-by-pixel rendering. Follows the same patterns as PlanetscapeGenerator
 * and PlanetSphereGenerator.
 *
 * Features:
 * - 64x64 native resolution with NEAREST filter upscaling
 * - Seeded deterministic generation (same seed = same portrait)
 * - Layer-based composition (background, body, face, hair, accessories)
 * - Job-based styling (different accessories/clothing per NPC job)
 */

import { SeededRNG } from "../core/SeededRNG";
import { resolveIdentity } from "../identity/AvatarIdentity";
import { getAvatarConfig } from "../config/active";
import { PixelBuffer } from "../core/PixelBuffer";
import { PERF, avatarStats, started, spent } from "../core/perf";
import { NPCJob, NPC_JOBS } from "./jobs";
import {
  PortraitParams,
  DerivedAppearance,
  Gender,
  SkinPalette,
  EyePalette,
  ClothingPalette,
  FaceTemplate,
  FeaturePlacement,
  HairStyleType,
  FacialHairType,
  NoseType,
  HeadwearType,
  ClothingType,
  AccessoryType,
  JawCurve,
  PortraitLayer,
  PortraitLayerType,
  AnimatedPortrait,
  Vector3D,
  HeadRotation,
  EyeGaze,
  BlinkState,
  EyebrowExpression,
  MouthExpression,
  ExpressionState,
  GazeBehaviorState,
  GazeBehaviorMode,
  LAYER_PARALLAX_CONFIG,
  DEFAULT_LIGHT_DIRECTION,
} from "./PortraitTypes";
import {
  PortraitPalettesData,
  blendColors,
  lightenColor,
} from "./PortraitPalettes";
import {
  PortraitTemplatesData,
  pickWeighted,
} from "./PortraitTemplates";
import {
  PORTRAIT_SIZE,
  PORTRAIT_CENTER_X,
  portraitFaceBox,
} from "./PortraitStyles";
import { paintBust } from "./layers/PortraitGarments";
import { paintHeadwear, headwearCoversHair, headwearHidesHair } from "./layers/PortraitHeadwear";
import { paintPortraitDamage, damageGeomOf } from "./layers/PortraitDamage";
import { paintHairBack, paintHairFront, hairCoversEars } from "./layers/PortraitHair";
import { paintFacialHair } from "./layers/PortraitFacialHair";
import {
  headGeomOf, faceAnchorsOf, showsScalp, paintHead, paintEars, paintNeck, paintBrow, paintNose, paintMouthClosed, paintAgeLines, paintSkinMark,
  browColorOf, earLobeOf, type HeadGeom, type FaceAnchors, type BrowShape,
} from "./layers/PortraitHead";
import { paintAccessory } from "./layers/PortraitAccessories";
import { paintEye, paintEyeSocket, paintEyeIris, paintEyeBlink, browLiftOf } from "./layers/PortraitEyes";
import { paintPortraitBackground, defaultBackgroundFor } from "./layers/PortraitBackgrounds";

// ============================================================================
// Constants
// ============================================================================

/** The layers of a living portrait, back to front. */
const LAYER_ORDER: readonly PortraitLayerType[] = [
  "background",
  "backHair",
  "body",
  "face",
  "eyeSockets",  // Eye whites/sclera - moves with face
  "eyeIris",     // Iris/pupils - follows gaze independently
  "features",    // Eyebrows, nose, mouth
  "facialHair",
  "damage",      // pilot-HP face damage
  "frontHair",
  "headwear",
  "accessories",
];

/** The one buffer every layer repaint is painted in (see repaintLayer). */
let scratch: PixelBuffer | null = null;

/** A still portrait being painted a piece at a time (see beginCanvas). */
export interface PortraitBuild {
  /** Do the next piece. true while there is more to do; false once the picture is ready. */
  step(): boolean;
  /** Pieces still to do. */
  readonly left: number;
  /** The picture, once the last step is done (null before). */
  readonly canvas: HTMLCanvasElement | null;
}

/**
 * A layered portrait being built a piece at a time (see beginAnimatedPortrait): each step() paints one layer and
 * the last one puts the picture together.
 */
export interface AnimatedPortraitBuild {
  /** Do the next piece. true while there is more to do; false once the portrait is ready. */
  step(): boolean;
  /** Pieces still to do. */
  readonly left: number;
  /** The portrait, once the last step is done (null before). */
  readonly portrait: AnimatedPortrait | null;
}

// ============================================================================
// Generator Class
// ============================================================================

export class CharacterPortraitGenerator {
  private seed: number;
  private rng: SeededRNG;

  constructor(seed: number) {
    this.seed = seed;
    this.rng = new SeededRNG(seed);
  }

  // ==========================================================================
  // Public API
  // ==========================================================================

  /**
   * Generate the portrait as a canvas
   */
  public generateCanvas(params: PortraitParams, expressionState?: ExpressionState): HTMLCanvasElement {
    const build = this.beginCanvas(params, expressionState);
    while (build.step()) { /* every piece now */ }
    return build.canvas!;
  }

  /**
   * The same still portrait, painted a piece at a time (the scene, the hair behind, the bust, the head, the
   * features, the hair in front, the hat): call step() until it gives false, then `canvas` is the picture
   * generateCanvas() gives, pixel for pixel. For a host that spreads the work over frames (WarmQueue).
   */
  public beginCanvas(params: PortraitParams, expressionState?: ExpressionState): PortraitBuild {
    // Reset RNG for determinism
    this.rng = new SeededRNG(this.seed);
    avatarStats.portraits++;

    // Create pixel buffer
    const buf = new PixelBuffer(PORTRAIT_SIZE, PORTRAIT_SIZE);
    let derived: DerivedAppearance | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let at = 0;
    const pieces = 8;
    return {
      get left() { return pieces - at; },
      get canvas() { return canvas; },
      step: (): boolean => {
        if (at >= pieces) return false;
        const t0 = started();
        // Derive appearance from seed
        const d = derived ?? (derived = this.deriveAppearance(params));
        // Render layers back-to-front
        switch (at) {
          case 0:
            this.renderBackground(buf, params);
            break;
          case 1:
            this.renderBackHair(buf, d);
            break;
          case 2:
            this.renderNeck(buf, d);
            this.renderBody(buf, d);
            break;
          case 3:
            this.renderFace(buf, d);
            this.renderEars(buf, d);
            break;
          case 4:
            // Use expression-aware rendering if expression provided
            if (expressionState) {
              this.renderFacialFeaturesWithExpression(buf, d, expressionState);
            } else {
              this.renderFacialFeatures(buf, d);
            }
            this.renderFacialHair(buf, d);
            // pilot-HP face damage: after features/facialHair,
            // before frontHair/headwear/accessories so hats/glasses occlude the marks.
            if (params.damage) paintPortraitDamage(buf, params.damage, damageGeomOf(d));
            break;
          case 5:
            this.renderFrontHair(buf, d);
            break;
          case 6:
            this.renderHeadwear(buf, d);
            this.renderAccessories(buf, d);
            break;
          default:
            canvas = buf.toCanvas();
        }
        at++;
        spent(t0, "makeMs");
        return at < pieces;
      },
    };
  }

  /**
   * Render facial features with expression support
   */
  private renderFacialFeaturesWithExpression(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    expressionState: ExpressionState
  ): void {
    const placement = derived.featurePlacement;
    const template = derived.faceTemplate;

    const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);

    // Eyes - positioned in upper-middle area of face
    const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
    this.renderEyes(buf, derived, eyeY, placement.eyeSpacing);

    // Eyebrows with expression — 2px above eye bed (walker spacing)
    this.renderEyebrowsWithExpression(buf, derived, eyeY, placement.eyeSpacing, expressionState.eyebrows);

    // Nose - center of face
    const noseY = Math.floor(faceTop + faceHeight * placement.noseY);
    this.renderNose(buf, derived, noseY);

    // Mouth with expression
    const mouthY = Math.floor(faceTop + faceHeight * placement.mouthY);
    this.renderMouthWithExpression(buf, derived, mouthY, placement.mouthWidth, expressionState.mouth, expressionState.mouthOpenProgress);
  }

  /**
   * Generate a random name based on seed and gender
   */
  public generateName(gender?: Gender): string {
    const rng = new SeededRNG(this.seed + 12345);
    const g = gender || (rng.chance(0.5) ? "male" : "female");

    // Config names win; else the bundled name-pools.json.
    const names = getAvatarConfig().names;
    const firstNames = names
      ? (g === "male" ? names.male : names.female)
      : (g === "male" ? PortraitTemplatesData.FIRST_NAMES_MALE : PortraitTemplatesData.FIRST_NAMES_FEMALE);
    const firstName = rng.pick(firstNames) || "Unknown";
    const lastName = rng.pick(names ? names.last : PortraitTemplatesData.LAST_NAMES) || "Spacer";

    return `${firstName} ${lastName}`;
  }

  /**
   * Get the derived appearance without rendering
   */
  public getAppearance(params: PortraitParams): DerivedAppearance {
    this.rng = new SeededRNG(this.seed);
    return this.deriveAppearance(params);
  }

  // ==========================================================================
  // Appearance Derivation
  // ==========================================================================

  /**
   * a thin delegate to the canonical resolver. The whole
   * appearance roll (verbatim RNG order) lives in `resolveIdentity`; this
   * method only maps the resolved record into the render-facing
   * DerivedAppearance (palette objects + face template lookup).
   */
  private deriveAppearance(params: PortraitParams): DerivedAppearance {
    const resolved = resolveIdentity(params.seed ?? this.seed, {
      job: params.job,
      gender: params.gender,
      skinTone: params.skinTone,
      hairColor: params.hairColor,
      eyeColor: params.eyeColor,
      faceShape: params.faceShape,
      eyeShape: params.eyeShape,
      age: params.age,
      skinMark: params.skinMark,
      noseType: params.noseType,
      faceWidthJitter: params.faceWidthJitter,
      faceHeightJitter: params.faceHeightJitter,
      hairStyle: params.hairStyle,
      facialHair: params.facialHair,
      headwear: params.headwear,
      clothing: params.clothing,
      clothingColor: params.clothingColor,
      accessories: params.accessories,
      factionArchetype: params.factionArchetype,
    });

    const jawCurve = resolved.detail.faceShape;
    const faceTemplate = { ...PortraitTemplatesData.FACE_TEMPLATES[jawCurve] };
    const featurePlacement = { ...PortraitTemplatesData.FEATURE_PLACEMENTS[jawCurve] };
    faceTemplate.widthRatio += resolved.detail.faceWidthJitter;
    faceTemplate.heightRatio += resolved.detail.faceHeightJitter;

    const skinPalette = PortraitPalettesData.SKIN_PALETTES[resolved.skinTone] || PortraitPalettesData.SKIN_PALETTES.medium;
    const hairPalette = PortraitPalettesData.HAIR_PALETTES[resolved.hairColor] || PortraitPalettesData.HAIR_PALETTES.brown;
    const eyePalette = PortraitPalettesData.EYE_PALETTES[resolved.eyeColor] || PortraitPalettesData.EYE_PALETTES.brown;
    // Garment-driven color: the colorway key — not the job — picks the
    // clothing palette. Job readability survives via signature colorways.
    const clothingPalette =
      PortraitPalettesData.CLOTHING_PALETTES[resolved.clothingColor] || PortraitPalettesData.CLOTHING_PALETTES.neutral;

    return {
      gender: resolved.gender as Gender,
      faceTemplate,
      featurePlacement,
      faceShapeKey: jawCurve,
      skinPalette,
      hairPalette,
      eyePalette,
      clothingPalette,
      skinToneKey: resolved.skinTone,
      hairColorKey: resolved.hairColor,
      eyeColorKey: resolved.eyeColor,
      hairStyle: resolved.hairStyle as HairStyleType,
      facialHair: resolved.facialHair as FacialHairType,
      noseType: resolved.detail.noseType as NoseType,
      eyeShape: resolved.detail.eyeShape,
      age: resolved.detail.age,
      skinMark: resolved.detail.skinMark,
      headwear: resolved.headwear as HeadwearType,
      clothing: resolved.clothing as ClothingType,
      accessories: resolved.accessories as AccessoryType[],
      hasEarring: resolved.accessories.includes("earring"),
      hasScar: resolved.detail.hasScar,
      scarSide: resolved.detail.scarSide,
      factionArchetype: params.factionArchetype ?? resolved.factionArchetype,
    };
  }

  // ==========================================================================
  // Rendering - Background
  // ==========================================================================

  private renderBackground(buf: PixelBuffer, params: PortraitParams): void {
    const bgType = params.backgroundType ?? defaultBackgroundFor(this.seed, params.job);
    paintPortraitBackground(buf, bgType, this.seed, params.backgroundColor, params.factionArchetype);
  }

  // ==========================================================================
  // Rendering - Body & Clothing
  // ==========================================================================

  /**
   * the garment bust is now the imperative
   * `paintBust` painter (walker family idiom + gender builds), not JSON row
   * templates. The generator only supplies the resolved palette/skin/gender.
   */
  private renderBody(buf: PixelBuffer, derived: DerivedAppearance): void {
    paintBust(buf, {
      clothing: derived.clothing,
      clothingPalette: derived.clothingPalette,
      skinPalette: derived.skinPalette,
      gender: derived.gender,
      factionArchetype: derived.factionArchetype,
    });
  }

  private renderNeck(buf: PixelBuffer, derived: DerivedAppearance): void {
    paintNeck(buf, this.headGeom(derived), derived.skinPalette);
  }

  // ==========================================================================
  // Rendering - Face
  // ==========================================================================

  private renderFace(buf: PixelBuffer, derived: DerivedAppearance): void {
    // the head is now FLAT CEL shading + a crisp 1px
    // outline (walker idiom), not the multi-factor lighting model. Geometry
    // (face template widths, faceTop/faceHeight, anchor positions) is UNCHANGED
    // so the animation eye/brow/mouth anchors line up .
    this.paintHead(buf, derived);
  }

  /** The scalp shows (bald, buzzed...) unless a covering hides the whole head of hair. */
  private scalp(derived: DerivedAppearance): boolean {
    return showsScalp(derived.hairStyle) && !headwearHidesHair(derived.headwear);
  }

  /** Head geometry for this face: every painter fits to this silhouette. */
  private headGeom(derived: DerivedAppearance): HeadGeom {
    return headGeomOf(derived.faceTemplate, this.scalp(derived));
  }

  private anchors(derived: DerivedAppearance): FaceAnchors {
    return faceAnchorsOf(derived.faceTemplate, derived.featurePlacement);
  }

  /** Cel head fill + outline (shared by the static and animated paths). */
  private paintHead(buf: PixelBuffer, derived: DerivedAppearance, lightX: number = DEFAULT_LIGHT_DIRECTION.x): void {
    const g = this.headGeom(derived);
    paintHead(buf, g, derived.skinPalette, this.scalp(derived), lightX);
    if (derived.age === "older") paintAgeLines(buf, g, this.anchors(derived), derived.skinPalette);
    if (derived.skinMark !== "none") paintSkinMark(buf, derived.skinMark, g, this.anchors(derived), derived.skinPalette, this.seed);
  }

  private renderEars(buf: PixelBuffer, derived: DerivedAppearance): void {
    if (hairCoversEars(derived.hairStyle) && !headwearHidesHair(derived.headwear)) return;
    paintEars(buf, this.headGeom(derived), derived.skinPalette, this.anchors(derived).eyeY);
  }

  // ==========================================================================
  // Rendering - Facial Features
  // ==========================================================================

  private renderFacialFeatures(buf: PixelBuffer, derived: DerivedAppearance): void {
    const placement = derived.featurePlacement;
    const template = derived.faceTemplate;

    // Use new face dimensions (matching renderFace)
    const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);

    // Eyes - positioned in upper-middle area of face
    const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
    this.renderEyes(buf, derived, eyeY, placement.eyeSpacing);

    // Eyebrows — 2px above the eye bed (walker: brow row sits on headY+2, eye on +3)
    this.renderEyebrows(buf, derived, eyeY, placement.eyeSpacing);

    // Nose - center of face
    const noseY = Math.floor(faceTop + faceHeight * placement.noseY);
    this.renderNose(buf, derived, noseY);

    // Mouth - lower face area
    const mouthY = Math.floor(faceTop + faceHeight * placement.mouthY);
    this.renderMouth(buf, derived, mouthY, placement.mouthWidth);
  }

  private renderEyes(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    eyeY: number,
    spacing: number
  ): void {
    const eyePalette = derived.eyePalette;
    const halfSpacing = Math.floor(spacing / 2);

    // Left eye
    this.renderEye(buf, PORTRAIT_CENTER_X - halfSpacing, eyeY, eyePalette, false, 0, 0, derived.eyeShape);

    // Right eye
    this.renderEye(buf, PORTRAIT_CENTER_X + halfSpacing, eyeY, eyePalette, true, 0, 0, derived.eyeShape);
  }

  private renderEye(
    buf: PixelBuffer,
    cx: number,
    cy: number,
    palette: EyePalette,
    isRight: boolean,
    irisOffsetX: number = 0,
    irisOffsetY: number = 0,
    shape: string = "round"
  ): void {
    paintEye(buf, cx, cy, palette, irisOffsetX, irisOffsetY, shape, isRight ? -1 : 1);
  }

  private renderEyebrows(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    eyeY: number,
    spacing: number
  ): void {
    this.renderEyebrowsWithExpression(buf, derived, eyeY, spacing, "neutral");
  }

  /** Brows in the hair colour, one 5px stroke each, bent by the expression. */
  private renderEyebrowsWithExpression(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    eyeY: number,
    spacing: number,
    expression: EyebrowExpression
  ): void {
    const color = browColorOf(derived.hairPalette, derived.skinPalette);
    const half = Math.floor(spacing / 2);
    const shape: BrowShape = expression === "one_raised" ? "neutral" : expression;
    const browY = eyeY - browLiftOf(derived.eyeShape);
    paintBrow(buf, PORTRAIT_CENTER_X - half, browY, 1, expression === "one_raised" ? "raised" : shape, color);
    paintBrow(buf, PORTRAIT_CENTER_X + half, browY, -1, shape, color);
  }

  private renderNose(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    noseY: number
  ): void {
    paintNose(buf, derived.noseType, noseY, derived.skinPalette);
  }

  private renderMouth(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    mouthY: number,
    width: number
  ): void {
    const halfWidth = Math.min(3, Math.max(1, Math.floor(width / 2)));
    paintMouthClosed(buf, mouthY, halfWidth, derived.skinPalette, derived.gender, "neutral");
  }

  /**
  /**
   * Render mouth with expression and breathing animation.
   * Base shapes stay walker-chunky (short deep lines); open-mouth visemes
   * still get a dark gap for speech without painting full doll lips.
   */
  private renderMouthWithExpression(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    mouthY: number,
    width: number,
    expression: MouthExpression,
    openProgress: number
  ): void {
    const palette = derived.skinPalette;
    const halfWidth = Math.min(3, Math.max(1, Math.floor(width / 2)));
    const cx = PORTRAIT_CENTER_X;

    paintMouthClosed(buf, mouthY, halfWidth, palette, derived.gender, expression);

    // Open-mouth visemes for speech animation. These take priority over the
    // base expression shape but preserve the expression's mouth corners so a
    // smiling character still reads as smiling while talking.
    const teeth = "#ded6c4";
    const teethShadow = "#b8b0a0";
    const tongue = "#a04848";
    const mouthDark = "#1a1a1a";
    const mouthDeep = "#0d0d0d";
    const cornerLift = expression === "smile" ? 1 : expression === "frown" ? -1 : 0;

    // Wide open - vowels ("ah"): tall oval, upper teeth + tongue
    if (openProgress > 0.65) {
      // Clear the mouth area
      buf.fillRect(PORTRAIT_CENTER_X - halfWidth - 1, mouthY - 1, halfWidth * 2 + 3, 5, palette.base);

      // Dark mouth interior (oval: narrower at top and bottom)
      buf.fillRect(PORTRAIT_CENTER_X - halfWidth + 1, mouthY, halfWidth * 2 - 1, 3, mouthDark);
      buf.fillRect(PORTRAIT_CENTER_X - halfWidth + 2, mouthY + 1, halfWidth * 2 - 3, 1, mouthDeep);

      // Upper teeth row just under the top lip
      for (let dx = -halfWidth + 2; dx <= halfWidth - 2; dx++) {
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY, (dx % 2 === 0) ? teeth : teethShadow);
      }

      // Tongue hint at the bottom center
      buf.fillRect(PORTRAIT_CENTER_X - 1, mouthY + 2, 3, 1, tongue);

      // Upper lip (thin dark line), corners follow expression
      for (let dx = -halfWidth; dx <= halfWidth; dx++) {
        const isCorner = Math.abs(dx) >= halfWidth - 1;
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY - 1 + (isCorner ? -cornerLift : 0), palette.deep);
      }

      // Lower lip highlight
      for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) {
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY + 3, palette.shadow);
      }
      return;
    }

    // Half open - open consonants ("eh"): shorter opening, teeth visible
    if (openProgress > 0.4) {
      // Clear the mouth area
      buf.fillRect(PORTRAIT_CENTER_X - halfWidth - 1, mouthY - 1, halfWidth * 2 + 3, 4, palette.base);

      // Interior
      buf.fillRect(PORTRAIT_CENTER_X - halfWidth + 1, mouthY, halfWidth * 2 - 1, 2, mouthDark);

      // Teeth row
      for (let dx = -halfWidth + 2; dx <= halfWidth - 2; dx++) {
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY, (dx % 2 === 0) ? teeth : teethShadow);
      }

      // Upper lip, corners follow expression
      for (let dx = -halfWidth; dx <= halfWidth; dx++) {
        const isCorner = Math.abs(dx) >= halfWidth - 1;
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY - 1 + (isCorner ? -cornerLift : 0), palette.deep);
      }

      // Lower lip
      for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) {
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY + 2, palette.shadow);
      }
      return;
    }

    // Slightly parted - closed consonants ("mm"/"oo"): narrow dark gap
    if (openProgress > 0.2) {
      // Clear the mouth area
      buf.fillRect(PORTRAIT_CENTER_X - halfWidth - 1, mouthY - 1, halfWidth * 2 + 3, 3, palette.base);

      // Narrow parted gap, slightly rounded ("oo" pucker)
      const gapHalf = Math.max(1, halfWidth - 2);
      buf.fillRect(PORTRAIT_CENTER_X - gapHalf, mouthY, gapHalf * 2 + 1, 1, mouthDark);
      buf.setPixel(PORTRAIT_CENTER_X, mouthY, mouthDeep);

      // Upper lip
      for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) {
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY - 1, palette.deep);
      }

      // Lower lip
      for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) {
        buf.setPixel(PORTRAIT_CENTER_X + dx, mouthY + 1, palette.base);
      }
      return;
    }

    // Breathing effect - mouth opens slightly (only affects neutral/frown)
    if (Math.abs(openProgress) > 0.03 && expression !== "smile") {
      // Show mouth opening - a dark gap between lips
      const openAmount = Math.abs(openProgress);

      if (openAmount > 0.15) {
        // Very open - 5 pixels wide, 2 pixels tall
        buf.fillRect(PORTRAIT_CENTER_X - 2, mouthY, 5, 2, mouthDark);
        // Add depth with darker center
        buf.fillRect(PORTRAIT_CENTER_X - 1, mouthY, 3, 1, mouthDeep);
      } else if (openAmount > 0.08) {
        // More open - 4 pixels wide
        buf.fillRect(PORTRAIT_CENTER_X - 2, mouthY, 4, 1, mouthDark);
        // Add depth with darker center
        buf.fillRect(PORTRAIT_CENTER_X - 1, mouthY, 2, 1, mouthDeep);
      } else {
        // Slightly open - minimum 2 pixels wide
        buf.fillRect(PORTRAIT_CENTER_X - 1, mouthY, 2, 1, mouthDark);
      }
    }
  }

  // ==========================================================================
  // Eye Layer Rendering (for animated portraits)
  // ==========================================================================

  /**
   * Render eye sockets layer (sclera/whites only) - moves with face
   */
  private renderEyeSockets(
    buf: PixelBuffer,
    derived: DerivedAppearance
  ): void {
    const placement = derived.featurePlacement;
    const template = derived.faceTemplate;
    const eyePalette = derived.eyePalette;

    // Calculate eye Y position (matching renderFacialFeatures)
    const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
    const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
    const halfSpacing = Math.floor(placement.eyeSpacing / 2);

    // Left eye socket
    this.renderEyeSocket(buf, PORTRAIT_CENTER_X - halfSpacing, eyeY, eyePalette, false, derived.eyeShape);

    // Right eye socket
    this.renderEyeSocket(buf, PORTRAIT_CENTER_X + halfSpacing, eyeY, eyePalette, true, derived.eyeShape);
  }

  /**
   * Render a single eye socket — lid + muted bed. Iris lives on the iris layer.
   */
  private renderEyeSocket(
    buf: PixelBuffer,
    cx: number,
    cy: number,
    palette: EyePalette,
    isRight: boolean,
    shape: string = "round"
  ): void {
    paintEyeSocket(buf, cx, cy, palette, shape, isRight ? -1 : 1);
  }

  /**
   * Render eye sockets with blink state (eyelids close based on blink progress)
   * blinkProgress: 0 = fully open, 1 = fully closed
   * rightProgress: when given, the lid of the eye on the right of the picture on
   * its own (a wink). down: the eyes look down (the lid half way shows the pupil).
   */
  public renderEyeSocketsWithBlink(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    blinkProgress: number,
    rightProgress?: number,
    down = false
  ): void {
    const placement = derived.featurePlacement;
    const template = derived.faceTemplate;
    const eyePalette = derived.eyePalette;
    const skinPalette = derived.skinPalette;

    // Calculate eye Y position (matching renderFacialFeatures)
    const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
    const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
    const halfSpacing = Math.floor(placement.eyeSpacing / 2);

    // Left eye socket with blink
    this.renderEyeSocketWithBlink(
      buf,
      PORTRAIT_CENTER_X - halfSpacing,
      eyeY,
      eyePalette,
      skinPalette,
      false,
      blinkProgress,
      derived.eyeShape,
      down
    );

    // Right eye socket with blink
    this.renderEyeSocketWithBlink(
      buf,
      PORTRAIT_CENTER_X + halfSpacing,
      eyeY,
      eyePalette,
      skinPalette,
      true,
      rightProgress ?? blinkProgress,
      derived.eyeShape,
      down
    );
  }

  /**
   * Blink over the 5×3 eye bed. Closed = skin + crease (walker closed-eye).
   */
  private renderEyeSocketWithBlink(
    buf: PixelBuffer,
    cx: number,
    cy: number,
    eyePalette: EyePalette,
    skinPalette: SkinPalette,
    isRight: boolean,
    blinkProgress: number,
    shape: string = "round",
    down = false
  ): void {
    paintEyeBlink(buf, cx, cy, eyePalette, skinPalette, blinkProgress, shape, isRight ? -1 : 1, down);
  }

  /**
   * Render eye iris layer (iris/pupil) - can move independently for gaze tracking
   */
  public renderEyeIris(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    gazeX: number,
    gazeY: number
  ): void {
    const placement = derived.featurePlacement;
    const template = derived.faceTemplate;
    const eyePalette = derived.eyePalette;

    // Calculate eye Y position
    const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
    const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
    const halfSpacing = Math.floor(placement.eyeSpacing / 2);

    // Left eye iris
    this.renderSingleEyeIris(buf, PORTRAIT_CENTER_X - halfSpacing, eyeY, eyePalette, gazeX, gazeY, derived.eyeShape, 1);

    // Right eye iris
    this.renderSingleEyeIris(buf, PORTRAIT_CENTER_X + halfSpacing, eyeY, eyePalette, gazeX, gazeY, derived.eyeShape, -1);
  }

  /**
   * Single eye iris for the animated layer — 3×2 iris + pupil + catchlight
   * on the muted bed drawn by the socket layer.
   */
  private renderSingleEyeIris(
    buf: PixelBuffer,
    cx: number,
    cy: number,
    palette: EyePalette,
    gazeX: number,
    gazeY: number,
    shape: string = "round",
    inner: number = 1
  ): void {
    paintEyeIris(buf, cx, cy, palette, gazeX, gazeY, shape, inner);
  }

  /**
   * Render facial features WITHOUT eyes (for animated portrait layers)
   * Eyes are rendered in separate eyeSockets and eyeIris layers
   */
  private renderFeaturesWithoutEyes(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    expressionState?: ExpressionState
  ): void {
    const placement = derived.featurePlacement;
    const template = derived.faceTemplate;

    // Use new face dimensions (matching renderFace)
    const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);

    // Eyebrows — 2px above eye bed (walker spacing)
    const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
    if (expressionState) {
      this.renderEyebrowsWithExpression(buf, derived, eyeY, placement.eyeSpacing, expressionState.eyebrows);
    } else {
      this.renderEyebrows(buf, derived, eyeY, placement.eyeSpacing);
    }

    // Nose - center of face
    const noseY = Math.floor(faceTop + faceHeight * placement.noseY);
    this.renderNose(buf, derived, noseY);

    // Mouth - lower face area
    const mouthY = Math.floor(faceTop + faceHeight * placement.mouthY);
    if (expressionState) {
      this.renderMouthWithExpression(buf, derived, mouthY, placement.mouthWidth, expressionState.mouth, expressionState.mouthOpenProgress);
    } else {
      this.renderMouth(buf, derived, mouthY, placement.mouthWidth);
    }
  }

  // ==========================================================================
  // Rendering - Hair, facial hair, headwear, accessories
  // ==========================================================================

  private renderBackHair(buf: PixelBuffer, derived: DerivedAppearance): void {
    if (headwearHidesHair(derived.headwear)) return;
    paintHairBack(buf, derived.hairStyle, derived.hairPalette, this.headGeom(derived));
  }

  private renderFrontHair(buf: PixelBuffer, derived: DerivedAppearance): void {
    if (headwearHidesHair(derived.headwear)) return;
    paintHairFront(
      buf,
      derived.hairStyle,
      derived.hairPalette,
      headwearCoversHair(derived.headwear),
      this.headGeom(derived),
    );
  }

  private renderFacialHair(buf: PixelBuffer, derived: DerivedAppearance): void {
    paintFacialHair(
      buf,
      derived.facialHair,
      derived.hairPalette,
      derived.skinPalette,
      this.seed,
      this.headGeom(derived),
      this.anchors(derived),
    );
  }

  /**
   * Fabric hats take the person's garment colorway; hard hats use fixed
   * materials. The hat is fitted to the head so it can shade the brow.
   */
  private renderHeadwear(buf: PixelBuffer, derived: DerivedAppearance): void {
    if (derived.headwear === "none") return;
    paintHeadwear(buf, derived.headwear, derived.clothingPalette, this.headGeom(derived));
  }

  private renderAccessories(buf: PixelBuffer, derived: DerivedAppearance): void {
    const g = this.headGeom(derived);
    const anchors = this.anchors(derived);
    for (const accessory of derived.accessories) {
      paintAccessory(buf, accessory, {
        g,
        anchors,
        skin: derived.skinPalette,
        scarSide: derived.scarSide,
        earsHidden: hairCoversEars(derived.hairStyle),
        lobe: earLobeOf(g, anchors.eyeY),
      });
    }
  }


  // ==========================================================================
  // Animated Portrait Generation (Layer-based with parallax)
  // ==========================================================================

  /**
   * Generate an animated portrait with separate layers for parallax effect
   */
  public generateAnimatedPortrait(params: PortraitParams): AnimatedPortrait {
    const build = this.beginAnimatedPortrait(params);
    while (build.step()) { /* every piece now */ }
    return build.portrait!;
  }

  /**
   * The same portrait, built a piece at a time: one layer a step(), then the picture put together. For a host
   * that spreads the work over frames (WarmQueue does it within a time budget). The result is the portrait
   * generateAnimatedPortrait() gives, pixel for pixel.
   */
  public beginAnimatedPortrait(params: PortraitParams): AnimatedPortraitBuild {
    // Reset RNG for determinism
    this.rng = new SeededRNG(this.seed);
    avatarStats.faces++;

    let derived: DerivedAppearance | null = null;
    const layers: PortraitLayer[] = [];
    let portrait: AnimatedPortrait | null = null;
    const pieces = LAYER_ORDER.length + 1;
    let at = 0;
    return {
      get left() { return pieces - at; },
      get portrait() { return portrait; },
      step: (): boolean => {
        if (at >= pieces) return false;
        const t0 = started();
        if (at < LAYER_ORDER.length) {
          // Derive appearance with the first layer
          if (!derived) derived = this.deriveAppearance(params);
          const layerType = LAYER_ORDER[at]!;
          layers.push({
            type: layerType,
            canvas: this.generateLayer(layerType, derived, params),
            parallaxMultiplier: LAYER_PARALLAX_CONFIG[layerType],
            depthOffset: at * 0.1,
            offsetX: 0,
            offsetY: 0,
          });
        } else {
          portrait = this.finishAnimatedPortrait(layers, derived!);
        }
        at++;
        spent(t0, "makeMs");
        return at < pieces;
      },
    };
  }

  /** The last piece of a build: the picture put together, and the state a living portrait starts in. */
  private finishAnimatedPortrait(layers: PortraitLayer[], derived: DerivedAppearance): AnimatedPortrait {
    // Create composite canvas
    const compositeCanvas = document.createElement("canvas");
    compositeCanvas.width = PORTRAIT_SIZE;
    compositeCanvas.height = PORTRAIT_SIZE;

    // Initial composite
    this.compositeLayersToCanvas(layers, compositeCanvas);

    return {
      layers,
      lightDir: { ...DEFAULT_LIGHT_DIRECTION },
      headRotation: { yaw: 0, pitch: 0 },
      targetRotation: { yaw: 0, pitch: 0 },
      eyeGaze: { x: 0, y: 0 },
      targetEyeGaze: { x: 0, y: 0 },
      blinkState: {
        progress: 0,
        isBlinking: false,
        isOpening: false,
        nextBlinkTime: 2000 + Math.random() * 3000, // 2-5 seconds for first blink
        closeDuration: 70,
        openDuration: 110,
        doubleBlinkPending: false,
      },
      expressionState: {
        eyebrows: "neutral" as EyebrowExpression,
        mouth: "neutral" as MouthExpression,
        mouthOpenProgress: 0,
        expressionTimer: 3000 + Math.random() * 5000, // 3-8 seconds for first expression change
      },
      gazeBehavior: {
        mode: "follow_mouse" as GazeBehaviorMode,
        modeTimer: 0,
        nextModeCheckTimer: 5000 + Math.random() * 5000, // 5-10 seconds before first check
        awayDirection: { x: 0, y: 0 },
        saccadeTimer: 800 + Math.random() * 1500,
        saccadeOffset: { x: 0, y: 0 },
      },
      talkState: {
        isTalking: false,
        targetOpen: 0,
        currentOpen: 0,
        nextVisemeTimer: 0,
        energy: 0.8,
      },
      flinchState: {
        active: false,
        time: 0,
        duration: 0,
        intensity: 0,
        dirX: 0,
        dirY: 0,
        offsetX: 0,
        offsetY: 0,
      },
      idleMotion: {
        time: 0,
        phaseX: (this.seed % 977) * 0.037,
        phaseY: (this.seed % 787) * 0.041,
        breathPhase: (this.seed % 613) * 0.029,
      },
      derived,
      compositeCanvas,
    };
  }

  /**
   * Generate a single layer canvas
   */
  private generateLayer(
    layerType: PortraitLayerType,
    derived: DerivedAppearance,
    params: PortraitParams
  ): HTMLCanvasElement {
    // Pixel buffer starts fully transparent (equivalent to a cleared canvas)
    const buf = new PixelBuffer(PORTRAIT_SIZE, PORTRAIT_SIZE);

    // Render the specific layer
    switch (layerType) {
      case "background":
        this.renderBackground(buf, params);
        break;
      case "backHair":
        this.renderBackHair(buf, derived);
        break;
      case "body":
        this.renderNeck(buf, derived);
        this.renderBody(buf, derived);
        break;
      case "face":
        this.renderFaceWithLighting(buf, derived, DEFAULT_LIGHT_DIRECTION);
        this.renderEars(buf, derived);
        break;
      case "eyeSockets":
        this.renderEyeSockets(buf, derived);
        break;
      case "eyeIris":
        this.renderEyeIris(buf, derived, 0, 0); // Initial gaze at center
        break;
      case "features":
        this.renderFeaturesWithoutEyes(buf, derived);
        break;
      case "facialHair":
        this.renderFacialHair(buf, derived);
        break;
      case "damage":
        if (params.damage) paintPortraitDamage(buf, params.damage, damageGeomOf(derived));
        break;
      case "frontHair":
        this.renderFrontHair(buf, derived);
        break;
      case "headwear":
        this.renderHeadwear(buf, derived);
        break;
      case "accessories":
        this.renderAccessories(buf, derived);
        break;
    }

    return buf.toCanvas();
  }

  /**
   * Render face with 3D lighting based on normals
   */
  private renderFaceWithLighting(
    buf: PixelBuffer,
    derived: DerivedAppearance,
    lightDir: Vector3D
  ): void {
    // The animated 'face' layer is the same cel head as the static path; the
    // form shadow follows the light as the head turns.
    this.paintHead(buf, derived, lightDir.x);
  }

  /**
   * Composite all layers to the output canvas with current offsets
   */
  public compositeLayersToCanvas(
    layers: PortraitLayer[],
    outputCanvas: HTMLCanvasElement
  ): void {
    avatarStats.composites++;
    const ctx = outputCanvas.getContext("2d")!;
    ctx.clearRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    for (const layer of layers) {
      ctx.drawImage(
        layer.canvas,
        Math.round(layer.offsetX),
        Math.round(layer.offsetY)
      );
    }
  }

  /**
   * Update layer offsets based on head rotation
   */
  public updateLayerOffsets(portrait: AnimatedPortrait): void {
    this.applyLayerOffsets(portrait, 0);

    // Re-composite
    this.compositeLayersToCanvas(portrait.layers, portrait.compositeCanvas);
  }

  /**
   * Compute and store per-layer offsets from head rotation + flinch shake +
   * breathing bob. Returns true if any rounded (visible) offset changed.
   */
  private applyLayerOffsets(portrait: AnimatedPortrait, breath: number): boolean {
    const { yaw, pitch } = portrait.headRotation;
    const flinch = portrait.flinchState;

    // Convert rotation to pixel offsets (max ~5 pixels at full rotation)
    const maxOffset = 5;
    const yawOffset = Math.sin(yaw) * maxOffset + flinch.offsetX;
    const pitchOffset = Math.sin(pitch) * maxOffset * 0.6 + flinch.offsetY;

    let changed = false;
    for (const layer of portrait.layers) {
      let ox = yawOffset * layer.parallaxMultiplier;
      let oy = pitchOffset * layer.parallaxMultiplier;

      // Breathing: shoulders rise and fall, head bobs slightly less
      if (layer.type === "body") {
        oy += breath * 0.7;
      } else if (layer.type !== "background") {
        oy += breath * 0.3;
      }

      if (
        Math.round(ox) !== Math.round(layer.offsetX) ||
        Math.round(oy) !== Math.round(layer.offsetY)
      ) {
        changed = true;
      }
      layer.offsetX = ox;
      layer.offsetY = oy;
    }
    return changed;
  }

  /**
   * Adjust light direction based on head rotation
   */
  public adjustLightForHeadTurn(
    baseLight: Vector3D,
    headYaw: number,
    headPitch: number
  ): Vector3D {
    // Rotate light vector opposite to head rotation
    const cosYaw = Math.cos(-headYaw);
    const sinYaw = Math.sin(-headYaw);
    const cosPitch = Math.cos(-headPitch);
    const sinPitch = Math.sin(-headPitch);

    // Yaw rotation (around Y axis)
    const x1 = baseLight.x * cosYaw - baseLight.z * sinYaw;
    const z1 = baseLight.x * sinYaw + baseLight.z * cosYaw;

    // Pitch rotation (around X axis)
    const y2 = baseLight.y * cosPitch - z1 * sinPitch;
    const z2 = baseLight.y * sinPitch + z1 * cosPitch;

    return { x: x1, y: y2, z: z2 };
  }

  /**
   * Regenerate face layer with new lighting
   */
  public regenerateFaceLayer(portrait: AnimatedPortrait, lightDir: Vector3D): void {
    // Re-render face with new lighting
    const done = this.repaintLayer(portrait, "face", (buf) => {
      this.renderFaceWithLighting(buf, portrait.derived, lightDir);
      this.renderEars(buf, portrait.derived);
    });
    if (!done) return;

    // Update stored light direction
    portrait.lightDir = lightDir;
  }

  /**
   * Paint the damage layer again at a new level (0 clean to 3 heavy). The damage a portrait shows lives on this
   * one layer, so a face built once follows its pilot's damage without being built again: the picture is the one
   * a portrait built at that level has, pixel for pixel. Put the picture together afterwards
   * (compositeLayersToCanvas); LivingFace.setDamage does both.
   */
  public regenerateDamageLayer(portrait: AnimatedPortrait, damage: number): void {
    const level = Math.max(0, Math.min(3, damage | 0)) as 0 | 1 | 2 | 3;
    avatarStats.damage++;
    this.repaintLayer(portrait, "damage", (buf) => {
      if (!level) return false;
      paintPortraitDamage(buf, level, damageGeomOf(portrait.derived));
    });
  }

  /**
   * Paint one layer of a portrait again. `paint` draws it into a clear 64 x 64 buffer; returning false leaves the
   * layer empty. The layer keeps its canvas, and one buffer serves every repaint, so nothing is made: a blink or
   * a letter of speech costs one write to the layer. Gives false when the portrait has no such layer.
   */
  public repaintLayer(
    portrait: AnimatedPortrait,
    type: PortraitLayerType,
    paint: (buf: PixelBuffer) => boolean | void
  ): boolean {
    const layer = portrait.layers.find((l) => l.type === type);
    if (!layer) return false;
    avatarStats.repaints++;
    const ctx = layer.canvas.getContext("2d")!;
    if (!PERF.cache) {
      // the slow way: a buffer of its own, then its canvas drawn over the cleared layer
      const buf = new PixelBuffer(PORTRAIT_SIZE, PORTRAIT_SIZE);
      const drew = paint(buf) !== false;
      ctx.clearRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
      if (drew) ctx.drawImage(buf.toCanvas(), 0, 0);
      return true;
    }
    const buf = scratch ?? (scratch = new PixelBuffer(PORTRAIT_SIZE, PORTRAIT_SIZE));
    buf.clear();
    if (paint(buf) !== false) buf.copyTo(ctx);
    else ctx.clearRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
    return true;
  }

  /**
   * Regenerate eye iris layer with new gaze direction
   */
  public regenerateEyeIrisLayer(portrait: AnimatedPortrait): void {
    this.repaintLayer(portrait, "eyeIris", (buf) => {
      // Don't render iris if eyes are mostly closed (blink progress > 0.5):
      // the layer stays empty, the iris is hidden by the eyelids
      if (this.easeBlink(portrait.blinkState.progress) > 0.35) return false;
      // Re-render iris with current gaze
      this.renderEyeIris(buf, portrait.derived, portrait.eyeGaze.x, portrait.eyeGaze.y);
    });
  }

  /**
   * Update eye gaze with smooth interpolation
   * Call this in the update loop with target gaze from mouse position
   */
  public updateEyeGaze(
    portrait: AnimatedPortrait,
    targetGazeX: number,
    targetGazeY: number,
    lerpSpeed: number = 0.15
  ): boolean {
    // Store target
    portrait.targetEyeGaze.x = targetGazeX;
    portrait.targetEyeGaze.y = targetGazeY;

    // Smooth interpolation toward target
    const oldGazeX = portrait.eyeGaze.x;
    const oldGazeY = portrait.eyeGaze.y;

    portrait.eyeGaze.x += (targetGazeX - portrait.eyeGaze.x) * lerpSpeed;
    portrait.eyeGaze.y += (targetGazeY - portrait.eyeGaze.y) * lerpSpeed;

    // Check if gaze changed enough to warrant re-render
    // Since iris only moves in discrete pixels, check if rounded position changed
    const oldRoundedX = Math.round(oldGazeX);
    const oldRoundedY = Math.round(oldGazeY);
    const newRoundedX = Math.round(portrait.eyeGaze.x);
    const newRoundedY = Math.round(portrait.eyeGaze.y);

    if (oldRoundedX !== newRoundedX || oldRoundedY !== newRoundedY) {
      // Regenerate iris layer
      this.regenerateEyeIrisLayer(portrait);
      return true; // Indicates re-composite needed
    }

    return false;
  }

  /**
   * Calculate target eye gaze from mouse position relative to portrait
   * Returns normalized gaze coordinates (-1 to 1)
   */
  public calculateEyeGazeFromMouse(
    mouseX: number,
    mouseY: number,
    portraitCenterX: number,
    portraitCenterY: number,
    maxDistance: number = 150
  ): { x: number; y: number } {
    // Calculate relative position
    const dx = mouseX - portraitCenterX;
    const dy = mouseY - portraitCenterY;

    // Normalize to -1 to 1 range
    const normalizedX = Math.max(-1, Math.min(1, dx / maxDistance));
    const normalizedY = Math.max(-1, Math.min(1, dy / maxDistance));

    return { x: normalizedX, y: normalizedY };
  }

  /**
   * Update gaze behavior state for natural eye movement
   * Returns the target gaze to use, or null if mouse tracking should be used
   */
  public updateGazeBehavior(
    portrait: AnimatedPortrait,
    mouseGaze: { x: number; y: number },
    deltaMs: number
  ): { x: number; y: number } | null {
    const behavior = portrait.gazeBehavior;

    // Micro-saccades: tiny random fixation jumps that make eyes feel alive
    behavior.saccadeTimer -= deltaMs;
    if (behavior.saccadeTimer <= 0) {
      behavior.saccadeOffset = {
        x: (Math.random() - 0.5) * 0.35,
        y: (Math.random() - 0.5) * 0.25,
      };
      behavior.saccadeTimer = 500 + Math.random() * 1800;
    }

    // Update mode timer if in a special mode
    if (behavior.mode !== "follow_mouse") {
      behavior.modeTimer -= deltaMs;
      if (behavior.modeTimer <= 0) {
        // Return to mouse tracking
        behavior.mode = "follow_mouse";
        behavior.nextModeCheckTimer = 5000 + Math.random() * 5000; // 5-10s before next check
      }
    }

    // Check for mode transitions
    if (behavior.mode === "follow_mouse") {
      behavior.nextModeCheckTimer -= deltaMs;
      if (behavior.nextModeCheckTimer <= 0) {
        // Decide next behavior
        const roll = Math.random();
        if (roll < 0.5) {
          // 50% chance: Look straight ahead for 4-6 seconds
          behavior.mode = "look_straight";
          behavior.modeTimer = 4000 + Math.random() * 2000;
        } else if (roll < 0.75) {
          // 25% chance: Brief look away (0.3-0.8 seconds)
          behavior.mode = "look_away";
          behavior.modeTimer = 300 + Math.random() * 500;
          // Pick a direction opposite to current gaze, with some randomness
          behavior.awayDirection = {
            x: -Math.sign(mouseGaze.x || 0.5) * (0.5 + Math.random() * 0.5),
            y: (Math.random() - 0.5) * 0.6,
          };
        } else {
          // 25% chance: Just reset timer, continue following mouse
          behavior.nextModeCheckTimer = 3000 + Math.random() * 4000;
        }
      }
    }

    // Return target gaze based on mode (saccade jitter rides on top)
    const sac = behavior.saccadeOffset;
    switch (behavior.mode) {
      case "look_straight":
        return { x: sac.x, y: sac.y }; // Center gaze + fixation jitter
      case "look_away":
        return {
          x: behavior.awayDirection.x + sac.x * 0.5,
          y: behavior.awayDirection.y + sac.y * 0.5,
        };
      case "follow_mouse":
      default:
        return null; // Use mouse gaze (caller may add saccadeOffset)
    }
  }

  // ==========================================================================
  // Blink Animation
  // ==========================================================================

  /**
   * Regenerate eye sockets layer with current blink state
   */
  public regenerateEyeSocketsLayer(portrait: AnimatedPortrait): void {
    // Re-render eye sockets with current blink progress
    this.repaintLayer(portrait, "eyeSockets", (buf) => {
      this.renderEyeSocketsWithBlink(buf, portrait.derived, this.easeBlink(portrait.blinkState.progress));
    });
  }

  /**
   * Trigger a blink animation
   */
  public triggerBlink(portrait: AnimatedPortrait): void {
    if (portrait.blinkState.isBlinking) return; // Already blinking

    const blinkState = portrait.blinkState;
    blinkState.isBlinking = true;
    blinkState.isOpening = false; // Start with closing phase
    blinkState.progress = 0;
    // Vary blink speed per blink so they don't feel mechanical
    blinkState.closeDuration = 55 + Math.random() * 35; // 55-90ms
    blinkState.openDuration = 90 + Math.random() * 60; // 90-150ms
    // ~15% of blinks are double-blinks
    blinkState.doubleBlinkPending = !blinkState.doubleBlinkPending && Math.random() < 0.15;
  }

  /**
   * Update blink animation state
   * Call this in the update loop
   *
   * @param portrait The animated portrait
   * @param deltaMs Time since last update in milliseconds
   * @returns true if blink state changed and layers need re-render
   */
  public updateBlink(portrait: AnimatedPortrait, deltaMs: number): boolean {
    const blinkState = portrait.blinkState;
    let needsRender = false;

    if (blinkState.isBlinking) {
      const prevProgress = blinkState.progress;

      if (!blinkState.isOpening) {
        // Closing phase
        blinkState.progress += deltaMs / blinkState.closeDuration;
        if (blinkState.progress >= 1) {
          blinkState.progress = 1;
          blinkState.isOpening = true; // Switch to opening phase
        }
      } else {
        // Opening phase (progress goes back to 0)
        blinkState.progress -= deltaMs / blinkState.openDuration;
        if (blinkState.progress <= 0) {
          blinkState.progress = 0;
          blinkState.isBlinking = false;
          blinkState.isOpening = false;
          if (blinkState.doubleBlinkPending) {
            // Brief pause, then blink again
            blinkState.nextBlinkTime = 120 + Math.random() * 120;
          } else {
            // Schedule next automatic blink (2-6 seconds)
            blinkState.nextBlinkTime = 2000 + Math.random() * 4000;
          }
        }
      }

      // Check if progress changed enough to warrant re-render.
      // Eyelids move in discrete rows, so compare the EASED progress the
      // renderer actually sees (smoothstep makes lids accelerate naturally).
      const easedPrev = this.easeBlink(prevProgress);
      const easedNew = this.easeBlink(blinkState.progress);
      const prevRows = Math.floor(easedPrev * 3);
      const newRows = Math.floor(easedNew * 3);
      if (prevRows !== newRows || (prevProgress === 0 && blinkState.progress > 0) || (blinkState.progress === 0 && prevProgress > 0)) {
        this.regenerateEyeSocketsLayer(portrait);
        // Also regenerate iris layer (hide when eyes mostly closed)
        this.regenerateEyeIrisLayer(portrait);
        needsRender = true;
      }
    } else {
      // Not blinking - check if it's time for automatic blink
      blinkState.nextBlinkTime -= deltaMs;
      if (blinkState.nextBlinkTime <= 0) {
        this.triggerBlink(portrait);
      }
    }

    return needsRender;
  }

  /** Smoothstep easing for eyelid motion */
  private easeBlink(t: number): number {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }

  // ==========================================================================
  // Expression Animation
  // ==========================================================================

  /**
   * Available eyebrow expressions for random selection
   */
  private static EYEBROW_EXPRESSIONS: EyebrowExpression[] = [
    "neutral", "raised", "furrowed", "sad", "one_raised"
  ];

  /**
   * Available mouth expressions for random selection
   */
  private static MOUTH_EXPRESSIONS: MouthExpression[] = [
    "neutral", "smile", "frown"
  ];

  /**
   * Regenerate features layer with current expression state
   */
  public regenerateFeaturesLayer(portrait: AnimatedPortrait): void {
    // Re-render features with current expression state
    this.repaintLayer(portrait, "features", (buf) => {
      this.renderFeaturesWithoutEyes(buf, portrait.derived, portrait.expressionState);
    });
  }

  /**
   * Manually set expression (for click/hover triggers)
   */
  public setExpression(
    portrait: AnimatedPortrait,
    eyebrows?: EyebrowExpression,
    mouth?: MouthExpression
  ): void {
    const state = portrait.expressionState;

    if (eyebrows !== undefined) {
      state.eyebrows = eyebrows;
    }
    if (mouth !== undefined) {
      state.mouth = mouth;
    }

    // Reset timer so expression holds briefly before auto-changing
    state.expressionTimer = 2000 + Math.random() * 2000;

    // Regenerate features layer with new expression
    this.regenerateFeaturesLayer(portrait);
  }

  /**
   * Set mouth open amount for speech animation sync.
   * @param portrait The animated portrait
   * @param amount Mouth open amount (0 = closed, 0.5 = partial, 1.0 = fully open)
   * @param immediate When true (default) the mouth snaps and re-renders now;
   *   when false it becomes a target that updateTalk() eases toward, which is
   *   what animated portraits should use for smooth speech.
   */
  public setMouthOpenAmount(portrait: AnimatedPortrait, amount: number, immediate: boolean = true): void {
    const talk = portrait.talkState;
    talk.targetOpen = Math.max(0, Math.min(1, amount));
    if (immediate) {
      talk.currentOpen = talk.targetOpen;
      this.applyMouthOpen(portrait);
    }
  }

  /**
   * Push the smoothed talk openness into the rendered features layer.
   * Returns true if the layer was regenerated.
   */
  private applyMouthOpen(portrait: AnimatedPortrait): boolean {
    const state = portrait.expressionState;
    // Scale 0-1 input to 0-0.8 range for rendering thresholds
    const newProgress = portrait.talkState.currentOpen * 0.8;

    // Only update if change is significant (reduces re-renders)
    if (Math.abs(state.mouthOpenProgress - newProgress) > 0.05) {
      state.mouthOpenProgress = newProgress;
      this.regenerateFeaturesLayer(portrait);
      return true;
    }
    return false;
  }

  /**
   * Start procedural talking: the mouth cycles through syllable-like visemes
   * until stopTalking() is called. Use this when there's no per-character
   * text sync available.
   * @param energy 0-1, how animated the talking is
   */
  public startTalking(portrait: AnimatedPortrait, energy: number = 0.8): void {
    const talk = portrait.talkState;
    talk.isTalking = true;
    talk.energy = Math.max(0.2, Math.min(1, energy));
    talk.nextVisemeTimer = 0; // Pick a viseme on the next update
  }

  /**
   * Stop procedural talking; the mouth eases closed.
   */
  public stopTalking(portrait: AnimatedPortrait): void {
    const talk = portrait.talkState;
    talk.isTalking = false;
    talk.targetOpen = 0;
  }

  /**
   * Update talking animation. Generates procedural visemes while isTalking,
   * and always eases currentOpen toward targetOpen (so char-synced speech via
   * setMouthOpenAmount(amount, false) is smoothed too).
   * @returns true if the features layer changed and needs re-composite
   */
  public updateTalk(portrait: AnimatedPortrait, deltaMs: number): boolean {
    const talk = portrait.talkState;

    if (talk.isTalking) {
      talk.nextVisemeTimer -= deltaMs;
      if (talk.nextVisemeTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.15) {
          // Brief closure between words
          talk.targetOpen = 0;
          talk.nextVisemeTimer = 90 + Math.random() * 160;
        } else if (roll < 0.5) {
          // Consonant: parted or half open
          talk.targetOpen = 0.3 + Math.random() * 0.3;
          talk.nextVisemeTimer = 60 + Math.random() * 90;
        } else {
          // Vowel: wide open, scaled by energy
          talk.targetOpen = (0.6 + Math.random() * 0.4) * talk.energy;
          talk.nextVisemeTimer = 70 + Math.random() * 110;
        }
      }
    }

    // Ease toward target: jaw opens fast, closes a little slower
    const diff = talk.targetOpen - talk.currentOpen;
    if (Math.abs(diff) > 0.001) {
      const rate = diff > 0 ? 0.5 : 0.32;
      talk.currentOpen += diff * Math.min(1, (deltaMs / 16.7) * rate);
      if (Math.abs(talk.targetOpen - talk.currentOpen) < 0.02) {
        talk.currentOpen = talk.targetOpen;
      }
      return this.applyMouthOpen(portrait);
    }
    return false;
  }

  // ==========================================================================
  // Flinch (hit reaction) Animation
  // ==========================================================================

  /**
   * Trigger a hit-reaction flinch: eyes squeeze shut and the head recoils
   * with a decaying shake. Safe to call repeatedly (restarts the flinch).
   * @param intensity 0-1 hit strength
   * @param dirX Optional impact direction; random if omitted
   */
  public triggerFlinch(
    portrait: AnimatedPortrait,
    intensity: number = 1,
    dirX?: number,
    dirY?: number
  ): void {
    const flinch = portrait.flinchState;
    flinch.active = true;
    flinch.time = 0;
    flinch.intensity = Math.max(0.2, Math.min(1, intensity));
    flinch.duration = 350 + flinch.intensity * 250;
    if (dirX !== undefined || dirY !== undefined) {
      flinch.dirX = dirX ?? 0;
      flinch.dirY = dirY ?? 0;
    } else {
      const angle = Math.random() * Math.PI * 2;
      flinch.dirX = Math.cos(angle);
      flinch.dirY = Math.sin(angle) * 0.5;
    }

    // Eyes slam shut on impact and reopen slowly (wince)
    const blink = portrait.blinkState;
    if (!blink.isBlinking) {
      this.triggerBlink(portrait);
    }
    blink.isOpening = false;
    blink.closeDuration = 40;
    blink.openDuration = 200 + Math.random() * 150;
    blink.doubleBlinkPending = false;
  }

  /**
   * Update flinch shake. Damped oscillation: sharp recoil along the impact
   * direction, wobbling back to rest.
   * @returns true if the shake offset moved by a visible pixel
   */
  public updateFlinch(portrait: AnimatedPortrait, deltaMs: number): boolean {
    const flinch = portrait.flinchState;
    if (!flinch.active) {
      if (flinch.offsetX !== 0 || flinch.offsetY !== 0) {
        flinch.offsetX = 0;
        flinch.offsetY = 0;
        return true;
      }
      return false;
    }

    flinch.time += deltaMs;
    const t = flinch.time / flinch.duration;
    if (t >= 1) {
      flinch.active = false;
      const wasOffset = Math.round(flinch.offsetX) !== 0 || Math.round(flinch.offsetY) !== 0;
      flinch.offsetX = 0;
      flinch.offsetY = 0;
      return wasOffset;
    }

    const decay = Math.exp(-4.5 * t);
    const wobble = Math.cos(t * Math.PI * 5);
    const amp = 3.5 * flinch.intensity * decay * wobble;

    const prevX = Math.round(flinch.offsetX);
    const prevY = Math.round(flinch.offsetY);
    flinch.offsetX = flinch.dirX * amp;
    // Slight downward slump on top of the shake
    flinch.offsetY = flinch.dirY * amp + flinch.intensity * decay * 0.8;

    return prevX !== Math.round(flinch.offsetX) || prevY !== Math.round(flinch.offsetY);
  }

  // ==========================================================================
  // Idle Head Motion + Master Update
  // ==========================================================================

  /**
   * Update head rotation from gaze-following + idle sway + breathing, and
   * push the resulting parallax offsets into the layers. Also relights the
   * face when the head turns far enough (quantized so it's cheap).
   * @param gaze Where the head should lean toward (usually current eye gaze)
   * @returns true if any layer offset visibly changed
   */
  public updateHeadMotion(
    portrait: AnimatedPortrait,
    deltaMs: number,
    gaze?: { x: number; y: number } | null
  ): boolean {
    const idle = portrait.idleMotion;
    idle.time += deltaMs;
    const t = idle.time / 1000;

    // Slow wandering sway: two incommensurate sines per axis
    const swayYaw =
      Math.sin(t * 0.31 + idle.phaseX) * 0.5 +
      Math.sin(t * 0.73 + idle.phaseX * 1.7) * 0.5;
    const swayPitch =
      Math.sin(t * 0.27 + idle.phaseY) * 0.5 +
      Math.sin(t * 0.61 + idle.phaseY * 1.3) * 0.5;

    // Head follows the eyes weakly, idle sway rides on top
    const gx = gaze ? gaze.x : portrait.eyeGaze.x;
    const gy = gaze ? gaze.y : portrait.eyeGaze.y;
    const maxYaw = Math.PI / 10;
    const maxPitch = Math.PI / 18;
    portrait.targetRotation.yaw = gx * maxYaw * 0.7 + swayYaw * 0.06;
    portrait.targetRotation.pitch = gy * maxPitch * 0.7 + swayPitch * 0.05;

    // Ease toward target rotation
    const lerp = Math.min(1, (deltaMs / 16.7) * 0.07);
    portrait.headRotation.yaw += (portrait.targetRotation.yaw - portrait.headRotation.yaw) * lerp;
    portrait.headRotation.pitch += (portrait.targetRotation.pitch - portrait.headRotation.pitch) * lerp;

    // Breathing bob (~3s cycle)
    const breath = Math.sin(t * 2.1 + idle.breathPhase);

    let changed = this.applyLayerOffsets(portrait, breath);

    // Relight the face when yaw crosses into a new bucket (5 buckets)
    const bucket = Math.round((portrait.headRotation.yaw / maxYaw) * 2);
    if (bucket !== idle.lightBucket) {
      idle.lightBucket = bucket;
      const lightDir = this.adjustLightForHeadTurn(
        DEFAULT_LIGHT_DIRECTION,
        portrait.headRotation.yaw,
        portrait.headRotation.pitch
      );
      this.regenerateFaceLayer(portrait, lightDir);
      changed = true;
    }

    return changed;
  }

  /**
   * Master per-frame animation update: blink, natural gaze (behavior modes +
   * saccades), talking, flinch shake, and idle head motion, followed by a
   * single re-composite if anything changed.
   * @param opts.mouseGaze Normalized gaze target from the mouse, or null when
   *   there is no mouse tracking (eyes wander on their own)
   * @returns true if the composite canvas changed (caller should redraw)
   */
  public updatePortraitAnimation(
    portrait: AnimatedPortrait,
    deltaMs: number,
    opts?: { mouseGaze?: { x: number; y: number } | null }
  ): boolean {
    const dt = Math.min(deltaMs, 100); // Clamp huge tab-switch deltas
    let needsComposite = false;

    needsComposite = this.updateBlink(portrait, dt) || needsComposite;

    // Natural gaze: behavior modes decide, saccades ride on mouse-follow
    const mouseGaze = opts?.mouseGaze ?? null;
    const behaviorGaze = this.updateGazeBehavior(portrait, mouseGaze ?? { x: 0, y: 0 }, dt);
    const sac = portrait.gazeBehavior.saccadeOffset;
    const target = behaviorGaze ?? {
      x: (mouseGaze?.x ?? 0) + sac.x * 0.5,
      y: (mouseGaze?.y ?? 0) + sac.y * 0.5,
    };
    needsComposite = this.updateEyeGaze(portrait, target.x, target.y) || needsComposite;

    needsComposite = this.updateTalk(portrait, dt) || needsComposite;
    needsComposite = this.updateFlinch(portrait, dt) || needsComposite;
    needsComposite = this.updateHeadMotion(portrait, dt, target) || needsComposite;

    if (needsComposite) {
      this.compositeLayersToCanvas(portrait.layers, portrait.compositeCanvas);
    }
    return needsComposite;
  }

  /**
   * Cycle to the next expression (for click interaction)
   */
  public cycleExpression(portrait: AnimatedPortrait): void {
    const state = portrait.expressionState;

    // Cycle eyebrows
    const currentEyebrowIndex = CharacterPortraitGenerator.EYEBROW_EXPRESSIONS.indexOf(state.eyebrows);
    const nextEyebrowIndex = (currentEyebrowIndex + 1) % CharacterPortraitGenerator.EYEBROW_EXPRESSIONS.length;
    state.eyebrows = CharacterPortraitGenerator.EYEBROW_EXPRESSIONS[nextEyebrowIndex];

    // Cycle mouth
    const currentMouthIndex = CharacterPortraitGenerator.MOUTH_EXPRESSIONS.indexOf(state.mouth);
    const nextMouthIndex = (currentMouthIndex + 1) % CharacterPortraitGenerator.MOUTH_EXPRESSIONS.length;
    state.mouth = CharacterPortraitGenerator.MOUTH_EXPRESSIONS[nextMouthIndex];

    // Reset timer
    state.expressionTimer = 3000 + Math.random() * 3000;

    // Regenerate features layer
    this.regenerateFeaturesLayer(portrait);
  }

  /**
   * Update expression animation state
   * Call this in the update loop
   *
   * @param portrait The animated portrait
   * @param deltaMs Time since last update in milliseconds
   * @returns true if expression changed and layers need re-render
   */
  public updateExpression(portrait: AnimatedPortrait, deltaMs: number): boolean {
    const state = portrait.expressionState;
    let needsRender = false;

    // Update breathing animation (subtle sine wave) - but never while the
    // talk system is driving the mouth, or the two would fight over it
    const talk = portrait.talkState;
    const talkActive = talk.isTalking || talk.currentOpen > 0.02 || talk.targetOpen > 0.02;
    const prevOpenProgress = state.mouthOpenProgress;
    if (!talkActive) {
      state.mouthOpenProgress = 0.1 * Math.sin(Date.now() / 3000 * Math.PI * 2);
    }

    // Check if breathing crossed render threshold
    const breathingChanged = (prevOpenProgress > 0.05) !== (state.mouthOpenProgress > 0.05);

    // Auto-change timer
    state.expressionTimer -= deltaMs;
    if (state.expressionTimer <= 0) {
      // Pick new random expressions
      const newEyebrows = CharacterPortraitGenerator.EYEBROW_EXPRESSIONS[
        Math.floor(Math.random() * CharacterPortraitGenerator.EYEBROW_EXPRESSIONS.length)
      ];
      const newMouth = CharacterPortraitGenerator.MOUTH_EXPRESSIONS[
        Math.floor(Math.random() * CharacterPortraitGenerator.MOUTH_EXPRESSIONS.length)
      ];

      // Only update if expression actually changed
      if (newEyebrows !== state.eyebrows || newMouth !== state.mouth) {
        state.eyebrows = newEyebrows;
        state.mouth = newMouth;
        needsRender = true;
      }

      // Reset timer for next auto-change (3-8 seconds)
      state.expressionTimer = 3000 + Math.random() * 5000;
    }

    // If breathing changed, regenerate features
    if (breathingChanged || needsRender) {
      this.regenerateFeaturesLayer(portrait);
      needsRender = true;
    }

    return needsRender;
  }

  // ==========================================================================
  // Noise Function
  // ==========================================================================

  /**
   * 2D value noise (matches PlanetscapeGenerator implementation)
   */
  private valueNoise2D(x: number, y: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;

    // Smoothstep interpolation
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);

    // Hash function for grid points
    const hash = (px: number, py: number): number => {
      const h =
        ((px * 374761393 + py * 668265263 + this.seed) ^ (this.seed >> 13)) * 1274126177;
      return ((h >> 16) & 0xffff) / 65535.0;
    };

    // Bilinear interpolation
    const n00 = hash(ix, iy);
    const n10 = hash(ix + 1, iy);
    const n01 = hash(ix, iy + 1);
    const n11 = hash(ix + 1, iy + 1);

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;

    return nx0 + (nx1 - nx0) * sy;
  }
}

// ============================================================================
// Standalone factory functions
// ============================================================================

/**
 * Generate a portrait canvas for a seed
 */
export function generatePortraitCanvas(
  seed: number,
  params?: Partial<PortraitParams>
): HTMLCanvasElement {
  const generator = new CharacterPortraitGenerator(seed);
  return generator.generateCanvas({
    seed,
    ...params,
  });
}

/**
 * Generate a name for a seed
 */
export function generatePortraitName(seed: number, gender?: Gender): string {
  const generator = new CharacterPortraitGenerator(seed);
  return generator.generateName(gender);
}
