# WordCraft Island – Build Spec for Agentic Developers

Dec 9, 2026 · Ram Lavi

## 0. How to use this document

You are an autonomous development team building **WordCraft Island** (working title), an original voxel-style sandbox game for Android that teaches English to Hebrew-speaking children aged 7–10. This document is the single source of truth. Read all of it before writing code.

**Working rules for the agent team**

1. Treat every MUST in this document as a hard requirement and every SHOULD as a strong default you may deviate from only with a written reason in `docs/DECISIONS.md`.
2. Before coding, produce three artifacts and stop for owner review: `docs/ARCHITECTURE.md` (stack, modules, data flow), `docs/GAME_DESIGN.md` (your expansion of sections 3–7, including a full list of zones, quests and characters), and `docs/CURRICULUM.md` (the full word and skill list for levels 1–6).
3. Work in vertical slices. Every milestone ends with an installable, signed APK that runs on a real mid-range Android tablet, plus a short changelog in plain English.
4. Never invent facts about the children. The product owner is the parent; anything about the kids' level, names or preferences comes from the owner or from in-app placement tests.
5. When a requirement is ambiguous, pick the option that is (a) safer for a child, (b) simpler to build, (c) easier to change later — in that order — log it in `docs/DECISIONS.md`, and keep going. Only stop and ask for decisions that are expensive to reverse (e.g. engine choice after M1, backend provider, data deletion).
6. Keep all learning content (words, sentences, audio references, quests) in data files, never hard-coded in game logic. A non-programmer parent must be able to add a word list by editing one file.
7. Write automated tests for every learning-logic module (scheduling, scoring, mastery, reports). Game feel is tested by playtesting with the real children, reported by the owner.
8. Repository hygiene: one monorepo, conventional commits, a `README.md` that lets a new agent build and install the APK in under 15 minutes, and CI that builds the APK and runs tests on every push.

**The children decide what is fun, not the agents.** Your job is to implement and to instrument. Play behaviour observed by the owner overrides any design in this document: if the kids ignore a carefully built quest to spend 40 minutes building a ridiculous tower, that is a product finding, and the next milestone should lean into it. Prefer five outstanding systems over thirty mediocre ones.

**Users of this document:** the owner (a parent and an embedded/electrical engineer, comfortable with technical detail) reviews it; you implement it. Write your own documents for the same reader: precise, technical, no marketing language.

## 1. Product vision, audience and goals

**One-line vision:** a blocky open world the kids genuinely want to play, where English words are the tools that build, unlock and restore everything — so practising English *is* the game, not a quiz bolted onto it.

**Product principle:** build a genuinely entertaining sandbox adventure in which English is the main interface to the world — not an English course with block-game decoration. The game competes on the strength of its adventure, building and characters. The ultimate test is not how many words it teaches but whether the children forget they are learning English.

**The big idea: the world learns from the child.** At the start the world is broken: villagers barely speak, signs are blank, animals don't know their names. As the child progresses, villagers speak more English, signs become readable, conversations open up, Tiko speaks more English, and richer instructions unlock new places. The child becomes the person who teaches the world to communicate again.

**Primary users**

| User | Age | English level | Notes |
| --- | --- | --- | --- |
| Child A | 10 | About 1 year of school English; reading is hard | Loves Minecraft and Roblox; needs reading and decoding support, not just vocabulary |
| Child B | 7 | Beginner (assume near zero) | Cannot be assumed to read Hebrew fluently either; everything must work with audio and icons |
| Parent (owner) | Adult | Fluent | Receives a daily email, sets limits, sees progress; Hebrew-speaking |

The game MUST support at least 4 child profiles on one install and the same child playing on two devices (phone and tablet) with progress synced.

**Learning goals (12 months of regular play, ~20 min/day, 5 days/week)**

1. Child B: knows all letter names and sounds, decodes short CVC words (cat, sun, big), recognises ~300 words by sound and picture, ~80 sight words, understands simple spoken instructions.
2. Child A: reads short sentences and short paragraphs aloud, decodes common digraphs and vowel patterns (sh, ch, th, ee, oo, a_e), ~800 receptive words, writes/spells ~200 words, answers simple questions about a short text.
3. Both: willing to say English words out loud without embarrassment.

**Product goals**

- Kids choose to open the game on their own at least 4 days a week after the novelty period (week 3+).
- Average session 15–25 minutes, ending at a natural stopping point, not by exhaustion.
- The parent can tell from one email, in under a minute, what each child practised, what is going well and what is hard.

**Non-goals (v1)**

- No multiplayer, chat, or any communication with other people.
- No public store release, no monetization, no ads.
- No iOS. No web version (keep the engine choice portable, but do not build it).
- No free-form typing of long text; input is tapping, dragging, speaking and short spelling.

## 2. Hard constraints (non-negotiable)

**2.1 Originality and IP.** The game is *inspired by* the voxel sandbox genre. It MUST NOT copy Minecraft or Roblox.

- No Minecraft or Roblox names, characters, mobs, items, logos, textures, sounds, UI layouts, fonts or music. No creepers, no Steve/Alex, no Endermen, no "crafting table" grid that replicates the 3×3 layout pixel-for-pixel, no lookalike block textures.
- All art, audio, characters and names are original and created for this project (or from assets with a licence that allows this use, recorded in `docs/ASSET_LICENSES.md`).
- Genre conventions (cubic blocks, mining, placing, crafting, day/night) are fine. Recognisable specific designs are not.

**2.2 Child safety and privacy.**

