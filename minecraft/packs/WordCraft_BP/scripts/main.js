var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key2, value) => key2 in obj ? __defProp(obj, key2, { enumerable: true, configurable: true, writable: true, value }) : obj[key2] = value;
var __publicField = (obj, key2, value) => __defNormalProp(obj, typeof key2 !== "symbol" ? key2 + "" : key2, value);

// src/main.ts
import { system as system4, world as world3 } from "@minecraft/server";

// content/words.json
var words_default = [
  {
    id: "w_cow",
    en: "cow",
    he: "\u05E4\u05E8\u05D4",
    heIpa: "pa\u0281\u02C8a",
    emoji: "\u{1F404}",
    level: 1,
    topic: "ch1",
    phonics: [
      "cvc"
    ],
    mc: [
      "e:cow",
      "e:mooshroom",
      "i:cow_spawn_egg"
    ]
  },
  {
    id: "w_pig",
    en: "pig",
    he: "\u05D7\u05D6\u05D9\u05E8",
    heIpa: "\u03C7az\u02C8i\u0281",
    emoji: "\u{1F437}",
    level: 1,
    topic: "ch1",
    phonics: [
      "cvc",
      "short_i"
    ],
    mc: [
      "e:pig"
    ]
  },
  {
    id: "w_sheep",
    en: "sheep",
    he: "\u05DB\u05D1\u05E9\u05D4",
    heIpa: "kivs\u02C8a",
    emoji: "\u{1F411}",
    level: 1,
    topic: "ch1",
    phonics: [
      "digraph_sh",
      "long_ee"
    ],
    mc: [
      "e:sheep"
    ]
  },
  {
    id: "w_chicken",
    en: "chicken",
    he: "\u05EA\u05E8\u05E0\u05D2\u05D5\u05DC\u05EA",
    heIpa: "ta\u0281neg\u02C8olet",
    emoji: "\u{1F414}",
    level: 1,
    topic: "ch1",
    phonics: [
      "digraph_ch"
    ],
    mc: [
      "e:chicken",
      "i:chicken",
      "i:cooked_chicken"
    ]
  },
  {
    id: "w_horse",
    en: "horse",
    he: "\u05E1\u05D5\u05E1",
    heIpa: "s\u02C8us",
    emoji: "\u{1F434}",
    level: 1,
    topic: "ch1",
    phonics: [
      "r_controlled"
    ],
    mc: [
      "e:horse",
      "e:donkey"
    ]
  },
  {
    id: "w_cat",
    en: "cat",
    he: "\u05D7\u05EA\u05D5\u05DC",
    heIpa: "\u03C7at\u02C8ul",
    emoji: "\u{1F431}",
    level: 1,
    topic: "ch1",
    phonics: [
      "cvc",
      "short_a"
    ],
    mc: [
      "e:cat",
      "e:ocelot"
    ],
    confusables: [
      "w_bat"
    ]
  },
  {
    id: "w_wolf",
    en: "wolf",
    he: "\u05D6\u05D0\u05D1",
    heIpa: "ze\u0294\u02C8ev",
    emoji: "\u{1F43A}",
    level: 1,
    topic: "ch1",
    phonics: [
      "sight"
    ],
    mc: [
      "e:wolf"
    ]
  },
  {
    id: "w_fish",
    en: "fish",
    he: "\u05D3\u05D2",
    heIpa: "d\u02C8ag",
    emoji: "\u{1F41F}",
    level: 1,
    topic: "ch1",
    phonics: [
      "digraph_sh",
      "short_i"
    ],
    mc: [
      "e:cod",
      "e:salmon",
      "e:tropicalfish",
      "i:cod",
      "i:salmon",
      "i:cooked_cod",
      "i:cooked_salmon"
    ]
  },
  {
    id: "w_apple",
    en: "apple",
    he: "\u05EA\u05E4\u05D5\u05D7",
    heIpa: "tap\u02C8ua\u03C7",
    emoji: "\u{1F34E}",
    level: 2,
    topic: "ch2",
    phonics: [
      "short_a"
    ],
    mc: [
      "i:apple",
      "i:golden_apple"
    ]
  },
  {
    id: "w_bread",
    en: "bread",
    he: "\u05DC\u05D7\u05DD",
    heIpa: "l\u02C8e\u03C7em",
    emoji: "\u{1F35E}",
    level: 2,
    topic: "ch2",
    phonics: [
      "blend_br"
    ],
    mc: [
      "i:bread"
    ]
  },
  {
    id: "w_egg",
    en: "egg",
    he: "\u05D1\u05D9\u05E6\u05D4",
    heIpa: "bets\u02C8a",
    emoji: "\u{1F95A}",
    level: 2,
    topic: "ch2",
    phonics: [
      "short_e"
    ],
    mc: [
      "i:egg"
    ]
  },
  {
    id: "w_carrot",
    en: "carrot",
    he: "\u05D2\u05D6\u05E8",
    heIpa: "g\u02C8eze\u0281",
    emoji: "\u{1F955}",
    level: 2,
    topic: "ch2",
    phonics: [
      "short_a"
    ],
    mc: [
      "i:carrot",
      "i:golden_carrot",
      "b:carrots"
    ]
  },
  {
    id: "w_potato",
    en: "potato",
    he: "\u05EA\u05E4\u05D5\u05D7 \u05D0\u05D3\u05DE\u05D4",
    heIpa: "tap\u02C8ua\u03C7 \u0294adam\u02C8a",
    emoji: "\u{1F954}",
    level: 2,
    topic: "ch2",
    phonics: [
      "sight"
    ],
    mc: [
      "i:potato",
      "i:baked_potato",
      "b:potatoes"
    ]
  },
  {
    id: "w_cake",
    en: "cake",
    he: "\u05E2\u05D5\u05D2\u05D4",
    heIpa: "\u0294ug\u02C8a",
    emoji: "\u{1F382}",
    level: 2,
    topic: "ch2",
    phonics: [
      "a_e"
    ],
    mc: [
      "i:cake",
      "b:cake"
    ]
  },
  {
    id: "w_milk",
    en: "milk",
    he: "\u05D7\u05DC\u05D1",
    heIpa: "\u03C7al\u02C8av",
    emoji: "\u{1F95B}",
    level: 2,
    topic: "ch2",
    phonics: [
      "short_i"
    ],
    mc: [
      "i:milk_bucket"
    ]
  },
  {
    id: "w_cookie",
    en: "cookie",
    he: "\u05E2\u05D5\u05D2\u05D9\u05D9\u05D4",
    heIpa: "\u0294ugij\u02C8a",
    emoji: "\u{1F36A}",
    level: 2,
    topic: "ch2",
    phonics: [
      "short_oo"
    ],
    mc: [
      "i:cookie"
    ]
  },
  {
    id: "w_melon",
    en: "melon",
    he: "\u05D0\u05D1\u05D8\u05D9\u05D7",
    heIpa: "\u0294avat\u02C8ia\u03C7",
    emoji: "\u{1F349}",
    level: 2,
    topic: "ch2",
    phonics: [
      "short_e"
    ],
    mc: [
      "i:melon_slice",
      "b:melon_block"
    ]
  },
  {
    id: "w_tree",
    en: "tree",
    he: "\u05E2\u05E5",
    heIpa: "\u0294\u02C8ets",
    emoji: "\u{1F333}",
    level: 3,
    topic: "ch3",
    phonics: [
      "blend_tr",
      "long_ee"
    ],
    mc: [],
    confusables: [
      "w_three"
    ]
  },
  {
    id: "w_wood",
    en: "wood",
    he: "\u05E2\u05E5",
    heIpa: "\u0294\u02C8ets",
    emoji: "tile:log",
    level: 3,
    topic: "ch3",
    phonics: [
      "short_oo"
    ],
    mc: [
      "b:*_log",
      "b:*_wood",
      "b:stripped_*",
      "i:*_log",
      "i:*_planks",
      "b:*_planks"
    ]
  },
  {
    id: "w_stone",
    en: "stone",
    he: "\u05D0\u05D1\u05DF",
    heIpa: "\u0294\u02C8even",
    emoji: "tile:stone",
    level: 3,
    topic: "ch3",
    phonics: [
      "blend_st",
      "o_e"
    ],
    mc: [
      "b:stone",
      "b:cobblestone",
      "i:cobblestone",
      "i:stone"
    ]
  },
  {
    id: "w_sand",
    en: "sand",
    he: "\u05D7\u05D5\u05DC",
    heIpa: "\u03C7\u02C8ol",
    emoji: "tile:sand",
    level: 3,
    topic: "ch3",
    phonics: [
      "cvc",
      "short_a",
      "blend_nd"
    ],
    mc: [
      "b:sand",
      "b:red_sand",
      "i:sand"
    ]
  },
  {
    id: "w_dirt",
    en: "dirt",
    he: "\u05D0\u05D3\u05DE\u05D4",
    heIpa: "\u0294adam\u02C8a",
    emoji: "tile:dirt",
    level: 3,
    topic: "ch3",
    phonics: [
      "r_controlled"
    ],
    mc: [
      "b:dirt",
      "b:coarse_dirt",
      "i:dirt"
    ]
  },
  {
    id: "w_grass",
    en: "grass",
    he: "\u05D3\u05E9\u05D0",
    heIpa: "d\u02C8e\u0283e",
    emoji: "tile:grass",
    level: 3,
    topic: "ch3",
    phonics: [
      "blend_gr"
    ],
    mc: [
      "b:grass_block",
      "b:short_grass",
      "b:tall_grass",
      "b:grass"
    ]
  },
  {
    id: "w_flower",
    en: "flower",
    he: "\u05E4\u05E8\u05D7",
    heIpa: "p\u02C8e\u0281a\u03C7",
    emoji: "\u{1F33A}",
    level: 3,
    topic: "ch3",
    phonics: [
      "blend_fl"
    ],
    mc: [
      "b:poppy",
      "b:dandelion",
      "b:*_tulip",
      "b:cornflower",
      "b:allium",
      "b:azure_bluet",
      "b:oxeye_daisy",
      "b:blue_orchid",
      "b:lily_of_the_valley",
      "b:red_flower",
      "b:yellow_flower",
      "i:poppy",
      "i:dandelion",
      "i:cornflower",
      "i:*_tulip"
    ]
  },
  {
    id: "w_water",
    en: "water",
    he: "\u05DE\u05D9\u05DD",
    heIpa: "m\u02C8ajim",
    emoji: "tile:water",
    level: 3,
    topic: "ch3",
    phonics: [
      "sight"
    ],
    mc: [
      "i:water_bucket"
    ]
  },
  {
    id: "w_snow",
    en: "snow",
    he: "\u05E9\u05DC\u05D2",
    heIpa: "\u0283\u02C8eleg",
    emoji: "\u2744\uFE0F",
    level: 3,
    topic: "ch3",
    phonics: [
      "blend_sn"
    ],
    mc: [
      "b:snow",
      "b:snow_layer",
      "i:snowball"
    ]
  },
  {
    id: "w_leaves",
    en: "leaves",
    he: "\u05E2\u05DC\u05D9\u05DD",
    heIpa: "\u0294al\u02C8im",
    emoji: "tile:leaves",
    level: 3,
    topic: "ch3",
    phonics: [
      "long_ee"
    ],
    mc: [
      "b:*_leaves"
    ]
  },
  {
    id: "w_red",
    en: "red",
    he: "\u05D0\u05D3\u05D5\u05DD",
    heIpa: "\u0294ad\u02C8om",
    emoji: "\u{1F7E5}",
    level: 4,
    topic: "ch4",
    phonics: [
      "cvc",
      "short_e"
    ],
    mc: [
      "b:red_wool",
      "i:red_wool",
      "i:red_dye"
    ]
  },
  {
    id: "w_blue",
    en: "blue",
    he: "\u05DB\u05D7\u05D5\u05DC",
    heIpa: "ka\u03C7\u02C8ol",
    emoji: "\u{1F7E6}",
    level: 4,
    topic: "ch4",
    phonics: [
      "blend_bl"
    ],
    mc: [
      "b:blue_wool",
      "i:blue_wool",
      "i:blue_dye",
      "i:lapis_lazuli"
    ]
  },
  {
    id: "w_green",
    en: "green",
    he: "\u05D9\u05E8\u05D5\u05E7",
    heIpa: "ja\u0281\u02C8ok",
    emoji: "\u{1F7E9}",
    level: 4,
    topic: "ch4",
    phonics: [
      "blend_gr",
      "long_ee"
    ],
    mc: [
      "b:green_wool",
      "i:green_wool",
      "i:green_dye"
    ]
  },
  {
    id: "w_yellow",
    en: "yellow",
    he: "\u05E6\u05D4\u05D5\u05D1",
    heIpa: "tsah\u02C8ov",
    emoji: "\u{1F7E8}",
    level: 4,
    topic: "ch4",
    phonics: [
      "sight"
    ],
    mc: [
      "b:yellow_wool",
      "i:yellow_wool",
      "i:yellow_dye"
    ]
  },
  {
    id: "w_white",
    en: "white",
    he: "\u05DC\u05D1\u05DF",
    heIpa: "lav\u02C8an",
    emoji: "\u2B1C",
    level: 4,
    topic: "ch4",
    phonics: [
      "i_e"
    ],
    mc: [
      "b:white_wool",
      "i:white_wool",
      "i:white_dye",
      "i:bone_meal"
    ]
  },
  {
    id: "w_black",
    en: "black",
    he: "\u05E9\u05D7\u05D5\u05E8",
    heIpa: "\u0283a\u03C7\u02C8o\u0281",
    emoji: "\u2B1B",
    level: 4,
    topic: "ch4",
    phonics: [
      "blend_bl",
      "digraph_ck"
    ],
    mc: [
      "b:black_wool",
      "i:black_wool",
      "i:black_dye",
      "i:ink_sac"
    ]
  },
  {
    id: "w_orange",
    en: "orange",
    he: "\u05DB\u05EA\u05D5\u05DD",
    heIpa: "kat\u02C8om",
    emoji: "\u{1F7E7}",
    level: 4,
    topic: "ch4",
    phonics: [
      "sight"
    ],
    mc: [
      "b:orange_wool",
      "i:orange_wool",
      "i:orange_dye"
    ]
  },
  {
    id: "w_purple",
    en: "purple",
    he: "\u05E1\u05D2\u05D5\u05DC",
    heIpa: "sag\u02C8ol",
    emoji: "\u{1F7EA}",
    level: 4,
    topic: "ch4",
    phonics: [
      "sight"
    ],
    mc: [
      "b:purple_wool",
      "i:purple_wool",
      "i:purple_dye"
    ]
  },
  {
    id: "w_one",
    en: "one",
    he: "\u05D0\u05D7\u05EA",
    heIpa: "\u0294a\u03C7\u02C8at",
    emoji: "1\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "sight"
    ],
    mc: []
  },
  {
    id: "w_two",
    en: "two",
    he: "\u05E9\u05EA\u05D9\u05D9\u05DD",
    heIpa: "\u0283t\u02C8ajim",
    emoji: "2\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "sight"
    ],
    mc: []
  },
  {
    id: "w_three",
    en: "three",
    he: "\u05E9\u05DC\u05D5\u05E9",
    heIpa: "\u0283al\u02C8o\u0283",
    emoji: "3\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "digraph_th",
      "long_ee"
    ],
    mc: [],
    confusables: [
      "w_tree"
    ]
  },
  {
    id: "w_four",
    en: "four",
    he: "\u05D0\u05E8\u05D1\u05E2",
    heIpa: "\u0294a\u0281b\u02C8a",
    emoji: "4\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "sight"
    ],
    mc: []
  },
  {
    id: "w_five",
    en: "five",
    he: "\u05D7\u05DE\u05E9",
    heIpa: "\u03C7am\u02C8e\u0283",
    emoji: "5\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "i_e"
    ],
    mc: []
  },
  {
    id: "w_six",
    en: "six",
    he: "\u05E9\u05E9",
    heIpa: "\u0283\u02C8e\u0283",
    emoji: "6\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "cvc",
      "short_i"
    ],
    mc: []
  },
  {
    id: "w_seven",
    en: "seven",
    he: "\u05E9\u05D1\u05E2",
    heIpa: "\u0283\u02C8eva",
    emoji: "7\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "short_e"
    ],
    mc: []
  },
  {
    id: "w_eight",
    en: "eight",
    he: "\u05E9\u05DE\u05D5\u05E0\u05D4",
    heIpa: "\u0283m\u02C8one",
    emoji: "8\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "sight"
    ],
    mc: []
  },
  {
    id: "w_nine",
    en: "nine",
    he: "\u05EA\u05E9\u05E2",
    heIpa: "t\u02C8e\u0283a",
    emoji: "9\uFE0F\u20E3",
    level: 5,
    topic: "ch5",
    phonics: [
      "i_e"
    ],
    mc: []
  },
  {
    id: "w_ten",
    en: "ten",
    he: "\u05E2\u05E9\u05E8",
    heIpa: "\u0294\u02C8ese\u0281",
    emoji: "\u{1F51F}",
    level: 5,
    topic: "ch5",
    phonics: [
      "cvc",
      "short_e"
    ],
    mc: []
  },
  {
    id: "w_sword",
    en: "sword",
    he: "\u05D7\u05E8\u05D1",
    heIpa: "\u03C7\u02C8e\u0281ev",
    emoji: "\u{1F5E1}\uFE0F",
    level: 6,
    topic: "ch6",
    phonics: [
      "sight"
    ],
    mc: [
      "i:*_sword"
    ]
  },
  {
    id: "w_axe",
    en: "axe",
    he: "\u05D2\u05E8\u05D6\u05DF",
    heIpa: "ga\u0281z\u02C8en",
    emoji: "\u{1FA93}",
    level: 6,
    topic: "ch6",
    phonics: [
      "short_a"
    ],
    mc: [
      "i:*_axe"
    ]
  },
  {
    id: "w_pickaxe",
    en: "pickaxe",
    he: "\u05DE\u05DB\u05D5\u05E9",
    heIpa: "ma\u03C7\u02C8o\u0283",
    emoji: "\u26CF\uFE0F",
    level: 6,
    topic: "ch6",
    phonics: [
      "sight"
    ],
    mc: [
      "i:*_pickaxe"
    ]
  },
  {
    id: "w_bow",
    en: "bow",
    he: "\u05E7\u05E9\u05EA",
    heIpa: "k\u02C8e\u0283et",
    emoji: "\u{1F3F9}",
    level: 6,
    topic: "ch6",
    phonics: [
      "sight"
    ],
    mc: [
      "i:bow",
      "i:crossbow"
    ]
  },
  {
    id: "w_shield",
    en: "shield",
    he: "\u05DE\u05D2\u05DF",
    heIpa: "mag\u02C8en",
    emoji: "\u{1F6E1}\uFE0F",
    level: 6,
    topic: "ch6",
    phonics: [
      "digraph_sh"
    ],
    mc: [
      "i:shield"
    ]
  },
  {
    id: "w_bed",
    en: "bed",
    he: "\u05DE\u05D9\u05D8\u05D4",
    heIpa: "mit\u02C8a",
    emoji: "\u{1F6CF}\uFE0F",
    level: 6,
    topic: "ch6",
    phonics: [
      "cvc",
      "short_e"
    ],
    mc: [
      "i:*_bed",
      "b:*_bed",
      "i:bed",
      "b:bed"
    ]
  },
  {
    id: "w_door",
    en: "door",
    he: "\u05D3\u05DC\u05EA",
    heIpa: "d\u02C8elet",
    emoji: "\u{1F6AA}",
    level: 6,
    topic: "ch6",
    phonics: [
      "sight"
    ],
    mc: [
      "i:*_door",
      "b:*_door",
      "i:wooden_door"
    ]
  },
  {
    id: "w_boat",
    en: "boat",
    he: "\u05E1\u05D9\u05E8\u05D4",
    heIpa: "si\u0281\u02C8a",
    emoji: "\u{1F6F6}",
    level: 6,
    topic: "ch6",
    phonics: [
      "long_oa"
    ],
    mc: [
      "i:*_boat",
      "e:boat"
    ]
  },
  {
    id: "w_book",
    en: "book",
    he: "\u05E1\u05E4\u05E8",
    heIpa: "s\u02C8efe\u0281",
    emoji: "\u{1F4D5}",
    level: 6,
    topic: "ch6",
    phonics: [
      "short_oo"
    ],
    mc: [
      "i:book",
      "i:writable_book",
      "i:enchanted_book"
    ]
  },
  {
    id: "w_bucket",
    en: "bucket",
    he: "\u05D3\u05DC\u05D9",
    heIpa: "dl\u02C8i",
    emoji: "\u{1FAA3}",
    level: 6,
    topic: "ch6",
    phonics: [
      "digraph_ck"
    ],
    mc: [
      "i:bucket"
    ]
  },
  {
    id: "w_bee",
    en: "bee",
    he: "\u05D3\u05D1\u05D5\u05E8\u05D4",
    heIpa: "dvo\u0281\u02C8a",
    emoji: "\u{1F41D}",
    level: 7,
    topic: "ch7",
    phonics: [
      "long_ee"
    ],
    mc: [
      "e:bee"
    ]
  },
  {
    id: "w_frog",
    en: "frog",
    he: "\u05E6\u05E4\u05E8\u05D3\u05E2",
    heIpa: "tsfa\u0281d\u02C8ea",
    emoji: "\u{1F438}",
    level: 7,
    topic: "ch7",
    phonics: [
      "blend_fr",
      "short_o"
    ],
    mc: [
      "e:frog"
    ]
  },
  {
    id: "w_fox",
    en: "fox",
    he: "\u05E9\u05D5\u05E2\u05DC",
    heIpa: "\u0283u\u0294\u02C8al",
    emoji: "\u{1F98A}",
    level: 7,
    topic: "ch7",
    phonics: [
      "cvc",
      "short_o"
    ],
    mc: [
      "e:fox"
    ]
  },
  {
    id: "w_rabbit",
    en: "rabbit",
    he: "\u05D0\u05E8\u05E0\u05D1",
    heIpa: "\u0294a\u0281n\u02C8av",
    emoji: "\u{1F430}",
    level: 7,
    topic: "ch7",
    phonics: [
      "short_a"
    ],
    mc: [
      "e:rabbit",
      "i:rabbit"
    ]
  },
  {
    id: "w_turtle",
    en: "turtle",
    he: "\u05E6\u05D1",
    heIpa: "ts\u02C8av",
    emoji: "\u{1F422}",
    level: 7,
    topic: "ch7",
    phonics: [
      "r_controlled"
    ],
    mc: [
      "e:turtle"
    ]
  },
  {
    id: "w_panda",
    en: "panda",
    he: "\u05E4\u05E0\u05D3\u05D4",
    heIpa: "p\u02C8anda",
    emoji: "\u{1F43C}",
    level: 7,
    topic: "ch7",
    phonics: [
      "short_a"
    ],
    mc: [
      "e:panda"
    ]
  },
  {
    id: "w_parrot",
    en: "parrot",
    he: "\u05EA\u05D5\u05DB\u05D9",
    heIpa: "tuk\u02C8i",
    emoji: "\u{1F99C}",
    level: 7,
    topic: "ch7",
    phonics: [
      "short_a"
    ],
    mc: [
      "e:parrot"
    ]
  },
  {
    id: "w_bat",
    en: "bat",
    he: "\u05E2\u05D8\u05DC\u05E3",
    heIpa: "\u0294atal\u02C8ef",
    emoji: "\u{1F987}",
    level: 7,
    topic: "ch7",
    phonics: [
      "cvc",
      "short_a"
    ],
    mc: [
      "e:bat"
    ],
    confusables: [
      "w_cat"
    ]
  },
  {
    id: "w_spider",
    en: "spider",
    he: "\u05E2\u05DB\u05D1\u05D9\u05E9",
    heIpa: "\u0294akav\u02C8i\u0283",
    emoji: "\u{1F577}\uFE0F",
    level: 7,
    topic: "ch7",
    phonics: [
      "i_e"
    ],
    mc: [
      "e:spider",
      "e:cave_spider"
    ]
  },
  {
    id: "w_zombie",
    en: "zombie",
    he: "\u05D6\u05D5\u05DE\u05D1\u05D9",
    heIpa: "z\u02C8ombi",
    emoji: "\u{1F9DF}",
    level: 7,
    topic: "ch7",
    phonics: [
      "sight"
    ],
    mc: [
      "e:zombie",
      "e:husk",
      "e:zombie_villager",
      "e:zombie_villager_v2",
      "e:drowned"
    ]
  },
  {
    id: "w_house",
    en: "house",
    he: "\u05D1\u05D9\u05EA",
    heIpa: "b\u02C8ajit",
    emoji: "\u{1F3E0}",
    level: 8,
    topic: "ch8",
    phonics: [
      "sight"
    ],
    mc: []
  },
  {
    id: "w_window",
    en: "window",
    he: "\u05D7\u05DC\u05D5\u05DF",
    heIpa: "\u03C7al\u02C8on",
    emoji: "\u{1FA9F}",
    level: 8,
    topic: "ch8",
    phonics: [
      "sight"
    ],
    mc: [
      "b:glass",
      "b:glass_pane",
      "i:glass",
      "i:glass_pane"
    ]
  },
  {
    id: "w_sun",
    en: "sun",
    he: "\u05E9\u05DE\u05E9",
    heIpa: "\u0283\u02C8eme\u0283",
    emoji: "\u2600\uFE0F",
    level: 8,
    topic: "ch8",
    phonics: [
      "cvc",
      "short_u"
    ],
    mc: []
  },
  {
    id: "w_moon",
    en: "moon",
    he: "\u05D9\u05E8\u05D7",
    heIpa: "ja\u0281\u02C8ea\u03C7",
    emoji: "\u{1F319}",
    level: 8,
    topic: "ch8",
    phonics: [
      "long_oo"
    ],
    mc: []
  },
  {
    id: "w_star",
    en: "star",
    he: "\u05DB\u05D5\u05DB\u05D1",
    heIpa: "ko\u03C7\u02C8av",
    emoji: "\u2B50",
    level: 8,
    topic: "ch8",
    phonics: [
      "blend_st",
      "r_controlled"
    ],
    mc: [
      "i:nether_star"
    ]
  },
  {
    id: "w_fire",
    en: "fire",
    he: "\u05D0\u05E9",
    heIpa: "\u0294\u02C8e\u0283",
    emoji: "\u{1F525}",
    level: 8,
    topic: "ch8",
    phonics: [
      "i_e"
    ],
    mc: [
      "b:fire",
      "b:campfire",
      "i:flint_and_steel"
    ]
  },
  {
    id: "w_cloud",
    en: "cloud",
    he: "\u05E2\u05E0\u05DF",
    heIpa: "\u0294an\u02C8an",
    emoji: "\u2601\uFE0F",
    level: 8,
    topic: "ch8",
    phonics: [
      "blend_cl"
    ],
    mc: []
  },
  {
    id: "w_rain",
    en: "rain",
    he: "\u05D2\u05E9\u05DD",
    heIpa: "g\u02C8e\u0283em",
    emoji: "\u{1F327}\uFE0F",
    level: 8,
    topic: "ch8",
    phonics: [
      "sight"
    ],
    mc: []
  }
];

