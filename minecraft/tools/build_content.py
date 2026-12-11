"""Builds the add-on's learning content as JSON (words, chapters, tasks, spoken lines).

Hebrew audio is generated from hand-written IPA (phonikud style: stress mark ˈ before the
stressed vowel), because the Hebrew voice needs phonemes, not unvocalised text.
Hebrew instructions use gender-neutral plural forms (תקשיבו, תמצאו) on purpose.
"""
import json, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'content')
os.makedirs(OUT, exist_ok=True)

# id, english, hebrew, hebrew IPA, picture (emoji or tile:<name>), chapter, phonics tags,
# minecraft ids that trigger the label: e:entity b:block i:item (prefix match with * at end)
W = [
    # 1 Animal Book
    ('cow', 'פרה', 'paʁˈa', '🐄', 1, ['cvc'], ['e:cow', 'e:mooshroom', 'i:cow_spawn_egg']),
    ('pig', 'חזיר', 'χazˈiʁ', '🐷', 1, ['cvc', 'short_i'], ['e:pig']),
    ('sheep', 'כבשה', 'kivsˈa', '🐑', 1, ['digraph_sh', 'long_ee'], ['e:sheep']),
    ('chicken', 'תרנגולת', 'taʁnegˈolet', '🐔', 1, ['digraph_ch'], ['e:chicken', 'i:chicken', 'i:cooked_chicken']),
    ('horse', 'סוס', 'sˈus', '🐴', 1, ['r_controlled'], ['e:horse', 'e:donkey']),
    ('cat', 'חתול', 'χatˈul', '🐱', 1, ['cvc', 'short_a'], ['e:cat', 'e:ocelot']),
    ('wolf', 'זאב', 'zeʔˈev', '🐺', 1, ['sight'], ['e:wolf']),
    ('fish', 'דג', 'dˈag', '🐟', 1, ['digraph_sh', 'short_i'], ['e:cod', 'e:salmon', 'e:tropicalfish', 'i:cod', 'i:salmon', 'i:cooked_cod', 'i:cooked_salmon']),
    # 2 Food Book
    ('apple', 'תפוח', 'tapˈuaχ', '🍎', 2, ['short_a'], ['i:apple', 'i:golden_apple']),
    ('bread', 'לחם', 'lˈeχem', '🍞', 2, ['blend_br'], ['i:bread']),
    ('egg', 'ביצה', 'betsˈa', '🥚', 2, ['short_e'], ['i:egg']),
    ('carrot', 'גזר', 'gˈezeʁ', '🥕', 2, ['short_a'], ['i:carrot', 'i:golden_carrot', 'b:carrots']),
    ('potato', 'תפוח אדמה', 'tapˈuaχ ʔadamˈa', '🥔', 2, ['sight'], ['i:potato', 'i:baked_potato', 'b:potatoes']),
    ('cake', 'עוגה', 'ʔugˈa', '🎂', 2, ['a_e'], ['i:cake', 'b:cake']),
    ('milk', 'חלב', 'χalˈav', '🥛', 2, ['short_i'], ['i:milk_bucket']),
    ('cookie', 'עוגייה', 'ʔugijˈa', '🍪', 2, ['short_oo'], ['i:cookie']),
    ('melon', 'אבטיח', 'ʔavatˈiaχ', '🍉', 2, ['short_e'], ['i:melon_slice', 'b:melon_block']),
    # 3 Nature Book
    ('tree', 'עץ', 'ʔˈets', '🌳', 3, ['blend_tr', 'long_ee'], []),
    ('wood', 'עץ', 'ʔˈets', 'tile:log', 3, ['short_oo'], ['b:*_log', 'b:*_wood', 'b:stripped_*', 'i:*_log', 'i:*_planks', 'b:*_planks']),
    ('stone', 'אבן', 'ʔˈeven', 'tile:stone', 3, ['blend_st', 'o_e'], ['b:stone', 'b:cobblestone', 'i:cobblestone', 'i:stone']),
    ('sand', 'חול', 'χˈol', 'tile:sand', 3, ['cvc', 'short_a', 'blend_nd'], ['b:sand', 'b:red_sand', 'i:sand']),
    ('dirt', 'אדמה', 'ʔadamˈa', 'tile:dirt', 3, ['r_controlled'], ['b:dirt', 'b:coarse_dirt', 'i:dirt']),
    ('grass', 'דשא', 'dˈeʃe', 'tile:grass', 3, ['blend_gr'], ['b:grass_block', 'b:short_grass', 'b:tall_grass', 'b:grass']),
    ('flower', 'פרח', 'pˈeʁaχ', '🌺', 3, ['blend_fl'], ['b:poppy', 'b:dandelion', 'b:*_tulip', 'b:cornflower', 'b:allium', 'b:azure_bluet', 'b:oxeye_daisy', 'b:blue_orchid', 'b:lily_of_the_valley', 'b:red_flower', 'b:yellow_flower', 'i:poppy', 'i:dandelion', 'i:cornflower', 'i:*_tulip']),
    ('water', 'מים', 'mˈajim', 'tile:water', 3, ['sight'], ['i:water_bucket']),
    ('snow', 'שלג', 'ʃˈeleg', '❄️', 3, ['blend_sn'], ['b:snow', 'b:snow_layer', 'i:snowball']),
    ('leaves', 'עלים', 'ʔalˈim', 'tile:leaves', 3, ['long_ee'], ['b:*_leaves']),
    # 4 Color Book
    ('red', 'אדום', 'ʔadˈom', '🟥', 4, ['cvc', 'short_e'], ['b:red_wool', 'i:red_wool', 'i:red_dye']),
    ('blue', 'כחול', 'kaχˈol', '🟦', 4, ['blend_bl'], ['b:blue_wool', 'i:blue_wool', 'i:blue_dye', 'i:lapis_lazuli']),
    ('green', 'ירוק', 'jaʁˈok', '🟩', 4, ['blend_gr', 'long_ee'], ['b:green_wool', 'i:green_wool', 'i:green_dye']),
    ('yellow', 'צהוב', 'tsahˈov', '🟨', 4, ['sight'], ['b:yellow_wool', 'i:yellow_wool', 'i:yellow_dye']),
    ('white', 'לבן', 'lavˈan', '⬜', 4, ['i_e'], ['b:white_wool', 'i:white_wool', 'i:white_dye', 'i:bone_meal']),
    ('black', 'שחור', 'ʃaχˈoʁ', '⬛', 4, ['blend_bl', 'digraph_ck'], ['b:black_wool', 'i:black_wool', 'i:black_dye', 'i:ink_sac']),
    ('orange', 'כתום', 'katˈom', '🟧', 4, ['sight'], ['b:orange_wool', 'i:orange_wool', 'i:orange_dye']),
    ('purple', 'סגול', 'sagˈol', '🟪', 4, ['sight'], ['b:purple_wool', 'i:purple_wool', 'i:purple_dye']),
    # 5 Number Book
    ('one', 'אחת', 'ʔaχˈat', '1️⃣', 5, ['sight'], []),
    ('two', 'שתיים', 'ʃtˈajim', '2️⃣', 5, ['sight'], []),
    ('three', 'שלוש', 'ʃalˈoʃ', '3️⃣', 5, ['digraph_th', 'long_ee'], []),
    ('four', 'ארבע', 'ʔaʁbˈa', '4️⃣', 5, ['sight'], []),
    ('five', 'חמש', 'χamˈeʃ', '5️⃣', 5, ['i_e'], []),
    ('six', 'שש', 'ʃˈeʃ', '6️⃣', 5, ['cvc', 'short_i'], []),
    ('seven', 'שבע', 'ʃˈeva', '7️⃣', 5, ['short_e'], []),
    ('eight', 'שמונה', 'ʃmˈone', '8️⃣', 5, ['sight'], []),
    ('nine', 'תשע', 'tˈeʃa', '9️⃣', 5, ['i_e'], []),
    ('ten', 'עשר', 'ʔˈeseʁ', '🔟', 5, ['cvc', 'short_e'], []),
    # 6 Tool Book
    ('sword', 'חרב', 'χˈeʁev', '🗡️', 6, ['sight'], ['i:*_sword']),
    ('axe', 'גרזן', 'gaʁzˈen', '🪓', 6, ['short_a'], ['i:*_axe']),
    ('pickaxe', 'מכוש', 'maχˈoʃ', '⛏️', 6, ['sight'], ['i:*_pickaxe']),
    ('bow', 'קשת', 'kˈeʃet', '🏹', 6, ['sight'], ['i:bow', 'i:crossbow']),
    ('shield', 'מגן', 'magˈen', '🛡️', 6, ['digraph_sh'], ['i:shield']),
    ('bed', 'מיטה', 'mitˈa', '🛏️', 6, ['cvc', 'short_e'], ['i:*_bed', 'b:*_bed', 'i:bed', 'b:bed']),
    ('door', 'דלת', 'dˈelet', '🚪', 6, ['sight'], ['i:*_door', 'b:*_door', 'i:wooden_door']),
    ('boat', 'סירה', 'siʁˈa', '🛶', 6, ['long_oa'], ['i:*_boat', 'e:boat']),
    ('book', 'ספר', 'sˈefeʁ', '📕', 6, ['short_oo'], ['i:book', 'i:writable_book', 'i:enchanted_book']),
    ('bucket', 'דלי', 'dlˈi', '🪣', 6, ['digraph_ck'], ['i:bucket']),
    # 7 Creature Book
    ('bee', 'דבורה', 'dvoʁˈa', '🐝', 7, ['long_ee'], ['e:bee']),
    ('frog', 'צפרדע', 'tsfaʁdˈea', '🐸', 7, ['blend_fr', 'short_o'], ['e:frog']),
    ('fox', 'שועל', 'ʃuʔˈal', '🦊', 7, ['cvc', 'short_o'], ['e:fox']),
    ('rabbit', 'ארנב', 'ʔaʁnˈav', '🐰', 7, ['short_a'], ['e:rabbit', 'i:rabbit']),
    ('turtle', 'צב', 'tsˈav', '🐢', 7, ['r_controlled'], ['e:turtle']),
    ('panda', 'פנדה', 'pˈanda', '🐼', 7, ['short_a'], ['e:panda']),
    ('parrot', 'תוכי', 'tukˈi', '🦜', 7, ['short_a'], ['e:parrot']),
    ('bat', 'עטלף', 'ʔatalˈef', '🦇', 7, ['cvc', 'short_a'], ['e:bat']),
    ('spider', 'עכביש', 'ʔakavˈiʃ', '🕷️', 7, ['i_e'], ['e:spider', 'e:cave_spider']),
    ('zombie', 'זומבי', 'zˈombi', '🧟', 7, ['sight'], ['e:zombie', 'e:husk', 'e:zombie_villager', 'e:zombie_villager_v2', 'e:drowned']),
    # 8 Sky and Home Book
    ('house', 'בית', 'bˈajit', '🏠', 8, ['sight'], []),
    ('window', 'חלון', 'χalˈon', '🪟', 8, ['sight'], ['b:glass', 'b:glass_pane', 'i:glass', 'i:glass_pane']),
    ('sun', 'שמש', 'ʃˈemeʃ', '☀️', 8, ['cvc', 'short_u'], []),
    ('moon', 'ירח', 'jaʁˈeaχ', '🌙', 8, ['long_oo'], []),
    ('star', 'כוכב', 'koχˈav', '⭐', 8, ['blend_st', 'r_controlled'], ['i:nether_star']),
    ('fire', 'אש', 'ʔˈeʃ', '🔥', 8, ['i_e'], ['b:fire', 'b:campfire', 'i:flint_and_steel']),
    ('cloud', 'ענן', 'ʔanˈan', '☁️', 8, ['blend_cl'], []),
    ('rain', 'גשם', 'gˈeʃem', '🌧️', 8, ['sight'], []),
]

