# WordCraft Island

An original blocky island adventure for Android that teaches English to Hebrew-speaking children (7–10).
Words are the tools that rebuild a world the grey Hush has silenced. Full product spec: `WordCraft_Island_Spec.md`.

This branch (`claude-app`) is **Phase 1 – "Prove the fun"**: one island, Tiko the owl, Granny Bramble,
a puppy to rescue, mining and building, word crafting, four learning activities and a tested learning engine.

## Install on the tablet

Every push to `claude-app` builds a new APK on GitHub.

1. On the tablet, open **github.com/RamLavi86/WordCraft-app/releases** (signed in to GitHub).
2. Open the newest **WordCraft Island build N** and tap `WordCraft-Island-N.apk`.
3. Allow "install unknown apps" for the browser when Android asks. New builds install over old ones and keep progress.

The APK is also attached to each run under the **Actions** tab.

## First launch

1. Tap **⚙️ הורים**, solve the multiplication, choose a 4-digit parent PIN.
2. Create a player for each child (name, age, avatar). The age sets the starting level; change it any time in the parent area.
3. Children pick their tile and play. Parent area: progress per ability, hardest words, error patterns, daily time limit.

## Develop

```bash
npm install
npm run dev               # play in a browser at http://localhost:5173 (WASD + mouse also work)
npm test                  # learning engine unit tests + simulated learners
npm run validate-content  # checks words.json and dialogues
npm run build && npx cap sync android && (cd android && ./gradlew assembleDebug)
```

## Layout

| Path | What |
| --- | --- |
| `src/core/learning/` | Learning engine: four-ability mastery, Leitner scheduler, adaptivity, error patterns. Pure TypeScript, no rendering. |
| `src/core/content.ts` | Content validation, phonics tiles, decodable/spellable rules |
| `src/content/` | Data: `words.json`, dialogues, quest text, achievements. Add a word by editing `words.json` only. |
| `src/game/` | Voxel world, meshing, player physics, characters (all original, built from boxes in code) |
| `src/activities/` | Listen & tap, Blend it, Word crafting, Character conversation |
| `src/ui/` | HUD, profiles, parent area, Wordex (word cards) |
| `src/session.ts` | Quest flow, rewards, time limits, saving |
| `tests/` | Vitest tests |
| `docs/DECISIONS.md` | Where and why this build differs from the spec |

## Adding a word

Add an entry to `src/content/words.json`:

```json
{ "id": "w_tiger", "en": "tiger", "he": "נמר", "emoji": "🐯", "level": 2, "topic": "animals", "phonics": ["sight"], "sentence": "The tiger is big." }
```

`npm run validate-content` (also run in CI) catches mistakes: duplicates, nikud, missing Hebrew, ambiguous pictures.