// content/chapters.json
var chapters_default = [
  {
    n: 1,
    en: "The Animal Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05D7\u05D9\u05D5\u05EA",
    words: [
      "w_cow",
      "w_pig",
      "w_sheep",
      "w_chicken",
      "w_horse",
      "w_cat",
      "w_wolf",
      "w_fish"
    ]
  },
  {
    n: 2,
    en: "The Food Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05D0\u05D5\u05DB\u05DC",
    words: [
      "w_apple",
      "w_bread",
      "w_egg",
      "w_carrot",
      "w_potato",
      "w_cake",
      "w_milk",
      "w_cookie",
      "w_melon"
    ]
  },
  {
    n: 3,
    en: "The Nature Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05D8\u05D1\u05E2",
    words: [
      "w_tree",
      "w_wood",
      "w_stone",
      "w_sand",
      "w_dirt",
      "w_grass",
      "w_flower",
      "w_water",
      "w_snow",
      "w_leaves"
    ]
  },
  {
    n: 4,
    en: "The Color Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05E6\u05D1\u05E2\u05D9\u05DD",
    words: [
      "w_red",
      "w_blue",
      "w_green",
      "w_yellow",
      "w_white",
      "w_black",
      "w_orange",
      "w_purple"
    ]
  },
  {
    n: 5,
    en: "The Number Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05DE\u05E1\u05E4\u05E8\u05D9\u05DD",
    words: [
      "w_one",
      "w_two",
      "w_three",
      "w_four",
      "w_five",
      "w_six",
      "w_seven",
      "w_eight",
      "w_nine",
      "w_ten"
    ]
  },
  {
    n: 6,
    en: "The Tool Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05DB\u05DC\u05D9\u05DD",
    words: [
      "w_sword",
      "w_axe",
      "w_pickaxe",
      "w_bow",
      "w_shield",
      "w_bed",
      "w_door",
      "w_boat",
      "w_book",
      "w_bucket"
    ]
  },
  {
    n: 7,
    en: "The Creature Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05D9\u05E6\u05D5\u05E8\u05D9\u05DD",
    words: [
      "w_bee",
      "w_frog",
      "w_fox",
      "w_rabbit",
      "w_turtle",
      "w_panda",
      "w_parrot",
      "w_bat",
      "w_spider",
      "w_zombie"
    ]
  },
  {
    n: 8,
    en: "The Sky and Home Book",
    he: "\u05E1\u05E4\u05E8 \u05D4\u05D1\u05D9\u05EA \u05D5\u05D4\u05E9\u05DE\u05D9\u05D9\u05DD",
    words: [
      "w_house",
      "w_window",
      "w_sun",
      "w_moon",
      "w_star",
      "w_fire",
      "w_cloud",
      "w_rain"
    ]
  }
];

