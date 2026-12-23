// The Avatar Studio in a real browser: `npm run test:studio`.
// Starts its own Vite server, then checks the page at desktop and phone size. Chromium: STUDIO_CHROME, else the newest
// Playwright download under %LOCALAPPDATA%/ms-playwright (or ~/.cache/ms-playwright), else Playwright's own default.
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

function findChrome() {
  if (process.env.STUDIO_CHROME) return process.env.STUDIO_CHROME;
  const roots = [process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'ms-playwright'), join(homedir(), '.cache', 'ms-playwright')].filter(Boolean);
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const dirs = readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const d of dirs) {
      for (const exe of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe', 'chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']) {
        if (existsSync(join(root, d, exe))) return join(root, d, exe);
      }
    }
  }
  return undefined;
}

const failures = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failures.push(what); };

const server = await createServer({ server: { port: 0, strictPort: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: findChrome() });

/** The value in use on every row of every tab: { 'hair.Style': 'buzz', ... }. */
async function snapshot(page) {
  const out = {};
  for (const id of await page.$$eval('#tabs [role="tab"]', (ts) => ts.map((t) => t.id).filter((t) => t !== 'tab-doll'))) {
    await page.click('#' + id);
    const subs = await page.$$eval('#subnav [role="tab"]', (ts) => ts.map((t) => [t.id, t.textContent.trim()]));
    if (!subs.length) out[`${id.slice(4)}.${(await page.textContent('#subnav h2')).trim()}`] = await inUse(page);
    for (const [sub, label] of subs) { await page.click('#' + sub); out[`${id.slice(4)}.${label}`] = await inUse(page); }
  }
  return out;
}
const changed = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);
/** The name of the picture in use on the open row. */
const inUse = async (page) => (await page.locator('#panel [aria-pressed="true"] .name').textContent())?.trim() ?? '';
/** Open a tab and, if it has sub-tabs, one of its rows. */
async function openRow(page, tab, key) {
  await page.click('#tab-' + tab);
  if (await page.locator('#sub-' + key).count()) await page.click('#sub-' + key);
}
const pinned = async (page, height) => { const r = await page.locator('#tabs').boundingBox(); return r && r.y >= 0 && r.y + r.height <= height; };

