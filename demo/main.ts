// The Avatar Studio page. DOM only; the state and rolls live in studio.ts.
// Left: the face (a LivingFace), ROLL (everything), DOWNLOAD, a face from a name, the live buttons and the walking body. Right: tabs of face tiles and colour swatches;
// ROLL ALL at the top of a tab rolls that tab, ROLL on a row rolls that row, tapping a picture sets it.
// The URL hash holds seed, picks and tab; #theme=village opens the village example config.
import {
  CharacterPortraitGenerator, generatePortraitName, LivingFace, mouthAt, pointerLook, AvatarWalkerGenerator, walkerAppearanceOf,
  SPACE_CONFIG, setAvatarConfig,
  type AvatarConfig, type Gender, type EyebrowExpression, type MouthExpression, type LifeCue, type Pointer,
} from '../src/index';
import { VILLAGE_CONFIG } from '../examples/village';
import { Studio, newSeed, themeOf, rowOf } from './studio';
import { nameOf, type Field, type Key, type Tab } from './fields';

const THEMES: Record<string, AvatarConfig> = { village: VILLAGE_CONFIG };
const theme = themeOf(location.hash);
const config = (theme && THEMES[theme]) || SPACE_CONFIG;
setAvatarConfig(config);

const studio = new Studio(config, newSeed());
let active = studio.loadHash(location.hash) ?? 'face';
/** The open sub-tab (row) of each tab; a tab opens on its first row. */
const rows = new Map<string, Key>();
{
  const r = rowOf(location.hash);
  const tab = studio.tabs.find((t) => t.id === active)!;
  if (r && tab.fields.some((f) => f.key === r)) rows.set(active, r as Key);
}
const rowIn = (t: Tab): Field => t.fields.find((f) => f.key === rows.get(t.id)) ?? t.fields[0]!;

const $ = (id: string) => document.getElementById(id)!;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

// ---- The face: a LivingFace, drawn by one animation frame loop ----
let face: LivingFace | null = null;
let drawn = -1;
let body: HTMLCanvasElement[] = [];
const phone = matchMedia('(max-width: 899px)');
const tiny = matchMedia('(max-width: 379px)');
const LINES = [
  'Hello there. Roll me again if you like.',
  'All systems are fine. Mostly fine.',
  'I could go for a cup of coffee about now.',
  'Pick a hat. Any hat. Maybe not that one.',
];
const CPS = 14; // letters a second when a line is said
const live = {
  talking: false, follow: true, down: false, shut: false, walk: true,
  brows: 'neutral' as EyebrowExpression, mouth: 'neutral' as MouthExpression,
  winkUntil: 0, blinkAt: null as number | null, hitAt: null as number | null,
  line: '', lineAt: 0, next: 0,
};
let ptr: Pointer | null = null;
addEventListener('pointermove', (e) => { ptr = { x: e.clientX, y: e.clientY, at: performance.now(), touch: e.pointerType === 'touch' }; });
// Less motion: when the system asks for it, the face holds still (calm) until a live button or the face is pressed.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let woken = !still.matches;
function wake(): void { woken = true; }

function say(line: string, now = performance.now()): void { live.line = line.toUpperCase(); live.lineAt = now; }
/** Letters of the line out so far, and whether it is still being said. */
function speech(now: number): { shown: number; speaking: boolean } {
  if (!live.line) return { shown: 0, speaking: false };
  const shown = Math.floor(((now - live.lineAt) / 1000) * CPS);
  return { shown, speaking: shown <= live.line.length };
}

function cueAt(now: number): LifeCue {
  if (live.line && !speech(now).speaking) { live.line = ''; live.next = now + 900; }
  if (live.talking && !live.line && now >= live.next) say(LINES[Math.floor(now / 1000) % LINES.length]!, now);
  const sp = speech(now);
  const r = $('face').getBoundingClientRect();
  const cue: LifeCue = {
    calm: !woken, talking: sp.speaking, open: sp.speaking ? mouthAt(live.line, sp.shown) : 0,
    dmg: Number(studio.picks.get('damage') ?? 0), wink: now < live.winkUntil, shut: live.shut,
    blinkAt: live.blinkAt, hitAt: live.hitAt,
  };
  if (live.brows !== 'neutral') cue.brows = live.brows;
  if (live.mouth !== 'neutral') cue.mouth = live.mouth;
  if (live.down) cue.look = { x: 0, y: 1 };
  else if (live.follow) cue.look = pointerLook(ptr, r.left + r.width / 2, r.top + r.height / 2, r.width, now);
  return cue;
}