// content/tasks.json
var tasks_default = [
  {
    id: "find_cow",
    chapter: 1,
    kind: "find",
    word: "w_cow",
    count: 1,
    targets: [
      "cow",
      "mooshroom"
    ],
    en: "Find a cow!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E4\u05E8\u05D4!",
    heIpa: "timtse\u0294\u02C8u pa\u0281\u02C8a!"
  },
  {
    id: "find_pig",
    chapter: 1,
    kind: "find",
    word: "w_pig",
    count: 1,
    targets: [
      "pig"
    ],
    en: "Find a pig!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D7\u05D6\u05D9\u05E8!",
    heIpa: "timtse\u0294\u02C8u \u03C7az\u02C8i\u0281!"
  },
  {
    id: "find_sheep",
    chapter: 1,
    kind: "find",
    word: "w_sheep",
    count: 1,
    targets: [
      "sheep"
    ],
    en: "Find a sheep!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05DB\u05D1\u05E9\u05D4!",
    heIpa: "timtse\u0294\u02C8u kivs\u02C8a!"
  },
  {
    id: "find_chicken",
    chapter: 1,
    kind: "find",
    word: "w_chicken",
    count: 1,
    targets: [
      "chicken"
    ],
    en: "Find a chicken!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05EA\u05E8\u05E0\u05D2\u05D5\u05DC\u05EA!",
    heIpa: "timtse\u0294\u02C8u ta\u0281neg\u02C8olet!"
  },
  {
    id: "find_horse",
    chapter: 1,
    kind: "find",
    word: "w_horse",
    count: 1,
    targets: [
      "horse",
      "donkey"
    ],
    en: "Find a horse!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E1\u05D5\u05E1!",
    heIpa: "timtse\u0294\u02C8u s\u02C8us!"
  },
  {
    id: "find_cat",
    chapter: 1,
    kind: "find",
    word: "w_cat",
    count: 1,
    targets: [
      "cat",
      "ocelot"
    ],
    en: "Find a cat!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D7\u05EA\u05D5\u05DC!",
    heIpa: "timtse\u0294\u02C8u \u03C7at\u02C8ul!"
  },
  {
    id: "find_wolf",
    chapter: 1,
    kind: "find",
    word: "w_wolf",
    count: 1,
    targets: [
      "wolf"
    ],
    en: "Find a wolf!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D6\u05D0\u05D1!",
    heIpa: "timtse\u0294\u02C8u ze\u0294\u02C8ev!"
  },
  {
    id: "find_fish",
    chapter: 1,
    kind: "find",
    word: "w_fish",
    count: 1,
    targets: [
      "cod",
      "salmon",
      "tropicalfish"
    ],
    en: "Find a fish!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D3\u05D2!",
    heIpa: "timtse\u0294\u02C8u d\u02C8ag!"
  },
  {
    id: "bring_apple1",
    chapter: 2,
    kind: "collect",
    word: "w_apple",
    count: 1,
    targets: [
      "apple"
    ],
    en: "Bring me an apple.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05EA\u05E4\u05D5\u05D7.",
    heIpa: "tav\u02C8i\u0294u li tap\u02C8ua\u03C7."
  },
  {
    id: "bring_apple2",
    chapter: 2,
    kind: "collect",
    word: "w_apple",
    count: 2,
    targets: [
      "apple"
    ],
    en: "Bring me two apples.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05E0\u05D9 \u05EA\u05E4\u05D5\u05D7\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li \u0283n\u02C8ej tapu\u03C7\u02C8im."
  },
  {
    id: "bring_egg2",
    chapter: 2,
    kind: "collect",
    word: "w_egg",
    count: 2,
    targets: [
      "egg"
    ],
    en: "Bring me two eggs.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05EA\u05D9 \u05D1\u05D9\u05E6\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li \u0283t\u02C8ej bets\u02C8im."
  },
  {
    id: "bring_bread1",
    chapter: 2,
    kind: "collect",
    word: "w_bread",
    count: 1,
    targets: [
      "bread"
    ],
    en: "Bring me bread.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05DC\u05D7\u05DD.",
    heIpa: "tav\u02C8i\u0294u li l\u02C8e\u03C7em."
  },
  {
    id: "bring_carrot2",
    chapter: 2,
    kind: "collect",
    word: "w_carrot",
    count: 2,
    targets: [
      "carrot"
    ],
    en: "Bring me two carrots.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05E0\u05D9 \u05D2\u05D6\u05E8\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li \u0283n\u02C8ej geza\u0281\u02C8im."
  },
  {
    id: "bring_potato3",
    chapter: 2,
    kind: "collect",
    word: "w_potato",
    count: 3,
    targets: [
      "potato",
      "baked_potato"
    ],
    en: "Bring me three potatoes.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05DC\u05D5\u05E9\u05D4 \u05EA\u05E4\u05D5\u05D7\u05D9 \u05D0\u05D3\u05DE\u05D4.",
    heIpa: "tav\u02C8i\u0294u li \u0283lo\u0283\u02C8a tapu\u03C7\u02C8ej \u0294adam\u02C8a."
  },
  {
    id: "bring_cake1",
    chapter: 2,
    kind: "collect",
    word: "w_cake",
    count: 1,
    targets: [
      "cake"
    ],
    en: "Bring me a cake.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E2\u05D5\u05D2\u05D4.",
    heIpa: "tav\u02C8i\u0294u li \u0294ug\u02C8a."
  },
  {
    id: "bring_milk1",
    chapter: 2,
    kind: "collect",
    word: "w_milk",
    count: 1,
    targets: [
      "milk_bucket"
    ],
    en: "Bring me milk.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05D7\u05DC\u05D1.",
    heIpa: "tav\u02C8i\u0294u li \u03C7al\u02C8av."
  },
  {
    id: "bring_cookie2",
    chapter: 2,
    kind: "collect",
    word: "w_cookie",
    count: 2,
    targets: [
      "cookie"
    ],
    en: "Bring me two cookies.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05EA\u05D9 \u05E2\u05D5\u05D2\u05D9\u05D5\u05EA.",
    heIpa: "tav\u02C8i\u0294u li \u0283t\u02C8ej \u0294ugij\u02C8ot."
  },
  {
    id: "bring_melon3",
    chapter: 2,
    kind: "collect",
    word: "w_melon",
    count: 3,
    targets: [
      "melon_slice"
    ],
    en: "Bring me three melon slices.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05DC\u05D5\u05E9 \u05E4\u05E8\u05D5\u05E1\u05D5\u05EA \u05D0\u05D1\u05D8\u05D9\u05D7.",
    heIpa: "tav\u02C8i\u0294u li \u0283al\u02C8o\u0283 p\u0281us\u02C8ot \u0294avat\u02C8ia\u03C7."
  },
  {
    id: "col_wood5",
    chapter: 3,
    kind: "collect",
    word: "w_wood",
    count: 5,
    targets: [
      "*_log",
      "*_planks"
    ],
    en: "Collect five wood blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05D7\u05DE\u05D9\u05E9\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05E2\u05E5.",
    heIpa: "te\u0294esf\u02C8u \u03C7ami\u0283\u02C8a blok\u02C8im \u0283el \u0294\u02C8ets."
  },
  {
    id: "col_stone4",
    chapter: 3,
    kind: "collect",
    word: "w_stone",
    count: 4,
    targets: [
      "cobblestone",
      "stone"
    ],
    en: "Collect four stone blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05D0\u05E8\u05D1\u05E2\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D0\u05D1\u05DF.",
    heIpa: "te\u0294esf\u02C8u \u0294a\u0281ba\u0294\u02C8a blok\u02C8im \u0283el \u0294\u02C8even."
  },
  {
    id: "col_sand5",
    chapter: 3,
    kind: "collect",
    word: "w_sand",
    count: 5,
    targets: [
      "sand",
      "red_sand"
    ],
    en: "Collect five sand blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05D7\u05DE\u05D9\u05E9\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D7\u05D5\u05DC.",
    heIpa: "te\u0294esf\u02C8u \u03C7ami\u0283\u02C8a blok\u02C8im \u0283el \u03C7\u02C8ol."
  },
  {
    id: "col_dirt3",
    chapter: 3,
    kind: "collect",
    word: "w_dirt",
    count: 3,
    targets: [
      "dirt"
    ],
    en: "Collect three dirt blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05E9\u05DC\u05D5\u05E9\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D0\u05D3\u05DE\u05D4.",
    heIpa: "te\u0294esf\u02C8u \u0283lo\u0283\u02C8a blok\u02C8im \u0283el \u0294adam\u02C8a."
  },
  {
    id: "col_flower2",
    chapter: 3,
    kind: "collect",
    word: "w_flower",
    count: 2,
    targets: [
      "poppy",
      "dandelion",
      "cornflower",
      "*_tulip",
      "allium",
      "azure_bluet",
      "oxeye_daisy",
      "blue_orchid",
      "red_flower",
      "yellow_flower"
    ],
    en: "Bring me two flowers.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05E0\u05D9 \u05E4\u05E8\u05D7\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li \u0283n\u02C8ej p\u0281a\u03C7\u02C8im."
  },
  {
    id: "col_leaves4",
    chapter: 3,
    kind: "collect",
    word: "w_leaves",
    count: 4,
    targets: [
      "*_leaves"
    ],
    en: "Collect four leaves blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05D0\u05E8\u05D1\u05E2\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05E2\u05DC\u05D9\u05DD.",
    heIpa: "te\u0294esf\u02C8u \u0294a\u0281ba\u0294\u02C8a blok\u02C8im \u0283el \u0294al\u02C8im."
  },
  {
    id: "col_snow3",
    chapter: 3,
    kind: "collect",
    word: "w_snow",
    count: 3,
    targets: [
      "snowball"
    ],
    en: "Bring me three snowballs.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05DC\u05D5\u05E9\u05D4 \u05DB\u05D3\u05D5\u05E8\u05D9 \u05E9\u05DC\u05D2.",
    heIpa: "tav\u02C8i\u0294u li \u0283lo\u0283\u02C8a kadu\u0281\u02C8ej \u0283\u02C8eleg."
  },
  {
    id: "col_water1",
    chapter: 3,
    kind: "collect",
    word: "w_water",
    count: 1,
    targets: [
      "water_bucket"
    ],
    en: "Bring me a bucket of water.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05D3\u05DC\u05D9 \u05DE\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li dl\u02C8i m\u02C8ajim."
  },
  {
    id: "color_redflower",
    chapter: 4,
    kind: "collect",
    word: "w_red",
    count: 1,
    targets: [
      "poppy",
      "red_flower",
      "red_tulip"
    ],
    en: "Bring me a red flower.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E4\u05E8\u05D7 \u05D0\u05D3\u05D5\u05DD.",
    heIpa: "tav\u02C8i\u0294u li p\u02C8e\u0281a\u03C7 \u0294ad\u02C8om."
  },
  {
    id: "color_yellowflower",
    chapter: 4,
    kind: "collect",
    word: "w_yellow",
    count: 1,
    targets: [
      "dandelion",
      "yellow_flower"
    ],
    en: "Bring me a yellow flower.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E4\u05E8\u05D7 \u05E6\u05D4\u05D5\u05D1.",
    heIpa: "tav\u02C8i\u0294u li p\u02C8e\u0281a\u03C7 tsah\u02C8ov."
  },
  {
    id: "color_bluefl",
    chapter: 4,
    kind: "collect",
    word: "w_blue",
    count: 1,
    targets: [
      "cornflower",
      "blue_orchid"
    ],
    en: "Bring me a blue flower.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E4\u05E8\u05D7 \u05DB\u05D7\u05D5\u05DC.",
    heIpa: "tav\u02C8i\u0294u li p\u02C8e\u0281a\u03C7 ka\u03C7\u02C8ol."
  },
  {
    id: "color_whitewool",
    chapter: 4,
    kind: "collect",
    word: "w_white",
    count: 2,
    targets: [
      "white_wool"
    ],
    en: "Bring me two white wool blocks.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05E0\u05D9 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05E6\u05DE\u05E8 \u05DC\u05D1\u05DF.",
    heIpa: "tav\u02C8i\u0294u li \u0283n\u02C8ej blok\u02C8im \u0283el ts\u02C8eme\u0281 lav\u02C8an."
  },
  {
    id: "color_blackink",
    chapter: 4,
    kind: "collect",
    word: "w_black",
    count: 1,
    targets: [
      "ink_sac",
      "black_dye"
    ],
    en: "Bring me something black: an ink sac!",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05DE\u05E9\u05D4\u05D5 \u05E9\u05D7\u05D5\u05E8: \u05E9\u05E7 \u05D3\u05D9\u05D5!",
    heIpa: "tav\u02C8i\u0294u li m\u02C8a\u0283ehu \u0283a\u03C7\u02C8o\u0281: sak dj\u02C8o!"
  },
  {
    id: "color_greenleaf",
    chapter: 4,
    kind: "collect",
    word: "w_green",
    count: 3,
    targets: [
      "*_leaves",
      "green_dye",
      "cactus"
    ],
    en: "Bring me three green things: leaves or a cactus.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05E9\u05DC\u05D5\u05E9\u05D4 \u05D3\u05D1\u05E8\u05D9\u05DD \u05D9\u05E8\u05D5\u05E7\u05D9\u05DD: \u05E2\u05DC\u05D9\u05DD \u05D0\u05D5 \u05E7\u05E7\u05D8\u05D5\u05E1.",
    heIpa: "tav\u02C8i\u0294u li \u0283lo\u0283\u02C8a dva\u0281\u02C8im je\u0281uk\u02C8im: \u0294al\u02C8im \u0294o k\u02C8aktus."
  },
  {
    id: "color_orangetulip",
    chapter: 4,
    kind: "collect",
    word: "w_orange",
    count: 1,
    targets: [
      "orange_tulip",
      "orange_dye",
      "pumpkin"
    ],
    en: "Bring me something orange: a pumpkin or an orange flower.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05DE\u05E9\u05D4\u05D5 \u05DB\u05EA\u05D5\u05DD: \u05D3\u05DC\u05E2\u05EA \u05D0\u05D5 \u05E4\u05E8\u05D7 \u05DB\u05EA\u05D5\u05DD.",
    heIpa: "tav\u02C8i\u0294u li m\u02C8a\u0283ehu kat\u02C8om: dl\u02C8a\u0294at \u0294o p\u02C8e\u0281a\u03C7 kat\u02C8om."
  },
  {
    id: "num_cows2",
    chapter: 5,
    kind: "find",
    word: "w_two",
    count: 2,
    targets: [
      "cow",
      "mooshroom"
    ],
    en: "Find two cows!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E9\u05EA\u05D9 \u05E4\u05E8\u05D5\u05EA!",
    heIpa: "timtse\u0294\u02C8u \u0283t\u02C8ej pa\u0281\u02C8ot!"
  },
  {
    id: "num_sheep3",
    chapter: 5,
    kind: "find",
    word: "w_three",
    count: 3,
    targets: [
      "sheep"
    ],
    en: "Find three sheep!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E9\u05DC\u05D5\u05E9 \u05DB\u05D1\u05E9\u05D9\u05DD!",
    heIpa: "timtse\u0294\u02C8u \u0283al\u02C8o\u0283 kvas\u02C8im!"
  },
  {
    id: "num_pigs2",
    chapter: 5,
    kind: "find",
    word: "w_two",
    count: 2,
    targets: [
      "pig"
    ],
    en: "Find two pigs!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E9\u05E0\u05D9 \u05D7\u05D6\u05D9\u05E8\u05D9\u05DD!",
    heIpa: "timtse\u0294\u02C8u \u0283n\u02C8ej \u03C7azi\u0281\u02C8im!"
  },
  {
    id: "num_chicken4",
    chapter: 5,
    kind: "find",
    word: "w_four",
    count: 4,
    targets: [
      "chicken"
    ],
    en: "Find four chickens!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D0\u05E8\u05D1\u05E2 \u05EA\u05E8\u05E0\u05D2\u05D5\u05DC\u05D5\u05EA!",
    heIpa: "timtse\u0294\u02C8u \u0294a\u0281b\u02C8a ta\u0281negol\u02C8ot!"
  },
  {
    id: "num_eggs4",
    chapter: 5,
    kind: "collect",
    word: "w_four",
    count: 4,
    targets: [
      "egg"
    ],
    en: "Bring me four eggs.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05D0\u05E8\u05D1\u05E2 \u05D1\u05D9\u05E6\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li \u0294a\u0281b\u02C8a bets\u02C8im."
  },
  {
    id: "num_wood6",
    chapter: 5,
    kind: "collect",
    word: "w_six",
    count: 6,
    targets: [
      "*_log",
      "*_planks"
    ],
    en: "Collect six wood blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05E9\u05D9\u05E9\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05E2\u05E5.",
    heIpa: "te\u0294esf\u02C8u \u0283i\u0283\u02C8a blok\u02C8im \u0283el \u0294\u02C8ets."
  },
  {
    id: "num_stone7",
    chapter: 5,
    kind: "collect",
    word: "w_seven",
    count: 7,
    targets: [
      "cobblestone",
      "stone"
    ],
    en: "Collect seven stone blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05E9\u05D1\u05E2\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D0\u05D1\u05DF.",
    heIpa: "te\u0294esf\u02C8u \u0283iv\u0294\u02C8a blok\u02C8im \u0283el \u0294\u02C8even."
  },
  {
    id: "num_sand8",
    chapter: 5,
    kind: "collect",
    word: "w_eight",
    count: 8,
    targets: [
      "sand",
      "red_sand"
    ],
    en: "Collect eight sand blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05E9\u05DE\u05D5\u05E0\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D7\u05D5\u05DC.",
    heIpa: "te\u0294esf\u02C8u \u0283mon\u02C8a blok\u02C8im \u0283el \u03C7\u02C8ol."
  },
  {
    id: "num_dirt9",
    chapter: 5,
    kind: "collect",
    word: "w_nine",
    count: 9,
    targets: [
      "dirt"
    ],
    en: "Collect nine dirt blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05EA\u05E9\u05E2\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D0\u05D3\u05DE\u05D4.",
    heIpa: "te\u0294esf\u02C8u ti\u0283\u0294\u02C8a blok\u02C8im \u0283el \u0294adam\u02C8a."
  },
  {
    id: "num_wood10",
    chapter: 5,
    kind: "collect",
    word: "w_ten",
    count: 10,
    targets: [
      "*_log",
      "*_planks"
    ],
    en: "Collect ten wood blocks.",
    he: "\u05EA\u05D0\u05E1\u05E4\u05D5 \u05E2\u05E9\u05E8\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05E2\u05E5.",
    heIpa: "te\u0294esf\u02C8u \u0294asa\u0281\u02C8a blok\u02C8im \u0283el \u0294\u02C8ets."
  },
  {
    id: "num_apple5",
    chapter: 5,
    kind: "collect",
    word: "w_five",
    count: 5,
    targets: [
      "apple"
    ],
    en: "Bring me five apples.",
    he: "\u05EA\u05D1\u05D9\u05D0\u05D5 \u05DC\u05D9 \u05D7\u05DE\u05D9\u05E9\u05D4 \u05EA\u05E4\u05D5\u05D7\u05D9\u05DD.",
    heIpa: "tav\u02C8i\u0294u li \u03C7ami\u0283\u02C8a tapu\u03C7\u02C8im."
  },
  {
    id: "make_sword",
    chapter: 6,
    kind: "make",
    word: "w_sword",
    count: 1,
    targets: [
      "*_sword"
    ],
    en: "Make a sword!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05D7\u05E8\u05D1!",
    heIpa: "tivn\u02C8u \u03C7\u02C8e\u0281ev!"
  },
  {
    id: "make_axe",
    chapter: 6,
    kind: "make",
    word: "w_axe",
    count: 1,
    targets: [
      "*_axe"
    ],
    en: "Make an axe!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05D2\u05E8\u05D6\u05DF!",
    heIpa: "tivn\u02C8u ga\u0281z\u02C8en!"
  },
  {
    id: "make_pickaxe",
    chapter: 6,
    kind: "make",
    word: "w_pickaxe",
    count: 1,
    targets: [
      "*_pickaxe"
    ],
    en: "Make a pickaxe!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05DE\u05DB\u05D5\u05E9!",
    heIpa: "tivn\u02C8u ma\u03C7\u02C8o\u0283!"
  },
  {
    id: "make_bow",
    chapter: 6,
    kind: "make",
    word: "w_bow",
    count: 1,
    targets: [
      "bow"
    ],
    en: "Make a bow!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05E7\u05E9\u05EA!",
    heIpa: "tivn\u02C8u k\u02C8e\u0283et!"
  },
  {
    id: "make_shield",
    chapter: 6,
    kind: "make",
    word: "w_shield",
    count: 1,
    targets: [
      "shield"
    ],
    en: "Make a shield!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05DE\u05D2\u05DF!",
    heIpa: "tivn\u02C8u mag\u02C8en!"
  },
  {
    id: "make_bed",
    chapter: 6,
    kind: "make",
    word: "w_bed",
    count: 1,
    targets: [
      "*_bed",
      "bed"
    ],
    en: "Make a bed!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05DE\u05D9\u05D8\u05D4!",
    heIpa: "tivn\u02C8u mit\u02C8a!"
  },
  {
    id: "make_door",
    chapter: 6,
    kind: "make",
    word: "w_door",
    count: 1,
    targets: [
      "*_door",
      "wooden_door"
    ],
    en: "Make a door!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05D3\u05DC\u05EA!",
    heIpa: "tivn\u02C8u d\u02C8elet!"
  },
  {
    id: "make_boat",
    chapter: 6,
    kind: "make",
    word: "w_boat",
    count: 1,
    targets: [
      "*_boat",
      "boat"
    ],
    en: "Make a boat!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05E1\u05D9\u05E8\u05D4!",
    heIpa: "tivn\u02C8u si\u0281\u02C8a!"
  },
  {
    id: "make_book",
    chapter: 6,
    kind: "make",
    word: "w_book",
    count: 1,
    targets: [
      "book"
    ],
    en: "Make a book!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05E1\u05E4\u05E8!",
    heIpa: "tivn\u02C8u s\u02C8efe\u0281!"
  },
  {
    id: "make_bucket",
    chapter: 6,
    kind: "make",
    word: "w_bucket",
    count: 1,
    targets: [
      "bucket",
      "water_bucket",
      "milk_bucket"
    ],
    en: "Make a bucket!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05D3\u05DC\u05D9!",
    heIpa: "tivn\u02C8u dl\u02C8i!"
  },
  {
    id: "find_bee",
    chapter: 7,
    kind: "find",
    word: "w_bee",
    count: 1,
    targets: [
      "bee"
    ],
    en: "Find a bee!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D3\u05D1\u05D5\u05E8\u05D4!",
    heIpa: "timtse\u0294\u02C8u dvo\u0281\u02C8a!"
  },
  {
    id: "find_frog",
    chapter: 7,
    kind: "find",
    word: "w_frog",
    count: 1,
    targets: [
      "frog"
    ],
    en: "Find a frog!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E6\u05E4\u05E8\u05D3\u05E2!",
    heIpa: "timtse\u0294\u02C8u tsfa\u0281d\u02C8ea!"
  },
  {
    id: "find_fox",
    chapter: 7,
    kind: "find",
    word: "w_fox",
    count: 1,
    targets: [
      "fox"
    ],
    en: "Find a fox!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E9\u05D5\u05E2\u05DC!",
    heIpa: "timtse\u0294\u02C8u \u0283u\u0294\u02C8al!"
  },
  {
    id: "find_rabbit",
    chapter: 7,
    kind: "find",
    word: "w_rabbit",
    count: 1,
    targets: [
      "rabbit"
    ],
    en: "Find a rabbit!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D0\u05E8\u05E0\u05D1!",
    heIpa: "timtse\u0294\u02C8u \u0294a\u0281n\u02C8av!"
  },
  {
    id: "find_turtle",
    chapter: 7,
    kind: "find",
    word: "w_turtle",
    count: 1,
    targets: [
      "turtle"
    ],
    en: "Find a turtle!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E6\u05D1!",
    heIpa: "timtse\u0294\u02C8u ts\u02C8av!"
  },
  {
    id: "find_panda",
    chapter: 7,
    kind: "find",
    word: "w_panda",
    count: 1,
    targets: [
      "panda"
    ],
    en: "Find a panda!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E4\u05E0\u05D3\u05D4!",
    heIpa: "timtse\u0294\u02C8u p\u02C8anda!"
  },
  {
    id: "find_parrot",
    chapter: 7,
    kind: "find",
    word: "w_parrot",
    count: 1,
    targets: [
      "parrot"
    ],
    en: "Find a parrot!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05EA\u05D5\u05DB\u05D9!",
    heIpa: "timtse\u0294\u02C8u tuk\u02C8i!"
  },
  {
    id: "find_bat",
    chapter: 7,
    kind: "find",
    word: "w_bat",
    count: 1,
    targets: [
      "bat"
    ],
    en: "Find a bat!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E2\u05D8\u05DC\u05E3!",
    heIpa: "timtse\u0294\u02C8u \u0294atal\u02C8ef!"
  },
  {
    id: "find_spider",
    chapter: 7,
    kind: "find",
    word: "w_spider",
    count: 1,
    targets: [
      "spider",
      "cave_spider"
    ],
    en: "Find a spider!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05E2\u05DB\u05D1\u05D9\u05E9!",
    heIpa: "timtse\u0294\u02C8u \u0294akav\u02C8i\u0283!"
  },
  {
    id: "find_zombie",
    chapter: 7,
    kind: "find",
    word: "w_zombie",
    count: 1,
    targets: [
      "zombie",
      "husk",
      "zombie_villager",
      "zombie_villager_v2",
      "drowned"
    ],
    en: "Find a zombie!",
    he: "\u05EA\u05DE\u05E6\u05D0\u05D5 \u05D6\u05D5\u05DE\u05D1\u05D9!",
    heIpa: "timtse\u0294\u02C8u z\u02C8ombi!"
  },
  {
    id: "home_glass",
    chapter: 8,
    kind: "collect",
    word: "w_window",
    count: 4,
    targets: [
      "glass",
      "glass_pane"
    ],
    en: "Make four glass blocks for a window.",
    he: "\u05EA\u05DB\u05D9\u05E0\u05D5 \u05D0\u05E8\u05D1\u05E2\u05D4 \u05D1\u05DC\u05D5\u05E7\u05D9\u05DD \u05E9\u05DC \u05D6\u05DB\u05D5\u05DB\u05D9\u05EA \u05DC\u05D7\u05DC\u05D5\u05DF.",
    heIpa: "ta\u03C7in\u02C8u \u0294a\u0281ba\u0294\u02C8a blok\u02C8im \u0283el z\u03C7u\u03C7\u02C8it le\u03C7al\u02C8on."
  },
  {
    id: "home_campfire",
    chapter: 8,
    kind: "make",
    word: "w_fire",
    count: 1,
    targets: [
      "campfire"
    ],
    en: "Make a campfire!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05DE\u05D3\u05D5\u05E8\u05D4!",
    heIpa: "tivn\u02C8u medu\u0281\u02C8a!"
  },
  {
    id: "home_torch",
    chapter: 8,
    kind: "collect",
    word: "w_fire",
    count: 5,
    targets: [
      "torch"
    ],
    en: "Make five torches for the night.",
    he: "\u05EA\u05DB\u05D9\u05E0\u05D5 \u05D7\u05DE\u05D9\u05E9\u05D4 \u05DC\u05E4\u05D9\u05D3\u05D9\u05DD \u05DC\u05DC\u05D9\u05DC\u05D4.",
    heIpa: "ta\u03C7in\u02C8u \u03C7ami\u0283\u02C8a lapid\u02C8im lal\u02C8ajla."
  },
  {
    id: "home_doorbed",
    chapter: 8,
    kind: "make",
    word: "w_house",
    count: 1,
    targets: [
      "*_door",
      "wooden_door"
    ],
    en: "Build a house with a door!",
    he: "\u05EA\u05D1\u05E0\u05D5 \u05D1\u05D9\u05EA \u05E2\u05DD \u05D3\u05DC\u05EA!",
    heIpa: "tivn\u02C8u b\u02C8ajit \u0294im d\u02C8elet!"
  }
];

