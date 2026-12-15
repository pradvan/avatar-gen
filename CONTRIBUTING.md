# Contributing to avatar-gen

Thanks for helping. Issues and pull requests are both welcome, big or small.

## Getting set up

```sh
npm install
npm run dev     # the Avatar Studio at the address Vite prints
npm test
```

Node 20 or newer. The tests draw on [node-canvas](https://github.com/Automattic/node-canvas), which installs prebuilt binaries on most systems.

## Before you open a pull request

1. `npm run typecheck` and `npm test` pass.
2. If you changed `src/`, run `npm run bundle` and commit the files in `bundle/` (a test checks they are up to date).
3. If you changed anything you can see (art, the studio), look at it: the contact sheets in `scripts/` draw faces, bodies and the living face to a PNG (`node scripts/catalog.mjs out.png hair`, for example). Put a before and after picture in the pull request.
4. If you changed the studio, `npm run test:studio` passes.

## Rules that keep faces stable

People save seeds, so a seed must keep giving the same face.

- **Append, never reorder or insert,** in any pool or weight table in `src/config/space.ts`.
- **New attributes roll on their own random stream** (see the side stream in `resolveIdentity`), never as a new draw in the main sequence.
- If a change moves existing faces on purpose, the golden tests in `test/portraitSelfTest.ts` fail. Explain why in the pull request and regenerate the goldens there.
- Painters draw whole pixels with light from the upper left, and fit the head geometry in `src/portrait/layers/PortraitHead.ts` (no hard-coded eye rows).

## Adding art

- A **hair style**: add it to `src/data/hair-styles.json` and the pools in `space.ts` (append), then draw it on the body too (`src/body/AvatarWalkerGenerator.ts`: side, front, back, top and the compact poses). If it is long or bare, add it to the sets at the top of `src/doll/look.ts` so the doll shows it.
- A **hat or accessory**: a painter in `src/portrait/layers/`, its name in `src/config/drawable.ts`, then the pools.
- A **backdrop**: a painter function in `src/portrait/layers/scenes.ts` (or your own config's `scenes`).

## Updating the README pictures

`npm run images` redraws every picture and GIF in `docs/` from `src/` (it builds its own copy, so no bundle step). `node scripts/showcase.mjs video <dir>` renders the videos the same way (it needs ffmpeg). The pictures in `docs/games/` are from the games and are not redrawn. `docs/studio.png` is a 1280x760 screenshot of the studio at `#seed=87210&tab=hair&row=hairStyle`.

## Code of conduct

Be kind and assume good intent. Faces here are for everyone: who you are (skin, hair, coverings) is never locked or ranked.