function frame(now: number): void {
  requestAnimationFrame(frame);
  if (!face) return;
  const pic = face.at(now, cueAt(now));
  if (face.composites !== drawn) {
    drawn = face.composites;
    const cv = $('face') as HTMLCanvasElement, ctx = cv.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(pic, 0, 0, cv.width, cv.height);
  }
  if (body.length) {
    const i = live.walk && woken ? Math.floor(now / 110) % body.length : 0;
    const w = $('walk') as HTMLCanvasElement;
    if (w.dataset.f !== String(i)) {
      w.dataset.f = String(i);
      const wc = w.getContext('2d')!;
      wc.imageSmoothingEnabled = false;
      wc.clearRect(0, 0, w.width, w.height);
      wc.drawImage(body[i]!, 0, 0, w.width, w.height);
    }
  }
}

function renderStage(): void {
  const id = studio.identityOf();
  $('nm').textContent = generatePortraitName(studio.seed, id.gender as Gender);
  const cv = $('face') as HTMLCanvasElement;
  const size = tiny.matches ? 64 : phone.matches ? 128 : 320;
  cv.width = size; cv.height = size;
  face = new LivingFace(studio.paramsOf());
  drawn = -1;
  body = new AvatarWalkerGenerator().generateStride(walkerAppearanceOf(id), Number(studio.picks.get('damage') ?? 0));
  delete ($('walk') as HTMLCanvasElement).dataset.f;
  cv.onclick = () => { wake(); live.hitAt = performance.now(); };
  renderLocks();
}

/** Under ROLL: what every roll keeps, with a way to let go of all of it. */
function renderLocks(): void {
  const root = $('locks');
  root.textContent = '';
  const locked = studio.lockedFields();
  if (!locked.length) return;
  const all = el('button', '', 'unlock all');
  all.onclick = () => { studio.unlockAll(); redraw(); };
  root.append(`Locked: ${locked.map(nameOf).join(', ')}. `, all);
}

// ---- The live buttons under the face. Blink, Wink and Flinch are buttons (do it once); the rest are toggles (on until tapped again). ----
function buildLive(): void {
  const root = $('live');
  const row = (label: string) => {
    const r = el('div', 'live-row');
    r.setAttribute('role', 'group');
    r.setAttribute('aria-label', label);
    r.append(el('span', 'live-label', label));
    root.append(r);
    return r;
  };
  const btn = (r: HTMLElement, text: string, fn: (b: HTMLButtonElement) => void, toggle = false) => {
    const b = el('button', toggle ? 'k-toggle' : 'k-btn small', text);
    if (toggle) b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { wake(); fn(b); };
    r.append(b);
    return b;
  };
  const press = (b: HTMLButtonElement, on: boolean) => b.setAttribute('aria-pressed', String(on));

  const move = row('Move');
  btn(move, 'Talk', (b) => { live.talking = !live.talking; press(b, live.talking); if (!live.talking) live.line = ''; live.next = 0; }, true);
  btn(move, 'Blink', () => { live.blinkAt = performance.now(); });
  btn(move, 'Wink', () => { live.winkUntil = performance.now() + 700; });
  btn(move, 'Flinch', () => { live.hitAt = performance.now(); });

  const eyes = row('Eyes');
  const follow = btn(eyes, 'Follow', (b) => { live.follow = !live.follow; press(b, live.follow); }, true);
  follow.setAttribute('aria-label', 'Eyes follow the pointer');
  press(follow, live.follow);
  btn(eyes, 'Look down', (b) => { live.down = !live.down; press(b, live.down); }, true);
  btn(eyes, 'Asleep', (b) => { live.shut = !live.shut; press(b, live.shut); }, true);

  // One brow look and one mouth look at a time; tapping the lit one goes back to neutral (the face's own looks).
  const group = (label: string, values: Array<[string, string]>, get: () => string, set: (v: string) => void) => {
    const r = row(label);
    const buttons = values.map(([v, text]) => btn(r, text, () => {
      set(get() === v ? 'neutral' : v);
      buttons.forEach((x, i) => press(x, values[i]![0] === get()));
    }, true));
  };
  group('Mouth', [['smile', 'Smile'], ['frown', 'Frown']], () => live.mouth, (v) => { live.mouth = v as MouthExpression; });
  group('Brows', [['raised', 'Raised'], ['furrowed', 'Furrowed'], ['sad', 'Sad'], ['one_raised', 'One up']], () => live.brows, (v) => { live.brows = v as EyebrowExpression; });

  // Say a line: the mouth follows the letters (lip sync).
  const sayRow = row('Say');
  const input = el('input', 'k-input');
  input.id = 'say';
  input.maxLength = 120;
  input.placeholder = 'Type a line';
  input.setAttribute('aria-label', 'A line to say');
  sayRow.append(input);
  const go = btn(sayRow, 'Say', () => { if (input.value.trim()) say(input.value.trim()); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });

  // The body: the smooth eight frame stride.
  const bodyRow = row('Body');
  const walk = el('canvas', 'walker');
  walk.id = 'walk';
  walk.width = 72; walk.height = 84;
  walk.setAttribute('role', 'img');
  walk.setAttribute('aria-label', 'The body, walking');
  bodyRow.append(walk);
  const w = btn(bodyRow, 'Walk', (b) => { live.walk = !live.walk; press(b, live.walk); }, true);
  press(w, live.walk);
}