// content/lines.json
var lines_default = [
  {
    key: "welcome_first",
    en: "Hi! I am Tiko, the owl. Let's play and learn English!",
    he: "\u05E9\u05DC\u05D5\u05DD! \u05D0\u05E0\u05D9 \u05D8\u05D9\u05E7\u05D5, \u05D4\u05D9\u05E0\u05E9\u05D5\u05E3. \u05D1\u05D5\u05D0\u05D5 \u05E0\u05E9\u05D7\u05E7 \u05D5\u05E0\u05DC\u05DE\u05D3 \u05D0\u05E0\u05D2\u05DC\u05D9\u05EA!",
    heIpa: "\u0283al\u02C8om! \u0294an\u02C8i t\u02C8iko, hajan\u0283\u02C8uf. b\u02C8o\u0294u nesa\u03C7\u02C8ek venilm\u02C8ad \u0294angl\u02C8it!"
  },
  {
    key: "welcome_back",
    en: "Welcome back! I missed you!",
    he: "\u05D0\u05D9\u05D6\u05D4 \u05DB\u05D9\u05E3 \u05E9\u05D7\u05D6\u05E8\u05EA\u05DD! \u05D4\u05EA\u05D2\u05E2\u05D2\u05E2\u05EA\u05D9!",
    heIpa: "\u0294\u02C8eze k\u02C8ef \u0283e\u03C7aza\u0281t\u02C8em! hitga\u0294ag\u02C8ati!"
  },
  {
    key: "got_book",
    en: "This is the Word Book. Use it to play with me!",
    he: "\u05D6\u05D4 \u05E1\u05E4\u05E8 \u05D4\u05DE\u05D9\u05DC\u05D9\u05DD. \u05DC\u05D7\u05E6\u05D5 \u05E2\u05DC\u05D9\u05D5 \u05DB\u05D3\u05D9 \u05DC\u05E9\u05D7\u05E7 \u05D0\u05D9\u05EA\u05D9!",
    heIpa: "ze s\u02C8efe\u0281 hamil\u02C8im. lits\u02C8u \u0294al\u02C8av k\u02C8edej lesa\u03C7\u02C8ek \u0294it\u02C8i!"
  },
  {
    key: "menu",
    en: "What shall we do?",
    he: "\u05DE\u05D4 \u05E0\u05E2\u05E9\u05D4?",
    heIpa: "ma na\u0294as\u02C8e?"
  },
  {
    key: "who_plays",
    en: "Who is playing?",
    he: "\u05DE\u05D9 \u05DE\u05E9\u05D7\u05E7?",
    heIpa: "mi mesa\u03C7\u02C8ek?"
  },
  {
    key: "listen_intro",
    en: "Listen, and tap the right picture!",
    he: "\u05EA\u05E7\u05E9\u05D9\u05D1\u05D5, \u05D5\u05DC\u05D7\u05E6\u05D5 \u05E2\u05DC \u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05D4\u05E0\u05DB\u05D5\u05E0\u05D4!",
    heIpa: "tak\u0283\u02C8ivu, velits\u02C8u \u0294al hatmun\u02C8a han\u03C7on\u02C8a!"
  },
  {
    key: "read_intro",
    en: "Read the word, and tap the right picture!",
    he: "\u05EA\u05E7\u05E8\u05D0\u05D5 \u05D0\u05EA \u05D4\u05DE\u05D9\u05DC\u05D4, \u05D5\u05DC\u05D7\u05E6\u05D5 \u05E2\u05DC \u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05D4\u05E0\u05DB\u05D5\u05E0\u05D4!",
    heIpa: "tik\u0281e\u0294\u02C8u \u0294et hamil\u02C8a, velits\u02C8u \u0294al hatmun\u02C8a han\u03C7on\u02C8a!"
  },
  {
    key: "spell_intro",
    en: "Which word is spelled right?",
    he: "\u05D0\u05D9\u05D6\u05D5 \u05DE\u05D9\u05DC\u05D4 \u05DB\u05EA\u05D5\u05D1\u05D4 \u05E0\u05DB\u05D5\u05DF?",
    heIpa: "\u0294\u02C8ezo mil\u02C8a ktuv\u02C8a na\u03C7\u02C8on?"
  },
  {
    key: "type_intro",
    en: "Listen, and type the word!",
    he: "\u05EA\u05E7\u05E9\u05D9\u05D1\u05D5, \u05D5\u05EA\u05DB\u05EA\u05D1\u05D5 \u05D0\u05EA \u05D4\u05DE\u05D9\u05DC\u05D4!",
    heIpa: "tak\u0283\u02C8ivu, veti\u03C7tev\u02C8u \u0294et hamil\u02C8a!"
  },
  {
    key: "try_again",
    en: "Oops! Try again!",
    he: "\u05D0\u05D5\u05E4\u05E1! \u05E0\u05E1\u05D5 \u05E9\u05D5\u05D1!",
    heIpa: "\u0294\u02C8ups! n\u02C8asu \u0283\u02C8uv!"
  },
  {
    key: "this_is",
    en: "This one!",
    he: "\u05D6\u05D0\u05EA \u05D4\u05EA\u05E9\u05D5\u05D1\u05D4!",
    heIpa: "zot hat\u0283uv\u02C8a!"
  },
  {
    key: "praise_he",
    en: "Great job!",
    he: "\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!",
    heIpa: "kol hakav\u02C8od!"
  },
  {
    key: "praise0",
    en: "Great job!",
    he: null,
    heIpa: null
  },
  {
    key: "praise1",
    en: "Super!",
    he: null,
    heIpa: null
  },
  {
    key: "praise2",
    en: "Yes! Well done!",
    he: null,
    heIpa: null
  },
  {
    key: "praise3",
    en: "Awesome!",
    he: null,
    heIpa: null
  },
  {
    key: "praise4",
    en: "You did it!",
    he: null,
    heIpa: null
  },
  {
    key: "praise5",
    en: "Wow! Perfect!",
    he: null,
    heIpa: null
  },
  {
    key: "new_word",
    en: "New word!",
    he: "\u05DE\u05D9\u05DC\u05D4 \u05D7\u05D3\u05E9\u05D4!",
    heIpa: "mil\u02C8a \u03C7ada\u0283\u02C8a!"
  },
  {
    key: "hush_appeared",
    en: "Look! A grey Hush block appeared! Let's find it!",
    he: "\u05EA\u05E8\u05D0\u05D5! \u05D1\u05DC\u05D5\u05E7 \u05D0\u05E4\u05D5\u05E8 \u05E9\u05DC \u05D4\u05E2\u05E8\u05E4\u05DC \u05D4\u05D5\u05E4\u05D9\u05E2! \u05D1\u05D5\u05D0\u05D5 \u05E0\u05DE\u05E6\u05D0 \u05D0\u05D5\u05EA\u05D5!",
    heIpa: "ti\u0281\u0294\u02C8u! blok \u0294af\u02C8o\u0281 \u0283el ha\u0294a\u0281\u02C8afel hof\u02C8ia! b\u02C8o\u0294u nimts\u02C8a \u0294ot\u02C8o!"
  },
  {
    key: "hush_intro",
    en: "Answer my questions, and the Hush will go away!",
    he: "\u05EA\u05E2\u05E0\u05D5 \u05E2\u05DC \u05D4\u05E9\u05D0\u05DC\u05D5\u05EA, \u05D5\u05D4\u05E2\u05E8\u05E4\u05DC \u05D9\u05D9\u05E2\u05DC\u05DD!",
    heIpa: "ta\u0294an\u02C8u \u0294al ha\u0283e\u0294el\u02C8ot, veha\u0294a\u0281\u02C8afel je\u0294al\u02C8em!"
  },
  {
    key: "hush_cleared",
    en: "The Hush is gone! Here is the treasure!",
    he: "\u05D4\u05E2\u05E8\u05E4\u05DC \u05E0\u05E2\u05DC\u05DD! \u05D4\u05E0\u05D4 \u05D4\u05D0\u05D5\u05E6\u05E8!",
    heIpa: "ha\u0294a\u0281\u02C8afel ne\u0294el\u02C8am! hin\u02C8e ha\u0294ots\u02C8a\u0281!"
  },
  {
    key: "tasks_intro",
    en: "Here are my tasks for today!",
    he: "\u05D4\u05E0\u05D4 \u05D4\u05DE\u05E9\u05D9\u05DE\u05D5\u05EA \u05E9\u05DC\u05D9 \u05DC\u05D4\u05D9\u05D5\u05DD!",
    heIpa: "hin\u02C8e hamesim\u02C8ot \u0283el\u02C8i lehaj\u02C8om!"
  },
  {
    key: "task_done",
    en: "You did it! Here is your reward!",
    he: "\u05D9\u05E9! \u05D4\u05E0\u05D4 \u05D4\u05E4\u05E8\u05E1!",
    heIpa: "j\u02C8e\u0283! hin\u02C8e hap\u0281\u02C8as!"
  },
  {
    key: "tasks_all_done",
    en: "All tasks are done! Come back tomorrow for new tasks!",
    he: "\u05DB\u05DC \u05D4\u05DE\u05E9\u05D9\u05DE\u05D5\u05EA \u05D4\u05D5\u05E9\u05DC\u05DE\u05D5! \u05DE\u05D7\u05E8 \u05D9\u05D4\u05D9\u05D5 \u05DE\u05E9\u05D9\u05DE\u05D5\u05EA \u05D7\u05D3\u05E9\u05D5\u05EA!",
    heIpa: "kol hamesim\u02C8ot hu\u0283lem\u02C8u! ma\u03C7\u02C8a\u0281 jihj\u02C8u mesim\u02C8ot \u03C7ada\u0283\u02C8ot!"
  },
  {
    key: "task_new",
    en: "Here is a new task!",
    he: "\u05D4\u05E0\u05D4 \u05DE\u05E9\u05D9\u05DE\u05D4 \u05D7\u05D3\u05E9\u05D4!",
    heIpa: "hin\u02C8e mesim\u02C8a \u03C7ada\u0283\u02C8a!"
  },
  {
    key: "level_up",
    en: "Level up!",
    he: "\u05E2\u05DC\u05D9\u05EA\u05DD \u05E8\u05DE\u05D4!",
    heIpa: "\u0294alit\u02C8em \u0281am\u02C8a!"
  },
  {
    key: "chapter_story",
    en: "The Hush stole the words from my library. Let's bring them back!",
    he: "\u05D4\u05E2\u05E8\u05E4\u05DC \u05D2\u05E0\u05D1 \u05D0\u05EA \u05D4\u05DE\u05D9\u05DC\u05D9\u05DD \u05DE\u05D4\u05E1\u05E4\u05E8\u05D9\u05D9\u05D4 \u05E9\u05DC\u05D9. \u05D1\u05D5\u05D0\u05D5 \u05E0\u05D7\u05D6\u05D9\u05E8 \u05D0\u05D5\u05EA\u05DF!",
    heIpa: "ha\u0294a\u0281\u02C8afel gan\u02C8av \u0294et hamil\u02C8im mehasif\u0281ij\u02C8a \u0283el\u02C8i. b\u02C8o\u0294u na\u03C7z\u02C8i\u0281 \u0294ot\u02C8an!"
  },
  {
    key: "chapter_done",
    en: "You finished the book! A new book is open!",
    he: "\u05E1\u05D9\u05D9\u05DE\u05EA\u05DD \u05D0\u05EA \u05D4\u05E1\u05E4\u05E8! \u05E1\u05E4\u05E8 \u05D7\u05D3\u05E9 \u05E0\u05E4\u05EA\u05D7!",
    heIpa: "sijamt\u02C8em \u0294et has\u02C8efe\u0281! s\u02C8efe\u0281 \u03C7ad\u02C8a\u0283 nift\u02C8a\u03C7!"
  },
  {
    key: "chapter_progress",
    en: "Practice every day to finish the book!",
    he: "\u05EA\u05EA\u05D0\u05DE\u05E0\u05D5 \u05DB\u05DC \u05D9\u05D5\u05DD \u05DB\u05D3\u05D9 \u05DC\u05E1\u05D9\u05D9\u05DD \u05D0\u05EA \u05D4\u05E1\u05E4\u05E8!",
    heIpa: "tit\u0294amn\u02C8u kol j\u02C8om k\u02C8edej lesaj\u02C8em \u0294et has\u02C8efe\u0281!"
  },
  {
    key: "weekly",
    en: "You played four days this week! Here is a big treasure!",
    he: "\u05E9\u05D9\u05D7\u05E7\u05EA\u05DD \u05D0\u05E8\u05D1\u05E2\u05D4 \u05D9\u05DE\u05D9\u05DD \u05D4\u05E9\u05D1\u05D5\u05E2! \u05D4\u05E0\u05D4 \u05D0\u05D5\u05E6\u05E8 \u05D2\u05D3\u05D5\u05DC!",
    heIpa: "si\u03C7akt\u02C8em \u0294a\u0281ba\u0294\u02C8a jam\u02C8im ha\u0283av\u02C8ua! hin\u02C8e \u0294ots\u02C8a\u0281 gad\u02C8ol!"
  },
  {
    key: "cards_intro",
    en: "These are your word cards. Tap a card to hear it!",
    he: "\u05D0\u05DC\u05D4 \u05E7\u05DC\u05E4\u05D9 \u05D4\u05DE\u05D9\u05DC\u05D9\u05DD. \u05DC\u05D7\u05E6\u05D5 \u05E2\u05DC \u05E7\u05DC\u05E3 \u05DB\u05D3\u05D9 \u05DC\u05E9\u05DE\u05D5\u05E2!",
    heIpa: "\u0294\u02C8ele klaf\u02C8ej hamil\u02C8im. lits\u02C8u \u0294al kl\u02C8af k\u02C8edej li\u0283m\u02C8oa!"
  },
  {
    key: "practice_done",
    en: "Great practice! Here is your reward!",
    he: "\u05EA\u05E8\u05D2\u05D5\u05DC \u05DE\u05E2\u05D5\u05DC\u05D4! \u05D4\u05E0\u05D4 \u05D4\u05E4\u05E8\u05E1!",
    heIpa: "ti\u0281g\u02C8ul me\u0294ul\u02C8e! hin\u02C8e hap\u0281\u02C8as!"
  },
  {
    key: "practice_tired",
    en: "Let's go play! Come back later for more treasure.",
    he: "\u05D1\u05D5\u05D0\u05D5 \u05E0\u05DC\u05DA \u05DC\u05E9\u05D7\u05E7! \u05EA\u05D7\u05D6\u05E8\u05D5 \u05D0\u05D7\u05E8 \u05DB\u05DA \u05DC\u05E2\u05D5\u05D3 \u05D0\u05D5\u05E6\u05E8\u05D5\u05EA.",
    heIpa: "b\u02C8o\u0294u nel\u02C8e\u03C7 lesa\u03C7\u02C8ek! ta\u03C7ze\u0281\u02C8u \u0294a\u03C7\u02C8a\u0281 k\u02C8a\u03C7 le\u0294\u02C8od \u0294otsa\u0281\u02C8ot."
  },
  {
    key: "goodnight",
    en: "It's late! Time to rest. See you tomorrow!",
    he: "\u05DB\u05D1\u05E8 \u05DE\u05D0\u05D5\u05D7\u05E8! \u05D4\u05D2\u05D9\u05E2 \u05D4\u05D6\u05DE\u05DF \u05DC\u05E0\u05D5\u05D7. \u05E0\u05EA\u05E8\u05D0\u05D4 \u05DE\u05D7\u05E8!",
    heIpa: "kva\u0281 me\u0294u\u03C7\u02C8a\u0281! hig\u02C8ia hazm\u02C8an lan\u02C8ua\u03C7. nit\u0281a\u0294\u02C8e ma\u03C7\u02C8a\u0281!"
  },
  {
    key: "listen_again",
    en: "Listen again!",
    he: null,
    heIpa: null
  },
  {
    key: "which_picture",
    en: "Which picture is it?",
    he: null,
    heIpa: null
  },
  {
    key: "what_is_this",
    en: "What is this?",
    he: null,
    heIpa: null
  },
  {
    key: "chapter1",
    en: "Book one: The Animal Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05D7\u05D9\u05D5\u05EA",
    heIpa: "s\u02C8efe\u0281 \u0294e\u03C7\u02C8ad: s\u02C8efe\u0281 ha\u03C7aj\u02C8ot!"
  },
  {
    key: "chapter2",
    en: "Book two: The Food Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05D0\u05D5\u05DB\u05DC",
    heIpa: "s\u02C8efe\u0281 \u0283t\u02C8ajim: s\u02C8efe\u0281 ha\u0294o\u03C7\u02C8el!"
  },
  {
    key: "chapter3",
    en: "Book three: The Nature Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05D8\u05D1\u05E2",
    heIpa: "s\u02C8efe\u0281 \u0283al\u02C8o\u0283: s\u02C8efe\u0281 hat\u02C8eva\u0294!"
  },
  {
    key: "chapter4",
    en: "Book four: The Color Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05E6\u05D1\u05E2\u05D9\u05DD",
    heIpa: "s\u02C8efe\u0281 \u0294a\u0281b\u02C8a: s\u02C8efe\u0281 hatsva\u0294\u02C8im!"
  },
  {
    key: "chapter5",
    en: "Book five: The Number Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05DE\u05E1\u05E4\u05E8\u05D9\u05DD",
    heIpa: "s\u02C8efe\u0281 \u03C7am\u02C8e\u0283: s\u02C8efe\u0281 hamispar\u02C8im!"
  },
  {
    key: "chapter6",
    en: "Book six: The Tool Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05DB\u05DC\u05D9\u05DD",
    heIpa: "s\u02C8efe\u0281 \u0283\u02C8e\u0283: s\u02C8efe\u0281 hakel\u02C8im!"
  },
  {
    key: "chapter7",
    en: "Book seven: The Creature Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05D9\u05E6\u05D5\u05E8\u05D9\u05DD",
    heIpa: "s\u02C8efe\u0281 \u0283\u02C8eva: s\u02C8efe\u0281 hajetsu\u0281\u02C8im!"
  },
  {
    key: "chapter8",
    en: "Book eight: The Sky and Home Book!",
    he: "\u05E1\u05E4\u05E8 \u05E1\u05E4\u05E8 \u05D4\u05D1\u05D9\u05EA \u05D5\u05D4\u05E9\u05DE\u05D9\u05D9\u05DD",
    heIpa: "s\u02C8efe\u0281 \u0283m\u02C8one: s\u02C8efe\u0281 hab\u02C8ajit veha\u0283am\u02C8ajim!"
  }
];