CONFUSABLES = {'sheep': ['ship'], 'three': ['tree'], 'tree': ['three'], 'cat': ['bat', 'hat'], 'bat': ['cat'], 'fox': ['box'], 'bed': ['bad'], 'pig': ['big']}

words = []
for en, he, ipa, pic, ch, ph, mc in W:
    words.append({
        'id': 'w_' + en, 'en': en, 'he': he, 'heIpa': ipa, 'emoji': pic, 'level': ch, 'topic': f'ch{ch}',
        'phonics': ph, 'mc': mc,
        'confusables': ['w_' + c for c in CONFUSABLES.get(en, []) if any(x[0] == c for x in W)] or None,
    })
for w in words:
    if not w['confusables']: del w['confusables']

CHAPTERS = [
    (1, 'The Animal Book', 'ספר החיות', 'sˈefeʁ haχajˈot', 'one', 'ʔeχˈad'),
    (2, 'The Food Book', 'ספר האוכל', 'sˈefeʁ haʔoχˈel', 'two', 'ʃtˈajim'),
    (3, 'The Nature Book', 'ספר הטבע', 'sˈefeʁ hatˈevaʔ', 'three', 'ʃalˈoʃ'),
    (4, 'The Color Book', 'ספר הצבעים', 'sˈefeʁ hatsvaʔˈim', 'four', 'ʔaʁbˈa'),
    (5, 'The Number Book', 'ספר המספרים', 'sˈefeʁ hamisparˈim', 'five', 'χamˈeʃ'),
    (6, 'The Tool Book', 'ספר הכלים', 'sˈefeʁ hakelˈim', 'six', 'ʃˈeʃ'),
    (7, 'The Creature Book', 'ספר היצורים', 'sˈefeʁ hajetsuʁˈim', 'seven', 'ʃˈeva'),
    (8, 'The Sky and Home Book', 'ספר הבית והשמיים', 'sˈefeʁ habˈajit vehaʃamˈajim', 'eight', 'ʃmˈone'),
]
chapters = [{'n': n, 'en': en, 'he': he, 'words': [w['id'] for w in words if w['level'] == n]} for n, en, he, *_ in CHAPTERS]