- No ads, no in-app purchases, no external links reachable by a child, no social features, no user-generated content leaving the device except progress data for the parent report.
- Collect the minimum: a child profile has a nickname, an avatar and a birth year (for level placement). No full name, photo, location, contacts or device identifiers beyond what sync strictly needs.
- Voice recordings for pronunciation practice are processed on-device and never uploaded or stored beyond the current exercise.
- Everything outside the child flow (settings, email address, time limits, data deletion) is behind a parent gate: a 4-digit parent PIN set at first launch, plus a simple adult check (e.g. "type 47 × 3").
- Data is encrypted in transit (TLS) and the backend enforces per-family access rules. The parent can export and delete all data from the parent area.
- Design to the spirit of children's privacy law (COPPA, GDPR-K, Israeli Privacy Protection Law) even though this is a private family app.

**2.3 Ethical engagement.** We want kids to *want* to come back, through curiosity, mastery and visible progress — not through compulsion.

- MUST NOT: loot boxes or random paid rewards, fake scarcity timers, guilt messages ("your pet is sad because you didn't play"), streaks that punish a missed day by wiping progress, infinite autoplay, notifications to the child.
- MUST: a parent-configurable daily play limit (default 30 min), a soft "wind-down" 5 minutes before the limit that steers the child to finish the current task, and natural session endings (a quest completes, the day in the game ends, the companion goes to sleep).
- Rewards are earned by effort and learning, never by luck alone. Surprise is fine (a hidden chest), but the child must always be able to earn every item through play.

**2.4 Platform.** Android 9 (API 28) and above. MUST run at a stable 30 fps (target 60) on a mid-range tablet with 3 GB RAM. Works fully offline; syncs when online. Install size under 300 MB for v1.

## 3. World, story and characters

The story gives every English activity a reason inside the game: **words are magic that rebuilds a broken world.** Characters, names and look below are a starting proposal; expand them in `GAME_DESIGN.md` and keep them original.

**3.1 Premise.** The archipelago of Lexi Isles once ran on "Word Light". A grey, silent fog called **the Hush** rolled in and stole the words: signs went blank, villagers forgot how to name things, colour drained from blocks, bridges between islands crumbled. The child arrives by boat as a young **Wordsmith** with a talking companion. Every word they learn and use puts light and colour back into the world. Each island is a themed vocabulary zone; restoring it unlocks the next.

**3.2 Tone and look.** Bright, warm, funny, a little mysterious, never scary. Chunky voxel art with a distinct palette (soft pastels turning vivid when restored), rounded block edges, expressive characters with large eyes and big readable animations. The Hush is atmospheric (grey fog, muted sound) and its creatures are mischievous, not frightening. Age-appropriate for a 7-year-old playing alone at night.

**3.3 Characters**

| Character | Role | Personality | What they teach |
| --- | --- | --- | --- |
| **Tiko** (a small blocky owl with a lantern) | Companion, always with the player | Curious, a bit clumsy, celebrates loudly; speaks Hebrew and English, gradually more English | Hints, instructions, encouragement; models pronunciation |
| **Granny Bramble** (baker) | First villager, home island | Warm, funny, obsessed with recipes | Food, kitchen, numbers 1–20 |
| **Bolt** (inventor robot) | Workshop on island 2 | Fast-talking, loves gadgets | Tools, actions (verbs), colours, shapes |
| **Captain Mira** (sailor) | Docks and boats | Brave, sings sea shanties | Directions, weather, sea animals, prepositions (in/on/under) |
| **Professor Quill** (giant turtle librarian) | Library island | Slow, wise, loves stories | Reading: phonics, sight words, short stories |
| **The Mumblers** | Mischief creatures of the Hush | Small fog blobs that scramble letters and steal words; giggle when they win | Their challenges are the "battles": unscramble, spell, answer fast |
| **The Hush King** | Big end-of-season boss | Mysterious, turns out to be lonely because nobody talks to him | Final boss is a multi-skill challenge; ending: the child teaches *him* words |

Every character MUST have: an idle animation, happy/surprised/thinking expressions, a voice (recorded or high-quality TTS with a distinct voice), and 20+ lines of personality dialogue beyond the teaching lines. Characters remember the child's name and comment on progress ("You learned 12 animal words! The farm cows are impressed.").

**3.4 World structure (season 1)**

1. **Home Island – Sunrise Village:** tutorial, family and home words, letters A–M.
2. **Farm Island:** animals, food, colours, letters N–Z.
3. **Forest Island:** nature, weather, body parts, CVC words.
4. **Workshop Island:** tools, verbs, numbers, digraphs.
5. **Sea & Docks:** directions, prepositions, sea life, short sentences.
6. **Library Island:** reading stories, questions about text.
7. **The Hush Fortress:** season finale mixing all skills.

Each island has: a free-build area the child owns, 1 village with 3–5 characters, 8–12 main quests, 10+ side quests, hidden chests, a mini-boss, and a "restoration meter" that visibly turns the island from grey to colourful as words are mastered.

**3.5 The child's home.** A personal plot of land on Home Island where the child builds freely with every block they have earned. This is the emotional anchor: their creation, their pets, their trophy shelf, their word-card collection. Never take anything away from it.

**3.6 Tiko is a relationship, not a hint system.** Tiko grows visibly with the child.

- Tiko has a home next to the child's plot that the child decorates.
- Tiko gains animations, abilities (carrying blocks, lighting caves, flying to scout) and personality dialogue over time.
- Tiko joins in: helps build, explores ahead, reacts to what the child makes.
- Tiko's English grows with the child's level, so the child hears their own progress. Level 1: "שלום! Let's find the apple!" Level 3: "Can you bring me three apples?" Level 5: "Hey! I have an idea. Let's build a bridge!"
- Tiko remembers milestones and brings them up ("Remember when you crafted your first boat?"). Store these as a small milestone log per child.

**3.7 The world learns from the child.** Restoration is not only colour. Each island has 3 visible language stages: *silent* (blank signs, villagers mime), *waking* (single words, simple signs), *speaking* (full sentences, conversations, new areas open). Stage changes are driven by the child's mastery of that island's items.

