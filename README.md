# Splash IQ

Water polo for kids aged 7–12: Flippa Ball, Mini Polo and water polo moves as
animations you can watch, stop and play again. A sister app to
[Hockey IQ](https://github.com/peternova/hockey_viz). Wording is New Zealand / Australian.

**Use it:** https://peternova.github.io/splash-iq/ (open it on a phone and add it to the
home screen to use it at the pool with no signal; the app's "Put it on your phone"
page has the steps).

## What's in it so far (M1)

- **Pick your game:** Flippa Ball (shallow pool, Years 4–6), Mini Polo (deep pool,
  Years 5–6) or water polo (Year 7 and up). The pool and wording change to match.
- **Three moves:** Spread out, Get goal side, Counter attack. Players are numbered caps
  (white is us, dark blue is them, red caps are goalies).
- **Read it to me:** captions read aloud by the phone's own voice.
- **Works offline** once it has been opened with signal.

See `docs/content-outline.md` for the plan (M2–M6: rules, positions, quiz, tactics board).

## Run it

```bash
npm install
npm run dev          # then open the printed http://localhost:5173 link
```

## Check it

```bash
npm test             # engine, pool fitting and play checks
npm run build        # type-check + production build into dist/
npm run preview      # serve dist/ to try the offline app locally
```

## Where things live

- `docs/SOURCES.md`: where the content comes from (NZ Water Polo Flippa Ball rules and manual,
  World Aquatics rules, Water Polo Australia, Auckland league pages)
- `docs/content-outline.md`: the three games side by side, everything planned, milestones
- `src/games/`: the three games and their pools (`games.ts`), and `mapping.ts`, which fits a
  move drawn on a full water polo pool onto each game's pool (distances near the goals stay
  the same; the middle stretches or shrinks)
- `src/pool/`: the SVG pool (lane ropes, cones, lines, goals, re-entry areas), in metres
- `src/engine/`: the animation engine (keyframes → smooth movement, playback, viewer, caps)
- `src/content/plays/`: one file per move (keyframes, step captions, sources); captions can
  have different words for each game
- `src/lib/speech.ts`: read aloud (on-device voices first, so it works offline)
- `src/features/`: the pages (home and game picker, moves, install)
- `public/`: the icon (`favicon.svg`; the PNGs are rendered from it)
- `.github/workflows/deploy.yml`: tests, builds and publishes to GitHub Pages on every push to `master`

## Privacy

Nothing is sent anywhere: no accounts, no tracking. The game you pick and the read-aloud
setting are kept on the device. Moves use cap numbers, never children's names.

## Offline app and publishing

Every push to `master` runs the tests, builds the app and publishes it to GitHub Pages. A
broken move fails the tests and stops the deploy. The app saves itself on the device the
first time it's opened; when a new version is published, a bar at the top offers
**Reload**.

## License

MIT (see `LICENSE`). The rules belong to NZ Water Polo, Water Polo Australia and World
Aquatics; this app explains them in its own words and links to the originals.
