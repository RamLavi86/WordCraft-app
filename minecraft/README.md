# WordCraft English — Minecraft add-on

A Minecraft Bedrock add-on that teaches English to Hebrew-speaking children (ages 7–11) inside the
Minecraft they already play. Tiko the owl speaks every word and instruction, in English with Hebrew help.

## Install on the tablet (Android, Minecraft Bedrock)

1. Download `WordCraft-English.mcaddon` on the tablet (from this repo's Releases page, or the file sent in chat).
2. Tap the file and open it with Minecraft. Minecraft shows "Import started… Successfully imported".
3. In Minecraft: **Play → Create New → Create New World** (or edit an existing world: pencil icon).
4. Under **Behavior Packs**, activate **WordCraft English (behaviour)**. The resource pack is added automatically.
   No experiments or beta toggles are needed.
5. Start the world. Tiko greets the child and puts a **Word Book** in the inventory.
6. A grown-up taps the Word Book once and chooses the child's age (7–11).

Each child's progress is saved on their own player in that world.

### Playing together on Xbox

Xbox can't import add-on files. Two ways to include it:
- **Same Wi-Fi:** start the world on the tablet; on the Xbox go to **Play → Friends** and join the tablet's
  LAN game. The add-on downloads to the Xbox automatically.
- **Realm:** upload the world from the tablet to a Realm; everyone joins the Realm.

## What's in it

| Feature | How it works |
| --- | --- |
| Word Book | Tap to open: Play (5 questions), Tiko's tasks, word cards, story books, parent page |
| Activities by age | 7: listen and tap the picture · 8: + read simple words · 9: + choose the right spelling · 10–11: + type the word |
| Hush blocks | Up to 5 grey blocks a day appear nearby; 2 questions clear one and it drops treasure |
| The world names itself | Hitting a mob, breaking a block or holding an item says its English name (Hebrew meaning the first times) |
| Tiko's tasks | 3 daily tasks in English ("Find a pig!", "Bring me two eggs.") with rewards; can be swapped |
| Story | 8 books (animals, food, nature, colours, numbers, tools, creatures, sky & home). A book finishes only after its words are right on 2+ different days |
| Rewards | Emeralds, XP, levels with titles, weekly treasure for 4 play days, diamonds for perfect rounds and finished books |
| Parent page | Grown-up check, then minutes per day, words met/known/mastered by skill, hardest words, error patterns; settings for age, Hebrew help, Hush blocks, break reminder, reset |

Grown-up commands (cheats on): `/scriptevent wordcraft:book` (new Word Book), `/scriptevent wordcraft:hush`
(Hush block soon), `/scriptevent wordcraft:reset` (reset own progress).

## Build

```bash
npm install
npx vitest run                 # logic tests
npx tsc --noEmit -p .          # type check against @minecraft/server 2.0.0
./tools/build.sh               # -> dist/WordCraft-English.mcaddon
```

The spoken audio and pictures are generated once and committed:
- `tools/build_content.py` – words, books, tasks and lines (Hebrew pronunciation written by hand as IPA)
- `tools/gen_audio.py <models>` – English voice: Piper `en_US-amy-medium`; Hebrew voice: phonikud `shaul` (both MIT)
- `tools/check_audio.py` – transcribes every clip with Whisper to catch mispronunciations
- `tools/gen_images.cjs` – word pictures (Noto emoji / pixel tiles) and pack icons

`tests/smoke.ts` runs the real add-on code against a fake Minecraft (`tests/mock`) through several in-game days.