**3.8 A living world (lightweight, scripted).** Villagers follow simple daily routines (bakery in the morning, fishing at sunset); animals wander and react; farms grow between sessions; boats travel between islands; weather changes; villages visibly develop as quests finish. Use a handful of scripted routines and timers, not a simulation. Add this only after the core loop is proven (Phase 3).

**3.9 Secrets and discovery.** Every island hides things no quest points to: secret caves with unusual animals, mysterious doors that open for a word or clue, hidden islets found by following directions, treasure maps with English clues, abandoned places with a short story to uncover. Curiosity and attention are rewarded, not only quest completion. Target: at least 5 secrets per island.

## 4. Core gameplay loop and game systems

**4.1 The core loop (one session ≈ 15–25 min)**

1. **Arrive:** Tiko greets the child by name, shows today's 1–3 suggested quests and any word cards due for review ("3 words want to see you again!").
2. **Explore:** walk/run/jump through the island; tap characters, signs and objects. Every interactable object shows its English name in a speech bubble and plays its audio when tapped.
3. **Challenge:** quests, Mumbler encounters and crafting require English (section 5.4 activity types). Each challenge is 30–90 seconds.
4. **Earn:** blocks, items, XP, word cards, island restoration.
5. **Build:** spend earned blocks in the home plot or quest build-sites.
6. **Wrap up:** a quest finishes or the in-game sunset arrives; Tiko summarises ("Today you learned *bridge*, *boat* and *fish*!") and the session ends on a high note. Next session starts at step 1.

The ratio of play to explicit learning MUST feel like a game: roughly 40% exploring/building/collecting, 60% language interaction — but most language interaction is embedded in game actions, not separate quiz screens.

**4.2 Movement and camera.** Third-person camera by default (easier for 7-year-olds), optional first-person. On-screen joystick left, jump and action buttons right, large touch targets (min 64 dp). Tap-to-move as an accessibility alternative. No fall damage, no drowning, no death. Falling into water floats you back to shore.

**4.3 Mining and building.** Tap-and-hold to collect a block, tap to place. Blocks come from: quest rewards, Mumbler encounters, and "word mining": glowing grey Hush blocks that turn into real blocks when the child says or chooses the right word. Start with 8–10 block types and expand from playtests toward 40+ by end of season 1 (stone, wood, glass, colour bricks, glowing blocks, water, sand, flowers, special blocks like bouncy, lamp, door, slide). A simple undo button in building mode.

**4.4 Word crafting (signature mechanic).** To craft an item, the child builds its *word*. Example: to craft a boat, the workbench shows a boat picture and empty letter slots; the child drags letter blocks B-O-A-T into place (level 1: letters given in order with sounds; level 3: shuffled letters; level 5: spell from audio only). Crafted items are useful in the world (boat crosses water, ladder climbs, lamp lights caves, key opens chests). Recipe book shows every crafted word with picture and audio.

**4.5 Quests.** Each quest has a story reason, a target skill set, and a reward. Quest templates:

- *Fetch & name:* "Bring me 3 red apples" (listening comprehension, colours, numbers).
- *Build to spec:* "Build a house with a blue door and two windows" (instructions, prepositions).
- *Fix the sign:* restore a blank sign by spelling or choosing the word.
- *Story chapter:* read or listen to a short illustrated page, answer questions, unlock the next page.
- *Talk to me:* a character asks a question; the child answers by speaking or choosing.
- *Rescue:* a villager is trapped by Mumblers; win a sequence of challenges.

**4.6 Mumbler encounters (the "combat").** Non-violent, fast and exciting. A Mumbler appears holding a scrambled word or question; the child answers in a short timed round (generous timers that adapt to the child; no timer at all on new material). Correct answers shoot Word Light that pops the Mumbler into sparkles and drops loot. Wrong answers: the Mumbler giggles, Tiko gives a hint, the child tries again. A child can never "lose" an encounter; they can only take longer.

**4.7 Day/night and pets.** A short in-game day (~15 minutes real time) gives sessions a natural rhythm. Collectible pets (cat, puppy, fox, turtle, dragon-hatchling — original designs) follow the player; each pet is earned via a quest line and can be named. Pets react to correct answers with tricks.

**4.8 Things that must feel great (polish list).** Block placing sound and particle burst; the island turning from grey to colour; the word card "flip" when a new word is collected; Tiko's celebration dance; the level-up fanfare; crafting a word and seeing the object pop out. Spend real time on these: they are the reason the kids come back.

**4.9 Functional building (top priority).** What children build must *do* something. English is the interface to these systems: "Put the red block UNDER the yellow block", later "Connect the pipe to the blue tank". Season 1 mechanisms, each a scripted, reliable component (no physics simulation):

| Mechanism | What it does | Language it uses |
| --- | --- | --- |
| Bridge | Spans a gap when built to spec; lets the child reach a new area | Prepositions, numbers, sizes |
| Elevator / minecart rail | Moves the player between village levels | Up/down, directions, verbs |
| Irrigation | Water pipe from tank to farm makes crops grow | Colours, "connect", "next to" |
| Colour sorter | Machine sorts falling objects into bins | Colours, categories |
| Lighthouse | Lit lighthouse guides Captain Mira's ship home | Sequences, "first / then" |
| Vehicle (cart, boat) | Crafted and driven | Spelling (word crafting), actions |

M1 MUST include one functional challenge (the bridge). Add the rest only after it proves fun.

**4.10 Creative Mode.** A free mode where the child builds houses, cities, zoos, playgrounds, spaceships or a whole island of their own with every block they have unlocked. English stays present but optional: every block and object has an audio label, and optional build challenges appear ("Build a house with two windows, one red door and a garden"). This is where ownership comes from: the child creates, not only completes our content. Creative builds are saved per child and can be shown to Tiko and villagers, who comment on them in English.

