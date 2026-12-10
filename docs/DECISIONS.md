# Decisions log

Deviations from `WordCraft_Island_Spec.md` and the reason for each (spec rule 0.5: safer → simpler → easier to change).

| # | Decision | Why | Revisit when |
| --- | --- | --- | --- |
| D-001 | **Three.js + TypeScript + Capacitor** instead of Godot 4. | The build agent can run, test and screenshot a web build end to end; a Godot build could only be tested blind in CI. The learning engine is pure TS with no engine types, so it ports if we move to Godot. | Phase 3, if performance on the real tablet is short of budget. |
| D-002 | APK is a **debug-type build signed with one fixed family key** (committed, private repo). | Every CI build installs as an update over the previous one and keeps progress; no Play Store setup needed yet. | Before any public release: create a private release key held outside the repo. |
| D-003 | **Device text-to-speech** (Android TTS / Web Speech) instead of recorded audio. | Phase 1 needs audio for every word now; offline and free. | Phase 2: record or pre-generate audio files (spec 7.4). |
| D-004 | **Hebrew speech only if the device has a Hebrew voice**; Hebrew text is always shown at levels 1–2. | Many Android tablets lack a Hebrew TTS voice; the game must not depend on it. | When recorded Hebrew lines exist. |
| D-005 | **Letter sounds use approximate spoken prompts** ("mmm", "buh") in Blend it. | TTS reads letter names, not phonemes. Placeholder. | Phase 2: record isolated phonemes. |
| D-006 | **Emoji as word pictures.** | Unambiguous, original-free, zero asset pipeline; CI rejects duplicate pictures. | When an art style guide and illustrated word cards exist. |
| D-007 | **Tap to mine** (with a crack burst) instead of tap-and-hold. | Easier for a 7-year-old on a tablet. | Playtest feedback. |
| D-008 | **Starting level from age** (10 → level 2, younger → 1) plus parent override; no placement test yet. | Placement test is Phase 2 scope. | Phase 2. |
| D-009 | **No speech recognition yet.** "Say it" and read-aloud activities are not in Phase 1. | Spec: benchmark offline models with the children's real voices first. | Phase 2 benchmark. |
| D-010 | **Progress saved locally only** (WebView storage). No backend, sync or daily email yet. | Spec 9.8: backend only after local play and learning are validated (Phase 4). Parent area shows progress on the device. | Phase 4. |
| D-011 | **"No play after" bedtime defaults to off**; daily limit defaults to 30 minutes. | Avoids the app looking broken when a parent first tests it in the evening. Parent can set 19:00/20:00/21:00. | Owner preference. |
| D-012 | Word **"known" = 3 unaided-correct days across ≥2 abilities**; reports always show the four abilities separately. | Spec 5.3 + review: recognition alone must not count as mastery. | Phase 2 tuning with real data. |