// content/audio.json
var audio_default = {
  "wc.en.cow": 1.15,
  "wc.he.cow": 0.5,
  "wc.en.pig": 1.07,
  "wc.he.pig": 0.82,
  "wc.en.sheep": 1.37,
  "wc.he.sheep": 0.56,
  "wc.en.chicken": 1.27,
  "wc.he.chicken": 1.05,
  "wc.en.horse": 1.12,
  "wc.he.horse": 0.49,
  "wc.en.cat": 1.14,
  "wc.he.cat": 0.91,
  "wc.en.wolf": 1.22,
  "wc.he.wolf": 0.56,
  "wc.en.fish": 1.3,
  "wc.he.fish": 0.5,
  "wc.en.apple": 1.25,
  "wc.he.apple": 0.78,
  "wc.en.bread": 1.21,
  "wc.he.bread": 0.63,
  "wc.en.egg": 0.98,
  "wc.he.egg": 0.56,
  "wc.en.carrot": 1.16,
  "wc.he.carrot": 0.57,
  "wc.en.potato": 1.39,
  "wc.he.potato": 0.98,
  "wc.en.cake": 1.06,
  "wc.he.cake": 0.57,
  "wc.en.milk": 1.14,
  "wc.he.milk": 0.65,
  "wc.en.cookie": 1.25,
  "wc.he.cookie": 0.69,
  "wc.en.melon": 1.33,
  "wc.he.melon": 1.06,
  "wc.en.tree": 1.25,
  "wc.he.tree": 0.41,
  "wc.en.wood": 1.14,
  "wc.he.wood": 0.36,
  "wc.en.stone": 1.43,
  "wc.he.stone": 0.64,
  "wc.en.sand": 1.43,
  "wc.he.sand": 0.61,
  "wc.en.dirt": 1.15,
  "wc.he.dirt": 0.78,
  "wc.en.grass": 1.37,
  "wc.he.grass": 0.65,
  "wc.en.flower": 1.28,
  "wc.he.flower": 0.39,
  "wc.en.water": 1.29,
  "wc.he.water": 0.65,
  "wc.en.snow": 1.47,
  "wc.he.snow": 0.61,
  "wc.en.leaves": 1.37,
  "wc.he.leaves": 0.8,
  "wc.en.red": 1.15,
  "wc.he.red": 0.56,
  "wc.en.blue": 1.07,
  "wc.he.blue": 0.79,
  "wc.en.green": 1.33,
  "wc.he.green": 0.61,
  "wc.en.yellow": 1.27,
  "wc.he.yellow": 0.6,
  "wc.en.white": 1.15,
  "wc.he.white": 0.74,
  "wc.en.black": 1.07,
  "wc.he.black": 0.57,
  "wc.en.orange": 1.33,
  "wc.he.orange": 0.63,
  "wc.en.purple": 1.21,
  "wc.he.purple": 0.62,
  "wc.en.one": 1.07,
  "wc.he.one": 0.57,
  "wc.en.two": 1.15,
  "wc.he.two": 0.75,
  "wc.en.three": 1.39,
  "wc.he.three": 0.71,
  "wc.en.four": 1.21,
  "wc.he.four": 0.53,
  "wc.en.five": 1.27,
  "wc.he.five": 0.65,
  "wc.en.six": 1.46,
  "wc.he.six": 0.47,
  "wc.en.seven": 1.37,
  "wc.he.seven": 0.67,
  "wc.en.eight": 1.05,
  "wc.he.eight": 0.64,
  "wc.en.nine": 1.29,
  "wc.he.nine": 0.53,
  "wc.en.ten": 1.13,
  "wc.he.ten": 0.49,
  "wc.en.sword": 1.4,
  "wc.he.sword": 0.5,
  "wc.en.axe": 1.15,
  "wc.he.axe": 0.72,
  "wc.en.pickaxe": 1.33,
  "wc.he.pickaxe": 0.82,
  "wc.en.bow": 1.08,
  "wc.he.bow": 0.49,
  "wc.en.shield": 1.35,
  "wc.he.shield": 0.69,
  "wc.en.bed": 1.15,
  "wc.he.bed": 0.72,
  "wc.en.door": 1.25,
  "wc.he.door": 0.77,
  "wc.en.boat": 1.12,
  "wc.he.boat": 0.63,
  "wc.en.book": 1.05,
  "wc.he.book": 0.49,
  "wc.en.bucket": 1.19,
  "wc.he.bucket": 0.68,
  "wc.en.bee": 1.19,
  "wc.he.bee": 0.5,
  "wc.en.frog": 1.19,
  "wc.he.frog": 0.65,
  "wc.en.fox": 1.3,
  "wc.he.fox": 0.67,
  "wc.en.rabbit": 1.35,
  "wc.he.rabbit": 0.77,
  "wc.en.turtle": 1.19,
  "wc.he.turtle": 0.42,
  "wc.en.panda": 1.36,
  "wc.he.panda": 0.51,
  "wc.en.parrot": 1.18,
  "wc.he.parrot": 0.74,
  "wc.en.bat": 1.13,
  "wc.he.bat": 0.86,
  "wc.en.spider": 1.5,
  "wc.he.spider": 0.87,
  "wc.en.zombie": 1.48,
  "wc.he.zombie": 0.61,
  "wc.en.house": 1.21,
  "wc.he.house": 0.5,
  "wc.en.window": 1.27,
  "wc.he.window": 0.56,
  "wc.en.sun": 1.3,
  "wc.he.sun": 0.72,
  "wc.en.moon": 1.34,
  "wc.he.moon": 0.71,
  "wc.en.star": 1.48,
  "wc.he.star": 0.64,
  "wc.en.fire": 1.32,
  "wc.he.fire": 0.35,
  "wc.en.cloud": 1.18,
  "wc.he.cloud": 0.51,
  "wc.en.rain": 1.26,
  "wc.he.rain": 0.54,
  "wc.l.welcome_first.en": 6.1,
  "wc.l.welcome_first.he": 4.6,
  "wc.l.welcome_back.en": 3.23,
  "wc.l.welcome_back.he": 2.59,
  "wc.l.got_book.en": 4.3,
  "wc.l.got_book.he": 3.4,
  "wc.l.menu.en": 1.94,
  "wc.l.menu.he": 0.74,
  "wc.l.who_plays.en": 1.72,
  "wc.l.who_plays.he": 0.84,
  "wc.l.listen_intro.en": 3.05,
  "wc.l.listen_intro.he": 2.58,
  "wc.l.read_intro.en": 3.29,
  "wc.l.read_intro.he": 2.89,
  "wc.l.spell_intro.en": 2.42,
  "wc.l.spell_intro.he": 1.33,
  "wc.l.type_intro.en": 2.65,
  "wc.l.type_intro.he": 2.36,
  "wc.l.try_again.en": 2.98,
  "wc.l.try_again.he": 1.66,
  "wc.l.this_is.en": 1.39,
  "wc.l.this_is.he": 0.97,
  "wc.l.praise_he.en": 1.61,
  "wc.l.praise_he.he": 0.96,
  "wc.l.praise0.en": 1.61,
  "wc.l.praise1.en": 1.47,
  "wc.l.praise2.en": 2.76,
  "wc.l.praise3.en": 1.33,
  "wc.l.praise4.en": 1.36,
  "wc.l.praise5.en": 2.36,
  "wc.l.new_word.en": 1.59,
  "wc.l.new_word.he": 1.07,
  "wc.l.hush_appeared.en": 5.6,
  "wc.l.hush_appeared.he": 3.53,
  "wc.l.hush_intro.en": 3.85,
  "wc.l.hush_intro.he": 2.37,
  "wc.l.hush_cleared.en": 3.86,
  "wc.l.hush_cleared.he": 2.4,
  "wc.l.tasks_intro.en": 2.7,
  "wc.l.tasks_intro.he": 1.68,
  "wc.l.task_done.en": 3.44,
  "wc.l.task_done.he": 1.58,
  "wc.l.tasks_all_done.en": 5.3,
  "wc.l.tasks_all_done.he": 3.56,
  "wc.l.task_new.en": 2.05,
  "wc.l.task_new.he": 1.33,
  "wc.l.level_up.en": 1.48,
  "wc.l.level_up.he": 0.99,
  "wc.l.chapter_story.en": 5.7,
  "wc.l.chapter_story.he": 3.45,
  "wc.l.chapter_done.en": 4,
  "wc.l.chapter_done.he": 2.7,
  "wc.l.chapter_progress.en": 3,
  "wc.l.chapter_progress.he": 2.42,
  "wc.l.weekly.en": 4.8,
  "wc.l.weekly.he": 3.48,
  "wc.l.cards_intro.en": 4.6,
  "wc.l.cards_intro.he": 3.42,
  "wc.l.practice_done.en": 3.86,
  "wc.l.practice_done.he": 2.02,
  "wc.l.practice_tired.en": 4.7,
  "wc.l.practice_tired.he": 3.32,
  "wc.l.goodnight.en": 5,
  "wc.l.goodnight.he": 3.72,
  "wc.l.listen_again.en": 1.72,
  "wc.l.which_picture.en": 2.07,
  "wc.l.what_is_this.en": 1.77,
  "wc.l.chapter1.en": 2.78,
  "wc.l.chapter1.he": 1.98,
  "wc.l.chapter2.en": 2.78,
  "wc.l.chapter2.he": 1.95,
  "wc.l.chapter3.en": 2.77,
  "wc.l.chapter3.he": 2.02,
  "wc.l.chapter4.en": 2.63,
  "wc.l.chapter4.he": 1.68,
  "wc.l.chapter5.en": 2.73,
  "wc.l.chapter5.he": 2.22,
  "wc.l.chapter6.en": 2.71,
  "wc.l.chapter6.he": 1.66,
  "wc.l.chapter7.en": 2.8,
  "wc.l.chapter7.he": 2.15,
  "wc.l.chapter8.en": 3.36,
  "wc.l.chapter8.he": 2.53,
  "wc.t.find_cow.en": 1.76,
  "wc.t.find_cow.he": 1.07,
  "wc.t.find_pig.en": 1.83,
  "wc.t.find_pig.he": 1.27,
  "wc.t.find_sheep.en": 1.82,
  "wc.t.find_sheep.he": 1.25,
  "wc.t.find_chicken.en": 1.92,
  "wc.t.find_chicken.he": 1.48,
  "wc.t.find_horse.en": 1.94,
  "wc.t.find_horse.he": 1.19,
  "wc.t.find_cat.en": 1.83,
  "wc.t.find_cat.he": 1.4,
  "wc.t.find_wolf.en": 1.92,
  "wc.t.find_wolf.he": 1.41,
  "wc.t.find_fish.en": 1.84,
  "wc.t.find_fish.he": 1.08,
  "wc.t.bring_apple1.en": 2.08,
  "wc.t.bring_apple1.he": 1.28,
  "wc.t.bring_apple2.en": 2.47,
  "wc.t.bring_apple2.he": 1.42,
  "wc.t.bring_egg2.en": 2.28,
  "wc.t.bring_egg2.he": 1.3,
  "wc.t.bring_bread1.en": 1.97,
  "wc.t.bring_bread1.he": 1.14,
  "wc.t.bring_carrot2.en": 2.38,
  "wc.t.bring_carrot2.he": 1.21,
  "wc.t.bring_potato3.en": 2.63,
  "wc.t.bring_potato3.he": 1.98,
  "wc.t.bring_cake1.en": 2.04,
  "wc.t.bring_cake1.he": 1.08,
  "wc.t.bring_milk1.en": 1.93,
  "wc.t.bring_milk1.he": 0.91,
  "wc.t.bring_cookie2.en": 2.37,
  "wc.t.bring_cookie2.he": 1.37,
  "wc.t.bring_melon3.en": 3,
  "wc.t.bring_melon3.he": 2,
  "wc.t.col_wood5.en": 2.63,
  "wc.t.col_wood5.he": 1.9,
  "wc.t.col_stone4.en": 2.74,
  "wc.t.col_stone4.he": 2.09,
  "wc.t.col_sand5.en": 2.89,
  "wc.t.col_sand5.he": 1.8,
  "wc.t.col_dirt3.en": 2.53,
  "wc.t.col_dirt3.he": 1.95,
  "wc.t.col_flower2.en": 2.49,
  "wc.t.col_flower2.he": 1.37,
  "wc.t.col_leaves4.en": 2.71,
  "wc.t.col_leaves4.he": 2.06,
  "wc.t.col_snow3.en": 2.7,
  "wc.t.col_snow3.he": 1.88,
  "wc.t.col_water1.en": 2.59,
  "wc.t.col_water1.he": 1.3,
  "wc.t.color_redflower.en": 2.5,
  "wc.t.color_redflower.he": 1.33,
  "wc.t.color_yellowflower.en": 2.44,
  "wc.t.color_yellowflower.he": 1.55,
  "wc.t.color_bluefl.en": 2.34,
  "wc.t.color_bluefl.he": 1.73,
  "wc.t.color_whitewool.en": 2.96,
  "wc.t.color_whitewool.he": 2.01,
  "wc.t.color_blackink.en": 3.63,
  "wc.t.color_blackink.he": 2.65,
  "wc.t.color_greenleaf.en": 4.7,
  "wc.t.color_greenleaf.he": 3.14,
  "wc.t.color_orangetulip.en": 5.1,
  "wc.t.color_orangetulip.he": 2.74,
  "wc.t.num_cows2.en": 2.22,
  "wc.t.num_cows2.he": 1.32,
  "wc.t.num_sheep3.en": 2.16,
  "wc.t.num_sheep3.he": 1.72,
  "wc.t.num_pigs2.en": 2.2,
  "wc.t.num_pigs2.he": 1.51,
  "wc.t.num_chicken4.en": 2.19,
  "wc.t.num_chicken4.he": 1.78,
  "wc.t.num_eggs4.en": 2.49,
  "wc.t.num_eggs4.he": 1.34,
  "wc.t.num_wood6.en": 2.69,
  "wc.t.num_wood6.he": 1.61,
  "wc.t.num_stone7.en": 2.88,
  "wc.t.num_stone7.he": 1.92,
  "wc.t.num_sand8.en": 2.87,
  "wc.t.num_sand8.he": 1.84,
  "wc.t.num_dirt9.en": 2.51,
  "wc.t.num_dirt9.he": 1.82,
  "wc.t.num_wood10.en": 2.74,
  "wc.t.num_wood10.he": 1.82,
  "wc.t.num_apple5.en": 2.55,
  "wc.t.num_apple5.he": 1.5,
  "wc.t.make_sword.en": 1.71,
  "wc.t.make_sword.he": 0.99,
  "wc.t.make_axe.en": 1.9,
  "wc.t.make_axe.he": 1.08,
  "wc.t.make_pickaxe.en": 1.87,
  "wc.t.make_pickaxe.he": 1.14,
  "wc.t.make_bow.en": 1.63,
  "wc.t.make_bow.he": 1.03,
  "wc.t.make_shield.en": 1.72,
  "wc.t.make_shield.he": 1.08,
  "wc.t.make_bed.en": 1.65,
  "wc.t.make_bed.he": 0.99,
  "wc.t.make_door.en": 1.62,
  "wc.t.make_door.he": 1.08,
  "wc.t.make_boat.en": 1.61,
  "wc.t.make_boat.he": 1.04,
  "wc.t.make_book.en": 1.65,
  "wc.t.make_book.he": 1.14,
  "wc.t.make_bucket.en": 1.76,
  "wc.t.make_bucket.he": 0.93,
  "wc.t.find_bee.en": 1.78,
  "wc.t.find_bee.he": 1.13,
  "wc.t.find_frog.en": 1.93,
  "wc.t.find_frog.he": 1.36,
  "wc.t.find_fox.en": 1.97,
  "wc.t.find_fox.he": 1.19,
  "wc.t.find_rabbit.en": 1.91,
  "wc.t.find_rabbit.he": 1.42,
  "wc.t.find_turtle.en": 1.77,
  "wc.t.find_turtle.he": 1.22,
  "wc.t.find_panda.en": 1.88,
  "wc.t.find_panda.he": 1.14,
  "wc.t.find_parrot.en": 1.84,
  "wc.t.find_parrot.he": 1.2,
  "wc.t.find_bat.en": 1.85,
  "wc.t.find_bat.he": 1.19,
  "wc.t.find_spider.en": 1.92,
  "wc.t.find_spider.he": 1.65,
  "wc.t.find_zombie.en": 1.98,
  "wc.t.find_zombie.he": 1.29,
  "wc.t.home_glass.en": 3.54,
  "wc.t.home_glass.he": 2.21,
  "wc.t.home_campfire.en": 1.97,
  "wc.t.home_campfire.he": 1.04,
  "wc.t.home_torch.en": 3.03,
  "wc.t.home_torch.he": 1.88,
  "wc.t.home_doorbed.en": 2.44,
  "wc.t.home_doorbed.he": 1.49
};

// src/data.ts
var WORDS = words_default;
var WORD_BY_ID = new Map(WORDS.map((w) => [w.id, w]));
var CHAPTERS = chapters_default;
var TASKS = tasks_default;
var TASK_BY_ID = new Map(TASKS.map((t) => [t.id, t]));
var LINES = new Map(lines_default.map((l) => [l.key, l]));
var AUDIO = audio_default;
var ICON = {
  word: (w) => `textures/wordcraft/words/${w.en}`,
  ui: (k) => `textures/wordcraft/ui/${k}`
};
var BOOK_ID = "wordcraft:word_book";
var HUSH_ID = "wordcraft:hush_block";

// src/game.ts
import { ItemStack as ItemStack2, world as world2 } from "@minecraft/server";

