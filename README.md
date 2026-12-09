# Splash IQ

Water polo for kids aged 7–12: Flippa Ball, Mini Polo and water polo moves as
animations you can watch, stop and play again. A sister app to
[Hockey IQ](https://github.com/peternova/hockey_viz). Wording is New Zealand / Australian.

**Use it:** https://peternova.github.io/splash-iq/ (open it on a phone and add it to the
home screen to use it at the pool with no signal; the app's "Put it on your phone"
page has the steps).

## What's in it so far (M1–M3)

- **Pick your game:** Flippa Ball (shallow pool, Years 4–6), Mini Polo (deep pool,
  Years 5–6) or water polo (Year 7 and up). The pool and wording change to match.
- **Positions:** where each player goes when we have the ball and when they have it, on
  each game's pool. Flippa Ball has the 2-2-2 (beginners) and 3-3 (older) team shapes,
  Mini Polo the 3-3, and water polo spots 1 to 6, plus the goalie and utility players.
- **Three moves:** Spread out, Get goal side, Counter attack. Players are numbered caps
  (white is us, dark blue is them, red caps are goalies).
- **Rules made simple:** about 20 rule cards for each game, some with a short looping clip,
  plus what happens if you break the rule and the referee's signal.
- **The pool:** tap a line or an area to see what it's for.
- **Referee signals:** a referee pictogram that acts out each signal.
- **Read it to me:** captions and cards read aloud by the phone's own voice.
- **Works offline** once it has been opened with signal.

See `docs/content-outline.md` for the plan (M4–M6: more moves and words, quiz, tactics board).

## Run it

```bash
npm install
npm run dev          # then open the printed http://localhost:5173 link
```

## Check it

```bash
npm test             # engine, pool fitting, plays, clips, rules, signals, pool and positions checks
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
- `src/content/rules.ts`, `clips/`, `signals.ts`, `pool-features.ts`: the rules cards, their
  clips, the referee signals and the pool explorer's lines and areas
- `src/content/positions.ts`: the team shapes (where each spot is in attack and defence,
  and its zone) and the position pages' words
- `src/positions/board.ts`: works out everyone's place on a game's pool, partway between
  attack and defence, for the moving picture and the tests
- `src/referee/`: the referee pictogram, posed by joint angles
- `src/lib/speech.ts`: read aloud (on-device voices first, so it works offline)
- `src/features/`: the pages (home and game picker, positions, moves, rules, pool, signals, install)
- `public/`: the icon (`favicon.svg`; the PNGs are rendered from it)
- `.github/workflows/deploy.yml`: tests, builds and publishes to GitHub Pages on every push to `master`

## Privacy

Nothing is sent anywhere: no accounts, no tracking. The game you pick and the read-aloud
setting (and, for Flippa Ball, the team shape you last looked at) are kept on the device. Moves use cap numbers, never children's names.

## Offline app and publishing

Every push to `master` runs the tests, builds the app and publishes it to GitHub Pages. A
broken move fails the tests and stops the deploy. The app saves itself on the device the
first time it's opened; when a new version is published, a bar at the top offers
**Reload**.

## License

MIT (see `LICENSE`). The rules belong to NZ Water Polo, Water Polo Australia and World
Aquatics; this app explains them in its own words and links to the originals.