## 5. Learning design

The learning engine is the heart of the product. It MUST be a separate, unit-tested module with no dependency on rendering, so it can be tested and tuned independently.

**5.1 Curriculum levels.** Aligned roughly to CEFR pre-A1 → A1 and to the early stages of the Israeli Ministry of Education English curriculum. Confirm details against the official curriculum and note sources in `CURRICULUM.md`.

| Level | Focus | Typical child |
| --- | --- | --- |
| 1 | Letter names, letter sounds, 60 picture words (family, home, colours, numbers 1–10) | 7-year-old start |
| 2 | All letter sounds, CVC decoding, 150 words, 20 sight words, simple commands | 7–8 |
| 3 | Blends (st, bl), digraphs (sh, ch, th), 300 words, 60 sight words, "I have / I like / I can" | 8–9 |
| 4 | Long vowels (a_e, ee, oa), 500 words, 100 sight words, short sentences, questions with what/where/who | 10-year-old start (check with placement) |
| 5 | Vowel teams, 700 words, reading 3–5 sentence texts, present simple & present progressive | 10 |
| 6 | 900+ words, short stories, past simple of common verbs, comprehension questions | 10+ |

**5.2 Skills tracked.** Every learning item belongs to one or more skills, and progress is tracked per skill: letter recognition, phonics/decoding, listening vocabulary, reading vocabulary, sight words, spelling, sentence understanding, reading comprehension, speaking/pronunciation.

**5.3 Learning items and mastery.** A learning item is the smallest unit (a word, a letter sound, a phrase, a sentence pattern). Each item has, per child, a mastery state:

1. *New* — not yet introduced.
2. *Introduced* — seen with picture, audio and Hebrew meaning once.
3. *Learning* — being practised; needs several correct recalls across different activity types.
4. *Known* — correct on 3 separate days in at least 2 activity types, including one production task (spell or say) where applicable.
5. *Mastered* — still correct after a gap of 14+ days.

Recognition (choose the right picture) is weaker evidence than recall (spell it, say it). Weight evidence accordingly.

**Four abilities per word.** Each word item tracks mastery separately for:

| Ability | Question it answers | Evidence |
| --- | --- | --- |
| Recognition | Can the child identify an apple when hearing "apple"? | Listen & tap, word detective |
| Reading | Can the child recognise and read the written word? | Word → picture, read aloud, signs |
| Production | Can the child spell or say it without seeing it? | Word crafting from audio, say it |
| Application | Can the child use it in a sentence or conversation? | Sentence builder, character conversations, build-from-instructions |

A word counts as "known" in reports only per ability. A child who identifies 500 pictures but cannot read or say them has 500 recognised words, not 500 mastered words, and the report MUST say so.

**5.4 Activity types (all embedded in game mechanics)**

| Activity | Skill | In-game form |
| --- | --- | --- |
| Listen & tap | Listening vocab | Tiko says a word, tap the right object in the world |
| Picture → word | Reading vocab | Choose the sign that matches the picture to fix it |
| Word → picture | Reading vocab | A sign says "cat"; find and tap the cat |
| Letter sound match | Phonics | Hit the Mumbler holding the letter that makes /m/ |
| Blend it | Decoding | Letter blocks c-a-t slide together; tap each, then the whole word; choose the picture |
| Word crafting | Spelling | Drag letters into slots to craft an item (4.4) |
| Say it | Speaking | Say the word to open a door; on-device recognition with lenient scoring |
| Read aloud | Reading fluency | Read a sentence to Professor Quill; highlighted word-by-word, assisted |
| Follow instructions | Sentence understanding | "Put the red block on the box" |
| Story pages | Comprehension | Illustrated mini-books, 3–10 pages, questions after |
| Odd one out / sort | Vocabulary categories | Sort items into the farm, the kitchen, the sea |
| Sentence builder | Grammar | Drag word blocks into order: "I / like / apples" |

Each activity MUST have at least 3 difficulty settings (scaffolded with Hebrew + audio + reduced choices → English-only audio → no audio, more distractors).

**Build order for activities.** Do not build all of them at once. Phase 1 ships 3–4 excellent activities: *Listen & tap*, *Word crafting*, *Blend it* and *Character conversations*. Each further activity is added only after the previous set is polished and playtested.

**Additional activities (after the core set)**

| Activity | How it works | Learning target |
| --- | --- | --- |
| Word Detective | Find objects in the world from spoken clues | Listening comprehension |
| Mystery Box | Guess an object from three clues | Vocabulary and inference |
| Shopkeeper | Buy and sell items using English | Numbers, useful sentences |
| Treasure Maps | Follow English directions to dig up treasure | Listening, prepositions |
| Animal Sounds | Identify animals from sounds and names | Listening |
| Build From Memory | Recreate a structure after hearing instructions | Comprehension |
| Story Choices | Choose what happens next in a story | Reading comprehension |
| Word Photography | Use an in-game camera to photograph named objects | Vocabulary |
| Instruction Sequences | Complete several spoken instructions in order | Working memory, comprehension |

**Character conversations (highest-value activity).** The child walks into the bakery. Granny Bramble: "Hello! What would you like?" The child chooses apple, cake or sandwich (tap, later speak). Follow-up: "Would you like a big cake or a small cake?" Conversations are authored dialogue trees with 2–4 choices per turn, written per level, with each choice tagged with learning items so they feed the mastery model. Every main character MUST have at least 5 conversations per level band. No unrestricted generative chat in the child experience.

**5.5 Adaptivity.**

