# Splash IQ: outline and plan

**Splash IQ** is a sister app to Hockey IQ. Repo `peternova/splash-iq`, folder `~/projects/splash-iq`.

**For:** children aged 7–12, plus their coaches and parents.
**Games covered:** Flippa Ball, Mini Polo and water polo, with NZ/AU wording. The first club is **Atlantis (Auckland)**, so NZ rules come first.
**Status:** M0 (research and outline), M1, M2 and M3 are done. See the milestones below.

**Auckland path** (Balmoral School's page about the Atlantis Flippa Ball League):
- **Flippa Ball:** Years 4–6, a shallow pool, standing on the bottom. Played at Diocesan or Epsom Girls Grammar on Sundays.
- **Mini Polo:** Years 5–6, "played in a deep pool, treading water", for players who have come up from Flippa Ball.
- **Water polo:** Years 7–8 and up.

Mini Polo's rules aren't written down anywhere we've found. For now the app treats Mini Polo as Flippa Ball's pool and rules in deep water. Ask the club (flippaball@acwpa.co.nz) for the rules sheet.

---

## 1. The three games side by side

This table drives the design. The app asks **"Which game do you play?"** the first time it opens. Your answer changes the pool drawing, the number of players, the rules cards and which plays appear. You can change it later from the chip at the top of the screen, e.g. "Flippa Ball ▾".

| | Flippa Ball (NZ) | FlippaBall (AU, one WA club) | Mini Polo (Auckland) | Junior water polo | Water polo (World Aquatics 2026) |
|---|---|---|---|---|---|
| Ages | Years 3–6, about 7–10 (Atlantis: Years 4–6) | Years 2–6, 7–12 | Years 5–6 | 12&U (AU); Year 7–8 (NZ AIMS) | Everyone |
| Water | Shallow, about 1 m. **Can stand**, walk only without the ball | Shallow end (varies by club) | **Deep**, treading water | Deep, at least 1.8 m | Deep, at least 2 m |
| Pool | About 15–20 × 10 m | About ¼–⅓ of a full pool | ❓ | 20–25 × 10–20 m (AIMS: 25 m) | 25 × 20 m |
| In the water | 6 + goalie (fewer in small pools) | 5 + goalie | ❓ | 6 + goalie (AIMS: 5 + goalie) | 6 + goalie |
| Ball | Size 2 (Years 3–4), size 3 | Small | ❓ | Size 3 (12&U), size 4 (13&U) | Size 4 (women), size 5 (men) |
| Goal | About 2 × 0.7 m | ❓ | ❓ | 2.5 × 0.75 m (12&U) | 3 × 0.9 m |
| Game | 2 × 10 min | 4 × 5 min | ❓ | 4 × 5–6 min running time | 4 × 8 min actual play |
| Hands | One hand; goalie may use two | One hand; goalie may use two | ❓ | One hand; goalie two (inside 6 m) | Same |
| Contact | **None** | **None** | ❓ | Yes, within the rules | Yes, within the rules |
| Shot clock | None | None (but no holding the ball over 5 s) | ❓ | 30 s (AIMS) | 28 s |
| Exclusion | Up to 20 s, in your team's corner | Touch your corner, then come back | ❓ | ❓ | 18 s, in the re-entry area |
| Shooting | Only from the attacking half; no shot straight from a free throw | No goal straight from a free throw | ❓ | From outside 6 m straight from a free throw | Same |
| Offside | Not in the 2 m zone unless following the ball | ❓ | ❓ | Not in the goal area in front of the ball | Same |
| Start | Ref drops the ball at halfway, everyone moves in, first pass backwards | One swimmer per team races to the ball | ❓ | Sprint (swim-off) from the goal lines | Same |

❓ means we still need the club's rule sheet. Rules for children differ between leagues, so every rules card will end with **"Your league might do this a bit differently: ask your coach."** Numbers that vary (seconds, sizes) live in one place per game (`src/games/games.ts`), so they're easy to change.

---

## 2. What's in the app

Ideas common to all three games come first. Rules and plays that belong to one game are shown only for that game.

### 2.1 The pool (explorer) ✅
Tap anything to see what it is, with a picture and one or two sentences. Built as three layers (Lines, Areas, Around the pool), drawn from each game's pool size, at `#/pool`:
- goal line, 2 m line (red), 5 m line (red), 6 m line (yellow), halfway (white);
- the lane-rope colours (red, yellow, green);
- the goals, the goal area (offside), the 6 m area, the penalty spot;
- the exclusion corner / re-entry area, the team benches, where the referees and coaches stand.

Flippa Ball shows its simpler pool: shallow, cones for 2 m and halfway, the 2 m zone across the whole width, "their half" and the team corners.

Not built: the penalty spot (there isn't one: penalties are from anywhere on the 5 m line) and where the referees stand (covered on the Signals page instead).

### 2.2 Rules made simple (cards, each with a tiny animation) ✅
Built at `#/rules`: 23 cards (18 for Flippa Ball, 18 for Mini Polo, 19 for water polo), each with the rule in one to three short sentences, "If you break it", a tip, the referee signals, links to the pool explorer, "Read it to me", and the rule numbers for grown-ups. Six cards have a short looping clip on the pool: start of play, offside, shoot from their half, corner throw, exclusion and penalty (8 clips, because start of play and exclusion have a Flippa Ball version and a water polo version). Clips play by themselves while on screen; with reduced motion they wait for Play.
- **All games:** one hand only (except the goalie), ball not under the water, no closed fist, start of play, after a goal, free throw, corner throw, goal throw, neutral throw, offside, minor foul vs major foul, exclusion, playing fair.
- **Flippa Ball / Mini Polo:** walk without the ball, swim or pass with it (Flippa Ball); no contact; shoot only from the attacking half; no shot straight from a free throw; holding the ball under your elbow is a foul.
- **Water polo:** treading water (eggbeater), what contact is allowed, shot clock, exclusion and re-entry, 6 on 5, penalty from 5 m, shooting straight from a free throw outside 6 m, 3 major fouls and you're out, goalie privileges.
- **Referee signals:** our own drawings of the main whistle signals. ✅ Built at `#/signals`: 20 signals (16 for Flippa Ball and Mini Polo, 18 for water polo) as a simple referee pictogram that moves, with arrows so the still pictures make sense too. From the Flippa Ball Manual (Appendix 6) and World Aquatics (Appendix 2).

Not built yet: goal throw as its own card (it's in "Ball out of the pool"), 6 on 5 (a move for M4), and a clip of an exclusion with a countdown.

### 2.3 Positions ✅
Picker by game:
- **Flippa Ball, beginners: 2-2-2.** Attackers, midfielders, defenders, goalie.
- **Flippa Ball, older, and Mini Polo: 3-3.** Centre forward, midfielders, centre back, goalie.
- **Water polo:** centre forward (hole set), centre back, drivers, wings, point, utility, goalie. Positions are numbered 1–6 around the goal (❓ check the numbering with the coach).

Each position page has:
- **Where you go:** zone overlays, showing how the spot moves between attack and defence.
- **Your jobs:** 3 short bullet points for attack, 3 for defence.
- **Top tip** and **Watch out!**
- The plays this position appears in.
- A **"For coaches and parents"** fold-out with more detail.

Built at `#/positions` (and "Find your position" on the home page): 3 team shapes and 12 position pages (7 for Flippa Ball across both shapes, 4 for Mini Polo, 6 for water polo).
- **Flippa Ball 2-2-2** (the default for Flippa Ball) and **3-3**, switched with "Team shape" and remembered on the device. The pictures follow the manual's diagrams: in the 3-3 there are three in each half, and the centre forward and centre back stay at their own ends, each marking the other team's.
- **Mini Polo** uses the 3-3, with a note that we haven't got its rules yet.
- **Water polo, spots 1 to 6:** 1 is the left wing (the goalie's right), round the arc to 5 at right wing, 6 is the centre forward. Pages: wing (1 and 5), driver (2 and 4), point (3, often the centre back in defence, since they're first back), centre forward (6), goalie and utility. A note says the spot numbers aren't cap numbers.
- **The goalie page** is shared by every team shape, with words for each game.
- **"We have the ball / They have the ball"** moves the whole team (and the other team, each player marked goal side) between attack and defence, with this position's caps and zones picked out. Tap a cap on the picker to open its page.
- Every page shows "Draft" and ends with "Every coach does positions a bit differently: ask yours."

Not built: a separate centre back page for water polo (it's on the point's page, with "centre back" and "hole D" as other names), and 5-a-side layouts for junior games with five field players.

### 2.4 Plays (animated, about 15)
Shared concepts first. "WP" marks plays for water polo only. ✅ = built.

| Group | Plays |
|---|---|
| Spacing | Spread out on attack ✅ · Move when you haven't got the ball · Triangles |
| Getting the ball | Hooking to get free for the goalie's pass (in Counter attack ✅) · Eye contact before you pass · Safe passes to a free player |
| Attack | Look for the cross pass before shooting · Counter attack (swim fast, head up) ✅ · Pass to the centre forward · Drive and shoot (WP) |
| Defence | Goal side defending ✅ · Ball side defending · Mark the most dangerous attacker · Counter defence (head-up backstroke, swim straight to the goal) · Blocking a shot (jump as they shoot) |
| Special | Start of play (Flippa Ball and water polo versions) · Corner throw · 6 on 5 (WP) · Defending 5 on 6 (WP) |
| Goalie | Following the ball · Outlet pass to the side (not across your own goal) |

### 2.5 Quiz (stars, no scores against anyone)
- **Where should I be?** Drag your cap to the right place.
- **Foul or not?** Watch a short clip, then tap Foul, Major foul or Fine.
- **Which signal is that?** Match the referee signal to its meaning.
- **Words:** match the word to the picture.

### 2.6 Words (about 50, with pictures)
NZ/AU words first, other names in brackets. For example: cap, centre forward (hole set, 2-metre), centre back (hole D), driver, wing, point, utility, eggbeater, head-up freestyle, head-up backstroke, dribble, dry pass (to the hand), wet pass (on the water), cross pass, lob, skip shot, hooking, goal side, ball side, press, zone, drop, counter attack, sprint (swim-off), free throw, corner throw, goal throw, neutral throw, ordinary/minor foul, major foul, exclusion (kick-out), re-entry area, penalty, 6 on 5 (extra player, power play, man-up), shot clock.

### 2.7 Coach and parent corner
- Drills drawn on the pool. These come from the manual's ideas, in our own words: triangle passing, then moving, hooking, goalie mirroring.
- Game day: pick 3 points, give 2 comments when a child comes off (one good thing, one to work on), rotate the goalie, even game time.
- Codes of conduct, in short.

### 2.8 Tactics board and team plays
Carried over from Hockey IQ: draw a play with caps on the pool, then export, import or share it. Templates for each game and formation.

---

## 3. Making it work for children

- **Reading:** about an 8-year-old's reading level. Short words, one idea per sentence, one idea per screen.
- **Read-aloud button** on every caption and card. ✅ It uses the phone's own voice, preferring a New Zealand voice that works offline. Test it on a real phone.
- **Looks like the pool:** ✅ caps with numbers as the players (white and dark blue teams, red caps for goalies), blue water and lane-rope colours.
- **"Pick your cap":** follow one player through every play. ✅ ("Follow")
- **Big buttons** (at least 48 px), with no tiny controls on phones.
- **Kind feedback:** stars, "Nice!", and "Try again" with a hint. No timers for the youngest players, no leaderboards.
- **Grown-up detail out of the way:** ✅ in "For coaches and parents" fold-outs and on the Sources page.
- **Privacy:**
  - No accounts, no tracking, nothing sent anywhere. The chosen game and settings stay on the device.
  - Team plays in the public repo use **cap numbers only**, never children's names or photos.
  - Only grown-ups upload.
- **Accessibility:** colours safe for colour-blind players (white and dark blue caps differ in brightness), and reduced motion respected.
- **Copyright:** our own words and drawings. Sources are listed and checked.

---

## 4. How it's built

- **A new repo copied from Hockey IQ (not a fork).** Hockey IQ stays untouched and live.
- **Engine made sport-neutral.** ✅ `src/games/games.ts` describes each game: pool size and markings, goal size, cap size. The engine reads the pool from there.
- **Plays drawn once.** ✅ Each move is drawn on a full water polo pool (25 × 20 m). `src/games/mapping.ts` fits it to each game's pool: the 6 m at each end keep their real distances, the middle stretches or shrinks, and the width scales. Captions can have different words for each game.
- **Tests:** every move stays inside every pool, and caps never swim through each other.
- **Still to come:**
  - a player leaving to the exclusion corner and coming back, with a countdown;
  - an optional shot clock in plays.
- **Same as Hockey IQ:** offline app, install page, update bar, automatic publishing to GitHub Pages at its own address, tests that fail the deploy if a play is broken.

---

## 5. Milestones

| # | What you get | Your checkpoint |
|---|---|---|
| **M0** ✅ | Research, `SOURCES.md`, this outline | Name: Splash IQ. Club: Atlantis, Auckland |
| **M1** ✅ | New repo. Engine reads the game file. Pool drawn for all 3 games. Cap tokens. Kid-friendly look. Read-aloud. 3 plays: spread out, get goal side, counter attack | **Show a child: do they follow it?** |
| **M2** ✅ | Pool explorer, rules cards (with clips) and referee signals | **Check the rules with a coach** |
| **M3** ✅ | Positions for each game | Does your child find "their" position? |
| **M4** | Plays library (about 15) and words | Spot-check with a coach |
| **M5** | Quiz: where should I be, foul or not, signals, words | Child tries it on the phone |
| **M6** | Tactics board with caps, team plays, coach corner | Draw one of the team's real plays |

The app is already published and works offline (it came with the Hockey IQ code), so M6 doesn't need a publishing step.

---

## 6. Still open

1. **Mini Polo rules and pool size:** ask the Atlantis league for its rules sheet.
2. **Reviewer:** a junior coach is possible but may take time. Until then every move shows a "Draft" badge.
3. **Australian FlippaBall:** later, if wanted. The picker could offer "FlippaBall (AU)", which has 5 field players and a goalie at the WA club.