LINES = []  # key, english, hebrew text, hebrew IPA (None = English only)
def L(key, en, he=None, ipa=None):
    LINES.append({'key': key, 'en': en, 'he': he, 'heIpa': ipa})

L('welcome_first', "Hi! I am Tiko, the owl. Let's play and learn English!", 'שלום! אני טיקו, הינשוף. בואו נשחק ונלמד אנגלית!', 'ʃalˈom! ʔanˈi tˈiko, hajanʃˈuf. bˈoʔu nesaχˈek venilmˈad ʔanglˈit!')
L('welcome_back', 'Welcome back! I missed you!', 'איזה כיף שחזרתם! התגעגעתי!', 'ʔˈeze kˈef ʃeχazaʁtˈem! hitgaʔagˈati!')
L('got_book', 'This is the Word Book. Use it to play with me!', 'זה ספר המילים. לחצו עליו כדי לשחק איתי!', 'ze sˈefeʁ hamilˈim. litsˈu ʔalˈav kˈedej lesaχˈek ʔitˈi!')
L('menu', 'What shall we do?', 'מה נעשה?', 'ma naʔasˈe?')
L('who_plays', 'Who is playing?', 'מי משחק?', 'mi mesaχˈek?')
L('listen_intro', 'Listen, and tap the right picture!', 'תקשיבו, ולחצו על התמונה הנכונה!', 'takʃˈivu, velitsˈu ʔal hatmunˈa hanχonˈa!')
L('read_intro', 'Read the word, and tap the right picture!', 'תקראו את המילה, ולחצו על התמונה הנכונה!', 'tikʁeʔˈu ʔet hamilˈa, velitsˈu ʔal hatmunˈa hanχonˈa!')
L('spell_intro', 'Which word is spelled right?', 'איזו מילה כתובה נכון?', 'ʔˈezo milˈa ktuvˈa naχˈon?')
L('type_intro', 'Listen, and type the word!', 'תקשיבו, ותכתבו את המילה!', 'takʃˈivu, vetiχtevˈu ʔet hamilˈa!')
L('try_again', 'Oops! Try again!', 'אופס! נסו שוב!', 'ʔˈups! nˈasu ʃˈuv!')
L('this_is', 'This one!', 'זאת התשובה!', 'zot hatʃuvˈa!')
L('praise_he', 'Great job!', 'כל הכבוד!', 'kol hakavˈod!')
for i, p in enumerate(['Great job!', 'Super!', 'Yes! Well done!', 'Awesome!', 'You did it!', 'Wow! Perfect!']):
    L(f'praise{i}', p)
