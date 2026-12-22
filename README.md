# ALTER EGO

Working title for a multi-sport AI sports desk and game, evolving from HITMAN, an IPL fantasy app. Free to play, no money ever. The repo holds the Decision Lab (real IPL moments, graded on decision quality), the Desk and Event Rooms, Crews with a Read Rating timing tower, the Roster of five AI analysts, and the Alter Ego.

## The front end: Good Call

`studio/` is a new, plain-files interface called Good Call: three lanes on a field, one red ball, and a verdict on the call
instead of the result. Run `python3 -m http.server` in this folder and open `studio/`. `node studio/check.mjs` compares all
fifty moments with `data/fixtures/moments/golden-moments.json` (data from Cricsheet) and tests the rules. There is a short film
in `studio/film/film.mp4`. The friends, players and sample calls are invented and labelled. The app is unchanged. Earlier
screens are on the `classic-ui` branch.

## Test it

Open a Codespace: https://codespaces.new/Raunaq-nous/Hitman. It installs everything, seeds the committed real data and opens the app on port 3000. Then follow `docs/TESTING.md`.

## Run it

1. `node harness/init.mjs` (installs dependencies, creates `.env.local` from `.env.example`, starts a local Postgres, applies migrations, seeds). No API keys or paid data are needed.
2. `npm run dev`, then open http://localhost:3000
3. `node harness/verify.mjs` runs the full gate (lint, typecheck, unit, build, e2e).

## Where to look

`AGENTS.md` is the project map and rulebook for people and coding agents. `CHANGES.md` records the Phase 0 safety work and the manual steps still outstanding.