try {
  for (const [size, width, height] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base + '#seed=87210&tab=hair&row=hairStyle', { waitUntil: 'networkidle' });

    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    check(!sideways, `${size}: no sideways scroll`);
    check(await page.locator('#sub-hairStyle').getAttribute('aria-selected') === 'true', `${size}: the address opens a sub-tab`);
    check(await page.locator('#panel .k-tile').count() > 20, `${size}: the hair style sub-tab shows face tiles`);
    check(await page.locator('#panel .k-swatch').count() === 0, `${size}: only the open row shows`);

    // Pick a style low on the page; the face and the tabs must still be in view, and the pick must show and stick.
    const tile = page.locator('#panel .k-tile[aria-pressed="false"]').last();
    const style = (await tile.locator('.name').textContent()).trim();
    await tile.scrollIntoViewIfNeeded();
    await tile.click();
    const face = await page.locator('#face').boundingBox();
    check(face && face.y >= 0 && face.y + face.height <= height, `${size}: the face is in view after a pick`);
    check(await pinned(page, height), `${size}: the tabs stay on screen after scrolling down`);
    check(await inUse(page) === style, `${size}: the picked tile is the one in use`);
    check(page.url().includes('hairStyle='), `${size}: the pick is in the address`);

    if (size === 'desktop') {
      // Sub-tabs: arrow keys move between rows; the row is kept in the address.
      await page.focus('#sub-hairStyle');
      await page.keyboard.press('ArrowRight');
      check(await page.locator('#sub-facialHair').getAttribute('aria-selected') === 'true' && page.url().includes('row=facialHair'), 'arrow keys move between sub-tabs and the address keeps the row');

      // A row ROLL changes only its row; a tab ROLL only its tab; the big ROLL the face.
      let before = await snapshot(page);
      const rowMoved = new Set();
      for (let i = 0; i < 6; i++) {
        await openRow(page, 'hair', 'hairStyle');
        await page.click('#subnav [aria-label="Roll hair style"]');
        const now = await snapshot(page); changed(before, now).forEach((k) => rowMoved.add(k)); before = now;
      }
      check(rowMoved.size === 1 && rowMoved.has('hair.Style'), `row ROLL changes only its row (${[...rowMoved].join(', ')})`);
      const tabMoved = new Set();
      for (let i = 0; i < 6; i++) {
        await page.click('#tab-clothes');
        await page.click('#subnav .all');
        const now = await snapshot(page); changed(before, now).forEach((k) => tabMoved.add(k)); before = now;
      }
      check(tabMoved.size > 0 && [...tabMoved].every((k) => k.startsWith('clothes.')), `tab ROLL changes only its tab (${[...tabMoved].join(', ')})`);
      const name = await page.textContent('#nm');
      await page.click('#roll');
      check((await page.textContent('#nm')) !== name || !page.url().includes('hairStyle='), 'the big ROLL gives a new face');

      // A reload keeps the face.
      const kept = await snapshot(page);
      const keptName = await page.textContent('#nm');
      await page.reload({ waitUntil: 'networkidle' });
      check((await page.textContent('#nm')) === keptName && changed(kept, await snapshot(page)).length === 0, 'a reload keeps the face');

      // LOCK: a locked row survives the big ROLL and a reload, its own ROLL is off, its sub-tab shows the light,
      // and the line under ROLL names it.
      await openRow(page, 'hair', 'hairStyle');
      await page.click('#subnav .k-toggle');
      const lockedStyle = await inUse(page);
      check(await page.locator('#subnav [aria-label="Roll hair style"]').isDisabled(), 'a locked row has its ROLL off');
      check(await page.locator('#sub-hairStyle.locked').count() === 1, 'a locked row shows on its sub-tab');
      check(/hair style/i.test(await page.textContent('#locks')), 'the line under ROLL names the locked row');
      for (let i = 0; i < 4; i++) await page.click('#roll');
      await openRow(page, 'hair', 'hairStyle');
      check(await inUse(page) === lockedStyle, 'the big ROLL keeps a locked row');
      await page.reload({ waitUntil: 'networkidle' });
      await openRow(page, 'hair', 'hairStyle');
      check(await page.locator('#subnav .k-toggle').getAttribute('aria-pressed') === 'true', 'a reload keeps the lock');
      await page.click('#locks button');
      check((await page.textContent('#locks')).trim() === '' && await page.locator('#subnav .k-toggle').getAttribute('aria-pressed') === 'false', 'unlock all clears the locks');
      await page.click('#tab-face');
      check(await page.locator('#sub-noseType').count() === 1, 'FACE has a Nose row');

      // Live buttons: a toggle lights, a one-shot does not.
      const talk = page.locator('#live button', { hasText: 'Talk' });
      await talk.click();
      check(await talk.getAttribute('aria-pressed') === 'true', 'Talk turns on');
      check(await page.locator('#live button', { hasText: 'Blink' }).getAttribute('aria-pressed') === null, 'Blink is a button, not a toggle');
      await talk.click();

      // the new rows, buttons, the Say box, the name box and the walking body.
      check(await page.locator('#sub-faceWidth').count() === 1 && await page.locator('#sub-faceLength').count() === 1, 'FACE has Width and Length rows');
      await openRow(page, 'clothes', 'eyewear');
      await page.locator('#panel .k-tile', { hasText: 'monocle' }).click();
      check(await inUse(page) === 'monocle', 'Eyewear: a tile picks it');
      await openRow(page, 'clothes', 'extra');
      check(await page.locator('#panel .k-tile', { hasText: 'necklace' }).count() === 1, 'Extra lists the other accessories');
      for (const b of ['Wink', 'Flinch']) check(await page.locator('#live button', { hasText: b }).getAttribute('aria-pressed') === null, `${b} is a button`);
      for (const b of ['Look down', 'Asleep']) {
        const t = page.locator('#live button', { hasText: b });
        await t.click();
        check(await t.getAttribute('aria-pressed') === 'true', `${b} turns on`);
        await t.click();
      }
      const shut = page.locator('#live button', { hasText: 'Asleep' });
      await shut.click();
      await page.waitForTimeout(150);
      const asleep = await page.$eval('#face', (c) => c.toDataURL());
      await shut.click();
      // awake again: some frame in the next second differs (one might land on a blink)
      let woke = false;
      for (let i = 0; i < 8 && !woke; i++) { await page.waitForTimeout(120); woke = asleep !== await page.$eval('#face', (c) => c.toDataURL()); }
      check(woke, 'Asleep changes the face');
      await page.fill('#say', 'Hello world');
      await page.locator('#live button', { hasText: /^Say$/ }).click();
      const mouths = new Set();
      for (let i = 0; i < 8; i++) { mouths.add(await page.$eval('#face', (c) => c.toDataURL())); await page.waitForTimeout(90); }
      check(mouths.size > 2, `Say moves the mouth (${mouths.size} frames differ)`);
      const walk = new Set();
      for (let i = 0; i < 6; i++) { walk.add(await page.$eval('#walk', (c) => c.toDataURL())); await page.waitForTimeout(120); }
      check(walk.size > 2, `the body walks (${walk.size} frames)`);
      const nameBefore = await page.textContent('#nm');
      await page.fill('#name', 'Ada');
      await page.press('#name', 'Enter');
      const seedA = new URLSearchParams((await page.evaluate(() => location.hash)).slice(1)).get('seed');
      await page.fill('#name', 'Bob');
      await page.press('#name', 'Enter');
      await page.fill('#name', ' ada ');
      await page.press('#name', 'Enter');
      const seedB = new URLSearchParams((await page.evaluate(() => location.hash)).slice(1)).get('seed');
      check(seedA === seedB && seedA !== null && (await page.textContent('#nm')) !== nameBefore, `a name gives the same face (${seedA})`);

      // The village example config. Only the hash changes, which does not reload the page by itself.
      await page.goto(base + '#theme=village&tab=background');
      await page.reload({ waitUntil: 'networkidle' });
      const scenes = await page.$$eval('#panel .k-tile .name', (ns) => ns.map((n) => n.textContent));
      check(scenes.some((s) => /meadow/i.test(s)), '#theme=village opens the village config');
      check(await page.locator('#panel .k-tile[aria-pressed="true"]').count() === 1, 'village: the scene in use is on the list');
      check(await page.locator('#subnav [role="tab"]').count() === 0, 'a one-row tab has no sub-tabs');
    }

    check(errors.length === 0, `${size}: no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
    await page.close();
  }

  // ---- The Doll tab: the same person as a 6 x 16 doll; shoot it apart, crawl, reset ----
  for (const [size, width, height] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base + '#seed=808&tab=doll', { waitUntil: 'networkidle' });
    check(await page.getAttribute('#tab-doll', 'aria-selected') === 'true', `${size}: #tab=doll opens the Doll tab`);
    check(page.url().includes('tab=doll'), `${size}: the address keeps the Doll tab`);
    const box = await page.locator('#bay').boundingBox();
    check(box && box.width >= 180 && box.x >= 0 && box.x + box.width <= width, `${size}: the doll stage is on screen at a big scale (${box && box.width} px)`);
    check(await page.locator('#bay-turns canvas').count() === 4, `${size}: the four facings show`);
    const crowdBox = await page.locator('#bay-crowd').boundingBox();
    check(crowdBox && crowdBox.x + crowdBox.width <= width, `${size}: the crowd strip shows on screen`);
    check((await page.textContent('#bay-status')).trim() === 'Whole.', `${size}: the doll starts whole`);
    // Shoot it: a click just under the left shoulder (stage 12, 15 of 30 x 28) takes the arm
    await page.click('#bay-shoot');
    // (facing front and not following the pointer: side on, or reaching for its gun, the arm is not at that spot)
    await page.click('#bay-front');
    // On a phone the face strip is pinned over the top of the page: bring the stage up from the bottom
    await page.evaluate(() => document.getElementById('bay').scrollIntoView({ block: 'end' }));
    const b = await page.locator('#bay').boundingBox();
    await page.mouse.click(b.x + (12.5 / 30) * b.width, b.y + (15.5 / 28) * b.height); // (a pixel under the shoulder: there in a breath out too)
    check(/arm lost/i.test(await page.textContent('#bay-status')), `${size}: shooting the shoulder takes the arm (${(await page.textContent('#bay-status')).trim()})`);
    await page.click('#bay-crawl');
    check(/crawling/i.test(await page.textContent('#bay-status')) && await page.locator('#bay-crawl').isDisabled(), `${size}: Crawl takes the legs`);
    await page.click('#bay-reset');
    check((await page.textContent('#bay-status')).trim() === 'Whole.', `${size}: Reset makes it whole`);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    check(!sideways, `${size}: the Doll tab has no sideways scroll`);
    // A roll is a new person, whole
    await page.click('#bay-crawl');
    await page.click('#roll');
    check((await page.textContent('#bay-status')).trim() === 'Whole.', `${size}: a roll brings a new person, whole`);
    check(errors.length === 0, `${size}: Doll tab, no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
    await page.close();
  }

  // ---- Phase 2: the heuristic pass ----
  const facePixels = (page) => page.$eval('#face', (c) => c.toDataURL());

  // Less motion: the face holds still until a live button is pressed, then moves.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(base + '#seed=87210', { waitUntil: 'networkidle' });
    const a = await facePixels(page);
    await page.waitForTimeout(1500);
    check(a === await facePixels(page), 'less motion: the face starts still');
    await page.locator('#live button', { hasText: 'Talk' }).click();
    await page.waitForTimeout(800);
    check(a !== await facePixels(page), 'less motion: a live button wakes it');
    await ctx.close();
  }

  // Keyboard only: reach ROLL, the tabs (arrow keys) and a tile, and use each.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(base + '#seed=87210&tab=face', { waitUntil: 'networkidle' });
    const focusedText = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
    let steps = 0;
    while ((await focusedText()) !== 'Roll' && steps++ < 20) await page.keyboard.press('Tab');
    const name = await page.textContent('#nm');
    await page.keyboard.press('Enter');
    check((await page.textContent('#nm')) !== name, 'keyboard: Tab reaches ROLL and Enter rolls');
    steps = 0;
    while (!(await page.evaluate(() => document.activeElement?.getAttribute('role') === 'tab')) && steps++ < 30) await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    check(await page.getAttribute('#tab-hair', 'aria-selected') === 'true', 'keyboard: arrow keys move between tabs');
    steps = 0;
    while (!(await page.evaluate(() => /k-tile|k-swatch/.test(document.activeElement?.className ?? ''))) && steps++ < 30) await page.keyboard.press('Tab');
    const label = await page.evaluate(() => document.activeElement?.querySelector('.name')?.textContent);
    await page.keyboard.press('Enter');
    check(await page.evaluate(() => /k-tile|k-swatch/.test(document.activeElement?.className ?? '') && document.activeElement.getAttribute('aria-pressed') === 'true'), `keyboard: Enter picks a picture (${label}) and focus stays on it`);
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check(outline !== 'none', 'keyboard: the focused control shows a focus ring');

    // Every control has a name a screen reader can say.
    const nameless = await page.$$eval('button', (bs) => bs.filter((b) => !(b.getAttribute('aria-label') || b.textContent.trim())).length);
    check(nameless === 0, `every button has a name (${nameless} without)`);
    await page.close();
  }

  // 200% zoom (a 1440 window at 2x is 720 CSS px) and the narrowest phone.
  for (const [what, width, height, scale] of [['200% zoom', 720, 450, 2], ['320 px', 320, 640, 1]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await page.goto(base + '#seed=87210&tab=hair', { waitUntil: 'networkidle' });
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    check(!sideways, `${what}: no sideways scroll`);
    const roll = await page.locator('#roll').boundingBox();
    check(roll && roll.x >= 0 && roll.x + roll.width <= width, `${what}: ROLL is on screen`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}

console.log(failures.length ? `\n${failures.length} failed` : '\nall passed');
process.exit(failures.length ? 1 : 0);
