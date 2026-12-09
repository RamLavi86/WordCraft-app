# WordCraft Island — Architecture & Technical Specification

## 1. Stack Overview & Prototype Alignment

Per `WordCraft_Island_Spec.md` (§9), the production Android target uses Godot 4.x + local SQLite + Firebase Sync/Cloud Functions. To validate the core loop, learning engine, Hebrew/English RTL/LTR UX, and parent reporting immediately in an interactive playable build, this repository implements the full modular architecture in TypeScript + React 19 + Three.js (WebGL) with an engine-agnostic pure TypeScript learning core (`src/core/learning`).

| Layer | Web Playable Architecture | Production Android Target (v1.0) |
| --- | --- | --- |
| Learning Engine | `src/core/learning/*` (pure TypeScript, zero DOM/Three.js deps) | Identical deterministic state machine ported 1:1 to GDScript/C# |
| Content Data | `src/content/*` (typed word, phonics, story, quest, dialogue packs) | YAML/JSON files under `content/` validated in CI |
| 3D Voxel World | `src/game/world/*` (Three.js PBR chunked island, procedural textures) | Godot 4.x `GridMap` / greedy-meshed 16×16×16 voxel chunks |
| Audio & Speech | `src/services/audio.ts` (Web Audio API SFX + SpeechSynthesis + SpeechRecognition) | Pre-generated OGG Vorbis + on-device Vosk / Android SpeechRecognizer |
| Local Persistence | `localStorage` per-family store + JSON/CSV export (`src/services/storage.ts`) | SQLite per profile with offline append-only event log |
| Parent Reports | `src/core/learning/reportGenerator.ts` (RTL Hebrew & English HTML + text) | Cloud Functions + Resend/Postmark scheduled daily job |

## 2. Module Boundaries & Data Flow

1. `src/core/learning/` — **Zero rendering dependencies.**
   - `types.ts`: Core entities (`FamilyState`, `ChildProfile`, `LearningItem`, `ItemProgress`, `LearningEvent`, `ErrorPatternDetection`, `Goal`, `SessionRecord`).
   - `scheduler.ts`: Deterministic Leitner 5-box spaced repetition scheduler + 80% target adaptivity + cross-context item selector + skill-specific remediation.
   - `mastery.ts`: Derives 5-stage mastery (`new`, `introduced`, `learning`, `known`, `mastered`) and tracks the **four independent abilities** (`recognition`, `reading`, `production`, `application`) from the immutable `LearningEvent[]` log.
   - `errorPatterns.ts`: Rule-based detector for `b_d_reversal`, `dropped_digraph`, `vowel_confusion`, `first_letter_guessing`, and `word_to_sentence_gap`.
   - `bidi.ts`: Mixed Hebrew/English directional isolation helpers (`\u2066...\u2069` FSI/PDI) and test cases.
   - `reportGenerator.ts`: Deterministic template-based daily/weekly email HTML & plain-text generator in Hebrew RTL and English.
   - `tests.ts`: Automated unit & 60-day simulated learner ("fast" and "struggling" synthetic child) verification suite.

2. `src/content/` — **Pure Data Files.**
   - `words.ts`: 150+ graded vocabulary items (Levels 1–6) with IPA, phonics tags, confusables, topic, Hebrew nikud-free translation, SVG visual key, example sentence, and fun fact.
   - `quests.ts`: Main and side quests for Home Island & Farm Bridge, plus Creative Build challenges.
   - `dialogues.ts`: Multi-turn branching character conversation trees (Granny Bramble, Captain Mira, Professor Quill, Bolt) tagged with learning items.
   - `stories.ts`: Decodable mini-books (e.g., *The Big Ship*) with word-by-word phonics support and comprehension questions.

3. `src/game/world/` — **Three.js 3D Voxel Engine.**
   - `textures.ts`: Procedural 2D Canvas PBR textures (`SRGBColorSpace`, anisotropy) with zero external assets.
   - `models.ts`: Composite 3–12 part `THREE.Group` models for the Wordsmith player, Tiko the owl, Granny Bramble, Captain Mira, Professor Quill, Mumblers, Pet Fox-Kit, houses, lighthouse, and trees.
   - `VoxelWorldEngine.ts`: Manages the WebGLRenderer (with `isSoftwareGl` detection and `afterDraw` pacing), `RoomEnvironment` PBR lighting, voxel blocks, grey-to-colour Hush restoration shader/material transitions, functional Bridge building slots, mining, creative building, and 3rd/1st-person camera controls.

4. `src/ui/` — **Child & Parent Interfaces.**
   - `ProfilePicker.tsx`: Big-tile child profile selector, creator, and 5-step Tiko Placement Adventure.
   - `GameViewport.tsx`: Full-bleed 3D canvas with unobstructed center and compact bottom HUD dock, touch joystick, and activity modal triggers.
   - `activities/`: `WordCraftingModal.tsx`, `BlendItModal.tsx`, `ListenAndTapModal.tsx`, `MumblerBattleModal.tsx`, `ConversationModal.tsx`, `StoryReaderModal.tsx`, `SayItModal.tsx`, `WordexModal.tsx`.
   - `ParentDashboard.tsx`: PIN + adult math gate (`47 × 3`), 4-ability skill breakdown, error pattern cards, real-world goal editor, custom word list importer, daily email HTML preview, JSON/CSV export, and automated test runner.

## 3. Data Schema & Security

- **Append-Only Event Log**: Every learning action appends `{ eventId, profileId, timestamp, itemId, skill, ability, activityType, difficulty, correct, responseMs, hintsUsed, attempt, userInput, sessionId }`.
- **Child Safety**: Zero external links in child mode, zero ads, zero raw audio uploads, and all settings/deletion/exports locked behind the 4-digit Parent PIN + arithmetic challenge.