// src/logic.ts
function idMatches(typeId, pattern) {
  const id = typeId.includes(":") ? typeId.split(":")[1] : typeId;
  if (pattern === id) return true;
  if (pattern.startsWith("*") && pattern.endsWith("*")) return id.includes(pattern.slice(1, -1));
  if (pattern.startsWith("*")) return id.endsWith(pattern.slice(1));
  if (pattern.endsWith("*")) return id.startsWith(pattern.slice(0, -1));
  return false;
}
function wordFor(words, kind, typeId) {
  for (const w of words) {
    for (const m of w.mc) {
      if (m[0] === kind && m[1] === ":" && idMatches(typeId, m.slice(2))) return w;
    }
  }
  return void 0;
}
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickDailyTasks(tasks, chapter, seed, yesterday, n = 3) {
  const rnd = seeded(seed);
  const pool = tasks.filter((t) => t.chapter <= chapter);
  const fresh = (list) => {
    const f = list.filter((t) => !yesterday.includes(t.id));
    return f.length ? f : list;
  };
  const current = shuffle(fresh(pool.filter((t) => t.chapter === chapter)), rnd);
  const older = shuffle(fresh(pool.filter((t) => t.chapter < chapter)), rnd);
  const out = [];
  const nCurrent = older.length ? Math.min(2, current.length) : n;
  for (const t of current) if (out.length < nCurrent) out.push(t);
  for (const t of older) if (out.length < n) out.push(t);
  for (const t of current) if (out.length < n && !out.includes(t)) out.push(t);
  return out;
}
function replacementTask(tasks, chapter, current, seed) {
  const pool = tasks.filter((t) => t.chapter <= chapter && !current.includes(t.id));
  if (!pool.length) return void 0;
  return pool[Math.floor(seeded(seed)() * pool.length)];
}
function chapterProgress(state, chapter) {
  let done = 0;
  for (const id of chapter.words) {
    const box = state.items[id]?.abilities.recognition?.box ?? 0;
    if (box >= 2) done++;
  }
  return { done, total: chapter.words.length, complete: done === chapter.words.length };
}
function spellingVariants(word, rnd, n = 2) {
  const out = /* @__PURE__ */ new Set();
  const vowels = "aeiou";
  const add = (s) => {
    if (s && s !== word && /^[a-z]+$/.test(s)) out.add(s);
  };
  for (const dg of ["sh", "ch", "th", "ck", "ee", "oo", "oa"]) {
    const i = word.indexOf(dg);
    if (i >= 0) add(word.slice(0, i) + dg[0] + word.slice(i + 2));
  }
  if (/[bd]/.test(word)) add(word.replace(/[bd]/, (c) => c === "b" ? "d" : "b"));
  const vi = [...word].map((c, i) => vowels.includes(c) ? i : -1).filter((i) => i >= 0);
  for (const i of shuffle(vi, rnd)) {
    const alt = shuffle([...vowels].filter((v) => v !== word[i]), rnd)[0];
    add(word.slice(0, i) + alt + word.slice(i + 1));
  }
  for (let i = 1; i < word.length - 1; i++) add(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
  const dbl = word.match(/(.)\1/);
  if (dbl) add(word.replace(dbl[0], dbl[1]));
  else if (word.length > 2) add(word.slice(0, -1) + word[word.length - 1] + word[word.length - 1]);
  return shuffle([...out], rnd).slice(0, n);
}
function rollLoot(rnd) {
  const common = [
    { item: "minecraft:iron_ingot", count: 3 },
    { item: "minecraft:bread", count: 3 },
    { item: "minecraft:oak_log", count: 8 },
    { item: "minecraft:apple", count: 3 },
    { item: "minecraft:coal", count: 5 },
    { item: "minecraft:gold_ingot", count: 2 },
    { item: "minecraft:emerald", count: 2 },
    { item: "minecraft:cooked_beef", count: 3 }
  ];
  const rare = [
    { item: "minecraft:diamond", count: 1 },
    { item: "minecraft:golden_apple", count: 1 },
    { item: "minecraft:name_tag", count: 1 },
    { item: "minecraft:saddle", count: 1 }
  ];
  const out = shuffle(common, rnd).slice(0, 2);
  if (rnd() < 0.12) out.push(rare[Math.floor(rnd() * rare.length)]);
  return out;
}
function levelFromXp(xp) {
  let level = 1, need = 60, rest = xp;
  while (rest >= need) {
    rest -= need;
    level++;
    need = Math.round(need * 1.25);
  }
  return { level, into: rest, need };
}
var TITLES = ["Apprentice", "Explorer", "Builder", "Word Finder", "Wordsmith", "Word Wizard", "Library Hero", "Word Master"];
function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function weekKey(ts) {
  const d = new Date(ts);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return dayKey(d.getTime());
}
function daysThisWeek(days, ts) {
  const wk = weekKey(ts);
  return days.filter((d) => weekKey((/* @__PURE__ */ new Date(`${d}T12:00:00`)).getTime()) === wk).length;
}
function chunk(s, size = 3e4) {
  const out = [];
  for (let i = 0; i < s.length; i += size) out.push(s.slice(i, i + size));
  return out.length ? out : [""];
}
function compactState(state, maxEvents = 250) {
  return { ...state, events: state.events.slice(-maxEvents) };
}
function planQuestions(age, n, productionDifficulty, rnd) {
  const weights = [["listen", 1]];
  if (age >= 8) weights.push(["read", age === 8 ? 0.5 : 1]);
  if (age >= 9) weights.push(["spell", age === 9 ? 0.6 : 1]);
  if (age >= 10 && productionDifficulty >= 3 || age >= 11 && productionDifficulty >= 2) weights.push(["type", 0.5]);
  const total = weights.reduce((a, [, w]) => a + w, 0);
  const out = ["listen"];
  while (out.length < n) {
    let r = rnd() * total;
    for (const [k, w] of weights) {
      if ((r -= w) <= 0) {
        out.push(k);
        break;
      }
    }
  }
  return out;
}
function bar(done, total, width = 10) {
  const n = total > 0 ? Math.max(0, Math.min(width, Math.round(done / total * width))) : 0;
  return `\xA7a${"|".repeat(n * 2)}\xA78${"|".repeat((width - n) * 2)}\xA7r`;
}

// src/quiz.ts
import { ActionFormData as ActionFormData2, ModalFormData as ModalFormData2 } from "@minecraft/server-ui";

// ../src/core/content.ts
function isDecodable(w) {
  if (w.phonics.includes("sight") || w.en.length > 5) return false;
  if (/e$/.test(w.en) && !/ee$/.test(w.en)) return false;
  if (/(.)\1/.test(w.en) && !/(ee|oo)/.test(w.en)) return false;
  const ok = ["cvc", "digraph_sh", "digraph_ck", "digraph_th", "long_ee", "blend_st", "blend_fr", "blend_br", "blend_bl", "blend_mp", "blend_nd"];
  return w.phonics.some((p) => ok.includes(p)) && !w.phonics.some((p) => ["a_e", "i_e", "o_e", "r_controlled", "dge"].includes(p));
}

// ../src/core/learning/types.ts
var ABILITIES = ["recognition", "reading", "production", "application"];
var ACTIVITY_ABILITY = {
  listen_tap: "recognition",
  blend_it: "reading",
  word_craft: "production",
  conversation: "application"
};

// src/store.ts
import { system, world } from "@minecraft/server";

// ../src/core/learning/mastery.ts
var DAY = 24 * 60 * 60 * 1e3;
var MIN = 60 * 1e3;
var BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];
var DUE_GRACE = 6 * 60 * 60 * 1e3;
function dayKey2(ts) {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
function emptyAbility(now) {
  return { box: 0, due: now, correctDays: [], seen: 0, correct: 0, lastTs: 0 };
}
function applyEvent(prev, ev) {
  const p = { ...prev, correctDays: [...prev.correctDays] };
  const now = ev.ts;
  p.seen += 1;
  p.lastTs = now;
  if (ev.correct && ev.hintsUsed === 0) {
    p.correct += 1;
    const dk = dayKey2(now);
    if (!p.correctDays.includes(dk)) {
      p.correctDays.push(dk);
      if (p.correctDays.length > 12) p.correctDays.shift();
    }
    const onTime = p.box === 0 || now >= p.due - DUE_GRACE;
    if (onTime) {
      p.box = Math.min(5, p.box + 1);
      p.due = now + BOX_INTERVAL_DAYS[p.box] * DAY;
    }
  } else if (ev.correct) {
    p.due = p.box === 0 ? now + 3 * MIN : now + DAY;
  } else {
    p.box = p.box >= 2 ? 1 : 0;
    p.due = now + 2 * MIN;
  }
  return p;
}
function isAbilityKnown(a) {
  return !!a && a.correctDays.length >= 3;
}
function itemState(ip) {
  if (!ip || ip.introducedAt === null) return "new";
  const abilities = ABILITIES.map((a) => ip.abilities[a]).filter(Boolean);
  const anyCorrect = abilities.some((a) => a.correct > 0);
  if (!anyCorrect) return "introduced";
  const days = /* @__PURE__ */ new Set();
  abilities.forEach((a) => a.correctDays.forEach((d) => days.add(d)));
  const abilitiesWithCorrect = abilities.filter((a) => a.correct > 0).length;
  const known = days.size >= 3 && abilitiesWithCorrect >= 2;
  if (!known) return "learning";
  return abilities.some((a) => a.box >= 5) ? "mastered" : "known";
}
function cardTier(ip) {
  const s = itemState(ip);
  if (s === "new") return "none";
  if (s === "introduced" || s === "learning") return "bronze";
  if (s === "known") return "silver";
  return "gold";
}

// ../src/core/learning/adaptivity.ts
var RAISE_ABOVE = 0.9;
var LOWER_BELOW = 0.65;
var MIN_EVENTS_TO_CHANGE = 10;
function recentAccuracy(state, ability, since = 0, last = 20) {
  const evs = state.events.filter((e) => e.ts >= since && e.attempt === 1 && (!ability || e.ability === ability)).slice(-last);
  if (evs.length === 0) return { acc: 0, n: 0 };
  const ok = evs.filter((e) => e.correct && e.hintsUsed === 0).length;
  return { acc: ok / evs.length, n: evs.length };
}
function adapt(state, now) {
  const changes = [];
  for (const a of ABILITIES) {
    const { acc, n } = recentAccuracy(state, a, state.difficultyChangedAt[a]);
    if (n < MIN_EVENTS_TO_CHANGE) continue;
    const from = state.difficulty[a];
    let to = from;
    if (acc > RAISE_ABOVE && from < 3) to = from + 1;
    else if (acc < LOWER_BELOW && from > 1) to = from - 1;
    if (to !== from) {
      state.difficulty[a] = to;
      state.difficultyChangedAt[a] = now;
      changes.push({ ability: a, from, to });
    }
  }
  return changes;
}
function newItemsPerSession(state) {
  const base = state.ageYears <= 7 ? 3 : state.ageYears <= 8 ? 4 : 5;
  const { acc, n } = recentAccuracy(state, void 0, 0, 30);
  if (n < 10) return base;
  if (acc > RAISE_ABOVE) return Math.min(8, base + 2);
  if (acc < LOWER_BELOW) return Math.max(1, base - 2);
  return base;
}

// ../src/core/learning/engine.ts
var MAX_EVENTS = 6e3;
function createLearner(profileId, ageYears, level) {
  const d = { recognition: 1, reading: 1, production: 1, application: 1 };
  const t = { recognition: 0, reading: 0, production: 0, application: 0 };
  return {
    profileId,
    ageYears,
    level: level ?? (ageYears >= 10 ? 2 : 1),
    difficulty: d,
    difficultyChangedAt: t,
    items: {},
    events: [],
    sessionAccuracy: []
  };
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var LearningEngine = class {
  constructor(words, state, now = Date.now, seed = 1) {
    __publicField(this, "words");
    __publicField(this, "byId");
    __publicField(this, "state");
    __publicField(this, "now");
    __publicField(this, "rng");
    __publicField(this, "sessionId", "");
    __publicField(this, "sessionNew", 0);
    __publicField(this, "sessionStartIdx", 0);
    this.words = [...words].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
    this.byId = new Map(words.map((w) => [w.id, w]));
    this.state = state;
    this.now = now;
    this.rng = mulberry32(seed);
  }
  startSession() {
    this.sessionId = `s_${this.now().toString(36)}`;
    this.sessionNew = 0;
    this.sessionStartIdx = this.state.events.length;
    return this.sessionId;
  }
  /** Close the session: store its accuracy and run adaptivity. */
  endSession() {
    const evs = this.state.events.slice(this.sessionStartIdx).filter((e) => e.attempt === 1);
    if (evs.length >= 3) {
      const acc = evs.filter((e) => e.correct && e.hintsUsed === 0).length / evs.length;
      this.state.sessionAccuracy.push(Math.round(acc * 100) / 100);
      if (this.state.sessionAccuracy.length > 60) this.state.sessionAccuracy.shift();
    }
    return adapt(this.state, this.now());
  }
  difficulty(a) {
    return this.state.difficulty[a];
  }
  newQuota() {
    return newItemsPerSession(this.state);
  }
  progress(itemId) {
    return this.state.items[itemId];
  }
  mastery(itemId) {
    return itemState(this.state.items[itemId]);
  }
  /** Mark a word as introduced (seen with picture, audio and Hebrew meaning). */
  introduce(itemId) {
    const ip = this.state.items[itemId] ?? { itemId, introducedAt: null, abilities: {} };
    if (ip.introducedAt === null) ip.introducedAt = this.now();
    this.state.items[itemId] = ip;
  }
  /**
   * Choose words to practise for one ability:
   * 1) reviews that are due (lowest box first, then most overdue),
   * 2) new words in curriculum order, within the session's new-word quota and the child's level,
   * 3) otherwise the least-recently practised known words (cross-context review).
   */
  pickItems(ability, count, opts = {}) {
    const now = this.now();
    const ok = (w) => (!opts.filter || opts.filter(w)) && !opts.exclude?.has(w.id);
    const out = [];
    const taken = /* @__PURE__ */ new Set();
    const take = (w) => {
      if (out.length < count && !taken.has(w.id)) {
        out.push(w);
        taken.add(w.id);
      }
    };
    const introduced = this.words.filter((w) => ok(w) && this.state.items[w.id]?.introducedAt != null);
    const due = introduced.map((w) => ({ w, a: this.state.items[w.id].abilities[ability] ?? emptyAbility(this.state.items[w.id].introducedAt) })).filter((x) => x.a.due <= now && x.a.box < 5).sort((x, y) => x.a.box - y.a.box || x.a.due - y.a.due || x.w.id.localeCompare(y.w.id));
    due.forEach((x) => take(x.w));
    if (out.length < count) {
      const fresh = this.words.filter((w) => ok(w) && w.level <= this.state.level && !this.state.items[w.id]?.introducedAt);
      for (const w of fresh) {
        if (out.length >= count || this.sessionNew >= this.newQuota()) break;
        take(w);
        this.introduce(w.id);
        this.sessionNew++;
      }
    }
    if (out.length < count) {
      const review = introduced.filter((w) => !taken.has(w.id)).sort((x, y) => (this.state.items[x.id].abilities[ability]?.lastTs ?? 0) - (this.state.items[y.id].abilities[ability]?.lastTs ?? 0));
      review.forEach(take);
    }
    if (out.length < count) {
      this.words.filter((w) => ok(w) && w.level <= this.state.level).forEach((w) => {
        if (out.length < count && !taken.has(w.id)) {
          take(w);
          this.introduce(w.id);
        }
      });
    }
    return out;
  }
  /**
   * Distractors for a choice activity. At difficulty 3, confusable pairs (ship/sheep, three/tree)
   * are preferred once the child knows both; otherwise distractors come from a different topic or
   * starting letter so the task tests the target, not a trick.
   */
  distractors(target, n, ability) {
    const d = this.state.difficulty[ability];
    const pool = this.words.filter((w) => w.id !== target.id && w.level <= Math.max(this.state.level, target.level) + 1);
    const out = [];
    if (d >= 3) {
      for (const id of target.confusables ?? []) {
        const w = this.byId.get(id);
        if (w && this.state.items[id]?.introducedAt != null && out.length < n) out.push(w);
      }
    }
    const shuffled = this.shuffle(pool.filter((w) => !out.includes(w)));
    const easyFirst = d === 1 ? shuffled.filter((w) => w.en[0] !== target.en[0] && w.topic !== target.topic) : shuffled;
    for (const w of [...easyFirst, ...shuffled]) {
      if (out.length >= n) break;
      if (!out.includes(w) && w.emoji !== target.emoji) out.push(w);
    }
    return out;
  }
  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  random() {
    return this.rng();
  }
  record(input) {
    const ability = ACTIVITY_ABILITY[input.activity];
    const ts = this.now();
    const ev = {
      id: `e_${ts.toString(36)}_${this.state.events.length}`,
      profileId: this.state.profileId,
      ts,
      itemId: input.itemId,
      ability,
      activity: input.activity,
      difficulty: this.state.difficulty[ability],
      correct: input.correct,
      responseMs: input.responseMs ?? 0,
      hintsUsed: input.hintsUsed ?? 0,
      attempt: input.attempt ?? 1,
      sessionId: this.sessionId,
      given: input.given
    };
    if (!this.state.items[input.itemId]) this.introduce(input.itemId);
    const ip = this.state.items[input.itemId];
    if (ip.introducedAt === null) ip.introducedAt = ts;
    const before = itemState(ip);
    const prev = ip.abilities[ability] ?? emptyAbility(ts);
    ip.abilities[ability] = applyEvent(prev, ev);
    this.state.events.push(ev);
    if (this.state.events.length > MAX_EVENTS) {
      const drop = this.state.events.length - MAX_EVENTS;
      this.state.events.splice(0, drop);
      this.sessionStartIdx = Math.max(0, this.sessionStartIdx - drop);
    }
    return { event: ev, before, after: itemState(ip) };
  }
  /** Counts per ability of words whose ability is "known" (3+ unaided-correct days). */
  knownByAbility() {
    const out = { recognition: 0, reading: 0, production: 0, application: 0 };
    for (const ip of Object.values(this.state.items)) {
      for (const a of ABILITIES) if (isAbilityKnown(ip.abilities[a])) out[a]++;
    }
    return out;
  }
  countByState() {
    const out = { new: 0, introduced: 0, learning: 0, known: 0, mastered: 0 };
    for (const w of this.words) out[itemState(this.state.items[w.id])]++;
    return out;
  }
  accuracy(ability) {
    return recentAccuracy(this.state, ability, 0, 50);
  }
  /** Words with the most recent first-attempt errors, hardest first. */
  hardestItems(limit = 5, since = 0) {
    const stats = /* @__PURE__ */ new Map();
    for (const e of this.state.events) {
      if (e.ts < since || e.attempt !== 1) continue;
      const s = stats.get(e.itemId) ?? { errors: 0, tries: 0 };
      s.tries++;
      if (!e.correct) s.errors++;
      stats.set(e.itemId, s);
    }
    return [...stats.entries()].filter(([, s]) => s.errors > 0).map(([id, s]) => ({ word: this.byId.get(id), ...s })).filter((x) => x.word).sort((a, b) => b.errors - a.errors || b.errors / b.tries - a.errors / a.tries).slice(0, limit);
  }
};

// src/store.ts
var P_KEY = "wc:profile";
var L_COUNT = "wc:lc";
var L_PART = (i) => `wc:l${i}`;
function newProfile() {
  return {
    v: 1,
    created: Date.now(),
    age: null,
    hebrew: true,
    hushOn: true,
    restMin: 45,
    xp: 0,
    chapter: 1,
    chapterIntro: 0,
    day: "",
    practiceToday: 0,
    diamondsToday: 0,
    restSaid: "",
    tasks: { day: "", ids: [], done: [], skips: 0, yesterday: [] },
    hush: { day: "", spawned: 0, active: null, lastSpawn: 0 },
    lanternDays: [],
    weeklyClaimed: "",
    playSeconds: {},
    heardHe: {},
    log: []
  };
}
var sessions = /* @__PURE__ */ new Map();
function readJson(player, key2) {
  const s = player.getDynamicProperty(key2);
  if (typeof s !== "string" || !s) return void 0;
  try {
    return JSON.parse(s);
  } catch {
    return void 0;
  }
}
function loadLearner(player) {
  const n = player.getDynamicProperty(L_COUNT);
  if (typeof n !== "number" || n <= 0) return void 0;
  let s = "";
  for (let i = 0; i < n; i++) {
    const part = player.getDynamicProperty(L_PART(i));
    if (typeof part !== "string") return void 0;
    s += part;
  }
  try {
    return JSON.parse(s);
  } catch {
    return void 0;
  }
}
function ageFor(age) {
  return age ?? 7;
}
function session(player) {
  let s = sessions.get(player.id);
  if (s) return s;
  const stored = readJson(player, P_KEY);
  const profile = { ...newProfile(), ...stored ?? {} };
  const learner = loadLearner(player) ?? createLearner(player.id, ageFor(profile.age), profile.chapter);
  learner.level = profile.chapter;
  learner.ageYears = ageFor(profile.age);
  const engine = new LearningEngine(WORDS, learner, Date.now, (Date.now() & 65535) + 7);
  s = { profile, engine, busy: false, dirty: !stored, isNew: !stored, lastLabel: /* @__PURE__ */ new Map(), heldItem: "", engineDay: "" };
  sessions.set(player.id, s);
  return s;
}
function ensureEngineDay(s) {
  const d = dayKey(Date.now());
  if (s.engineDay !== d) {
    if (s.engineDay) s.engine.endSession();
    s.engine.startSession();
    s.engineDay = d;
  }
}
function addLog(s, e) {
  s.profile.log.push({ t: Date.now(), e });
  while (s.profile.log.length > 150) s.profile.log.shift();
  s.dirty = true;
}
function setAge(s, age) {
  s.profile.age = age;
  s.engine.state.ageYears = age;
  s.dirty = true;
}
function save(player) {
  const s = sessions.get(player.id);
  if (!s || !player.isValid) return;
  try {
    player.setDynamicProperty(P_KEY, JSON.stringify(s.profile));
    const parts = chunk(JSON.stringify(compactState(s.engine.state)));
    const old = player.getDynamicProperty(L_COUNT);
    parts.forEach((p, i) => player.setDynamicProperty(L_PART(i), p));
    if (typeof old === "number") for (let i = parts.length; i < old; i++) player.setDynamicProperty(L_PART(i), void 0);
    player.setDynamicProperty(L_COUNT, parts.length);
    s.dirty = false;
  } catch (e) {
    console.warn(`[WordCraft] save failed: ${e}`);
  }
}
function resetPlayer(player) {
  sessions.delete(player.id);
  const n = player.getDynamicProperty(L_COUNT);
  if (typeof n === "number") for (let i = 0; i < n; i++) player.setDynamicProperty(L_PART(i), void 0);
  player.setDynamicProperty(L_COUNT, void 0);
  player.setDynamicProperty(P_KEY, void 0);
}
function forget(playerId) {
  sessions.delete(playerId);
}
function allSessions() {
  return sessions;
}
function startAutosave() {
  system.runInterval(() => {
    for (const p of world.getAllPlayers()) {
      const s = sessions.get(p.id);
      if (s?.dirty) save(p);
    }
  }, 100);
}

// src/ui.ts
import { ItemStack, system as system2 } from "@minecraft/server";
import { FormCancelationReason } from "@minecraft/server-ui";
var wait = (ticks) => new Promise((r) => system2.runTimeout(() => r(), ticks));
async function show(player, form) {
  for (let i = 0; i < 20; i++) {
    if (!player.isValid) return void 0;
    const r = await form.show(player);
    if (r.canceled && r.cancelationReason === FormCancelationReason.UserBusy) {
      await wait(10);
      continue;
    }
    return r;
  }
  return void 0;
}
function give(player, item, count) {
  try {
    const inv = player.getComponent("minecraft:inventory");
    const rest = inv?.container?.addItem(new ItemStack(item, count));
    if (rest) player.dimension.spawnItem(rest, player.location);
  } catch (e) {
    console.warn(`[WordCraft] give ${item} failed: ${e}`);
  }
}
function countItems(player, match) {
  const c = player.getComponent("minecraft:inventory")?.container;
  if (!c) return 0;
  let n = 0;
  for (let i = 0; i < c.size; i++) {
    const it = c.getItem(i);
    if (it && match(it.typeId)) n += it.amount;
  }
  return n;
}
function hasItem(player, typeId) {
  return countItems(player, (t) => t === typeId) > 0;
}
function actionbar(player, text) {
  try {
    player.onScreenDisplay.setActionBar(text);
  } catch {
  }
}
function sparkle(player, at = player.location) {
  try {
    for (let i = 0; i < 6; i++)
      player.dimension.spawnParticle("minecraft:villager_happy", { x: at.x + (Math.random() - 0.5) * 1.5, y: at.y + 0.5 + Math.random() * 1.5, z: at.z + (Math.random() - 0.5) * 1.5 });
  } catch {
  }
}
function sfx(player, id, pitch = 1) {
  try {
    player.playSound(id, { volume: 0.8, pitch });
  } catch {
  }
}

// src/voice.ts
import { system as system3 } from "@minecraft/server";
var tokens = /* @__PURE__ */ new Map();
function say(player, ids) {
  const tok = (tokens.get(player.id) ?? 0) + 1;
  tokens.set(player.id, tok);
  return new Promise((resolve) => {
    let i = 0;
    const next = () => {
      if (tokens.get(player.id) !== tok || i >= ids.length || !player.isValid) return resolve();
      const id = ids[i++];
      const d = AUDIO[id];
      if (d === void 0) return next();
      try {
        player.playSound(id, { volume: 1 });
      } catch {
      }
      system3.runTimeout(next, Math.ceil(d * 20) + 3);
    };
    next();
  });
}
function hebrewHelp(p) {
  return p.hebrew;
}
function line(p, key2, forceHebrew = false) {
  const l = LINES.get(key2);
  if (!l) return [];
  const out = [];
  if (l.heIpa && (hebrewHelp(p) || forceHebrew && p.hebrew)) out.push(`wc.l.${key2}.he`);
  out.push(`wc.l.${key2}.en`);
  return out;
}
function wordEn(w) {
  return `wc.en.${w.en}`;
}
function wordHe(w) {
  return `wc.he.${w.en}`;
}
function taskClips(p, taskId) {
  return hebrewHelp(p) ? [`wc.t.${taskId}.he`, `wc.t.${taskId}.en`] : [`wc.t.${taskId}.en`];
}
function praise() {
  return `wc.l.praise${Math.floor(Math.random() * 6)}.en`;
}

// src/quiz.ts
var ACT = { listen: "listen_tap", read: "blend_it", spell: "word_craft", type: "word_craft" };
async function revealAnswer(player, s, w) {
  await say(player, ["wc.l.this_is.en", wordEn(w), ...s.profile.hebrew ? [wordHe(w)] : [], wordEn(w)]);
}
async function correct(player, w) {
  sfx(player, "random.orb", 1.2);
  await say(player, [praise(), wordEn(w)]);
}
async function pictureChoice(player, s, kind, target, intro) {
  const e = s.engine;
  const ability = ACTIVITY_ABILITY[ACT[kind]];
  const nChoices = e.difficulty(ability) >= 2 && (s.profile.age ?? 7) >= 8 ? 4 : 3;
  let options = shuffle([target, ...e.distractors(target, nChoices - 1, ability)], Math.random);
  let attempt = 0;
  const started = Date.now();
  if (intro) await say(player, line(s.profile, kind === "listen" ? "listen_intro" : "read_intro"));
  if (kind === "listen") void say(player, [wordEn(target)]);
  while (true) {
    const f = new ActionFormData2().title(kind === "listen" ? "\xA7lListen!" : "\xA7lRead!");
    if (kind === "read") f.body(`
\xA7l\xA71        ${target.en}
 `);
    else f.body(" ");
    f.button(kind === "listen" ? "Listen again" : "Help me", ICON.ui("speaker"));
    options.forEach((w) => f.button(" ", ICON.word(w)));
    const r = await show(player, f);
    if (!r || r.canceled || r.selection === void 0) return "closed";
    if (r.selection === 0) {
      if (kind === "read") attempt = Math.max(attempt, 1);
      await say(player, [wordEn(target)]);
      continue;
    }
    const chosen = options[r.selection - 1];
    attempt++;
    if (chosen.id === target.id) {
      e.record({ itemId: target.id, activity: ACT[kind], correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: Date.now() - started });
      await correct(player, target);
      return attempt === 1 ? "first" : "later";
    }
    e.record({ itemId: target.id, activity: ACT[kind], correct: false, attempt, responseMs: Date.now() - started, given: chosen.id });
    sfx(player, "note.bass", 0.8);
    if (attempt >= 2) {
      await revealAnswer(player, s, target);
      return "later";
    }
    options = options.filter((o) => o.id !== chosen.id);
    await say(player, [...line(s.profile, "try_again"), wordEn(target)]);
  }
}
async function spellChoice(player, s, target, intro) {
  const e = s.engine;
  let options = shuffle([target.en, ...spellingVariants(target.en, Math.random, 2)], Math.random);
  let attempt = 0;
  const started = Date.now();
  if (intro) await say(player, line(s.profile, "spell_intro"));
  void say(player, [wordEn(target)]);
  while (true) {
    const f = new ActionFormData2().title("\xA7lSpell it!").body("Which word is right?");
    f.button("Listen", ICON.word(target));
    options.forEach((o) => f.button(`\xA7l${o}`));
    const r = await show(player, f);
    if (!r || r.canceled || r.selection === void 0) return "closed";
    if (r.selection === 0) {
      await say(player, [wordEn(target)]);
      continue;
    }
    const chosen = options[r.selection - 1];
    attempt++;
    if (chosen === target.en) {
      e.record({ itemId: target.id, activity: "word_craft", correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: Date.now() - started });
      await correct(player, target);
      return attempt === 1 ? "first" : "later";
    }
    e.record({ itemId: target.id, activity: "word_craft", correct: false, attempt, responseMs: Date.now() - started, given: chosen });
    sfx(player, "note.bass", 0.8);
    if (attempt >= 2) {
      await revealAnswer(player, s, target);
      return "later";
    }
    options = options.filter((o) => o !== chosen);
    await say(player, [...line(s.profile, "try_again"), wordEn(target)]);
  }
}
async function typeIt(player, s, target, intro) {
  const e = s.engine;
  const started = Date.now();
  if (intro) await say(player, line(s.profile, "type_intro"));
  for (let attempt = 1; attempt <= 2; attempt++) {
    void say(player, [wordEn(target)]);
    const hint = attempt === 2 ? `${target.en[0]}${"_".repeat(target.en.length - 1)}` : `${target.en.length} letters`;
    const f = new ModalFormData2().title("\xA7lType the word!").textField(`Listen and type (${hint})`, "type here");
    const r = await show(player, f);
    if (!r || r.canceled || !r.formValues) return "closed";
    const typed = String(r.formValues[0] ?? "").trim().toLowerCase();
    if (typed === target.en) {
      e.record({ itemId: target.id, activity: "word_craft", correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: Date.now() - started });
      await correct(player, target);
      return attempt === 1 ? "first" : "later";
    }
    e.record({ itemId: target.id, activity: "word_craft", correct: false, attempt, responseMs: Date.now() - started, given: typed });
    sfx(player, "note.bass", 0.8);
    await say(player, line(s.profile, "try_again"));
  }
  await revealAnswer(player, s, target);
  return "later";
}
async function runQuiz(player, s, n, onNewWord) {
  ensureEngineDay(s);
  const e = s.engine;
  const age = s.profile.age ?? 7;
  const plan = planQuestions(age, n, e.difficulty("production"), seeded(Date.now() & 16777215));
  const res = { first: 0, answered: 0, closed: false, newWords: [] };
  const used = /* @__PURE__ */ new Set();
  const introduced = /* @__PURE__ */ new Set();
  for (let i = 0; i < plan.length; i++) {
    const kind = plan[i];
    const ability = ACTIVITY_ABILITY[ACT[kind]];
    const filter = kind === "read" && age <= 8 ? isDecodable : kind === "type" || kind === "spell" ? (w) => w.en.length <= (age >= 11 ? 7 : 6) && !w.en.includes(" ") : void 0;
    const before = new Set(Object.keys(e.state.items).filter((k2) => e.state.items[k2].introducedAt != null));
    let target = e.pickItems(ability, 1, { filter, exclude: used })[0];
    let k = kind;
    if (target && !before.has(target.id) && kind !== "listen") k = "listen";
    if (!target) target = e.pickItems("recognition", 1, { exclude: used })[0];
    if (!target) break;
    used.add(target.id);
    if (!before.has(target.id) && !introduced.has(target.id)) {
      introduced.add(target.id);
      res.newWords.push(target);
      await onNewWord(target);
    }
    const first = !plan.slice(0, i).includes(k);
    const out = k === "listen" || k === "read" ? await pictureChoice(player, s, k, target, first) : k === "spell" ? await spellChoice(player, s, target, first) : await typeIt(player, s, target, first);
    s.dirty = true;
    if (out === "closed") {
      res.closed = true;
      break;
    }
    res.answered++;
    if (out === "first") res.first++;
    await wait(4);
  }
  return res;
}

// src/game.ts
function addWordXp(player, s, n) {
  const before = levelFromXp(s.profile.xp).level;
  s.profile.xp += n;
  s.dirty = true;
  const after = levelFromXp(s.profile.xp).level;
  if (after > before) {
    const title = TITLES[Math.min(TITLES.length - 1, after - 1)];
    try {
      player.onScreenDisplay.setTitle(`\xA76Level ${after}!`, { subtitle: `\xA7e${title}`, fadeInDuration: 5, stayDuration: 60, fadeOutDuration: 10 });
    } catch {
    }
    sfx(player, "random.levelup");
    addLog(s, `Reached level ${after} (${title})`);
    give(player, after % 3 === 0 ? "minecraft:golden_apple" : "minecraft:emerald", after % 3 === 0 ? 1 : 3);
    void say(player, line(s.profile, "level_up"));
  }
}
async function newWordMoment(player, s, w) {
  sfx(player, "random.pop", 1.4);
  actionbar(player, `\xA76New word: \xA7l${w.en}`);
  player.sendMessage(`\xA76New word card: \xA7l${w.en}\xA7r`);
  addWordXp(player, s, 2);
  addLog(s, `New word: ${w.en} (${w.he})`);
  await say(player, ["wc.l.new_word.en", wordEn(w), ...s.profile.hebrew ? [wordHe(w)] : [], wordEn(w)]);
}
async function checkChapter(player, s) {
  const p = s.profile;
  const ch = CHAPTERS.find((c) => c.n === p.chapter);
  if (!ch) return;
  if (!chapterProgress(s.engine.state, ch).complete) return;
  sfx(player, "random.levelup");
  try {
    player.onScreenDisplay.setTitle(`\xA76${ch.en}`, { subtitle: "\xA7aComplete!", fadeInDuration: 5, stayDuration: 70, fadeOutDuration: 10 });
  } catch {
  }
  addLog(s, `Finished book ${ch.n}: ${ch.en}`);
  await say(player, line(p, "chapter_done"));
  give(player, "minecraft:diamond", 2);
  give(player, "minecraft:emerald", 5);
  give(player, "minecraft:golden_apple", 1);
  addWordXp(player, s, 40);
  if (p.chapter < CHAPTERS.length) {
    p.chapter++;
    s.engine.state.level = p.chapter;
  } else {
    player.sendMessage("\xA76You brought back every word in Tiko's library! Keep playing to make every card gold.");
  }
  s.dirty = true;
  await chapterIntro(player, s);
}
async function chapterIntro(player, s, force = false) {
  const p = s.profile;
  if (!force && p.chapterIntro >= p.chapter) return;
  p.chapterIntro = Math.max(p.chapterIntro, p.chapter);
  s.dirty = true;
  const ch = CHAPTERS.find((c) => c.n === p.chapter);
  if (!ch) return;
  try {
    player.onScreenDisplay.setTitle(`\xA7l${ch.en}`, { subtitle: `\xA77Book ${ch.n} of ${CHAPTERS.length}`, fadeInDuration: 10, stayDuration: 80, fadeOutDuration: 10 });
  } catch {
  }
  await say(player, [...line(p, `chapter${ch.n}`), ...line(p, "chapter_story")]);
}
async function practice(player, s) {
  const p = s.profile;
  const res = await runQuiz(player, s, 5, (w) => newWordMoment(player, s, w));
  if (res.answered === 0) return;
  p.practiceToday++;
  const rewarded = p.practiceToday <= 4;
  player.addExperience(2 * res.answered + 3 * res.first);
  addWordXp(player, s, 10 * res.first + 4 * (res.answered - res.first));
  if (rewarded && res.answered >= 5) {
    give(player, "minecraft:emerald", Math.max(1, res.first));
    if (res.first === 5 && p.diamondsToday < 1) {
      p.diamondsToday++;
      give(player, "minecraft:diamond", 1);
      player.sendMessage("\xA7bPerfect round! A diamond for you!");
    }
    sparkle(player);
    await say(player, line(p, "practice_done"));
  } else if (!rewarded && res.answered >= 5) {
    await say(player, line(p, "practice_tired"));
  }
  player.sendMessage(`\xA7a${res.first} of ${res.answered} right on the first try!`);
  addLog(s, `Practice: ${res.first}/${res.answered} right first try`);
  s.dirty = true;
  await checkChapter(player, s);
}
var key = (l) => `${Math.floor(l.x)},${Math.floor(l.y)},${Math.floor(l.z)}`;
var parse = (k) => {
  const [x, y, z] = k.split(",").map(Number);
  return { x, y, z };
};
var BAD_GROUND = ["water", "lava", "leaves", "ice", "fire", "magma", "cactus", "hush_block"];
function trySpawnHush(player, s) {
  const dim = player.dimension;
  if (dim.id !== "minecraft:overworld") return false;
  for (let tries = 0; tries < 8; tries++) {
    const a = Math.random() * Math.PI * 2;
    const d = 6 + Math.random() * 6;
    const x = Math.floor(player.location.x + Math.cos(a) * d);
    const z = Math.floor(player.location.z + Math.sin(a) * d);
    try {
      const top = dim.getTopmostBlock({ x, z }, Math.floor(player.location.y) - 12);
      if (!top || BAD_GROUND.some((b) => top.typeId.includes(b))) continue;
      if (Math.abs(top.location.y - player.location.y) > 8) continue;
      const above = dim.getBlock({ x, y: top.location.y + 1, z });
      if (!above || !above.isAir) continue;
      above.setType(HUSH_ID);
      s.profile.hush.active = key(above.location);
      s.profile.hush.spawned++;
      s.profile.hush.lastSpawn = Date.now();
      s.dirty = true;
      sfx(player, "beacon.activate", 1.5);
      actionbar(player, "\xA77A grey \xA7lHush block\xA7r\xA77 appeared nearby! Find it!");
      void say(player, line(s.profile, "hush_appeared"));
      return true;
    } catch {
    }
  }
  return false;
}
function hushTick() {
  const now = Date.now();
  for (const player of world2.getAllPlayers()) {
    const s = session(player);
    const h = s.profile.hush;
    const today = dayKey(now);
    if (h.day !== today) {
      h.day = today;
      h.spawned = 0;
      s.dirty = true;
    }
    if (h.active) {
      try {
        const loc = parse(h.active);
        const b = player.dimension.getBlock(loc);
        if (b && b.typeId !== HUSH_ID) {
          h.active = null;
          s.dirty = true;
        } else if (b) {
          player.dimension.spawnParticle("minecraft:villager_happy", { x: loc.x + 0.5, y: loc.y + 1.3, z: loc.z + 0.5 });
        }
      } catch {
      }
      if (h.active && now - h.lastSpawn > 20 * 6e4) {
        h.active = null;
        s.dirty = true;
      }
      continue;
    }
    if (!s.profile.hushOn || !s.profile.age || s.busy) continue;
    const quota = 5;
    const gap = h.spawned === 0 ? 6e4 : 4 * 6e4;
    if (h.spawned < quota && now - h.lastSpawn > gap) trySpawnHush(player, s);
  }
}
var hushOpen = /* @__PURE__ */ new Set();
async function openHush(player, loc) {
  const k = key(loc);
  if (hushOpen.has(k)) return;
  const s = session(player);
  if (s.busy) return;
  if (!s.profile.age) {
    player.sendMessage("\xA7eOpen the \xA7lWord Book\xA7r\xA7e first to choose who is playing!");
    return;
  }
  hushOpen.add(k);
  s.busy = true;
  try {
    await say(player, line(s.profile, "hush_intro"));
    const res = await runQuiz(player, s, 2, (w) => newWordMoment(player, s, w));
    if (res.closed || res.answered < 2) return;
    const b = player.dimension.getBlock(loc);
    if (!b || b.typeId !== HUSH_ID) return;
    b.setType("minecraft:air");
    const center = { x: loc.x + 0.5, y: loc.y + 0.5, z: loc.z + 0.5 };
    sfx(player, "random.levelup", 1.3);
    for (let i = 0; i < 12; i++) {
      try {
        player.dimension.spawnParticle("minecraft:villager_happy", { x: center.x + (Math.random() - 0.5) * 2, y: center.y + Math.random() * 2, z: center.z + (Math.random() - 0.5) * 2 });
      } catch {
      }
    }
    const rnd = Math.random;
    for (const l of rollLoot(rnd)) {
      try {
        player.dimension.spawnItem(new ItemStack2(l.item, l.count), center);
      } catch {
        give(player, l.item, l.count);
      }
    }
    player.addExperience(10);
    addWordXp(player, s, 10 * res.first + 4 * (res.answered - res.first) + 5);
    for (const other of allSessions().values()) if (other.profile.hush.active === k) {
      other.profile.hush.active = null;
      other.dirty = true;
    }
    addLog(s, `Cleared a Hush block (${res.first}/${res.answered} first try)`);
    await say(player, line(s.profile, "hush_cleared"));
    await checkChapter(player, s);
  } finally {
    hushOpen.delete(k);
    s.busy = false;
    s.dirty = true;
  }
}
function label(player, kind, typeId, quietSeconds = 25) {
  const w = wordFor(WORDS, kind, typeId);
  if (!w) return;
  const s = session(player);
  if (!s.profile.age || s.busy) return;
  const now = Date.now();
  if (now - (s.lastLabel.get(w.id) ?? 0) < quietSeconds * 1e3) return;
  s.lastLabel.set(w.id, now);
  const isNew = s.engine.state.items[w.id]?.introducedAt == null;
  if (isNew) {
    s.engine.introduce(w.id);
    s.dirty = true;
    void newWordMoment(player, s, w);
    return;
  }
  actionbar(player, `\xA7e\xA7l${w.en}`);
  const heard = s.profile.heardHe[w.id] ?? 0;
  const clips = [wordEn(w)];
  if (s.profile.hebrew && heard < 3) {
    clips.push(wordHe(w));
    s.profile.heardHe[w.id] = heard + 1;
    s.dirty = true;
  }
  void say(player, clips);
}
function heldItemTick() {
  for (const player of world2.getAllPlayers()) {
    const s = session(player);
    try {
      const it = player.getComponent("minecraft:inventory")?.container?.getItem(player.selectedSlotIndex);
      const id = it?.typeId ?? "";
      if (id !== s.heldItem) {
        s.heldItem = id;
        if (id) label(player, "i", id, 90);
      }
    } catch {
    }
  }
}
function ensureTasks(s, playerId) {
  const t = s.profile.tasks;
  const today = dayKey(Date.now());
  if (t.day === today && t.ids.length) return false;
  const yesterday = t.ids;
  const picked = pickDailyTasks(TASKS, s.profile.chapter, hashStr(playerId + today), yesterday);
  s.profile.tasks = { day: today, ids: picked.map((x) => x.id), done: [], skips: 0, yesterday };
  s.dirty = true;
  return true;
}
function skipTask(s, playerId, id) {
  const t = s.profile.tasks;
  if (t.skips >= 3 || t.done.includes(id)) return void 0;
  const r = replacementTask(TASKS, s.profile.chapter, [...t.ids, ...t.yesterday], hashStr(playerId + id + t.skips));
  if (!r) return void 0;
  t.ids = t.ids.map((x) => x === id ? r.id : x);
  t.skips++;
  s.dirty = true;
  return r.id;
}
async function announceTasks(player, s) {
  const open = s.profile.tasks.ids.filter((id) => !s.profile.tasks.done.includes(id));
  if (!open.length) return;
  await say(player, line(s.profile, "tasks_intro"));
  for (const id of open) {
    const t = TASK_BY_ID.get(id);
    if (!t) continue;
    player.sendMessage(`\xA7b[Tiko]\xA7r ${t.en}`);
    await say(player, taskClips(s.profile, id));
    await wait(10);
  }
}
function taskMet(player, id) {
  const t = TASK_BY_ID.get(id);
  if (!t) return false;
  if (t.kind === "find") {
    const ents = player.dimension.getEntities({ location: player.location, maxDistance: 10 });
    const n = ents.filter((e) => t.targets.some((tg) => idMatches(e.typeId, tg))).length;
    return n >= t.count;
  }
  return countItems(player, (typeId) => t.targets.some((tg) => idMatches(typeId, tg))) >= t.count;
}
function taskTick() {
  for (const player of world2.getAllPlayers()) {
    const s = session(player);
    if (!s.profile.age || s.busy) continue;
    ensureTasks(s, player.id);
    const t = s.profile.tasks;
    for (const id of t.ids) {
      if (t.done.includes(id)) continue;
      let met = false;
      try {
        met = taskMet(player, id);
      } catch {
        met = false;
      }
      if (!met) continue;
      t.done.push(id);
      s.dirty = true;
      const task = TASK_BY_ID.get(id);
      const w = WORD_BY_ID.get(task.word);
      if (w) {
        ensureEngineDay(s);
        s.engine.record({ itemId: w.id, activity: "conversation", correct: true, attempt: 1 });
      }
      give(player, "minecraft:emerald", 2);
      player.addExperience(15);
      addWordXp(player, s, 15);
      sparkle(player);
      sfx(player, "random.levelup", 1.2);
      try {
        player.onScreenDisplay.setTitle("\xA7aDone!", { subtitle: `\xA7f${task.en}`, fadeInDuration: 5, stayDuration: 50, fadeOutDuration: 10 });
      } catch {
      }
      player.sendMessage(`\xA7aTask done: ${task.en}`);
      addLog(s, `Task done: ${task.en}`);
      const all = t.done.length >= t.ids.length;
      void say(player, [...line(s.profile, "task_done"), praise(), ...all ? line(s.profile, "tasks_all_done") : []]).then(() => checkChapter(player, s));
      break;
    }
  }
}
function playTimeTick() {
  const today = dayKey(Date.now());
  for (const player of world2.getAllPlayers()) {
    const s = session(player);
    const p = s.profile;
    p.playSeconds[today] = (p.playSeconds[today] ?? 0) + 10;
    const keys = Object.keys(p.playSeconds).sort();
    while (keys.length > 31) delete p.playSeconds[keys.shift()];
    s.dirty = true;
    if (p.restMin > 0 && p.restSaid !== today && p.playSeconds[today] >= p.restMin * 60 && !s.busy) {
      p.restSaid = today;
      void say(player, line(p, "goodnight", true));
      player.sendMessage("\xA7b[Tiko]\xA7r You played a lot today! Time for a break soon.");
    }
  }
}
async function greet(player) {
  const s = session(player);
  const p = s.profile;
  await wait(100);
  if (!player.isValid) return;
  const today = dayKey(Date.now());
  const newDay = p.day !== today;
  if (newDay) {
    p.day = today;
    p.practiceToday = 0;
    p.diamondsToday = 0;
    if (!p.lanternDays.includes(today)) p.lanternDays.push(today);
    while (p.lanternDays.length > 60) p.lanternDays.shift();
    s.dirty = true;
  }
  if (s.isNew || !p.age) {
    await say(player, [...line(p, "welcome_first", true), ...line(p, "got_book", true)]);
    player.sendMessage("\xA7b[Tiko]\xA7r Hi! I am Tiko the owl. Use your \xA7lWord Book\xA7r to play with me! (A grown-up chooses the age the first time.)");
    return;
  }
  if (newDay) await say(player, line(p, "welcome_back"));
  const wk = weekKey(Date.now());
  if (p.weeklyClaimed !== wk && daysThisWeek(p.lanternDays, Date.now()) >= 4) {
    p.weeklyClaimed = wk;
    s.dirty = true;
    give(player, "minecraft:diamond", 1);
    give(player, "minecraft:emerald", 4);
    addLog(s, "Weekly treasure: played 4 days this week");
    sfx(player, "random.levelup");
    await say(player, line(p, "weekly"));
  }
  await chapterIntro(player, s);
  if (ensureTasks(s, player.id) || newDay) await announceTasks(player, s);
}

// src/menu.ts
import { ActionFormData as ActionFormData3, MessageFormData as MessageFormData2, ModalFormData as ModalFormData3 } from "@minecraft/server-ui";

// ../src/core/learning/errorPatterns.ts
var VOWELS = /* @__PURE__ */ new Set(["a", "e", "i", "o", "u"]);
var DIGRAPHS = ["sh", "ch", "th", "ck"];
function swapBD(s) {
  return s.replace(/[bd]/g, (c) => c === "b" ? "d" : "b");
}
function classifySpelling(target, given) {
  const t = target.toLowerCase();
  const g = given.toLowerCase();
  if (!g || g === t) return null;
  if (/[bd]/.test(t) && swapBD(t) === g) return "bd_reversal";
  for (const dg of DIGRAPHS) {
    const i = t.indexOf(dg);
    if (i < 0) continue;
    const dropFirst = t.slice(0, i) + dg[1] + t.slice(i + 2);
    const dropSecond = t.slice(0, i) + dg[0] + t.slice(i + 2);
    const dropBoth = t.slice(0, i) + t.slice(i + 2);
    if (g === dropFirst || g === dropSecond || g === dropBoth) return "dropped_digraph";
  }
  if (g.length === t.length) {
    let diffs = 0;
    let allVowelDiffs = true;
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== g[i]) {
        diffs++;
        if (!(VOWELS.has(t[i]) && VOWELS.has(g[i]))) allVowelDiffs = false;
      }
    }
    if (diffs > 0 && allVowelDiffs) return "vowel_confusion";
    if ([...t].sort().join("") === [...g].sort().join("")) return "letter_order";
  }
  return null;
}
function detectPatterns(events, words, minCount = 2) {
  const hits = /* @__PURE__ */ new Map();
  const add = (id, ex) => {
    const h = hits.get(id) ?? { id, count: 0, examples: [] };
    h.count++;
    if (h.examples.length < 3 && !h.examples.includes(ex)) h.examples.push(ex);
    hits.set(id, h);
  };
  for (const e of events) {
    if (e.correct || !e.given) continue;
    const target = words.get(e.itemId);
    if (!target) continue;
    if (e.activity === "word_craft") {
      const p = classifySpelling(target.en, e.given);
      if (p) add(p, `${target.en} \u2192 ${e.given}`);
      continue;
    }
    const chosen = words.get(e.given);
    if (!chosen) continue;
    if (target.confusables?.includes(chosen.id) || chosen.confusables?.includes(target.id)) {
      add("confusable_pair", `${target.en} \u2192 ${chosen.en}`);
    } else if (e.activity === "blend_it" && chosen.en[0] === target.en[0]) {
      add("first_letter_guess", `${target.en} \u2192 ${chosen.en}`);
    }
  }
  return [...hits.values()].filter((h) => h.count >= minCount).sort((a, b) => b.count - a.count);
}

