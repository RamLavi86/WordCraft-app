# WordCraft Island — Engineering & Product Decisions Log

## ADR-001: Engine-Agnostic Pure TypeScript Learning Engine
- **Context**: Spec §5 requires the learning engine to have zero dependency on rendering so it can be unit-tested and ported cleanly to Godot 4.x.
- **Decision**: Implemented `src/core/learning/` as pure TypeScript modules with deterministic timestamps/IDs injectable for unit tests and 60-day synthetic learner simulations.
- **Reversibility**: High; all state transitions operate on plain JSON serializable structures.

## ADR-002: Local-First Storage + JSON/CSV Export Prior to Cloud Sync
- **Context**: Spec §9.8 instructs not to build backend sync/email infrastructure until local gameplay and learning are validated (Phase 4).
- **Decision**: Persist family profiles, immutable learning events, creative block builds, and goals in `localStorage` with full JSON/CSV export and an HTML/Text daily report generator preview inside the Parent Area.

## ADR-003: Procedural Canvas Textures & Web Audio Synthesis
- **Context**: Spec §2.1 forbids copied IP assets and browser offline play benefits from zero external asset 404s.
- **Decision**: Generate all voxel block textures, PBR roughness/color details, and game sound effects (word-light chimes, block placement, Mumbler pops, fanfare) procedurally in code, while using browser SpeechSynthesis (`en-US` normal/slow + `he-IL`) for spoken audio with full visual caption fallback.

## ADR-004: Software WebGL Resilience
- **Context**: Headless browsers and low-end devices may fall back to software WebGL (SwiftShader/llvmpipe).
- **Decision**: Detect software renderers via `WEBGL_debug_renderer_info` and adapt pixel ratio, shadow maps, and `afterDraw` loop pacing without altering game content or UI layout.