/** Under ROLL: the face of a name. The same name always gives the same face. */
function buildName(): void {
  const form = $('byname') as HTMLFormElement, input = $('name') as HTMLInputElement;
  form.onsubmit = (e) => { e.preventDefault(); if (!input.value.trim()) return; studio.fromName(input.value); redraw(); };
}

// ---- Tabs ----
function buildTabs(): void {
  const bar = $('tabs');
  for (const t of studio.tabs) {
    const b = el('button', '', t.label);
    b.id = 'tab-' + t.id;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', 'panel');
    b.onclick = () => { active = t.id; selectTab(); };
    bar.append(b);
  }
  bar.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const i = studio.tabs.findIndex((t) => t.id === active);
    active = studio.tabs[(i + d + studio.tabs.length) % studio.tabs.length]!.id;
    selectTab();
    $('tab-' + active).focus();
  });
}

function selectTab(): void {
  for (const t of studio.tabs) {
    const b = $('tab-' + t.id);
    b.setAttribute('aria-selected', String(t.id === active));
    b.tabIndex = t.id === active ? 0 : -1;
  }
  $('panel').setAttribute('aria-labelledby', 'tab-' + active);
  renderPanel();
  saveHash();
}

function renderPanel(): void {
  const tab = studio.tabs.find((t) => t.id === active)!;
  const f = rowIn(tab);
  renderSubnav(tab, f);
  const root = $('panel');
  root.textContent = '';
  root.setAttribute('aria-labelledby', tab.fields.length > 1 ? 'sub-' + f.key : 'tab-' + tab.id);
  const grid = el('div', f.colour ? 'k-swatches' : 'k-tiles');
  const now = studio.showing(f);
  for (const o of f.values) {
    const b = el('button', f.colour ? 'k-swatch' : 'k-tile');
    b.setAttribute('aria-pressed', String(o.value === now));
    b.title = o.label;
    if (f.colour) {
      const chip = el('span', 'chip');
      const [a, second] = f.colour(o.value);
      chip.style.setProperty('--chip', a);
      if (second) { chip.classList.add('split'); chip.style.setProperty('--chip2', second); }
      b.append(chip);
    } else {
      const cv = el('canvas');
      cv.width = 64; cv.height = 64;
      cv.getContext('2d')!.drawImage(new CharacterPortraitGenerator(studio.seed).generateCanvas(studio.paramsOf(studio.withPick(f.key, o.value))), 0, 0);
      b.append(cv);
    }
    b.append(el('span', 'name', o.label));
    b.onclick = () => { studio.pick(f.key, o.value); redraw(); };
    grid.append(b);
  }
  root.append(grid);
}