// src/menu.ts
var TIER_TEXT = { none: "", bronze: "\xA76bronze", silver: "\xA77silver", gold: "\xA7eGOLD" };
var PATTERN_EN = {
  bd_reversal: "mixes up b and d",
  dropped_digraph: "drops letter pairs like sh / ch / th",
  vowel_confusion: "swaps vowels (a / e / i / o / u)",
  letter_order: "right letters in the wrong order",
  confusable_pair: "confuses similar words (e.g. sheep / ship)",
  first_letter_guess: "guesses from the first letter instead of reading the whole word"
};
async function chooseAge(player, s) {
  void say(player, line(s.profile, "who_plays", true));
  const f = new ActionFormData3().title("\xA7lWho is playing?").body("Grown-up: choose the child's age.\nYounger children only listen; older ones also read, spell and type.");
  const ages = [7, 8, 9, 10, 11];
  ages.forEach((a) => f.button(`\xA7l${a} years old`, ICON.ui(a <= 8 ? "little" : "big")));
  const r = await show(player, f);
  if (!r || r.canceled || r.selection === void 0) return false;
  setAge(s, ages[r.selection]);
  save(player);
  return true;
}
async function openBook(player) {
  const s = session(player);
  if (s.busy) return;
  s.busy = true;
  try {
    if (!s.profile.age) {
      if (!await chooseAge(player, s)) return;
      await chapterIntro(player, s);
      ensureTasks(s, player.id);
      await announceTasks(player, s);
    }
    await mainMenu(player, s);
  } finally {
    s.busy = false;
    s.dirty = true;
  }
}
async function mainMenu(player, s) {
  ensureEngineDay(s);
  while (true) {
    const p = s.profile;
    const ch = CHAPTERS.find((c) => c.n === p.chapter);
    const prog = chapterProgress(s.engine.state, ch);
    const lvl = levelFromXp(p.xp);
    const open = p.tasks.ids.filter((id) => !p.tasks.done.includes(id)).length;
    void say(player, line(p, "menu"));
    const f = new ActionFormData3().title("\xA7lWord Book").body(`\xA7lBook ${ch.n}: ${ch.en}\xA7r
${bar(prog.done, prog.total)}  ${prog.done}/${prog.total} words

Level ${lvl.level} \xA77${TITLES[Math.min(TITLES.length - 1, lvl.level - 1)]}\xA7r
${bar(lvl.into, lvl.need)}  ${lvl.into}/${lvl.need} XP`).button("\xA7lPlay!", ICON.ui("practice")).button(`\xA7lTiko's tasks\xA7r  ${open ? `(${open})` : "done!"}`, ICON.ui("tasks")).button("\xA7lMy word cards", ICON.ui("cards")).button("\xA7lStory books", ICON.ui("story")).button("Parents", ICON.ui("parents"));
    const r = await show(player, f);
    if (!r || r.canceled || r.selection === void 0) return;
    if (r.selection === 0) await practice(player, s);
    else if (r.selection === 1) await tasksScreen(player, s);
    else if (r.selection === 2) await cardsScreen(player, s);
    else if (r.selection === 3) await storyScreen(player, s);
    else if (r.selection === 4) {
      if (await parentsScreen(player, s)) return;
    }
  }
}
async function tasksScreen(player, s) {
  ensureTasks(s, player.id);
  void say(player, line(s.profile, "tasks_intro"));
  while (true) {
    const t = s.profile.tasks;
    const f = new ActionFormData3().title("\xA7lTiko's tasks").body("Tap a task to hear it.");
    for (const id2 of t.ids) {
      const task = TASK_BY_ID.get(id2);
      const w = WORD_BY_ID.get(task.word);
      f.button(`${t.done.includes(id2) ? "\xA7a[done] " : ""}\xA7l${task.en}`, ICON.word(w));
    }
    f.button("Back", ICON.ui("back"));
    const r = await show(player, f);
    if (!r || r.canceled || r.selection === void 0 || r.selection >= t.ids.length) return;
    const id = t.ids[r.selection];
    await say(player, taskClips(s.profile, id));
    if (t.done.includes(id)) continue;
    const d = new ActionFormData3().title("\xA7lTask").body(TASK_BY_ID.get(id).en).button("Listen again", ICON.ui("speaker")).button("Change this task", ICON.ui("gift")).button("Back", ICON.ui("back"));
    const r2 = await show(player, d);
    if (!r2 || r2.canceled) continue;
    if (r2.selection === 0) await say(player, taskClips(s.profile, id));
    if (r2.selection === 1) {
      const nid = skipTask(s, player.id, id);
      if (nid) {
        player.sendMessage(`\xA7b[Tiko]\xA7r ${TASK_BY_ID.get(nid).en}`);
        await say(player, [...line(s.profile, "task_new"), ...taskClips(s.profile, nid)]);
      } else player.sendMessage("\xA77No more changes today.");
    }
  }
}
async function cardsScreen(player, s) {
  void say(player, line(s.profile, "cards_intro"));
  const rank = { gold: 0, silver: 1, bronze: 2, none: 3 };
  while (true) {
    const met = WORDS.filter((w2) => cardTier(s.engine.progress(w2.id)) !== "none").sort((a, b) => rank[cardTier(s.engine.progress(a.id))] - rank[cardTier(s.engine.progress(b.id))]);
    const f = new ActionFormData3().title(`\xA7lWord cards  ${met.length}/${WORDS.length}`).body(`${bar(met.length, WORDS.length)}
` + (met.length ? "Tap a card to hear it. Practise to turn cards silver and gold!" : "No cards yet. Play, or hit a cow, to find your first word!"));
    met.forEach((w2) => f.button(`\xA7l${w2.en}\xA7r  ${TIER_TEXT[cardTier(s.engine.progress(w2.id))]}`, ICON.word(w2)));
    f.button("Back", ICON.ui("back"));
    const r = await show(player, f);
    if (!r || r.canceled || r.selection === void 0 || r.selection >= met.length) return;
    const w = met[r.selection];
    await say(player, [wordEn(w), ...s.profile.hebrew ? [wordHe(w)] : [], wordEn(w)]);
  }
}
async function storyScreen(player, s) {
  const f = new ActionFormData3().title("\xA7lTiko's Library").body("The Hush stole the words from Tiko's books. Learn the words to bring each book back!");
  for (const ch2 of CHAPTERS) {
    const prog = chapterProgress(s.engine.state, ch2);
    const first = WORD_BY_ID.get(ch2.words[0]);
    const state = ch2.n < s.profile.chapter ? "\xA7a[done]" : ch2.n === s.profile.chapter ? `${bar(prog.done, prog.total, 6)} \xA7e${prog.done}/${prog.total}` : "\xA78[locked]";
    f.button(`\xA7lBook ${ch2.n}: ${ch2.en}\xA7r  ${state}`, ch2.n > s.profile.chapter ? ICON.ui("lock") : ICON.word(first));
  }
  const r = await show(player, f);
  if (!r || r.canceled || r.selection === void 0) return;
  const ch = CHAPTERS[r.selection];
  if (ch.n === s.profile.chapter) {
    await chapterIntro(player, s, true);
    await say(player, line(s.profile, "chapter_progress"));
  } else if (ch.n < s.profile.chapter) {
    await say(player, line(s.profile, `chapter${ch.n}`));
  }
}
function report(s) {
  const e = s.engine;
  const st = e.countByState();
  const known = e.knownByAbility();
  const acc = e.accuracy();
  const today = dayKey(Date.now());
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayKey(Date.now() - i * 864e5);
    days.push(`${k.slice(5)}: ${Math.round((s.profile.playSeconds[k] ?? 0) / 60)}m`);
  }
  const hard = e.hardestItems(5).map((x) => `${x.word.en} (${x.errors}/${x.tries} wrong)`);
  const pats = detectPatterns(e.state.events, e.byId).map((x) => `${PATTERN_EN[x.id]}: ${x.examples.join(", ")}`);
  const abil = { recognition: "listening", reading: "reading", production: "spelling", application: "using (tasks)" };
  return [
    `\xA7lAge ${s.profile.age}  |  Book ${s.profile.chapter} of ${CHAPTERS.length}  |  Level ${levelFromXp(s.profile.xp).level}`,
    `Played today: ${Math.round((s.profile.playSeconds[today] ?? 0) / 60)} min`,
    `Last 7 days: ${days.join("  ")}`,
    "",
    `\xA7lWords\xA7r met ${st.introduced + st.learning + st.known + st.mastered} / ${WORDS.length}   known ${st.known + st.mastered}   mastered ${st.mastered}`,
    `Known by skill: ${ABILITIES.map((a) => `${abil[a]} ${known[a]}`).join(", ")}`,
    "\xA77(known = right without help on 3 different days; mastered = still right after 2 weeks)\xA7r",
    `First-try accuracy (recent): ${acc.n ? Math.round(acc.acc * 100) + "%" : "not enough data yet"}`,
    `Tasks today: ${s.profile.tasks.done.length}/${s.profile.tasks.ids.length}`,
    "",
    `\xA7lHardest words:\xA7r ${hard.length ? hard.join(", ") : "none yet"}`,
    pats.length ? `\xA7lPatterns:\xA7r ${pats.join("; ")}` : ""
  ].join("\n");
}
var WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function logText(s) {
  const p = s.profile;
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const t = Date.now() - i * 864e5;
    const k = dayKey(t);
    days.push({ label: `${WEEKDAY[new Date(t).getDay()]} ${k.slice(8)}/${k.slice(5, 7)}`, min: Math.round((p.playSeconds[k] ?? 0) / 60) });
  }
  const max = Math.max(30, ...days.map((d) => d.min));
  const week = days.slice(-7).reduce((a, d) => a + d.min, 0);
  const books = CHAPTERS.map((ch) => {
    const pr = chapterProgress(s.engine.state, ch);
    const done = ch.n < p.chapter;
    return `Book ${ch.n} ${ch.en}: ${done ? bar(1, 1, 8) + " \xA7adone\xA7r" : ch.n === p.chapter ? `${bar(pr.done, pr.total, 8)} ${pr.done}/${pr.total}` : "\xA78locked\xA7r"}`;
  });
  const recent = [...p.log].reverse().slice(0, 25).map((l) => {
    const k = dayKey(l.t);
    return `\xA77${k.slice(8)}/${k.slice(5, 7)}\xA7r  ${l.e}`;
  });
  return [
    "\xA7lPlay time (last 14 days)\xA7r",
    ...days.map((d) => `${d.label}  ${bar(d.min, max, 10)} ${d.min} min`),
    `This week: ${week} min   |   Days played this week: ${days.slice(-7).filter((d) => d.min > 0).length}`,
    "",
    "\xA7lBooks\xA7r",
    ...books,
    "",
    "\xA7lProgress log (newest first)\xA7r",
    ...recent.length ? recent : ["Nothing yet."]
  ].join("\n");
}
async function parentsScreen(player, s) {
  const a = 6 + Math.floor(Math.random() * 7), b = 6 + Math.floor(Math.random() * 7);
  const q = await show(player, new ModalFormData3().title("Grown-ups only").textField(`What is ${a} x ${b}?`, "answer"));
  if (!q || q.canceled || Number(String(q.formValues?.[0] ?? "").trim()) !== a * b) return false;
  while (true) {
    const p = s.profile;
    const f = new ActionFormData3().title("Parents").body(report(s)).button("Play time and progress log").button(`Age: ${p.age} (change)`).button(`Hebrew help: ${p.hebrew ? "ON" : "OFF"}`).button(`Hush blocks: ${p.hushOn ? "ON" : "OFF"}`).button(`Break reminder: ${p.restMin ? `${p.restMin} min` : "OFF"}`).button("Reset this child's progress").button("Back", ICON.ui("back"));
    const r = await show(player, f);
    if (!r || r.canceled || r.selection === void 0 || r.selection === 6) return false;
    if (r.selection === 0) await show(player, new ActionFormData3().title("Play time and progress").body(logText(s)).button("Back", ICON.ui("back")));
    if (r.selection === 1) await chooseAge(player, s);
    if (r.selection === 2) p.hebrew = !p.hebrew;
    if (r.selection === 3) p.hushOn = !p.hushOn;
    if (r.selection === 4) p.restMin = { 0: 30, 30: 45, 45: 60, 60: 0 }[p.restMin] ?? 45;
    if (r.selection === 5) {
      const c = await show(player, new MessageFormData2().title("Reset progress?").body("All words, cards, books and levels for this child in this world will be deleted. This cannot be undone.").button1("Keep progress").button2("Delete progress"));
      if (c && !c.canceled && c.selection === 1) {
        resetPlayer(player);
        player.sendMessage("\xA7cWordCraft progress was reset.");
        return true;
      }
    }
    s.dirty = true;
  }
}