L('new_word', 'New word!', 'מילה חדשה!', 'milˈa χadaʃˈa!')
L('hush_appeared', "Look! A grey Hush block appeared! Let's find it!", 'תראו! בלוק אפור של הערפל הופיע! בואו נמצא אותו!', 'tiʁʔˈu! blok ʔafˈoʁ ʃel haʔaʁˈafel hofˈia! bˈoʔu nimtsˈa ʔotˈo!')
L('hush_intro', 'Answer my questions, and the Hush will go away!', 'תענו על השאלות, והערפל ייעלם!', 'taʔanˈu ʔal haʃeʔelˈot, vehaʔaʁˈafel jeʔalˈem!')
L('hush_cleared', 'The Hush is gone! Here is the treasure!', 'הערפל נעלם! הנה האוצר!', 'haʔaʁˈafel neʔelˈam! hinˈe haʔotsˈaʁ!')
L('tasks_intro', 'Here are my tasks for today!', 'הנה המשימות שלי להיום!', 'hinˈe hamesimˈot ʃelˈi lehajˈom!')
L('task_done', 'You did it! Here is your reward!', 'יש! הנה הפרס!', 'jˈeʃ! hinˈe hapʁˈas!')
L('tasks_all_done', 'All tasks are done! Come back tomorrow for new tasks!', 'כל המשימות הושלמו! מחר יהיו משימות חדשות!', 'kol hamesimˈot huʃlemˈu! maχˈaʁ jihjˈu mesimˈot χadaʃˈot!')
L('task_new', 'Here is a new task!', 'הנה משימה חדשה!', 'hinˈe mesimˈa χadaʃˈa!')
L('level_up', 'Level up!', 'עליתם רמה!', 'ʔalitˈem ʁamˈa!')
L('chapter_story', "The Hush stole the words from my library. Let's bring them back!", 'הערפל גנב את המילים מהספרייה שלי. בואו נחזיר אותן!', 'haʔaʁˈafel ganˈav ʔet hamilˈim mehasifʁijˈa ʃelˈi. bˈoʔu naχzˈiʁ ʔotˈan!')
L('chapter_done', 'You finished the book! A new book is open!', 'סיימתם את הספר! ספר חדש נפתח!', 'sijamtˈem ʔet hasˈefeʁ! sˈefeʁ χadˈaʃ niftˈaχ!')
L('chapter_progress', 'Practice every day to finish the book!', 'תתאמנו כל יום כדי לסיים את הספר!', 'titʔamnˈu kol jˈom kˈedej lesajˈem ʔet hasˈefeʁ!')
L('weekly', 'You played four days this week! Here is a big treasure!', 'שיחקתם ארבעה ימים השבוע! הנה אוצר גדול!', 'siχaktˈem ʔaʁbaʔˈa jamˈim haʃavˈua! hinˈe ʔotsˈaʁ gadˈol!')
L('cards_intro', 'These are your word cards. Tap a card to hear it!', 'אלה קלפי המילים. לחצו על קלף כדי לשמוע!', 'ʔˈele klafˈej hamilˈim. litsˈu ʔal klˈaf kˈedej liʃmˈoa!')
L('practice_done', 'Great practice! Here is your reward!', 'תרגול מעולה! הנה הפרס!', 'tiʁgˈul meʔulˈe! hinˈe hapʁˈas!')
L('practice_tired', "Let's go play! Come back later for more treasure.", 'בואו נלך לשחק! תחזרו אחר כך לעוד אוצרות.', 'bˈoʔu nelˈeχ lesaχˈek! taχzeʁˈu ʔaχˈaʁ kˈaχ leʔˈod ʔotsaʁˈot.')
L('goodnight', "It's late! Time to rest. See you tomorrow!", 'כבר מאוחר! הגיע הזמן לנוח. נתראה מחר!', 'kvaʁ meʔuχˈaʁ! higˈia hazmˈan lanˈuaχ. nitʁaʔˈe maχˈaʁ!')
L('listen_again', 'Listen again!')
L('which_picture', 'Which picture is it?')
L('what_is_this', 'What is this?')
for n, en, he, ipa, num_en, num_ipa in CHAPTERS:
    L(f'chapter{n}', f'Book {num_en}: {en}!', f'ספר {he}', f'sˈefeʁ {num_ipa}: {ipa}!')