- Placement: a 5-minute playful "Tiko's adventure test" at profile creation sets the starting level per skill. The parent can override the level.
- Target success rate: ~80% correct. Above 90% for 3 sessions → increase difficulty or introduce new items faster. Below 65% → more scaffolding, fewer new items, more review.
- New items per session: 3–8 (fewer for Child B profile ages, configurable).
- Distractors are chosen from known items and from confusable pairs (b/d, ship/sheep, three/tree) once the child is ready.
- Record response time as supporting evidence only (e.g. to spot guessing or automaticity); never penalise a thoughtful, slow child or lower their mastery for taking time.

**5.6 Spaced repetition.** Use a simple, well-tested scheduler (Leitner boxes or simplified SM-2) per item per child. Due items are woven into the day's quests and Mumbler encounters, not shown as a separate flashcard drill. The scheduler logic MUST be deterministic and unit-tested with simulated learners.

**5.7 Errors and feedback.** Never use red X marks, buzzers or the word "wrong". On a mistake: soft sound, Tiko gives a hint (play audio again → show first letter → show Hebrew meaning → reduce choices). After two misses, show the answer, let the child do it correctly, and schedule the item for early review. Praise is specific ("You read *ship*, with the *sh* sound!") and varies.

**5.8 Special support for reading difficulty (Child A).** Large, clear sans-serif font with distinct b/d/p/q shapes (e.g. Andika, Lexend or OpenDyslexic as an option), generous letter spacing, one line at a time with word highlighting synchronised to audio, tap any word to hear it, and decodable texts that use only taught phonics patterns plus known sight words.

**5.9 Error-pattern detection.** Detect recurring confusions from the event log, not just per-item errors: b/d reversals, dropped digraphs ("sip" for "ship"), weak decoding (guesses from the first letter), vowel confusions, difficulty moving from words to sentences. Each pattern is a named rule with tests, and feeds both adaptivity and the parent report.

**5.10 Skill-specific adaptation.** Remediate the weak ability, not the word list. If the child recognises "ship" but cannot spell it, schedule spelling practice and other *sh* words rather than introducing more vocabulary.

**5.11 Cross-context learning.** Reuse each word in varied contexts so the concept generalises: "big" appears as big house, big fish, big tree, big boat, across different activities and islands. The scheduler prefers a new context when reviewing a known item.

## 6. Rewards, progression and motivation