// src/main.ts
function ensureBook(player) {
  if (!hasItem(player, BOOK_ID)) give(player, BOOK_ID, 1);
}
world3.afterEvents.playerSpawn.subscribe((e) => {
  const player = e.player;
  system4.runTimeout(() => {
    if (!player.isValid) return;
    ensureBook(player);
    if (e.initialSpawn) void greet(player);
  }, 40);
});
world3.afterEvents.itemUse.subscribe((e) => {
  if (e.itemStack.typeId === BOOK_ID) void openBook(e.source);
});
world3.beforeEvents.playerInteractWithBlock.subscribe((e) => {
  if (e.block.typeId !== HUSH_ID) return;
  e.cancel = true;
  if (!e.isFirstEvent) return;
  const player = e.player;
  const loc = e.block.location;
  system4.run(() => void openHush(player, loc));
});
world3.afterEvents.entityHitBlock.subscribe((e) => {
  if (e.damagingEntity.typeId !== "minecraft:player" || e.hitBlock.typeId !== HUSH_ID) return;
  void openHush(e.damagingEntity, e.hitBlock.location);
});
world3.afterEvents.entityHitEntity.subscribe((e) => {
  if (e.damagingEntity.typeId === "minecraft:player") label(e.damagingEntity, "e", e.hitEntity.typeId);
});
world3.afterEvents.playerInteractWithEntity.subscribe((e) => label(e.player, "e", e.target.typeId));
world3.afterEvents.playerBreakBlock.subscribe((e) => label(e.player, "b", e.brokenBlockPermutation.type.id));
world3.afterEvents.playerLeave.subscribe((e) => forget(e.playerId));
world3.beforeEvents.playerLeave.subscribe((e) => {
  const p = e.player;
  system4.run(() => {
    if (p.isValid) save(p);
  });
});
system4.afterEvents.scriptEventReceive.subscribe((e) => {
  const p = e.sourceEntity;
  if (!p || p.typeId !== "minecraft:player") return;
  const player = p;
  if (e.id === "wordcraft:book") give(player, BOOK_ID, 1);
  if (e.id === "wordcraft:reset") {
    resetPlayer(player);
    player.sendMessage("WordCraft progress reset.");
  }
  if (e.id === "wordcraft:hush") {
    const s = session(player);
    s.profile.hush.lastSpawn = 0;
    s.profile.hush.spawned = 0;
    s.profile.hush.active = null;
  }
});
startAutosave();
system4.runInterval(hushTick, 600);
system4.runInterval(taskTick, 40);
system4.runInterval(heldItemTick, 10);
system4.runInterval(playTimeTick, 200);
console.log("[WordCraft] loaded");