# Tiko's tasks. kind: find (entity within range, count = how many), collect (items in inventory), make (have item)
T = []
def task(tid, ch, kind, word, count, targets, en, he, ipa):
    T.append({'id': tid, 'chapter': ch, 'kind': kind, 'word': 'w_' + word, 'count': count, 'targets': targets, 'en': en, 'he': he, 'heIpa': ipa})

FIND = 'timtseʔˈu'
for w, he, ipa, ents in [('cow', 'פרה', 'paʁˈa', ['cow', 'mooshroom']), ('pig', 'חזיר', 'χazˈiʁ', ['pig']), ('sheep', 'כבשה', 'kivsˈa', ['sheep']),
                          ('chicken', 'תרנגולת', 'taʁnegˈolet', ['chicken']), ('horse', 'סוס', 'sˈus', ['horse', 'donkey']), ('cat', 'חתול', 'χatˈul', ['cat', 'ocelot']),
                          ('wolf', 'זאב', 'zeʔˈev', ['wolf']), ('fish', 'דג', 'dˈag', ['cod', 'salmon', 'tropicalfish'])]:
    task(f'find_{w}', 1, 'find', w, 1, ents, f'Find a {w}!', f'תמצאו {he}!', f'{FIND} {ipa}!')

BRING = 'tavˈiʔu li'
for tid, w, n, items, en, he, ipa in [
    ('apple1', 'apple', 1, ['apple'], 'Bring me an apple.', 'תביאו לי תפוח.', f'{BRING} tapˈuaχ.'),
    ('apple2', 'apple', 2, ['apple'], 'Bring me two apples.', 'תביאו לי שני תפוחים.', f'{BRING} ʃnˈej tapuχˈim.'),
    ('egg2', 'egg', 2, ['egg'], 'Bring me two eggs.', 'תביאו לי שתי ביצים.', f'{BRING} ʃtˈej betsˈim.'),
    ('bread1', 'bread', 1, ['bread'], 'Bring me bread.', 'תביאו לי לחם.', f'{BRING} lˈeχem.'),
    ('carrot2', 'carrot', 2, ['carrot'], 'Bring me two carrots.', 'תביאו לי שני גזרים.', f'{BRING} ʃnˈej gezaʁˈim.'),
    ('potato3', 'potato', 3, ['potato', 'baked_potato'], 'Bring me three potatoes.', 'תביאו לי שלושה תפוחי אדמה.', f'{BRING} ʃloʃˈa tapuχˈej ʔadamˈa.'),
    ('cake1', 'cake', 1, ['cake'], 'Bring me a cake.', 'תביאו לי עוגה.', f'{BRING} ʔugˈa.'),
    ('milk1', 'milk', 1, ['milk_bucket'], 'Bring me milk.', 'תביאו לי חלב.', f'{BRING} χalˈav.'),
    ('cookie2', 'cookie', 2, ['cookie'], 'Bring me two cookies.', 'תביאו לי שתי עוגיות.', f'{BRING} ʃtˈej ʔugijˈot.'),
    ('melon3', 'melon', 3, ['melon_slice'], 'Bring me three melon slices.', 'תביאו לי שלוש פרוסות אבטיח.', f'{BRING} ʃalˈoʃ pʁusˈot ʔavatˈiaχ.'),
]:
    task(f'bring_{tid}', 2, 'collect', w, n, items, en, he, ipa)

