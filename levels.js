/** Level data for Dress Maisy sticker game. Coordinates are fractions of scene box. */
window.MAISY_LEVELS = [
  {
    id: 3,
    scene: "assets/scenes/page-03.jpg",
    gif: "assets/gifs/level-03.gif",
    en: "Find a vest to match Maisy’s best knickers.",
    zh: "找一件和 Maisy 爱心内裤配套的背心。",
    landscape: false,
    targets: [
      {
        id: "vest",
        item: "vest-green-hearts.png",
        x: 0.50, y: 0.36, w: 0.28, h: 0.22,
        placeScale: 0.85
      }
    ],
    choices: ["vest-green-hearts.png", "vest-blue.png", "sweater-yellow.png", "pirate-shirt.png"]
  },
  {
    id: 4,
    scene: "assets/scenes/page-04.jpg",
    gif: "assets/gifs/level-04.gif",
    en: "Find dungarees to wear over her blue knickers.",
    zh: "找一条背带裤，套在蓝色内裤外面。",
    landscape: false,
    targets: [
      { id: "dungarees", item: "dungarees.png", x: 0.50, y: 0.42, w: 0.32, h: 0.38, placeScale: 0.95 }
    ],
    choices: ["dungarees.png", "tutu.png", "swimsuit.png", "rain-boots.png"]
  },
  {
    id: 5,
    scene: "assets/scenes/page-05.jpg",
    gif: "assets/gifs/level-05.gif",
    en: "Can you find Maisy’s kite? And her sweater?",
    zh: "找找 Maisy 的风筝，还有她的毛衣。",
    landscape: false,
    targets: [
      { id: "sweater", item: "sweater-red-dots.png", x: 0.28, y: 0.42, w: 0.26, h: 0.22, placeScale: 0.55 },
      { id: "kite", item: "kite.png", x: 0.62, y: 0.22, w: 0.28, h: 0.24, placeScale: 0.55 }
    ],
    choices: ["kite.png", "sweater-red-dots.png", "balloon.png", "crown.png", "vest-green-hearts.png"]
  },
  {
    id: 6,
    scene: "assets/scenes/page-06.jpg",
    gif: "assets/gifs/level-06.gif",
    en: "Which animals live in the park?",
    zh: "哪些动物住在公园里？把它们贴上去吧。",
    landscape: false,
    targets: [
      { id: "bird", item: "bird.png", x: 0.25, y: 0.28, w: 0.22, h: 0.18, placeScale: 0.55 },
      { id: "squirrel", item: "squirrel.png", x: 0.35, y: 0.62, w: 0.22, h: 0.18, placeScale: 0.55 }
    ],
    choices: ["bird.png", "squirrel.png", "rabbit.png", "fish.png", "crab.png", "panda.png"]
  },
  {
    id: 7,
    scene: "assets/scenes/page-07.jpg",
    gif: "assets/gifs/level-07.gif",
    en: "Find Maisy’s pirate clothes.",
    zh: "找出 Maisy 的海盗衣服（上衣和帽子）。",
    landscape: false,
    targets: [
      { id: "pirate-shirt", item: "pirate-shirt.png", x: 0.50, y: 0.38, w: 0.30, h: 0.22, placeScale: 0.8 },
      { id: "pirate-hat", item: "pirate-hat.png", x: 0.50, y: 0.14, w: 0.30, h: 0.14, placeScale: 0.7 }
    ],
    choices: ["pirate-shirt.png", "pirate-hat.png", "crown.png", "sweater-yellow.png", "tutu.png"]
  },
  {
    id: 8,
    scene: "assets/scenes/page-08.jpg",
    gif: "assets/gifs/level-08.gif",
    en: "Find Queen Maisy’s crown.",
    zh: "找出女王 Maisy 的皇冠。",
    landscape: true,
    targets: [
      { id: "crown", item: "crown.png", x: 0.48, y: 0.16, w: 0.24, h: 0.16, placeScale: 0.55 }
    ],
    choices: ["crown.png", "pirate-hat.png", "rain-hat.png", "kite.png"]
  },
  {
    id: 9,
    scene: "assets/scenes/page-09.jpg",
    gif: "assets/gifs/level-09.gif",
    en: "Dress Maisy for the beach.",
    zh: "给 Maisy 穿上沙滩装。",
    landscape: false,
    targets: [
      { id: "swimsuit", item: "swimsuit.png", x: 0.50, y: 0.42, w: 0.28, h: 0.30, placeScale: 0.7 }
    ],
    choices: ["swimsuit.png", "pajamas.png", "tutu.png", "pirate-shirt.png"]
  },
  {
    id: 10,
    scene: "assets/scenes/page-10.jpg",
    gif: "assets/gifs/level-10.gif",
    en: "What else can you see at the beach?",
    zh: "海滩上还能看到什么？贴上沙堡和小船吧。",
    landscape: true,
    targets: [
      { id: "sandcastle", item: "sandcastle.png", x: 0.28, y: 0.78, w: 0.24, h: 0.22, placeScale: 0.55 },
      { id: "sailboat", item: "sailboat.png", x: 0.55, y: 0.48, w: 0.24, h: 0.22, placeScale: 0.5 }
    ],
    choices: ["sandcastle.png", "sailboat.png", "seashell.png", "starfish.png", "squirrel.png", "crown.png"]
  },
  {
    id: 11,
    scene: "assets/scenes/page-11.jpg",
    gif: "assets/gifs/level-11.gif",
    en: "Dress Maisy as a ballerina.",
    zh: "把 Maisy 打扮成芭蕾舞演员。",
    landscape: false,
    targets: [
      { id: "tutu", item: "tutu.png", x: 0.50, y: 0.40, w: 0.34, h: 0.28, placeScale: 0.85 }
    ],
    choices: ["tutu.png", "dungarees.png", "swimsuit.png", "vest-green-hearts.png"]
  },
  {
    id: 12,
    scene: "assets/scenes/page-12.jpg",
    gif: "assets/gifs/level-12.gif",
    en: "Dress Maisy for the rain.",
    zh: "雨衣已经穿好啦，再补上雨靴和伞。",
    landscape: true,
    targets: [
      { id: "boots", item: "rain-boots.png", x: 0.50, y: 0.72, w: 0.30, h: 0.18, placeScale: 0.55 },
      { id: "umbrella", item: "umbrella.png", x: 0.28, y: 0.35, w: 0.26, h: 0.28, placeScale: 0.55 }
    ],
    choices: ["rain-boots.png", "umbrella.png", "rain-hat.png", "crown.png", "kite.png"]
  },
  {
    id: 13,
    scene: "assets/scenes/page-13.jpg",
    gif: "assets/gifs/level-13.gif",
    en: "Can you find Maisy’s blue painting smock?",
    zh: "找出 Maisy 的蓝色画画罩衫。",
    landscape: false,
    targets: [
      { id: "smock", item: "smock-blue.png", x: 0.52, y: 0.40, w: 0.30, h: 0.26, placeScale: 0.75 }
    ],
    choices: ["smock-blue.png", "sweater-yellow.png", "vest-blue.png", "pirate-shirt.png"]
  },
  {
    id: 14,
    scene: "assets/scenes/page-14.jpg",
    gif: "assets/gifs/level-14.gif",
    en: "And can you put another picture on her easel?",
    zh: "再在画架上贴另一幅画吧。",
    landscape: false,
    targets: [
      { id: "picture", item: "picture-flower.png", x: 0.50, y: 0.38, w: 0.28, h: 0.28, placeScale: 0.7 }
    ],
    choices: ["picture-flower.png", "picture-house.png", "moon.png", "fish.png"]
  },
  {
    id: 15,
    scene: "assets/scenes/page-15.jpg",
    gif: "assets/gifs/level-15.gif",
    en: "It’s bedtime. What can Maisy see outside?",
    zh: "睡觉时间到了。窗外还能看到什么？（月亮）",
    landscape: false,
    targets: [
      { id: "moon", item: "moon.png", x: 0.35, y: 0.22, w: 0.22, h: 0.18, placeScale: 0.45 }
    ],
    choices: ["moon.png", "sun.png", "bird.png", "kite.png"]
  },
  {
    id: 16,
    scene: "assets/scenes/page-16.jpg",
    gif: "assets/gifs/level-16.gif",
    en: "Can you find her pyjamas and her panda?",
    zh: "找出她的睡衣和熊猫玩偶。",
    landscape: false,
    targets: [
      { id: "pajamas", item: "pajamas.png", x: 0.50, y: 0.42, w: 0.30, h: 0.36, placeScale: 0.85 },
      { id: "panda", item: "panda.png", x: 0.72, y: 0.55, w: 0.22, h: 0.22, placeScale: 0.55 }
    ],
    choices: ["pajamas.png", "panda.png", "swimsuit.png", "pirate-hat.png", "rabbit.png"]
  }
];