/** Under the main tabs (and pinned with them): the tab's sub-tabs, then the open row's LOCK and ROLL, and ROLL ALL. */
function renderSubnav(tab: Tab, f: Field): void {
  const root = $('subnav');
  root.textContent = '';
  const rollBtn = (text: string, fields: Field[], cls: string, label: string) => {
    const b = el('button', 'k-btn ' + cls, text);
    b.setAttribute('aria-label', label);
    b.disabled = fields.every((x) => studio.isLocked(x));
    if (b.disabled) b.title = 'Locked';
    b.onclick = () => { studio.rollOnly(fields); redraw(); };
    return b;
  };

  if (tab.fields.length > 1) {
    const bar = el('div', 'k-subtabs');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', tab.label + ' parts');
    for (const x of tab.fields) {
      const b = el('button', '', x.label);
      b.id = 'sub-' + x.key;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'panel');
      b.setAttribute('aria-selected', String(x === f));
      b.tabIndex = x === f ? 0 : -1;
      if (studio.isLocked(x)) { b.classList.add('locked'); b.title = 'Locked'; }
      b.onclick = () => { rows.set(tab.id, x.key); renderPanel(); saveHash(); };
      bar.append(b);
    }
    bar.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const i = tab.fields.indexOf(rowIn(tab));
      rows.set(tab.id, tab.fields[(i + d + tab.fields.length) % tab.fields.length]!.key);
      renderPanel();
      saveHash();
      $('sub-' + rows.get(tab.id)).focus();
    });
    root.append(bar);
  }

  const locked = studio.isLocked(f);
  const head = el('div', 'field-head' + (locked ? ' locked' : ''));
  // With sub-tabs the open sub-tab names the row; the heading stays for screen readers.
  head.append(el('h2', tab.fields.length > 1 ? 'k-sr' : '', f.label));
  const lock = el('button', 'k-toggle', 'Lock');
  lock.setAttribute('aria-pressed', String(locked));
  lock.setAttribute('aria-label', 'Lock ' + nameOf(f));
  lock.title = locked ? 'Every roll keeps this' : 'Keep this through every roll';
  lock.onclick = () => { studio.setLock(f, !locked); redraw(); };
  head.append(lock, rollBtn('Roll', [f], 'small', 'Roll ' + nameOf(f)));
  if (tab.fields.length > 1) {
    const name = tab.label.toLowerCase();
    head.append(rollBtn('Roll all ' + name, tab.fields, 'small all', 'Roll all ' + name));
  }
  root.append(head);
}

/** Redraw after a change, keeping keyboard focus on the same control (the panel is rebuilt). */
function redraw(): void {
  const picker = $('picker');
  const focused = document.activeElement as HTMLElement | null;
  const where = focused && picker.contains(focused) ? [...picker.querySelectorAll('button')].indexOf(focused as HTMLButtonElement) : -1;
  renderStage();
  renderPanel();
  saveHash();
  if (where >= 0) (picker.querySelectorAll('button')[where] as HTMLElement | undefined)?.focus({ preventScroll: true });
}

function saveHash(): void {
  const tab = studio.tabs.find((t) => t.id === active)!;
  const row = tab.fields.length > 1 ? rowIn(tab).key : undefined;
  history.replaceState(null, '', studio.toHash(active, theme && THEMES[theme] ? theme : undefined, row));
}

$('roll').onclick = () => { studio.rollAll(); redraw(); };
$('download').onclick = () => {
  const src = new CharacterPortraitGenerator(studio.seed).generateCanvas(studio.paramsOf());
  const big = el('canvas'); big.width = 512; big.height = 512;
  const ctx = big.getContext('2d')!; ctx.imageSmoothingEnabled = false; ctx.drawImage(src, 0, 0, 512, 512);
  const a = el('a'); a.href = big.toDataURL('image/png'); a.download = `avatar-${studio.seed}.png`; a.click();
};
// Space rolls everything, unless a button (which space presses) or a field has focus.
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) return;
  e.preventDefault();
  $('roll').click();
});

// On a phone the face strip is pinned at the top; the tabs pin just under it, so they need its height.
const stage = document.querySelector('.stage') as HTMLElement;
new ResizeObserver(() => document.documentElement.style.setProperty('--stage-h', (phone.matches ? stage.offsetHeight : 0) + 'px')).observe(stage);

buildLive();
buildName();
buildTabs();
selectTab();
renderStage();
requestAnimationFrame(frame);
phone.addEventListener('change', redraw);
tiny.addEventListener('change', redraw);