COLLECT = 'teʔesfˈu'
for tid, w, n, items, en, he, ipa in [
    ('wood5', 'wood', 5, ['*_log', '*_planks'], 'Collect five wood blocks.', 'תאספו חמישה בלוקים של עץ.', f'{COLLECT} χamiʃˈa blokˈim ʃel ʔˈets.'),
    ('stone4', 'stone', 4, ['cobblestone', 'stone'], 'Collect four stone blocks.', 'תאספו ארבעה בלוקים של אבן.', f'{COLLECT} ʔaʁbaʔˈa blokˈim ʃel ʔˈeven.'),
    ('sand5', 'sand', 5, ['sand', 'red_sand'], 'Collect five sand blocks.', 'תאספו חמישה בלוקים של חול.', f'{COLLECT} χamiʃˈa blokˈim ʃel χˈol.'),
    ('dirt3', 'dirt', 3, ['dirt'], 'Collect three dirt blocks.', 'תאספו שלושה בלוקים של אדמה.', f'{COLLECT} ʃloʃˈa blokˈim ʃel ʔadamˈa.'),
    ('flower2', 'flower', 2, ['poppy', 'dandelion', 'cornflower', '*_tulip', 'allium', 'azure_bluet', 'oxeye_daisy', 'blue_orchid', 'red_flower', 'yellow_flower'], 'Bring me two flowers.', 'תביאו לי שני פרחים.', f'{BRING} ʃnˈej pʁaχˈim.'),
    ('leaves4', 'leaves', 4, ['*_leaves'], 'Collect four leaves blocks.', 'תאספו ארבעה בלוקים של עלים.', f'{COLLECT} ʔaʁbaʔˈa blokˈim ʃel ʔalˈim.'),
    ('snow3', 'snow', 3, ['snowball'], 'Bring me three snowballs.', 'תביאו לי שלושה כדורי שלג.', f'{BRING} ʃloʃˈa kaduʁˈej ʃˈeleg.'),
    ('water1', 'water', 1, ['water_bucket'], 'Bring me a bucket of water.', 'תביאו לי דלי מים.', f'{BRING} dlˈi mˈajim.'),
]:
    task(f'col_{tid}', 3, 'collect', w, n, items, en, he, ipa)