The reward system serves three motivations: **mastery** (I'm getting better), **creation** (I'm building something that's mine) and **collection/discovery** (I want to find everything). Every reward is visible in the world, not just a number.

**6.1 Reward layers**

| Layer | Earned by | What the child sees | Frequency |
| --- | --- | --- | --- |
| Instant feedback | Every correct answer | Sparkle, sound, Tiko reaction, block drop | Every 10–30 s |
| Word cards | Collecting a new word; card upgrades bronze → silver → gold as mastery grows | A collectible card album ("Wordex") with picture, audio, Hebrew meaning and a fun fact | Several per session |
| Blocks & items | Quests, encounters, word mining | New building materials and useful crafted items | Every session |
| XP & Wordsmith level | All learning activity | Level number, new title (Apprentice → Builder → Word Wizard…), new ability or zone each level | Every 1–2 sessions |
| Island restoration | Mastering the island's word set | Island visibly turns from grey to full colour; villagers celebrate; bridge to next island appears | Every 1–3 weeks |
| Achievements | Specific milestones (first 10 words, 5-day week, read first story, crafted 20 items, perfect Mumbler round) | Trophies on a shelf in the home; start with ~20 (some hidden) and grow based on what the kids respond to | Weekly |
| Pets & cosmetics | Quest lines and achievements | Pets, outfits, hats, Tiko accessories, special blocks | Every 1–2 weeks |
| Real-world rewards (parent-set) | Goals the parent defines in the parent area | "Treasure map" goal in the game; the email tells the parent when it's reached | Parent-defined |

**6.2 Streaks, the gentle way.** A "Lantern" lights for each day played. A week with 4+ lit days earns a weekly chest. Missed days just leave a lantern unlit; nothing is lost, and there is no "streak broken" message.

**6.3 Pacing.** Front-load early wins: the first session must produce a new pet name ceremony, the first crafted item, the first 5 word cards and a level-up within 15 minutes. After that, keep a new *kind* of thing appearing every few sessions (new block family, new mechanic, new character, new island) for at least 3 months of content.

**6.4 Chests.** Contents are a visible mix the child can inspect before opening ("Contains: 10 blocks + 1 surprise cosmetic"). The surprise item is drawn from items not yet owned, so duplicates never happen and every chest feels good. No chest is ever purchasable.

**6.5 Sibling dynamics.** Kids of different ages share the device. There is no competitive leaderboard between siblings (avoids the 7-year-old always losing). Instead, later (Phase 4, only once single-player is compelling), an optional **Family Island** project: a shared build site where both kids' completed quests add pieces to a common structure (a castle, a lighthouse). Each child's contribution is shown in their own colour.

**6.6 Celebrations.** Big moments get a full-screen celebration with music: level-up, island restored, pet adopted, story finished. Small moments stay small. Never interrupt flow for something minor.

**6.7 Long-term motivation (post-v1 roadmap).** The answer to "why keep playing after 300 words?" is new worlds and bigger projects, each with its own vocabulary:

- **Amusement park:** unlock rides by learning words; build a park the characters visit.
- **Underwater exploration:** sea creatures, a submarine, oxygen stations, hidden treasure.
- **Pet evolution:** pets learn tricks as the child learns action words and longer instructions ("Jump, then spin!").
- **Space expansion:** a rocket launch needs a sequence of engineering and English challenges; each planet is a new theme.
- **Legendary discoveries:** rare but always attainable items that need vocabulary, reading and instructions combined.

Design the content and quest systems so these can be added as data packs, but do not build them in v1.

## 7. Language, Hebrew RTL UX, audio and speech

**7.1 Language policy.** The child's support language is Hebrew; the target language is English. Hebrew is scaffolding that fades.

- Levels 1–2: all instructions spoken in Hebrew by Tiko (with Hebrew text shown), English target words always spoken and shown.
- Levels 3–4: instructions in simple English first, Hebrew repeated automatically after 3 seconds or on tap.
- Levels 5–6: English only, Hebrew on demand via a "Tiko help" button.
- Hebrew meaning of a word is always available by tapping its word card.

**7.2 RTL and mixed text.** The UI chrome (menus, buttons, parent area) is Hebrew and fully right-to-left. English content blocks are left-to-right and visually distinct (own font, own colour frame). Mixed sentences such as "מה זה *apple*?" MUST render correctly using proper bidi handling; add test cases for this. The parent area and emails support both Hebrew and English (parent's choice, default Hebrew).

**7.3 Design for pre-readers.** A 7-year-old may not read Hebrew instructions fluently. Every instruction MUST be spoken, every button has an icon, and no flow requires reading Hebrew to proceed.

**7.4 Audio.**

- English words and sentences: clear native-speaker voice (American or British — owner decides, default American), slow and normal speed variants, consistent across the whole game.
- Use recorded human audio where available; otherwise generate with a high-quality TTS at build time and store as files. No runtime cloud TTS (offline + latency + cost).
- Hebrew instructions: one consistent warm voice for Tiko; character voices distinct from each other.
- Every word card has: word audio, an example sentence audio, and for phonics items the isolated sound (/k/, /æ/, /t/) recorded correctly (not letter names).
- Music: calm adaptive background track per island, livelier during encounters. Volume and music toggles in settings.

**7.5 Speech recognition (pronunciation).**

- Use on-device recognition (Android SpeechRecognizer with an offline en-US model, or an embedded model such as Vosk/Whisper-tiny if quality is better — benchmark with real child voices and document the choice).
- Children's speech and Hebrew accents are hard for recognisers. Scoring MUST be lenient: accept close matches against a small expected-word grammar, never require perfection, and never block progress on speech. After two failed attempts, give credit for trying, play the model audio and move on.
- Speaking is optional per profile (parent toggle) and always skippable by the child.
- No audio is uploaded or stored. Show a microphone indicator whenever the mic is active.

## 8. Profiles, parent area and daily email report

**8.1 Profiles.** Profile picker on launch with big avatar tiles (no typing). Each profile: nickname, avatar, birth year, level per skill, speaking on/off, daily time limit, report on/off. Switching profiles is instant.

**8.2 Parent area (PIN-gated)**

- Family setup: parent email(s) for reports, report language, report time.
- Per child: time limit per day and allowed hours (e.g. not after 20:00), level override, speaking toggle, reset progress.
- Progress dashboard per child: minutes per day (last 30 days), words known/mastered, skill bars, current island and quest, the 10 hardest items, recent achievements.
- Real-world goals: "When Child A reaches 50 mastered words → pizza night"; shown as a treasure map in the child's game.
- Custom word lists: paste a list of English words (e.g. this week's school vocabulary); the game adds them to that child's review queue with pictures from the library or a placeholder icon, and TTS audio generated at build time or via a parent-triggered server job.
- Data: export all data as JSON/CSV, delete a profile, delete the family account.

**8.3 Daily email report.** Sent once a day per family at a parent-chosen time (default 20:30 Asia/Jerusalem), only for days with play, plus a short weekly summary on Friday.

Each email contains, per child:

1. Headline sentence: "Child A played 22 minutes and learned 6 new words."
2. Today's numbers: minutes played, sessions, new words introduced, words moved to Known/Mastered, accuracy %, items reviewed.
3. What went well: 2–3 specific wins ("read his first full story, 'The Big Ship', with 90% accuracy").
4. What was hard: up to 5 items or skills with repeated errors, with the actual error ("spells *ship* as *sip* — the sh sound is still new").
5. Suggestion for the parent: one concrete 2-minute offline activity ("Ask him to find 3 things at home that start with sh").
6. Progress toward the current real-world goal and current island.
7. If the child did not play for 3+ days: a neutral note, no guilt language.

Format: responsive HTML with a plain-text fallback, Hebrew RTL by default, child-level sections, one small progress chart image per child (rendered server-side), no tracking pixels. Each email has a link that opens a read-only web page with the full dashboard (signed, expiring link; no login needed for viewing).

The report text is generated from structured data with templates. Optional: an LLM may write the short "what went well / what was hard / suggestion" paragraphs from the structured data, but only aggregated learning data is sent (nickname replaced by a placeholder), and the template version MUST work without it.

**8.4 Reliability.** The report job MUST be idempotent (one email per family per day even with retries), log every send, and alert the owner (an admin email) if a send fails. Include a "Send test report now" button in the parent area.

**8.5 Parent intelligence layer.** The dashboard and reports break progress down by ability (listening, vocabulary, reading, spelling, application), show trends over weeks, name recurring error patterns (5.9) in plain language, and recommend one concrete five-minute activity to do together. A later version may add a parent-facing assistant that answers questions such as "What is my child struggling with?", "Which words has she forgotten?" or "Is reading improving faster than listening?" from the structured learning data only. It supports the parent; it never diagnoses or labels the child.

## 9. Technical architecture

**9.1 Recommended stack (confirm or counter-propose in ARCHITECTURE.md before M1)**

| Layer | Recommendation | Why |
| --- | --- | --- |
| Game engine | Godot 4.x (latest stable), GDScript for gameplay, C# or GDScript for the learning engine | Open source, strong Android export, scenes and resources are text files that agentic developers can read, diff and edit reliably; no licence fees |
| Alternative | Unity 6 LTS with C# | Larger asset ecosystem; acceptable if the team justifies it, but binary/YAML scene files are harder for agents |
| Voxel world | Chunked voxel mesh (16×16×16 chunks), greedy meshing, small finite islands (≈128×128×64 per island) | Finite hand-designed islands keep performance and content quality high; no infinite procedural world needed |
| Local storage | SQLite (or engine-native encrypted save files) per profile | Offline-first; the learning engine owns its tables |
| Backend | Firebase: Auth (parent account), Firestore (sync), Cloud Functions (scheduled report job), Cloud Storage (optional content packs) | Minimal ops for a family app; free tier likely sufficient. Supabase is an acceptable alternative |
| Email | Transactional provider (Resend, Postmark or SendGrid) with a verified sending domain | Deliverability; Gmail SMTP is not acceptable for scheduled automated mail |
| CI | GitHub Actions: headless Godot export, tests, signed APK artifact | Every push produces an installable build |

**9.2 Modules (each its own folder, clear interfaces)**

1. `core/learning` — items, skills, mastery model, scheduler, adaptivity, event log. Pure logic, no engine types, 90%+ test coverage.
2. `core/content` — loads and validates content packs (words, sentences, stories, quests).
3. `game/world` — voxel engine, islands, blocks, building, saving.
4. `game/player` — movement, camera, inventory, pets.
5. `game/quests` — quest engine driven by data files; asks `core/learning` which items to practise.
6. `game/activities` — the activity types of 5.4 as reusable components.
7. `game/rewards` — XP, levels, cards, achievements, chests.
8. `ui/` — HUD, menus, Hebrew RTL, parent area.
9. `services/audio`, `services/speech` — playback, recognition wrapper.
10. `services/sync` — offline queue, conflict handling, Firestore sync.
11. `server/` — Cloud Functions: report job, dashboard page, data export/delete.

**9.3 Learning event log.** Every learning interaction is recorded as an immutable event: `{eventId, profileId, timestamp, itemId, skill, activityType, difficulty, correct, responseMs, hintsUsed, attempt, sessionId}`. Mastery state is derived from events and cached. Reports are computed from events. This makes the system debuggable and lets us re-tune the model later without losing history.

**9.4 Sync.** Device keeps the source of truth while offline; events are append-only so merging two devices is a union of events plus last-writer-wins for settings and world state per island. World saves sync as compressed chunk diffs. Sync runs on app start, every 5 minutes while playing, and on app pause.

**9.5 Core data entities.** Family, ParentUser, ChildProfile, LearningItem, ItemProgress, LearningEvent, Session, Quest/QuestProgress, Inventory, WorldSave, Achievement, Goal, ReportLog. Document the schema in `ARCHITECTURE.md` with field types and indexes.

**9.6 Security.** Firestore rules: a parent can read/write only their family's documents; devices authenticate as the family. Secrets never in the APK. The dashboard link uses a signed token with 7-day expiry. Dependency licences checked in CI.

**9.7 Distribution.** Signed release APK installed by side-loading or via a Google Play internal/closed testing track (owner decides). Provide an in-app "new version available" notice in the parent area only.

**9.8 Scope control and build order.**

- Benchmark chunk meshing, memory and frame rate on the real target tablet in the first week of M1, before building content on top.
- Benchmark offline speech models with the children's actual voices before committing to one.
- Build the backend, sync and email only after local gameplay and learning are validated (Phase 4). Until then, store everything locally and export a JSON log the owner can inspect.

## 10. Content pipeline and assets

**10.1 Content as data.** All learning and narrative content lives in versioned files under `content/`, validated by a schema at build time (CI fails on invalid content).

```
content/
items/words_level1.yaml # id, english, hebrew, ipa, phonics_tags, topic, level, image, audio, example_sentence
items/letters.yaml
items/sight_words.yaml
sentences/patterns.yaml
stories/library_01_big_ship.yaml # pages, text, image refs, audio refs, questions
quests/farm_island.yaml # trigger, dialogue, steps, item targets, rewards
dialogue/characters.yaml
achievements.yaml
```

Example word entry:

```yaml
- id: w_ship
english: ship
hebrew: ספינה
level: 3
topic: sea
phonics: [digraph_sh, short_i]
confusables: [w_sheep, w_chip]
image: img/words/ship.png
audio: { word: audio/en/ship.ogg, slow: audio/en/ship_slow.ogg, sentence: audio/en/ship_sentence.ogg }
example: "The ship is on the sea."
```

**10.2 Content volume targets for season 1 (produce only after the pipeline is proven on a first pack of 150 words)**

| Content | Amount |
| --- | --- |
| Words with picture + audio + Hebrew | 900 |
| Letter and phonics sound items | ~70 |
| Sight words | 120 |
| Sentence patterns | 40 |
| Decodable stories (3–10 pages) | 30 |
| Main quests | 60 |
| Side quests | 80 |
| Character dialogue lines (non-teaching) | 400 |
| Achievements | 60 |

**10.3 Generation and review.** Agents MAY draft word lists, sentences, stories and dialogue with an LLM, but every content file MUST pass an automated check (only taught phonics patterns in decodable texts, no word above the target level, no unsafe or culturally inappropriate content, Hebrew translations present and nikud-free) and the owner reviews a sample of each pack. Keep a `content/REVIEW_LOG.md`.

**10.4 Art.** One consistent original style guide (`docs/ART_STYLE.md`) with palette, block texture size (e.g. 32×32), character proportions and UI kit before mass production. Word pictures are simple, high-contrast, one object per image, culturally neutral or Israeli-familiar. AI-generated images are allowed if the licence permits and every image is reviewed for correctness (a picture of "bat" must be unambiguous).

**10.5 Audio production.** Script all audio from the content files automatically (one CSV export per voice), record or synthesise, normalise loudness (-16 LUFS), trim silence, encode OGG Vorbis. CI checks every referenced audio file exists.

**10.6 Content authoring subsystem.** Treat the pipeline as a first-class product module. A parent or content editor adds a word without touching game code, and can also name which activities and example sentences it should appear in:

```yaml
- word: apple
translation: תפוח
level: 1
topic: food
phonics: [short_a]
activities: [listen_and_tap, picture_to_word, word_crafting]
sentences: ["I like apples."]
```

From content files the pipeline generates and validates: learning item records, activity configurations, word cards, audio manifests (and missing-audio lists), quest and conversation references, and automated tests. Use AI for drafts, translation help, dialogue drafts and test generation; keep every runtime learning decision deterministic and testable.

## 11. Quality, testing and acceptance criteria

**11.1 Automated tests (MUST)**

- Learning engine: scheduler intervals, mastery transitions, adaptivity rules, simulated learners (a "fast" and a "struggling" synthetic child over 60 days) with expected outcome ranges.
- Content validation: schema, missing assets, level and phonics constraints.
- Report generation: golden-file tests for Hebrew and English emails from fixed event logs, including a no-play day and a two-child family.
- Sync: merging events from two devices, offline for 3 days, no duplicates or losses.
- Bidi rendering: snapshot tests for mixed Hebrew/English strings.

**11.2 Performance budgets.** Cold start to profile picker ≤ 5 s on the reference tablet; island load ≤ 3 s; stable 30 fps (target 60) while building; memory ≤ 1 GB; battery drain ≤ 15% per 30 minutes. Report measured numbers at every milestone.

**11.3 Playtest protocol.** At every milestone the owner runs a 20-minute session with each child. Provide a one-page checklist: Did they understand what to do without help? What made them smile or shout? Where did they get stuck or bored? Did they want to keep playing when time ran out? Feed results into the next milestone plan.

**11.4 Definition of done for v1.0**

- [ ] A 7-year-old who cannot read can create a profile, complete the tutorial and finish a quest with no adult help.
- [ ] Islands 1–4 fully playable with quests, characters, Mumblers, pets and restoration; islands 5–7 may follow in v1.1.
- [ ] The core activities plus character conversations polished, each with 3 difficulty levels; at least 3 functional mechanisms and Creative Mode working.
- [ ] Spaced repetition and adaptivity verified by tests and by 2 weeks of real play.
- [ ] Two children on two devices sync correctly.
- [ ] The daily email arrives at the configured time for 7 consecutive days, accurate against the in-app dashboard.
- [ ] Parent area: PIN, limits, goals, custom word list, export, delete all work.
- [ ] No Minecraft/Roblox assets or names anywhere (checked with an asset audit list).
- [ ] Works fully offline for a week, then syncs.
- [ ] Performance budgets met on the reference tablet and on one phone.

## 12. Milestones

Each milestone ends with a signed APK, a changelog, measured performance numbers and an owner playtest. The next milestone starts only after owner sign-off.

1. **M0 – Design docs (no game code).** ARCHITECTURE.md, GAME_DESIGN.md, CURRICULUM.md, ART_STYLE.md, and 3 mock-up screens (profile picker, in-world HUD, word crafting). Gate: owner approves stack and design.
2. **Phase 1 – Prove the fun.** One small, polished island; Tiko as companion; movement, mining, building with 8–10 block types; word crafting; 3–4 excellent activities; one memorable quest; one pet; one functional building challenge (the bridge); performance benchmark on the real tablet. Gate: both children voluntarily want to play again the next day.
3. **Phase 2 – Prove the learning.** Independent learning engine with tests, four-ability tracking, adaptivity, spaced repetition, error-pattern detection; content pipeline; 150 carefully chosen words; reading and phonics progression; local profiles and placement. Gate: measurable improvement over several weeks of real play.
4. **Phase 3 – Create the world.** Two complete islands; character conversations; more functional mechanisms; secrets; living-world routines; Creative Mode; world-learns-from-the-child stages. Gate: the children play even when they are not following a quest.
5. **Phase 4 – Family ecosystem.** Parent PIN area, multiple profiles, device sync, backend, daily email and parent dashboard, custom word lists, Family Island. Gate: 7 consecutive correct emails, and the game is part of the family routine.
6. **Season 1 completion (v1.1+).** Remaining islands, the Hush King finale, content up to season 1 targets; then the roadmap in 6.7.

## 13. What not to build in v1

- Multiplayer or public user-generated content.
- Complex crafting trees or physics systems (mechanisms are scripted).
- Huge procedural worlds.
- Unrestricted AI conversations in the child experience.
- Online speech processing.
- Hundreds of achievements or multiple currencies.
- Elaborate inventories or backend infrastructure before the core loop is proven.

The risk is not that the game lacks features. It is building thirty mediocre systems instead of five outstanding ones.

## 14. Open questions for the product owner

Defaults are in brackets; the team proceeds with the default unless the owner answers otherwise.

- [ ] Exact devices (models, Android versions) for the reference phone and tablet? [any mid-range tablet from the last 4 years]
- [ ] American or British English audio? [American]
- [ ] Speaking/pronunciation exercises on from day one for both kids? [on for the 10-year-old, off for the 7-year-old until level 2]
- [ ] Daily email time and recipients (one or both parents)? [20:30, one address]
- [ ] Distribution: side-loaded APK or Google Play closed testing? [Play closed testing for easy updates]
- [ ] Allow an LLM to write the report's narrative paragraphs? [no; templates only in v1]
- [ ] Daily time limit per child? [30 minutes, no play after 20:00]
- [ ] Should custom school word lists be in v1? [yes, M5]
- [ ] Budget for paid assets, voice actors and email provider? [free/low-cost tiers and build-time TTS]
- [ ] Game name: keep "WordCraft Island" as working title or let the kids choose? [let the kids vote on 3 options at M3]