for tid, w, n, items, en, he, ipa in [
    ('redflower', 'red', 1, ['poppy', 'red_flower', 'red_tulip'], 'Bring me a red flower.', 'תביאו לי פרח אדום.', f'{BRING} pˈeʁaχ ʔadˈom.'),
    ('yellowflower', 'yellow', 1, ['dandelion', 'yellow_flower'], 'Bring me a yellow flower.', 'תביאו לי פרח צהוב.', f'{BRING} pˈeʁaχ tsahˈov.'),
    ('bluefl', 'blue', 1, ['cornflower', 'blue_orchid'], 'Bring me a blue flower.', 'תביאו לי פרח כחול.', f'{BRING} pˈeʁaχ kaχˈol.'),
    ('whitewool', 'white', 2, ['white_wool'], 'Bring me two white wool blocks.', 'תביאו לי שני בלוקים של צמר לבן.', f'{BRING} ʃnˈej blokˈim ʃel tsˈemeʁ lavˈan.'),
    ('blackink', 'black', 1, ['ink_sac', 'black_dye'], 'Bring me something black: an ink sac!', 'תביאו לי משהו שחור: שק דיו!', f'{BRING} mˈaʃehu ʃaχˈoʁ: sak djˈo!'),
    ('greenleaf', 'green', 3, ['*_leaves', 'green_dye', 'cactus'], 'Bring me three green things: leaves or a cactus.', 'תביאו לי שלושה דברים ירוקים: עלים או קקטוס.', f'{BRING} ʃloʃˈa dvaʁˈim jeʁukˈim: ʔalˈim ʔo kˈaktus.'),
    ('orangetulip', 'orange', 1, ['orange_tulip', 'orange_dye', 'pumpkin'], 'Bring me something orange: a pumpkin or an orange flower.', 'תביאו לי משהו כתום: דלעת או פרח כתום.', f'{BRING} mˈaʃehu katˈom: dlˈaʔat ʔo pˈeʁaχ katˈom.'),
]:
    task(f'color_{tid}', 4, 'collect', w, n, items, en, he, ipa)

for tid, w, n, kind, tg, en, he, ipa in [
    ('cows2', 'two', 2, 'find', ['cow', 'mooshroom'], 'Find two cows!', 'תמצאו שתי פרות!', f'{FIND} ʃtˈej paʁˈot!'),
    ('sheep3', 'three', 3, 'find', ['sheep'], 'Find three sheep!', 'תמצאו שלוש כבשים!', f'{FIND} ʃalˈoʃ kvasˈim!'),
    ('pigs2', 'two', 2, 'find', ['pig'], 'Find two pigs!', 'תמצאו שני חזירים!', f'{FIND} ʃnˈej χaziʁˈim!'),
    ('chicken4', 'four', 4, 'find', ['chicken'], 'Find four chickens!', 'תמצאו ארבע תרנגולות!', f'{FIND} ʔaʁbˈa taʁnegolˈot!'),
    ('eggs4', 'four', 4, 'collect', ['egg'], 'Bring me four eggs.', 'תביאו לי ארבע ביצים.', f'{BRING} ʔaʁbˈa betsˈim.'),
    ('wood6', 'six', 6, 'collect', ['*_log', '*_planks'], 'Collect six wood blocks.', 'תאספו שישה בלוקים של עץ.', f'{COLLECT} ʃiʃˈa blokˈim ʃel ʔˈets.'),
    ('stone7', 'seven', 7, 'collect', ['cobblestone', 'stone'], 'Collect seven stone blocks.', 'תאספו שבעה בלוקים של אבן.', f'{COLLECT} ʃivʔˈa blokˈim ʃel ʔˈeven.'),
    ('sand8', 'eight', 8, 'collect', ['sand', 'red_sand'], 'Collect eight sand blocks.', 'תאספו שמונה בלוקים של חול.', f'{COLLECT} ʃmonˈa blokˈim ʃel χˈol.'),
    ('dirt9', 'nine', 9, 'collect', ['dirt'], 'Collect nine dirt blocks.', 'תאספו תשעה בלוקים של אדמה.', f'{COLLECT} tiʃʔˈa blokˈim ʃel ʔadamˈa.'),
    ('wood10', 'ten', 10, 'collect', ['*_log', '*_planks'], 'Collect ten wood blocks.', 'תאספו עשרה בלוקים של עץ.', f'{COLLECT} ʔasaʁˈa blokˈim ʃel ʔˈets.'),
    ('apple5', 'five', 5, 'collect', ['apple'], 'Bring me five apples.', 'תביאו לי חמישה תפוחים.', f'{BRING} χamiʃˈa tapuχˈim.'),
]:
    task(f'num_{tid}', 5, kind, w, n, tg, en, he, ipa)

MAKE = 'tivnˈu'
for w, items, art, he, ipa in [
    ('sword', ['*_sword'], 'a', 'חרב', 'χˈeʁev'), ('axe', ['*_axe'], 'an', 'גרזן', 'gaʁzˈen'), ('pickaxe', ['*_pickaxe'], 'a', 'מכוש', 'maχˈoʃ'),
    ('bow', ['bow'], 'a', 'קשת', 'kˈeʃet'), ('shield', ['shield'], 'a', 'מגן', 'magˈen'), ('bed', ['*_bed', 'bed'], 'a', 'מיטה', 'mitˈa'),
    ('door', ['*_door', 'wooden_door'], 'a', 'דלת', 'dˈelet'), ('boat', ['*_boat', 'boat'], 'a', 'סירה', 'siʁˈa'), ('book', ['book'], 'a', 'ספר', 'sˈefeʁ'),
    ('bucket', ['bucket', 'water_bucket', 'milk_bucket'], 'a', 'דלי', 'dlˈi'),
]:
    task(f'make_{w}', 6, 'make', w, 1, items, f'Make {art} {w}!', f'תבנו {he}!', f'{MAKE} {ipa}!')

for w, he, ipa, ents in [('bee', 'דבורה', 'dvoʁˈa', ['bee']), ('frog', 'צפרדע', 'tsfaʁdˈea', ['frog']), ('fox', 'שועל', 'ʃuʔˈal', ['fox']),
                          ('rabbit', 'ארנב', 'ʔaʁnˈav', ['rabbit']), ('turtle', 'צב', 'tsˈav', ['turtle']), ('panda', 'פנדה', 'pˈanda', ['panda']),
                          ('parrot', 'תוכי', 'tukˈi', ['parrot']), ('bat', 'עטלף', 'ʔatalˈef', ['bat']), ('spider', 'עכביש', 'ʔakavˈiʃ', ['spider', 'cave_spider']),
                          ('zombie', 'זומבי', 'zˈombi', ['zombie', 'husk', 'zombie_villager', 'zombie_villager_v2', 'drowned'])]:
    task(f'find_{w}', 7, 'find', w, 1, ents, f'Find a {w}!', f'תמצאו {he}!', f'{FIND} {ipa}!')

for tid, w, kind, n, tg, en, he, ipa in [
    ('glass', 'window', 'collect', 4, ['glass', 'glass_pane'], 'Make four glass blocks for a window.', 'תכינו ארבעה בלוקים של זכוכית לחלון.', 'taχinˈu ʔaʁbaʔˈa blokˈim ʃel zχuχˈit leχalˈon.'),
    ('campfire', 'fire', 'make', 1, ['campfire'], 'Make a campfire!', 'תבנו מדורה!', f'{MAKE} meduʁˈa!'),
    ('torch', 'fire', 'collect', 5, ['torch'], 'Make five torches for the night.', 'תכינו חמישה לפידים ללילה.', 'taχinˈu χamiʃˈa lapidˈim lalˈajla.'),
    ('doorbed', 'house', 'make', 1, ['*_door', 'wooden_door'], 'Build a house with a door!', 'תבנו בית עם דלת!', f'{MAKE} bˈajit ʔim dˈelet!'),
]:
    task(f'home_{tid}', 8, kind, w, n, tg, en, he, ipa)

json.dump(words, open(os.path.join(OUT, 'words.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(chapters, open(os.path.join(OUT, 'chapters.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(LINES, open(os.path.join(OUT, 'lines.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(T, open(os.path.join(OUT, 'tasks.json'), 'w'), ensure_ascii=False, indent=1)
print(len(words), 'words,', len(chapters), 'chapters,', len(LINES), 'lines,', len(T), 'tasks')
