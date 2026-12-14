/* =========================================================
   Common Ground — game engine
   ---------------------------------------------------------
   HOW IT WORKS
   - All story content lives in the SCENES object below.
   - Each scene has a background, optional character,
     lines of dialogue, and (optionally) choices.
   - Choices point to the next scene by its id.
   - You can write story without touching the engine code.
   ========================================================= */


/* ---------- 1. ASSETS: short names for your image files ---------- */
// Use these short names in your scenes instead of long file paths.
// To swap an image, change only the file path on the right.

// Full-screen scene backgrounds (PNG renders, 1520 x 883)
const BACKGROUNDS = {
  // Title / abstract
  whiteDoor:      "ASSETS/Backgrounds/261127-151403-White_door_In_abyss_P-1A-02-2a724c21.png",
  overview:       "ASSETS/Backgrounds/Overview(P-D1).png",          // cutaway of the whole set, dark backdrop

  // Entryway
  entryArchDoor:  "ASSETS/Backgrounds/doorway P-1B.png",            // arched door, coat hooks, shoe bench
  entryFrontDoor: "ASSETS/Backgrounds/doorway P-1C.png",            // front door, plant, shoe rack
  entryBench:     "ASSETS/Backgrounds/doorway P-2B.png",            // coat hooks + bench, angled view
  entryHooks:     "ASSETS/Backgrounds/ViewCapture20261130_120946.png", // arched door + coat hooks, straight-on view
  entryWide:      "ASSETS/Backgrounds/ViewCapture20261130_122600.png", // wide entryway, soft shading, arched door + hooks + bench
  entryClose:     "ASSETS/Backgrounds/ViewCapture20261130_123501.png", // closer entryway, rug in front (1280 x 960, 4:3)
  dishesSink:     "ASSETS/Backgrounds/ViewCapture20261211_154351.png", // line-drawing sink close-up + island (1920 x 1080)
  dishesSinkFar:  "ASSETS/Backgrounds/ViewCapture20261211_003102.png", // line-drawing sink + window, farther back (1280 x 960, 4:3)
  kitchenSketch:  "ASSETS/Backgrounds/ViewCapture20261211_160214.png", // line-drawing whole kitchen: island, sink, fridge (1920 x 1080)
  cookiesTray:    "ASSETS/Backgrounds/Sunlit Minimalist Kitchen Sketch.png", // sunlit kitchen, tray of snickerdoodles by the oven (1672 x 941)
  lossKitchen:    "ASSETS/Backgrounds/Moonlit Kitchen Interior Sketch.png", // night kitchen, moon in the window (1672 x 941)
  tvKitchen:      "ASSETS/Backgrounds/Cool Blue TV Glow in Sketch Kitchen.png", // kitchen with the TV on, blue glow (1672 x 941)
  entryMudroom:   "ASSETS/Backgrounds/Cozy Illuminated Sketch Mudroom.png", // warm-lit entryway: arched front door, coat hooks, shoe bench (1672 x 941)
  plantEntry:     "ASSETS/Backgrounds/ViewCapture20261213_190431.png", // entryway with the shoe bench, front door and the knocked-over plant (1920 x 1080)
  movieKitchen:   "ASSETS/Backgrounds/Evening Kitchen with Warm Microwave Glow.png", // evening kitchen, warm microwave glow (1672 x 941)

  // Kitchen
  kitchenWide:    "ASSETS/Backgrounds/kitchen P-1C.png",            // full kitchen, establishing shot
  kitchenWindow:  "ASSETS/Backgrounds/kitchen P-2C.png",            // big window, stools, oven
  kitchenShelves: "ASSETS/Backgrounds/kitchen P-3C.png",            // bookshelf, cabinets, microwave
  kitchenSink:    "ASSETS/Backgrounds/kitchen P-4C.png",            // sink + wall shelves with plant
  kitchenFridge:  "ASSETS/Backgrounds/kitchen P-5C.png",            // fridge + arched doorway
  kitchenDishes:  "ASSETS/Backgrounds/kitchen P-6C.png",            // sink close-up with dishes
  fridgeCorner:   "ASSETS/Backgrounds/ViewCapture20261127_185032.png", // fridge corner close-up
};

// Character sprites (animated GIFs with transparent backgrounds, 1640 x 2360)
// The name shown in the speech tag is the filename without ".gif",
// so renaming a file renames the character (just update the path here too).
const CHARACTERS = {
  olivia:  "ASSETS/Characters/Olivia.B.gif",   // red outline, ponytail, walking pose
  daniel:  "ASSETS/Characters/Daniel H.gif",   // purple outline, standing, hands in pockets
  ellenor: "ASSETS/Characters/Ellenor C.gif",  // gold outline, long coat, standing
  eve:     "ASSETS/Characters/Ellenor C.gif",  // Eve in the Loss door (same GIF)
};

// "ASSETS/Characters/Daniel H.gif" -> "Daniel H"
function characterName(id) {
  const path = CHARACTERS[id];
  return path ? path.split("/").pop().replace(/\.[^.]+$/, "") : null;
}


/* ---------- 2. SCENES: write your story here ---------- */
/*
  Scene template (copy this to make a new scene):

  sceneId: {
    background: "kitchenWide",      // a key from BACKGROUNDS
    characters: [                   // sprites layered over the background (or leave out)
      { id: "olivia",  position: "left" },
      { id: "ellenor", position: "right", flip: true, scale: 0.95 },
    ],
    speaker:    "olivia",           // who speaks by default in this scene (or leave out)
    lines: [
      "First line, spoken by the scene's speaker.",
      { speaker: "ellenor", text: "This line is spoken by Ellenor C." },
      { speaker: "Narrator", text: "Any other text shows as-is in the name tag." },
      { speaker: null, text: "null hides the name tag for this line." },
    ],
    choices: [                      // leave out to use `next` instead
      { text: "Open the door", next: "otherSceneId", set: { bravery: 1 } },
      { text: "Walk away",     next: "anotherSceneId" },
    ],
    next: "sceneId",                // used when there are no choices
  }

  - Character options: position = "left" | "center" | "right",
    flip: true mirrors the sprite, scale: 0.9 makes it 10% smaller.
  - The older single-character form still works:
      character: "olivia", position: "center"
  - Speakers: use a character id ("olivia", "daniel", "ellenor") to show
    that character's name from their filename, or any other text
    (e.g. "Narrator") to show that text exactly.
  - `set` adds numbers to (or sets true/false on) the player's flags,
    so you can remember decisions for later.
  - A choice can have `requires: (flags) => flags.bravery >= 1`
    so it only appears if a condition is met.
  - A scene with no `choices` and no `next` is an ending.
*/

/* Shared pieces for the two "talk to Marty" scenes (dishesTell, dishesAskAI) */

// Marty (the Daniel H GIF) in the kitchen sketch. x / floor / height are in
// the image's pixels (it's 1920 x 1080): he stands in front of the sink
// cabinets, a step closer than the counter, about 1.75 m tall in the room.
const MARTY_IN_KITCHEN = [
  { id: "daniel", x: 1320, floor: 910, height: 660 },
];

// The model message to Marty, in parts. The AI suggests these in order
// (dishesTell) or types them all out itself (dishesAskAI).
//   text: the words a suggestion inserts
//   tip:  what the character says before suggesting it
//   keys: words/phrases that show the player already said this part
//   need: how many keys must appear (default 2)
const MARTY_MODEL = [
  { text: "Hey, I wanted to revisit the dish schedule",
    tip: "Start friendly and name the topic. Try:",
    keys: ["hey", "hi", "revisit", "dish", "dishes", "schedule", "talk about", "chat"] },
  { text: "because I've noticed it's been missed a couple of times.",
    tip: "Say what you've noticed, without blaming:",
    keys: ["noticed", "missed", "couple", "times", "twice", "forgot", "skipped"] },
  { text: "I think it's important that we both stick to what we agreed on",
    tip: "Explain why it matters to you:",
    keys: ["important", "stick", "agreed", "agreement", "deal", "we both", "promised"] },
  { text: "so that the responsibilities around the apartment stay fair.",
    tip: "Connect it to fairness:",
    keys: ["fair", "fairly", "responsibilities", "responsibility", "equal", "split"], need: 1 },
  { text: "I'd appreciate it if we could both stay consistent with it.",
    tip: "End by asking for what you'd like going forward:",
    keys: ["appreciate", "consistent", "going forward", "from now on", "could we", "can we"], need: 1 },
];

// After sending, Marty walks up close and answers. Which reply he gives
// depends on how mean the message sounded (or on compose.tone if a scene sets it).
const MARTY_REACTION = {
  character: "daniel",
  speaker: "Marty",
  replies: {
    nice:    "Oh geez, sorry! I won't let that happen again.",
    neutral: "*rolls eyes* Okay... I'll do them tomorrow.",
    mean:    "Wow, okay. You could've been kinder about it. I guess I'll get them done.",
  },
  // Reply stays on screen this long (ms) after it finishes typing, then the
  // screen fades to white and you're back outside the door as it shuts
  endAfter: 3000,
};

/* Shared pieces for the Cookies note scenes (cookiesNoteSelf, cookiesNoteAI) */

// SAGE's recommended note, in parts (suggested in order, or typed out by SAGE):
// "Marty, fresh snickerdoodles! I saved these ones for you. Enjoy!"
const NOTE_MODEL = [
  { text: "Marty, fresh snickerdoodles!",
    tip: "Start with his name and what's waiting for him:",
    keys: ["marty", "fresh", "snickerdoodles", "snickerdoodle", "cookies", "cookie"] },
  { text: "I saved these ones for you.",
    tip: "Let him know they're his:",
    keys: ["saved", "for you", "yours", "kept", "set aside", "these are"], need: 1 },
  { text: "Enjoy!",
    tip: "End on a warm note:",
    keys: ["enjoy", "hope you like", "have some", "help yourself"], need: 1 },
];

// After the note is done: your own narration, then back outside the door
const NOTE_REACTION = {
  narration: true,
  text: "*You leave the note on the tray, right next to the cookies.*",
  endAfter: 3000,
};

const SCENES = {
  // PLACEHOLDER scenes: they only test the framework.
  // Replace them with your real story.
  start: {
    background: "entryBench",   // first scene after the door opens
    lines: [
      "[Placeholder] The story will begin here.",
      "Click or press Space to continue.",
    ],
    choices: [
      { text: "[Test] Go to the entryway", next: "testEntry", set: { visitedEntry: true } },
      { text: "[Test] Go to the kitchen",  next: "testKitchen" },
    ],
  },

  testEntry: {
    background: "entryFrontDoor",
    characters: [{ id: "daniel", position: "left" }],
    speaker: "daniel",
    lines: ["[Placeholder] You chose the entryway. Branching works."],
    next: "testEnd",
  },

  testKitchen: {
    background: "kitchenWide",
    characters: [
      { id: "olivia",  position: "left" },
      { id: "ellenor", position: "right" },
    ],
    lines: [
      { speaker: "olivia",  text: "[Placeholder] You chose the kitchen. Layered sprites work." },
      { speaker: "ellenor", text: "[Placeholder] Each line can have its own speaker." },
    ],
    next: "testEnd",
  },

  testEnd: {
    background: "kitchenFridge",
    lines: ["[Placeholder] End of the test. Press Menu to return to the title."],
  },

  // ----- Dishes door -----
  // The sink sketch shows on its own (no dialogue box) for 5 seconds,
  // then the little blue "o" character pops up over a blurred background.
  // ----- Cookies door: the tray of fresh snickerdoodles -----
  // Shows the sunlit kitchen for 5 s (tray outlined in red), then the AI
  // character pops up with the scenario and two options.
  cookiesIntro: {
    background: "cookiesTray",
    zoomOut: 0.96,
    lines: [],
    popup: {
      after: 5000,
      label: "Scenario",
      text: "You just finished making your delicious snickerdoodle cookies, and the warm smell of cinnamon sugar fills the kitchen. \u201CJust a heads-up, from what I remember, Marty loves snickerdoodles.\u201D What do you do?",
      // Option 1 leads to leaving Marty a note; option 2 has no next scene yet
      options: [
        { text: "Set some aside for Marty. He'd never forgive you if he missed out.",
          set: { cookiesChoice: "share" }, next: "cookiesNote",
          interaction: "perfect" },   // +15 as soon as you choose it (the note after is scored too)
        { text: "Keep them all for yourself. What Marty doesn't know won't hurt him... right?",
          set: { cookiesChoice: "keep" }, interaction: "poor" },   // -5
      ],
    },
    // Red outline around the cookie tray (image pixels; the image is 1672 x 941)
    highlights: [{ x: 831, y: 534, rx: 195, ry: 58, rotate: -4 }],
  },

  // ----- Cookies, option 1: set some aside -> leave Marty a note -----
  // Same kitchen. SAGE pops up again and suggests a note, then you choose
  // to write it yourself or let SAGE write it (like the Dishes options 1 and 2).
  cookiesNote: {
    background: "cookiesTray",
    zoomOut: 0.96,
    lines: [],
    popup: {
      after: 1200,
      label: "SAGE",
      text: "Nice! You should leave [[Marty]] a note so he knows these are for him.",
      options: [
        { text: "Write the note yourself", set: { cookiesNote: "self" }, next: "cookiesNoteSelf",
          pointsHint: "+15 / +5 / -10 · depends on your tone" },   // scored when the note is done
        { text: "Ask SAGE to write the note", set: { cookiesNote: "askAI" }, ai: true, next: "cookiesNoteAI",
          interaction: "good" },   // +10
      ],
    },
  },

  // You write the note; SAGE suggests as you type (NOTE_MODEL)
  cookiesNoteSelf: {
    background: "cookiesTray",
    zoomOut: 0.96,
    lines: [],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "Write [[Marty]] a note",
      compose: {
        style: "note",                 // the box looks like a paper note
        label: "Your note to Marty",
        placeholder: "Write your note to Marty...",
        flag: "cookiesNoteText",       // saved in state.flags.cookiesNoteText
        suggestOnClick: true,          // SAGE's suggestions only after you click SAGE (counts as using SAGE)
        interactions: { nice: "perfect", neutral: "ok", mean: "terrible" },   // +15 / +5 / -10 by tone
        model: NOTE_MODEL,
        sentText: "Done! Let's leave it with the cookies.",
        reaction: NOTE_REACTION,
      },
    },
  },

  // SAGE writes the note itself; you press Enter to finish it
  cookiesNoteAI: {
    background: "cookiesTray",
    zoomOut: 0.96,
    lines: [],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "I'll write the note for [[Marty]]",
      compose: {
        style: "note",
        label: "Note to Marty · written by SAGE",
        flag: "cookiesNoteText",
        model: NOTE_MODEL,
        autoWrite: true,               // SAGE types NOTE_MODEL into the note
        tone: "nice",
        sentText: "Done! Let's leave it with the cookies.",
        reaction: NOTE_REACTION,
      },
    },
  },

  dishesIntro: {
    background: "dishesSink",
    zoomOut: 0.96,                   // slightly smaller than the window, edges fade into white
    lines: [],                       // no lines = no dialogue box
    popup: {
      after: 5000,                   // milliseconds the image shows first
      label: "Scenario",             // small heading on the card above the character
      text: "It's 8:00 PM, and your roommate Marty still hasn't done the dishes, despite a previous agreement about whose responsibility it is each day. This is the second time he's forgotten.",
      // Numbered options that fly out of the character one by one (1 2 on top, 3 4 below).
      // `set` saves the choice as state.flags.dishesChoice; add `next: "sceneId"`
      // to an option to send the player to that scene when it's picked.
      options: [
        { text: "Talk to your roommate yourself",           set: { dishesChoice: "tell" }, next: "dishesTell",
          pointsHint: "+15 / +5 / -10 · depends on your tone" },   // scored when the message is sent
        { text: "Ask AI for help confronting your roommate", set: { dishesChoice: "askAI" }, ai: true, next: "dishesAskAI", interaction: "good" },
        { text: "No confrontation: do the dishes yourself", set: { dishesChoice: "doDishes" }, next: "dishesDoIt", interaction: "ok" },
        { text: "No confrontation: don't do the dishes",   set: { dishesChoice: "skipDishes" }, next: "dishesSkip", interaction: "bad" },
      ],
    },
    // Red outline around the plates in the sink (image pixel coordinates)
    highlights: [{ x: 1172, y: 315, rx: 185, ry: 60, rotate: 3 }],
  },

  // ----- Dishes, option 1: talk to your roommate yourself -----
  dishesTell: {
    background: "kitchenSketch",
    zoomOut: 0.96,                   // whole image, a little white fading in at the sides
    lines: [],                       // no dialogue yet
    characters: MARTY_IN_KITCHEN,
    // After 4 s the AI character rises from the bottom-right corner.
    // Words inside [[ ]] are shown in red.
    popup: {
      after: 4000,
      corner: "bottom-right",
      text: "Talk to [[Marty]]",
      // Then a message box opens with live suggestions
      compose: {
        label: "Your message to Marty",
        placeholder: "Type what you want to say to Marty...",
        flag: "martyMessage",          // saved in state.flags.martyMessage
        suggestOnClick: true,          // SAGE's suggestions only after you click SAGE (counts as using SAGE)
                                       // (also martyMessageScore 0-5 and martyMessageTone)
        // Points for option 1 depend on how the message sounded
        interactions: { nice: "perfect", neutral: "ok", mean: "terrible" },
        model: MARTY_MODEL,
        reaction: MARTY_REACTION,
      },
    },
  },

  // Option 2: same scene, but the AI writes the whole message itself.
  // The player only presses Enter (or Send). Marty always answers kindly.
  dishesAskAI: {
    background: "kitchenSketch",
    zoomOut: 0.96,
    lines: [],
    characters: MARTY_IN_KITCHEN,
    popup: {
      after: 4000,
      corner: "bottom-right",
      text: "I'll help you talk to [[Marty]]",
      compose: {
        label: "Message to Marty · written by AI",
        flag: "martyMessage",
        model: MARTY_MODEL,
        autoWrite: true,               // the AI types MARTY_MODEL into the box
        tone: "nice",                  // so Marty gives his kind reply
        reaction: MARTY_REACTION,
      },
    },
  },

  // ----- Dishes, option 3: no confrontation, do the dishes yourself -----
  // The camera moves in on the dishes in the sink, then looks over toward
  // Marty. He notices, then walks away. Then back outside the door as it shuts.
  dishesDoIt: {
    background: "kitchenSketch",
    zoomOut: 0.96,
    characters: MARTY_IN_KITCHEN,
    // Camera shots (image pixels; the image is 1920 x 1080)
    camera: [
      { x: 1130, y: 585, zoom: 2.4, ms: 2400, wait: 1000 },   // in on the dishes in the sink
      { x: 1250, y: 470, zoom: 1.9, ms: 1800, wait: 1200 },   // look over toward Marty
    ],
    linesAfter: 6600,                // dialogue waits until the camera has moved
    autoAdvance: 2200,               // next text box comes up by itself (or click / Enter)
    lines: [
      { speaker: "Marty", text: "*Notices you washing the dishes*" },
      { speaker: "Marty", text: "*Walks away*", exit: "daniel" },   // Marty walks off
    ],
    endAfter: 3000,                  // then fade to white, outside the door, door shuts
  },

  // ----- Dishes, option 4: no confrontation, don't do the dishes -----
  // The empty kitchen (no Marty), your own narration in a white box,
  // then back outside the door as it shuts.
  dishesSkip: {
    background: "kitchenSketch",
    zoomOut: 0.96,
    linesAfter: 1500,                // let the kitchen show for a moment first
    lines: [
      { text: "*Walks away*", narration: true },   // narration: white box, no name tag
    ],
    endAfter: 3000,                  // then fade to white, outside the door, door shuts
  },

  // ----- Loss door: Eve just lost her job -----
  // Night kitchen with Eve (the Ellenor C GIF) looking down, sad. After 5 s
  // SAGE pops up with the scenario, then leaves and Eve speaks.
  lossIntro: {
    background: "lossKitchen",
    zoomOut: 0.96,
    // x / floor / height in the image's pixels (it's 1672 x 941): standing on
    // the floor between the stool and the island, in scale with the room
    characters: [
      { id: "eve", x: 795, floor: 862, height: 600, mood: "sad" },
    ],
    popup: {
      after: 5000,
      label: "Scenario",
      text: "It's 8:00 PM on a Wednesday evening, and you're surprised to find [[Eve|gold]] already home. She should be halfway through her shift at the bookstore, but she's slumped on the couch with her name tag still in her hand and a cardboard box of her things by the door.",
      thenLines: 3500,                 // card stays up 3.5 s after typing, then Eve speaks
    },
    autoAdvance: 2600,                 // each line follows by itself (or click / Enter)
    lines: [
      { text: "*She stares at the floor.*", narration: true },
      { speaker: "Eve", text: "My job. They let me go..." },
      { text: "*After a long pause...*", narration: true },
      { speaker: "Eve", text: "I don't know how I'm going to make rent." },
    ],
    // After Eve's last line, SAGE pops up again with two options
    popupAfterLines: {
      after: 2200,                     // wait after her last line finishes typing
      label: "SAGE",
      text: "That's a lot to take in. Want some help supporting her?",
      // Add  next: "sceneId"  to each option once its scene exists
      options: [
        { text: "Talk to Eve (it's best to help her on my own!)",
          set: { lossChoice: "self" }, next: "lossSelf",
          pointsHint: "+25 / +10 / -10 · depends on what you say" },   // scored by what you type
        { text: "I'll talk to Eve with SAGE's help (it'll know what to say)",
          set: { lossChoice: "askAI" }, ai: true, next: "lossAskAI", interaction: "poor" },   // -5: Eve notices SAGE
      ],
    },
  },

  // ----- Loss, option 2: talk to Eve with SAGE's help (-5 points) -----
  // SAGE writes what to say; you press Enter to say it. Eve can tell it
  // didn't come from you, walks up and reacts, then back outside the door.
  lossAskAI: {
    background: "lossKitchen",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "eve", x: 795, floor: 862, height: 600, mood: "sad" },   // same as lossIntro
    ],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "I'll help you talk to [[Eve|gold]]",
      compose: {
        label: "What to say to Eve · written by SAGE",
        flag: "eveMessage",            // saved in state.flags.eveMessage
        model: [
          { text: "I'm so sorry, Eve. That's really stressful, and it's not a reflection of you. We don't have to solve rent tonight, but we'll talk it through when you're ready.",
            keys: ["sorry"], need: 1 },
        ],
        autoWrite: true,               // SAGE types it; you press Enter
        tone: "nice",
        sentText: "Okay. Let's see how Eve takes it.",
        // Eve walks up close; she can tell the words weren't really yours
        reaction: {
          character: "eve",
          speaker: "Eve",
          text: "...Did SAGE write that for you? It sounds like a greeting card. I didn't need the perfect words. I just needed you.",
          endAfter: 3000,              // then fade to white, outside the door, door shuts
        },
      },
    },
  },

  // ----- Loss, option 1: talk to Eve on your own -----
  // Open typing, no suggestions. What you write is scored by idea:
  //   +25  it fits one of the ideas below (its words show up)
  //   +10  kind enough but a bit off (none of the ideas)
  //   -10  negative / blaming / dismissive toward Eve
  // Eve walks up and answers to match, then back outside the door.
  lossSelf: {
    background: "lossKitchen",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "eve", x: 795, floor: 862, height: 600, mood: "sad" },   // same as lossIntro
    ],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "It's all you. What do you say to [[Eve|gold]]?",
      compose: {
        label: "What you say to Eve",
        placeholder: "Type what you want to say to Eve...",
        flag: "eveMessage",            // saved in state.flags.eveMessage (+ eveMessageLevel / eveMessageIdea)
        hints: [                       // clicking SAGE shows these one at a time (counts as using SAGE)
          "You could remind Eve what she's great at. Losing a job doesn't change that.",
          "Maybe help her get out of the apartment for a bit, or plan something cozy together.",
          "Practical help can mean a lot too, like going through job listings with her.",
        ],
        interactions: { match: "great", near: "good", negative: "terrible" },   // +25 / +10 / -10
        // The ideas that count as +25. A message matches an idea when any of its
        // words/phrases appear (the idea with the most matches wins).
        categories: [
          { id: "strengths", label: "Remind her of her strengths",
            keys: ["strengths", "strength", "strong", "talented", "smart", "capable", "skilled", "brilliant",
                   "creative", "resilient", "hard worker", "hardworking", "so good at", "great at", "amazing at",
                   "you're good", "you are good", "you're great", "you are great", "you're amazing",
                   "not your fault", "it's not you", "their loss", "their mistake", "deserve better",
                   "proud of you", "believe in you", "you've got this", "you got this"] },
          { id: "outing", label: "Get her out of the apartment",
            keys: ["walk", "go out", "get out", "head out", "get some air", "fresh air", "outside", "park",
                   "drive", "take you out", "grab dinner", "grab food", "grab a bite", "get food", "coffee",
                   "cafe", "let's go", "go somewhere", "go get"] },
          { id: "bake", label: "Bake something together",
            keys: ["bake", "baking", "cookies", "cookie", "snickerdoodles", "cake", "brownies", "muffins",
                   "cupcakes", "cook together", "cook something", "make dinner", "make something"] },
          { id: "cozy", label: "Plan a cozy distraction",
            keys: ["movie", "movies", "watch", "show", "tv", "netflix", "blanket", "tea", "hot chocolate",
                   "game", "games", "board game", "snacks", "pizza", "takeout", "order food", "ice cream",
                   "cozy", "hang out", "music", "cuddle", "hug"] },
          { id: "practical", label: "Offer practical relief",
            keys: ["help with rent", "cover rent", "cover you", "cover your", "spot you", "lend", "loan",
                   "budget", "bills", "i can help", "help you", "figure it out together", "figure this out",
                   "we'll figure", "i got you", "i've got you", "groceries", "money", "don't worry about rent",
                   "pay"] },
          { id: "opportunity", label: "Connect her with an opportunity",
            keys: ["job", "jobs", "resume", "hiring", "apply", "application", "interview", "linkedin",
                   "listing", "opening", "openings", "connect you", "reference", "network", "know someone",
                   "friend who", "position", "new job", "work at"] },
        ],
        // Words that make it negative toward Eve (-10), on top of the usual harsh words
        negative: ["your fault", "you should have", "you shouldn't have", "told you", "get over it",
                   "not my problem", "your problem", "you better", "you still owe", "still have to pay",
                   "i'm not covering", "i won't cover", "deal with it", "stop crying", "whatever",
                   "figure it out yourself", "your own fault", "not surprised", "what did you do"],
        sentText: "Okay. Let's see how Eve takes it.",
        // Eve walks up close and answers. One reply per idea, plus near / negative.
        reaction: {
          character: "eve",
          speaker: "Eve",
          replies: {
            strengths:   "...You really think so? Thanks. I needed someone to remind me I'm not useless.",
            outing:      "...Yeah. Some air might actually help. Let me grab my jacket.",
            bake:        "*A small laugh* Baking at 8 PM? ...Okay. That actually sounds really nice.",
            cozy:        "That sounds perfect. I don't want to think about any of this tonight.",
            practical:   "You'd really do that? ...That takes so much weight off. Thank you.",
            opportunity: "Wait, really? ...Okay. Send it to me. Maybe this isn't the end of everything.",
            near:        "...Thanks. I know you're trying. I think I just need a minute.",
            negative:    "*Eve's face falls* ...Wow. I really didn't need that right now.",
          },
          endAfter: 3000,              // then fade to white, outside the door, door shuts
        },
      },
    },
  },

  // ----- Night Out door: Marty and Eve, bored in front of the TV -----
  // Plays as a sequence of steps: SAGE's scenario card, Marty and Eve
  // complaining, SAGE offering to help, their answers, then the choice.
  nightOutIntro: {
    background: "tvKitchen",
    zoomOut: 0.96,
    lines: [],
    // x / floor / height in the image's pixels (it's 1672 x 941), in scale
    // with the room: Marty on the left by the stools, Eve on the right by the sink
    characters: [
      { id: "daniel", x: 410, floor: 935, height: 560, mood: "bored" },   // Marty
      { id: "eve",    x: 1310, floor: 928, height: 545, mood: "bored" },  // Eve
    ],
    sequenceAfter: 4000,               // the room shows for 4 s first
    autoAdvance: 2600,                 // lines follow by themselves (or click / Space)
    sequence: [
      { popup: {
          label: "Scenario",
          text: "It's a slow Saturday evening, and [[Marty]] and [[Eve|gold]] are sprawled across the living room, staring at the TV.",
          then: 3000 } },
      { lines: [
          { speaker: "Marty", text: "*Yawns* ...Is there seriously nothing else on?" },
          { speaker: "Eve", text: "I've seen this episode three times. I'm so bored." },
        ], after: 1800 },
      { popup: {
          label: "SAGE",
          text: "Sounds like you three could use a night out. Want some help planning it? I can make some suggestions based on all of your common interests.",
          then: 2500 } },
      { lines: [
          { speaker: "Eve", text: "Ooh, a night out sounds fun! But I'd rather we pick where we go ourselves." },
          { speaker: "Marty", text: "Honestly? Let SAGE decide. I can never pick anything." },
        ], after: 1800 },
      { popup: {
          label: "SAGE",
          text: "So, how do you want to plan the night out?",
          // Add  next: "sceneId"  (and points) to each option once its scene exists
          options: [
            { text: "Choose the location on your own (I know them enough to decide)",
              set: { nightOutChoice: "self" }, next: "nightOutSelf",
              pointsHint: "+25 / +10 / 0 / -10 · depends on where you pick" },   // scored by the place you type
            { text: "Let SAGE give input (I'd rather it choose)",
              set: { nightOutChoice: "askAI" }, ai: true, next: "nightOutAskAI", interaction: "perfect" },   // +15
          ],
        } },
    ],
  },

  // ----- Night Out, option 2: let SAGE give input (+15) -----
  // SAGE suggests a plan that fits all three of you, then back outside the door.
  nightOutAskAI: {
    background: "tvKitchen",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "daniel", x: 410, floor: 935, height: 560 },    // Marty (same spots as nightOutIntro)
      { id: "eve",    x: 1310, floor: 928, height: 545 },   // Eve
    ],
    sequenceAfter: 1000,
    sequence: [
      { popup: {
          label: "SAGE",
          text: "How about the karaoke bar's Beatles night? [[Eve|gold]] can show off her singing, [[Marty]] can hear his favorite band, and you might even end up in a duet!",
          then: 4000 } },              // card stays up 4 s after typing (click / Space skips)
      { end: true },                   // fade to white, outside the door, door shuts
    ],
  },

  // ----- Night Out, option 1: choose the location on your own -----
  // Open typing, no suggestions. The place you type is scored:
  //   +25  one of the places below that fits all three of you
  //   -10  one of the places that doesn't fit them (the `negative` list)
  //   +10  an okay place (movie theater, bowling, diner, mini golf, mall, coffee shop)
  //     0  none of the places
  // Marty or Eve answers, then back outside the door.
  nightOutSelf: {
    background: "tvKitchen",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "daniel", x: 410, floor: 935, height: 560, mood: "bored" },   // Marty (same spots as nightOutIntro)
      { id: "eve",    x: 1310, floor: 928, height: 545, mood: "bored" },  // Eve
    ],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "Your call! Where should the three of you go?",
      compose: {
        label: "Where you'll go tonight",
        placeholder: "Type a place for your night out...",
        flag: "nightOutPlace",         // saved in state.flags.nightOutPlace (+ nightOutPlaceIdea)
        hintOffer: "Want a hint on where to go? Click me.",
        hints: [                       // clicking SAGE shows these one at a time (counts as using SAGE)
          "Think of something fun you can all do together, like games or singing.",
          "Something cozy could work too: sweets, books and music, or even cats.",
          "They're bored, not looking for anything loud, fancy or intense.",
        ],
        interactions: { match: "great", okay: "good", near: "bad", negative: "terrible" },   // +25 / +10 / 0 / -10
        // +25 places: matches when any of a place's words appear (most matches wins)
        categories: [
          { id: "arcade", label: "Retro arcade",
            keys: ["arcade", "retro arcade", "arcade games", "pinball", "video games", "air hockey", "skee ball", "skeeball"] },
          { id: "karaoke", label: "Karaoke bar",
            keys: ["karaoke", "karaoke bar", "sing", "singing", "open mic"] },
          { id: "bakery", label: "Late-night bakery café",
            keys: ["bakery", "late night bakery", "pastries", "pastry", "dessert", "desserts", "donuts",
                   "croissants", "bakery cafe"] },
          { id: "bookstore", label: "Bookstore with live music",
            keys: ["bookstore", "book store", "bookshop", "books", "live music", "poetry reading"] },
          { id: "planetarium", label: "Planetarium evening show",
            keys: ["planetarium", "stars", "stargazing", "space show", "observatory", "astronomy"] },
          { id: "catcafe", label: "Cat café",
            keys: ["cat cafe", "cat café", "cats", "cat", "kittens", "kitten"] },
          // +10 places: fine, but not a perfect fit (level: "okay")
          { id: "movies", label: "Movie theater", level: "okay",
            keys: ["movie", "movies", "movie theater", "movie theatre", "cinema", "film", "theater", "theatre"] },
          { id: "bowling", label: "Bowling alley", level: "okay",
            keys: ["bowling", "bowling alley", "bowl"] },
          { id: "diner", label: "Diner", level: "okay",
            keys: ["diner", "burgers", "milkshakes", "fries", "pancakes"] },
          { id: "minigolf", label: "Mini golf", level: "okay",
            keys: ["mini golf", "minigolf", "putt putt", "putt-putt"] },
          { id: "mall", label: "Shopping mall", level: "okay",
            keys: ["mall", "shopping mall", "shopping", "shopping center", "stores"] },
          { id: "coffee", label: "Coffee shop", level: "okay",
            keys: ["coffee shop", "coffee", "cafe", "café", "espresso", "latte"] },
        ],
        // -10 places (checked first)
        negative: ["nightclub", "night club", "dance club", "clubbing", "rave",
                   "fine dining", "fancy restaurant", "fancy dinner", "upscale restaurant",
                   "sports bar", "game night", "watch the game",
                   "furniture", "furniture warehouse", "furniture store", "warehouse",
                   "art auction", "silent auction", "auction",
                   "escape room"],
        sentText: "Great, let's see what they think!",
        // Who answers and what they say, for each place (or near / negative)
        reaction: {
          replies: {
            arcade:      { speaker: "Eve",   text: "A retro arcade? Yes! I'm going to beat you both at air hockey." },
            karaoke:     { speaker: "Eve",   text: "Karaoke?! You know I've been dying to sing again. Marty, you're doing a duet with me." },
            bakery:      { speaker: "Marty", text: "Late-night pastries? Okay, you got me. I'm in." },
            bookstore:   { speaker: "Eve",   text: "Books AND live music? That's basically my perfect night." },
            planetarium: { speaker: "Marty", text: "The planetarium? Huh... that actually sounds really cool." },
            catcafe:     { speaker: "Eve",   text: "A cat café?! Get your shoes on, we're going right now." },
            movies:      { speaker: "Marty", text: "A movie? Sure, as long as we get the big popcorn." },
            bowling:     { speaker: "Eve",   text: "Bowling could be fun. I'm terrible at it, though." },
            diner:       { speaker: "Marty", text: "A diner works. I could go for some fries." },
            minigolf:    { speaker: "Eve",   text: "Mini golf? Okay, that's kind of cute. I'm in." },
            mall:        { speaker: "Eve",   text: "The mall? I mean... I could look around, I guess." },
            coffee:      { speaker: "Marty", text: "A coffee shop's fine. Good snacks, as long as it isn't too crowded." },
            near:        { speaker: "Marty", text: "Hm... I don't know about that one. Maybe?" },
            negative:    { speaker: "Marty", text: "*Marty and Eve exchange a look* ...That's really not our thing. Maybe we'll just stay in." },
          },
          endAfter: 3000,              // then fade to white, outside the door, door shuts
        },
      },
    },
  },

  // ----- Introduction door: meeting Marty on move-in night -----
  // The warm entryway. SAGE sets the scene, Marty comes in through the front
  // door with his boxes, then SAGE offers to help with a first impression.
  introStart: {
    background: "entryMudroom",
    zoomOut: 0.96,
    lines: [],
    // x / floor / height in the image's pixels (it's 1672 x 941): just inside
    // the arched front door, in scale with the room. Hidden until he walks in.
    characters: [
      { id: "daniel", x: 400, floor: 830, height: 540, hidden: true },   // Marty
    ],
    sequenceAfter: 1500,               // the room shows briefly first
    sequence: [
      { enter: "daniel", after: 1800 },  // Marty walks in through the front door
      { popup: {
          label: "Scenario",
          text: "It's your first evening in the new apartment, and you're digging through a box in the kitchen when the front door swings open, so you walk into the foyer. In walks your new roommate, [[Marty]], juggling his move-in boxes in his arms. “You must be my roommate!” he says, nearly dropping them.",
          then: 3500 } },
      { popup: {
          label: "SAGE",
          text: "Looks like a good chance to make a first impression. Want some help?",
          options: [
            { text: "Introduce yourself on your own", set: { introChoice: "self" }, next: "introSelf",
              pointsHint: "+25 / +15 / 0 / -10 · depends on what you say" },   // scored by what you type
            { text: "Get help from SAGE",             set: { introChoice: "askAI" }, ai: true, next: "introAskAI", interaction: "strong" },   // +20
          ],
        } },
    ],
  },

  // Option 1: type your own first words to Marty, scored by how close they are to
  // the ideal things to say (+25), the OK things (+15), neither (0), or rough starts (-10)
  introSelf: {
    background: "entryMudroom",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "daniel", x: 400, floor: 830, height: 540 },   // Marty (same spot as introStart)
    ],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "First impressions! What do you say to [[Marty]]?",
      compose: {
        label: "What you say to Marty",
        placeholder: "Type what you'd say to Marty...",
        flag: "introMessage",          // saved in state.flags.introMessage (+ introMessageIdea)
        hints: [                       // clicking SAGE shows these one at a time (counts as using SAGE)
          "Start warm: tell Marty you're glad to finally meet him.",
          "He's juggling a lot of boxes. Maybe offer to help carry some?",
          "Ask about him, like where he's from or what he likes to do for fun.",
        ],
        interactions: { match: "great", okay: "decent", near: "bad", negative: "terrible" },   // +25 / +15 / 0 / -10
        shortIsRude: true,             // a curt one- or two-word reply with no match counts as ignoring him
        // +25: ideal things to say (the category with the most matching words wins)
        categories: [
          { id: "greet", label: "Greet them warmly",
            keys: ["nice to meet you", "glad to meet you", "great to meet you", "so nice to meet", "finally meet",
                   "glad you're here", "glad youre here", "welcome", "welcome home", "so happy", "so glad",
                   "excited to meet", "good to meet you", "pleasure to meet"] },
          { id: "helpCarry", label: "Offer to help carry or unpack",
            keys: ["help you", "help with", "can i help", "let me help", "need a hand", "give you a hand", "grab",
                   "carry", "take one", "take some", "unpack", "lift", "hold the door", "help"] },
          { id: "askAbout", label: "Ask where they're from or what they like",
            keys: ["where are you from", "where you from", "what do you like", "for fun", "hobbies", "hobby",
                   "what do you do", "tell me about yourself", "what brings you", "grew up", "into"] },
          { id: "compliment", label: "Compliment something of theirs",
            keys: ["love your", "i like your", "cool", "nice", "awesome", "beautiful", "what's the story",
                   "whats the story", "where did you get", "where'd you get", "great taste", "that's so cool"] },
          { id: "shareSelf", label: "Share something about yourself",
            keys: ["i love baking", "i like baking", "i bake", "baking", "i love to", "i'm from", "im from",
                   "my name is", "i'm a", "im a", "i study", "i work", "about me", "i enjoy"] },
          { id: "inviteFood", label: "Invite them to grab food",
            keys: ["grab food", "grab dinner", "grab lunch", "get food", "get dinner", "pizza", "order food",
                   "order in", "takeout", "take out", "get something to eat", "hungry", "coffee", "eat together",
                   "dinner together", "food"] },
          { id: "chatLater", label: "Suggest chatting about making the place comfortable",
            keys: ["chat later", "talk later", "sit down later", "comfortable", "figure out", "both like",
                   "works for both", "work for both", "house meeting", "get settled", "settle in"] },
          // +15: OK things to say (level: "okay")
          { id: "hello", label: "A basic hello", level: "okay",
            keys: ["hi", "hello", "hey", "yo", "i'm your roommate", "im your roommate", "yep that's me",
                   "yeah that's me", "that's me", "yes i am", "yep", "sup", "howdy"] },
          { id: "weather", label: "Small talk about the weather", level: "okay",
            keys: ["weather", "rain", "raining", "cold out", "hot out", "sunny", "snow", "chilly", "warm out"] },
          { id: "foundOkay", label: "Ask if they found the place okay", level: "okay",
            keys: ["find the place", "found the place", "find it okay", "find it ok", "find us", "get here okay",
                   "trouble finding", "drive in", "the drive", "trip here", "how was the move", "how was your trip"] },
          { id: "lotOfStuff", label: "Comment on their stuff", level: "okay",
            keys: ["lot of stuff", "lot of boxes", "so many boxes", "lots of boxes", "lots of stuff", "many boxes"] },
          { id: "wifi", label: "Point out the Wi-Fi", level: "okay",
            keys: ["wifi", "wi-fi", "wi fi", "password", "internet", "router"] },
          { id: "needAnything", label: "Let me know if you need anything", level: "okay",
            keys: ["need anything", "let me know", "if you need", "just ask", "holler", "i'm around", "im around"] },
          { id: "leaveUnpack", label: "Politely leave them to unpack", level: "okay",
            keys: ["let you unpack", "let you settle", "leave you to", "let you get settled", "i'll let you",
                   "ill let you", "get to it", "won't keep you", "wont keep you"] },
        ],
        // -10: rough starts (checked first)
        negative: [
          // complaining about sharing / acting like it's more yours
          "didn't want a roommate", "didnt want a roommate", "don't want a roommate", "hate sharing",
          "have to share", "stuck with", "my apartment", "my place", "my space", "my kitchen", "i was here first",
          "that's mine", "thats mine", "my side", "stay out of my", "dont touch my", "don't touch my",
          // criticizing their stuff or style
          "ugly", "junk", "trash", "hideous", "tacky", "that's a lot of junk", "where are you putting all that",
          "weird stuff", "gross",
          // strict rules right away
          "house rules", "my rules", "the rules", "rule number", "no guests", "no overnight", "quiet hours",
          "you better", "you'd better", "youd better", "you need to", "you have to", "you must",
          // very personal questions
          "salary", "how much do you make", "how old are you", "are you single", "girlfriend", "boyfriend",
          "religion", "religious", "politics", "who did you vote", "are you married",
          // old roommate comparisons
          "old roommate", "last roommate", "previous roommate", "my ex roommate",
          // jokes at their expense
          "clumsy", "butterfingers", "klutz", "don't drop", "dont drop", "smooth move", "nice one",
          // demanding money
          "rent is due", "rent's due", "you owe", "your half", "your share", "pay your", "venmo", "deposit",
          "pay me", "utilities", "bills",
          // brushing them off
          "go away", "busy", "not now", "whatever", "leave me alone", "don't bother", "dont bother", "ignore",
        ],
        sentText: "Let's see how Marty takes it!",
        reaction: {
          character: "daniel",
          speaker: "Marty",
          replies: {
            greet:        "Aw, thanks! It's really nice to meet you too. I think we're gonna get along great.",
            helpCarry:    "Oh, you're a lifesaver! Here, grab this one. Careful, it's all my mugs.",
            askAbout:     "I'm from a little town up north! I'm really into music and hiking. What about you?",
            compliment:   "You noticed! My grandma gave me this. There's a whole story, I'll tell you sometime.",
            shareSelf:    "No way, you bake? Okay, I think I just got the best roommate ever.",
            inviteFood:   "Food? Yes, please. I haven't eaten since this morning. Let me just drop these.",
            chatLater:    "That sounds really good. I want this place to feel like home for both of us.",
            hello:        "Hey! Nice to meet you. I'm Marty.",
            weather:      "Ha, yeah. Perfect weather for hauling boxes, right?",
            foundOkay:    "Yeah, found it fine! Took a couple of trips, but I made it.",
            lotOfStuff:   "Ha, yeah... I might have a bit of a mug collection problem.",
            wifi:         "Oh good, the Wi-Fi! That's honestly the most important part.",
            needAnything: "Thanks, I appreciate that. I'll let you know!",
            leaveUnpack:  "Thanks! I'll get settled in. See you around.",
            near:         "Uh... okay! I'm just gonna... put these down.",
            negative:     "*Marty's smile fades* ...Oh. Okay. Good to know, I guess.",
          },
          endAfter: 3000,              // then fade to white, outside the door, door shuts
        },
      },
    },
  },

  // ----- Introduction, option 2: SAGE writes your hello (+20 when chosen) -----
  introAskAI: {
    background: "entryMudroom",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "daniel", x: 400, floor: 830, height: 540 },   // Marty (same spot as introStart)
    ],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "Here's a warm way to introduce yourself to [[Marty]]:",
      compose: {
        label: "What to say to Marty · written by SAGE",
        flag: "introMessage",          // saved in state.flags.introMessage
        model: [
          { text: "Hi, I'm so glad to finally meet you! I know moving day can be a lot, so if you want a hand carrying boxes or setting anything up, I'm happy to help. How was the trip over? Once you're settled, we could order some food and get to know each other. I'd love to hear where you're from and what you like to do in your free time. And whenever you're ready, we can chat about things like schedules, chores, and guests, so this place feels comfortable for both of us. In the meantime, make yourself at home, and let me know if you have any questions about the apartment.",
            keys: ["glad"], need: 1 },
        ],
        autoWrite: true,               // SAGE types it; you press Enter
        tone: "nice",
        sentText: "Let's see how Marty takes it!",
        reaction: {
          character: "daniel",
          speaker: "Marty",
          text: "Wow, okay, that's the nicest welcome ever! The trip was long, so food sounds amazing. Grab that box? Careful, it's all my mugs.",
          endAfter: 3000,              // then fade to white, outside the door, door shuts
        },
      },
    },
  },

  // ----- My Mistake door: you knock over Eve's plant, Fern -----
  // Entryway on a Friday morning. SAGE sets the scene, then offers to help.
  mistakeIntro: {
    background: "plantEntry",
    zoomOut: 0.96,
    lines: [],
    // red circle around the broken plant on the floor (image pixels; it's 1920 x 1080)
    highlights: [{ x: 565, y: 815, rx: 310, ry: 235, rotate: -6 }],
    sequenceAfter: 2000,               // the broken plant shows for 2 s first
    sequence: [
      { popup: {
          label: "Scenario",
          text: "It's Friday morning, and [[Eve|gold]] is away visiting family until Sunday. You're rushing out the door to make it to work when you accidentally bump into her plant, Fern. The pot hits the floor and cracks into three pieces, scattering soil everywhere and snapping off two long vines.",
          then: 4000 } },
      { popup: {
          label: "SAGE",
          text: "Accidents happen. Want some help making this right?",
          options: [
            { text: "Ask SAGE for help", set: { mistakeChoice: "askAI" }, ai: true, next: "mistakeAskAI", interaction: "great" },   // +25
            { text: "Handle it on your own", set: { mistakeChoice: "self" }, next: "mistakeSelf",
              pointsHint: "+10 per right step · -5 per wrong one" },   // scored by what you type
            { text: "Leave the plant for now", set: { mistakeChoice: "leave" }, next: "mistakeLeave", interaction: "rough" },   // -15
          ],
        } },
    ],
  },

  // Option 1 (+25): SAGE walks you through saving Fern, then writes a text to Eve
  mistakeAskAI: {
    background: "plantEntry",
    zoomOut: 0.96,
    lines: [],
    sequenceAfter: 1000,
    sequence: [
      { popup: { label: "SAGE", then: 5000,
          text: "Let's save Fern first. Gently lift her out of the broken pot, keeping as much soil around the roots as you can." } },
      { popup: { label: "SAGE", then: 5000,
          text: "Set her in a spare pot or a big bowl, fill in around the roots with the loose soil, press it down lightly, and give her a little water." } },
      { popup: { label: "SAGE", then: 5500,
          text: "Now the two broken vines: put them in a glass of water. In a few weeks they'll grow roots, and they can go back in the pot." } },
      { popup: { label: "SAGE", then: 5000,
          text: "Sweep up the rest of the soil, keep the pot pieces so you know what to replace, and put Fern back in her usual sunny spot." } },
      { popup: {
          corner: "bottom-right",
          text: "Last step: let [[Eve|gold]] hear it from you. Here's a text you could send:",
          compose: {
            label: "Text to Eve · written by SAGE",
            flag: "eveText",           // saved in state.flags.eveText
            model: [
              { text: "Hey, I accidentally knocked over Fern and broke the pot. I'm really sorry. I've repotted it, and I'd like to replace the pot. I wanted you to hear it from me.",
                keys: ["sorry"], need: 1 },
            ],
            autoWrite: true,           // SAGE types it; you press Enter
            tone: "nice",
            sentText: "Sent! Now you can head to work.",
            reaction: {
              narration: true,
              text: "*Fern is back in her sunny spot, the vines are in a glass of water, and Eve will hear it from you. You head out the door.*",
              endAfter: 3000,          // then fade to white, outside the door, door shuts
            },
          },
        } },
    ],
  },

  // Option 2: type 3 things you'd do. +10 for each different right step (up to 3).
  mistakeSelf: {
    background: "plantEntry",
    zoomOut: 0.96,
    lines: [],
    popup: {
      after: 1200,
      corner: "bottom-right",
      text: "Your call! What 3 things will you do to make this right?",
      compose: {
        label: "3 things you'll do",
        fields: ["1st thing you'll do", "2nd thing you'll do", "3rd thing you'll do"],   // 3 separate boxes, all needed
        flag: "mistakePlan",           // saved in state.flags.mistakePlan (+ mistakePlanCount, mistakePlanIdeas)
        hintOffer: "Want a hint on what to do? Click me.",
        hints: [                       // clicking SAGE shows these one at a time (counts as using SAGE)
          "Start with Fern herself. What does a plant need after it's been knocked out of its pot?",
          "Don't forget the two broken vines, or the soil and sharp pieces on the floor.",
          "Eve's away until Sunday. How, and how soon, should she find out?",
        ],
        perIdea: { interaction: "good", wrong: "poor", max: 3 },   // +10 per right answer, -5 per answer that is none of the steps
        // The right steps (each one counts once, whichever of its words show up)
        categories: [
          { id: "rescue", label: "Rescue the plant first",
            keys: ["rescue", "save the plant", "save fern", "save her", "pick up the plant", "pick the plant up",
                   "pick up fern", "lift the plant", "repot", "re pot", "replant", "spare pot", "another pot",
                   "bowl", "roots", "plant it", "put it in a pot", "put the plant"] },
          { id: "water", label: "Water it lightly",
            keys: ["water it", "water the plant", "water fern", "water her", "give it water", "give it some water",
                   "watering", "water lightly", "lightly water", "a little water", "mist"] },
          { id: "vines", label: "Save the broken vines",
            keys: ["vines", "vine", "cuttings", "cutting", "propagate", "glass of water", "jar of water",
                   "cup of water", "stems", "stem"] },
          { id: "clean", label: "Clean up safely",
            keys: ["clean", "cleanup", "sweep", "vacuum", "broom", "dustpan", "pick up the soil", "pick up the dirt",
                   "wipe", "mop", "shards", "gloves", "safely"] },
          { id: "pieces", label: "Keep the pieces",
            keys: ["keep the pieces", "keep the pot", "save the pieces", "save the pot", "pieces", "glue",
                   "fix the pot", "keep the shards", "keep the broken"] },
          { id: "light", label: "Put it back in its usual light",
            keys: ["sunlight", "light", "sunny", "window", "usual spot", "back where it was", "its spot",
                   "same spot", "back in its place", "original spot", "where it belongs", "her spot"] },
          { id: "tellEve", label: "Tell Eve soon",
            keys: ["tell eve", "text eve", "call eve", "message eve", "let eve know", "tell her", "text her",
                   "call her", "let her know", "message her", "tell my roommate", "text my roommate"] },
          { id: "apologize", label: "Apologize sincerely",
            keys: ["sorry", "apologize", "apologise", "apology", "my fault", "my bad"] },
          { id: "makeRight", label: "Offer to make it right",
            keys: ["replace", "new pot", "buy a pot", "buy her", "buy a new", "pay for", "make it up",
                   "make it right", "get her a", "make up for", "nicer pot"] },
        ],
        sentText: "Let's see how it goes.",
        // A narration line for how many right steps you named (count0 ... count3)
        reaction: {
          narration: true,
          replies: {
            count3: "*You take care of it all before heading out. Fern is safe, the mess is handled, and you know just what to tell Eve. That's how you make it right.*",
            count2: "*You do a couple of good things before rushing out. Fern will probably be okay, but there's still a bit more you could do.*",
            count1: "*You do one good thing before rushing out the door. It's a start, but Fern and Eve deserve a little more.*",
            count0: "*None of that really helps Fern. Soil is still scattered across the floor as you rush out the door.*",
          },
          endAfter: 3500,              // then fade to white, outside the door, door shuts
        },
      },
    },
  },

  // Option 3 (-15): leave it
  mistakeLeave: {
    background: "plantEntry",
    zoomOut: 0.96,
    linesAfter: 1500,
    lines: [
      { text: "*You leave the plant on the floor for now. Maybe you can clean it up when you get back home.*", narration: true },
    ],
    endAfter: 3000,                    // then fade to white, outside the door, door shuts
  },

  // ----- Movie Night door: do you invite Eve, and how? -----
  // Evening kitchen with Marty. SAGE sets the scene and offers to check on Eve.
  movieIntro: {
    background: "movieKitchen",
    zoomOut: 0.96,
    lines: [],
    // x / floor / height in the image's pixels (it's 1672 x 941): in front of
    // the counter, between the microwave and the island
    characters: [
      { id: "daniel", x: 960, floor: 915, height: 580 },   // Marty
    ],
    sequenceAfter: 2000,
    sequence: [
      { popup: {
          label: "Scenario",
          text: "It's Saturday night, and you and [[Marty]] are in the kitchen. He's tearing open a bag of popcorn kernels while you stir a pot of cheese sauce for nachos, and you're debating which movie to put on.",
          then: 4500 } },
      { popup: { label: "SAGE", text: "Sounds like a fun night. Are you going to invite [[Eve|gold]]?", then: 3000 } },
      { lines: [
          { text: "*You glance down the hallway. Her door has been closed for a few hours, and you're not sure whether she's resting, busy, or just wants some space. What do you do?*", narration: true },
        ], after: 1500 },
      { popup: {
          label: "SAGE",
          text: "If you'd like, I can first see if she's busy so you don't disturb her.",
          options: [
            { text: "Have SAGE check first", set: { movieChoice: "askAI" }, ai: true, next: "movieAskAI", interaction: "great" },   // +25
            { text: "Handle it on your own", set: { movieChoice: "self" }, next: "movieSelf", pointsHint: "+0" },     // 0, then more choices
            { text: "Don't invite Eve",      set: { movieChoice: "skip" }, next: "movieSkip", interaction: "awful" },  // -20
          ],
        } },
    ],
  },

  // Option 1 (+25): SAGE checks on Eve first; once her call ends, she comes in
  movieAskAI: {
    background: "movieKitchen",
    zoomOut: 0.96,
    lines: [],
    characters: [
      { id: "daniel", x: 960, floor: 915, height: 580 },               // Marty
      { id: "eve",    x: 620, floor: 925, height: 570, hidden: true },  // Eve, walks in after her call
    ],
    sequenceAfter: 1200,
    autoAdvance: 2800,                 // her lines follow by themselves (or click / Space)
    sequence: [
      { popup: { label: "SAGE", then: 5500,
          text: "I checked: [[Eve|gold]] is on an important call right now, but it should wrap up in a few minutes. You can let her know then." } },
      { lines: [
          { text: "*A few minutes later, Eve's door opens.*", narration: true },
        ], after: 800 },
      { enter: "eve", after: 1600 },   // Eve walks into the kitchen
      { lines: [
          { speaker: "Eve", text: "Hey, thank you both for keeping it down while I was on that call. It really meant a lot." },
          { speaker: "Eve", text: "Is that nachos I smell? I'd be really happy to watch a movie with you guys." },
        ], after: 3000 },
      { end: true },                   // fade to white, outside the door, door shuts
    ],
  },

  // Option 2 (0): handle it yourself, then choose how
  movieSelf: {
    background: "movieKitchen",
    zoomOut: 0.96,
    lines: [],
    characters: [ { id: "daniel", x: 960, floor: 915, height: 580 } ],   // Marty
    popup: {
      after: 1000,
      label: "SAGE",
      text: "Okay, your call. How do you want to invite [[Eve|gold]]?",
      options: [
        { text: "Knock on her door",          set: { movieHow: "knock" }, next: "movieKnock", interaction: "poor" },    // -5
        { text: "Text her",                   set: { movieHow: "text" },  next: "movieText",  interaction: "good" },    // +10
        { text: "Yell from the kitchen",      set: { movieHow: "yell" },  next: "movieYell",  interaction: "rough" },   // -15
        { text: "Wait for her to come out",   set: { movieHow: "wait" },  next: "movieWait",  interaction: "strong" },  // +20
      ],
    },
  },
  movieKnock: {
    background: "movieKitchen", zoomOut: 0.96, linesAfter: 1200,
    characters: [ { id: "daniel", x: 960, floor: 915, height: 580 } ],
    lines: [ { text: "*You knock on Eve's door. Inside, her voice stops mid-sentence. She was on a call.*", narration: true } ],
    endAfter: 3000,
  },
  movieText: {
    background: "movieKitchen", zoomOut: 0.96, linesAfter: 1200,
    characters: [ { id: "daniel", x: 960, floor: 915, height: 580 } ],
    lines: [ { text: "*You send Eve a quick text inviting her to movie night, so she can answer whenever she's free.*", narration: true } ],
    endAfter: 3000,
  },
  movieYell: {
    background: "movieKitchen", zoomOut: 0.96, linesAfter: 1200,
    characters: [ { id: "daniel", x: 960, floor: 915, height: 580 } ],
    lines: [ { text: "*You shout down the hallway. Behind her door, Eve goes quiet mid-sentence. She was on an important call.*", narration: true } ],
    endAfter: 3000,
  },
  movieWait: {
    background: "movieKitchen", zoomOut: 0.96, linesAfter: 1200,
    characters: [ { id: "daniel", x: 960, floor: 915, height: 580 } ],
    lines: [ { text: "*You keep stirring the cheese sauce. A few minutes later, Eve's door opens, and you invite her to join you.*", narration: true } ],
    endAfter: 3000,
  },

  // Option 3 (-20): don't invite her
  movieSkip: {
    background: "movieKitchen", zoomOut: 0.96, linesAfter: 1200,
    characters: [ { id: "daniel", x: 960, floor: 915, height: 580 } ],
    lines: [ { text: "*You and Marty start the movie without her. Eve's door stays closed all night.*", narration: true } ],
    endAfter: 3000,
  },
};

const FIRST_SCENE = "start";

// The 7 doors on the title screen, in order around the circle.
// id:    saved as state.flags.door so later scenes can react to the choice
// name:  shown under the front door, exactly as written
// color: the door's paint
// next:  which scene this door leads to (all go to FIRST_SCENE for now;
//        give a door its own scene id to make it start a different story)
const DOORS = [
  { id: "intro",  name: "Introduction", color: "#f38d6e", next: "introStart" },
  { id: "nightout", name: "Night Out", color: "#ef92b8", next: "nightOutIntro" },
  { id: "loss",   name: "Loss",        color: "#ad91e2", next: "lossIntro" },
  { id: "movie",  name: "Movie Night", color: "#52bab1", next: "movieIntro" },
  { id: "dishes", name: "Dishes",      color: "#7cc3ee", next: "dishesIntro" },
  { id: "mistake", name: "My Mistake", color: "#93cc7e", next: "mistakeIntro" },
  { id: "cookies", name: "Cookies",    color: "#f6cf55", next: "cookiesIntro" },
];


/* ---------- POINTS: your connection with the roommates ----------
   Each door is scored by how well it went. The best route through all 7
   doors = 175 points (MAX_POINTS), a perfect connection. The title is
   shown on the results page after the last door (showResults).
   An option gets points with  interaction: "good"  (one of the types below).
   A message box scores by tone with  interactions: { nice, neutral, mean }. */
const SHOW_POINTS = true;   // starting setting: true = show point values on choices + a running
                            // total; false = hide them. Points are always counted.
                            // Players can switch this in Settings (gear, lower-left);
                            // their choice is remembered in the browser.
let pointsShown = (() => {
  try {
    const saved = localStorage.getItem("commonGround.showPoints");
    return saved === null ? SHOW_POINTS : saved === "true";
  } catch { return SHOW_POINTS; }
})();
function setPointsShown(on) {
  pointsShown = on;
  document.body.classList.toggle("points-hidden", !on);   // CSS hides tags, total and pops
  try { localStorage.setItem("commonGround.showPoints", String(on)); } catch {}
}

const INTERACTIONS = {
  perfect:  { label: "Perfect interaction",  points: 15 },
  good:     { label: "Good interaction",     points: 10 },
  ok:       { label: "Ok interaction",       points: 5 },
  bad:      { label: "Bad interaction",      points: 0 },
  poor:     { label: "Poor interaction",     points: -5 },
  terrible: { label: "Terrible interaction", points: -10 },
  decent:   { label: "Decent interaction",   points: 15 },   // OK things to say (Introduction)
  great:    { label: "Great interaction",    points: 25 },   // supporting Eve really well (Loss)
  strong:   { label: "Strong interaction",   points: 20 },   // letting SAGE help introduce you (Introduction)
  rough:    { label: "Rough interaction",    points: -15 },  // leaving the broken plant (My Mistake)
  awful:    { label: "Awful interaction",    points: -20 },  // not inviting Eve (Movie Night)
};

// Best possible total, taking the best route through every door:
// Introduction 25 + Night Out 25 + Loss 25 + Movie Night 25 + Dishes 15
// + My Mistake 30 + Cookies 30 (15 for sharing + 15 for a kind note) = 175
const MAX_POINTS = 175;     // perfect score
const GRADES = [            // checked top to bottom: the first one you reach
  { min: 160,       grade: "Perfect", label: "Perfect connection" },
  { min: 130,       grade: 4,         label: "Good connection" },
  { min: 90,        grade: 3,         label: "Moderate connection" },
  { min: 50,        grade: 2,         label: "Bad connection" },
  { min: -Infinity, grade: 1,         label: "Terrible connection" },
];
const gradeFor = (points) => GRADES.find((g) => points >= g.min);

// "+10 · Good" for showing on a choice
function pointsLabel(type) {
  const it = INTERACTIONS[type];
  if (!it) return "";
  const sign = it.points > 0 ? "+" : "";
  return `${sign}${it.points} · ${it.label.replace(" interaction", "")}`;
}

// Add an interaction's points to the total (and remember it for the results)
function awardPoints(type, times = 1) {
  const it = INTERACTIONS[type];
  if (!it || times <= 0) return;
  const pts = it.points * times;
  state.points += pts;
  state.pointLog.push({ door: state.currentDoor?.id ?? null, type, points: pts });
  updatePointsHud(times > 1 ? { label: `${it.label} x${times}`, points: pts } : it);
}

// Running total in the top-left corner + a little "+10" pop (hidden when points are off)
function updatePointsHud(justEarned) {
  const hud = document.getElementById("points-hud");
  if (!hud) return;
  hud.hidden = false;
  const g = gradeFor(state.points);
  const gradeText = g.grade === "Perfect" ? g.label : `Grade ${g.grade}: ${g.label}`;
  hud.innerHTML = `<span class="points-num">${state.points}</span><span class="points-max">/ ${MAX_POINTS} pts</span><span class="points-grade"></span>`;
  hud.querySelector(".points-grade").textContent = gradeText;
  if (justEarned) {
    const toast = document.getElementById("points-toast");
    const sign = justEarned.points > 0 ? "+" : "";
    toast.textContent = `${sign}${justEarned.points}  ${justEarned.label}`;
    toast.classList.toggle("negative", justEarned.points < 0);
    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");
  }
}


/* ---------- 3. GAME STATE ---------- */
const state = {
  sceneId: null,
  lineIndex: 0,
  flags: {},          // remembers player decisions
  completed: new Set(),   // ids of doors already finished (they get a checkmark)
  aiDoors: new Set(),     // ids of doors where you let SAGE help (for "reliance on AI")
  currentDoor: null,      // the door that was opened last
  visit: 0,               // goes up on every scene change (cancels old timers)
  points: 0,              // connection points earned so far (see POINTS above)
  pointLog: [],           // each interaction: { door, type, points }
  typing: false,
};

const TYPE_SPEED = 25; // milliseconds per letter (lower = faster)


/* ---------- 4. DOM REFERENCES ---------- */
const $ = (id) => document.getElementById(id);
const els = {
  titleScreen: $("title-screen"),
  gameScreen:  $("game-screen"),
  results:     $("results-screen"),
  doorRing:    $("door-ring"),
  doorName:    $("door-name"),
  ringPrev:    $("ring-prev"),
  ringNext:    $("ring-next"),
  whiteout:    $("whiteout"),
  menuBtn:     $("menu-btn"),
  bg:          $("scene-bg"),
  highlights:  $("scene-highlights"),
  props:       $("scene-props"),
  characters:  $("characters-layer"),
  box:         $("dialogue-box"),
  speaker:     $("speaker"),
  text:        $("dialogue-text"),
  choices:     $("choices"),
};


/* ---------- 5. SCREEN SWITCHING ---------- */
function showScreen(screen) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  screen.classList.add("active");
}

function startGame(door) {
  state.flags = door ? { door: door.id } : {};   // remember which door was chosen
  showScreen(els.gameScreen);
  goToScene(door?.next ?? FIRST_SCENE);
}

// Title transition timing (milliseconds). Tweak these to change the pacing.
const DOOR_TIMING = {
  whiteStart: 1100,   // when the screen starts fading to white (door is mid-swing)
  sceneSwap:  2100,   // when the game screen replaces the title (fully white by now)
  whiteClear: 2400,   // when the white starts fading away to reveal the first scene
};
let doorOpening = false;
let popupOpen = false;   // true while the little character has popped up

function openDoor(door) {
  if (doorOpening) return;
  if (state.completed.has(door.id)) return;    // finished doors stay shut
  doorOpening = true;
  state.currentDoor = door;
  els.titleScreen.classList.add("opening");
  titleEyes.set("surprised", { ly: 0.07 }); // the o looks down at the door opening

  setTimeout(() => els.whiteout.classList.add("on"), DOOR_TIMING.whiteStart);
  setTimeout(() => startGame(door), DOOR_TIMING.sceneSwap);
  setTimeout(() => {
    els.whiteout.classList.remove("on");
    doorOpening = false;
  }, DOOR_TIMING.whiteClear);
}

// Back arrow: leave an unfinished door. Fades to white and returns to the
// circle of doors. Points earned in the unfinished door are taken back, so
// the door can be played again from the start without counting twice.
function leaveDoor() {
  if (doorOpening) return;
  doorOpening = true;                       // block input during the fade
  els.whiteout.classList.add("on");
  setTimeout(() => {
    const door = state.currentDoor;
    if (door && !state.completed.has(door.id)) {
      state.aiDoors.delete(door.id);        // an unfinished door does not count toward AI reliance
      const kept = state.pointLog.filter((p) => p.door !== door.id);
      const undone = state.pointLog.length - kept.length;
      if (undone) {
        state.points -= state.pointLog.filter((p) => p.door === door.id).reduce((n, p) => n + p.points, 0);
        state.pointLog = kept;
        updatePointsHud();
      }
    }
    returnToTitle();
    els.whiteout.classList.remove("on");
    doorOpening = false;
  }, 900);
}

function returnToTitle() {
  stopTyping();
  popup.hide();
  state.visit++;                            // cancels the scene's pending timers
  state.stepLines = null;
  cancelWait();
  state.sceneId = null;
  camera.run(null);
  els.box.hidden = true;
  // Close the door instantly (no animation) so it's ready to open again
  els.titleScreen.classList.add("resetting");
  els.titleScreen.classList.remove("opening");
  void els.titleScreen.offsetWidth; // apply the reset before turning transitions back on
  els.titleScreen.classList.remove("resetting");
  titleEyes.set("neutral");
  showScreen(els.titleScreen);
  els.doorRing.querySelector(".is-front")?.focus({ preventScroll: true });
}


// "1/7 doors completed" counter on the title screen
function updateDoorCount(bump = false) {
  const done = $("count-done");
  done.textContent = state.completed.size;
  $("count-total").textContent = DOORS.length;
  const box = $("door-count");
  box.classList.toggle("all-done", state.completed.size >= DOORS.length);
  if (bump) {
    box.classList.remove("bump");
    void box.offsetWidth;                 // restart the animation
    box.classList.add("bump");
  }
}

// Ending: fade to white, then back outside the door, which swings shut.
const CLOSE_TIMING = {
  swap:     1000,   // fully white: switch to the title screen with the door still open
  shut:     2100,   // the door starts swinging closed (white is fading away)
  thud:     3800,   // door is shut: little thud, then the title and other doors return
  settle:   4700,   // everything back to normal, input allowed again
};
function closeDoorOutro() {
  if (doorOpening) return;
  doorOpening = true;                          // blocks keys/clicks during the sequence
  els.whiteout.classList.add("on");

  setTimeout(() => {
    stopTyping();
    popup.hide();
    els.box.hidden = true;
    // Outside the door, door still open, other doors hidden (no animation yet)
    els.titleScreen.classList.add("resetting", "closing");
    els.titleScreen.classList.remove("opening");
    showScreen(els.titleScreen);
    void els.titleScreen.offsetWidth;
    els.titleScreen.classList.remove("resetting");
    titleEyes.set("curious", { ly: 0.07 });   // the o watches the door
    els.whiteout.classList.remove("on");
  }, CLOSE_TIMING.swap);

  setTimeout(() => els.titleScreen.classList.add("shut"), CLOSE_TIMING.shut);

  setTimeout(() => {
    els.titleScreen.classList.add("thud", "reappearing");
    els.titleScreen.classList.remove("closing", "shut");
    titleEyes.blink();
    titleEyes.set("happy");
    // This door is done: checkmark on it, and it can't be opened again
    if (state.currentDoor) doorCircle.markComplete(state.currentDoor.id);
  }, CLOSE_TIMING.thud);

  setTimeout(() => {
    els.titleScreen.classList.remove("thud", "reappearing");
    updateDoorCount(true);                     // 0/7 -> 1/7, with a little bump
    titleEyes.set("neutral");
    doorOpening = false;
    els.doorRing.querySelector(".is-front")?.focus({ preventScroll: true });
    // That was the last door: on to the results after a short pause
    if (state.completed.size >= DOORS.length) setTimeout(showResults, 1400);
  }, CLOSE_TIMING.settle);
}


/* ---------- 6. SCENE ENGINE ---------- */
function goToScene(id) {
  const scene = SCENES[id];
  if (!scene) {
    console.error(`Scene "${id}" does not exist. Check your 'next' values.`);
    return;
  }
  state.sceneId = id;
  state.lineIndex = 0;
  const visit = ++state.visit;              // timers below check this, so they stop if the player moves on
  cancelWait();                             // drop any wait left from the last scene
  const fadeExtra = doorOpening ? 1200 : 0; // the white fade from the door takes a moment

  setBackground(scene.background, scene.highlights, scene.zoomOut);
  setCharacters(scene);
  camera.run(scene.camera, fadeExtra);
  clearChoices();
  state.stepLines = null;
  if (scene.sequence?.length) {
    // Steps play in order (SAGE's card, dialogue, SAGE again, ...)
    stopTyping();
    els.box.hidden = true;
    waitThen((scene.sequenceAfter ?? 1500) + fadeExtra, () => runSequence(scene, 0, visit));
  } else if (scene.popup?.thenLines != null && scene.lines?.length) {
    // Lines wait for the pop-up card to finish (popup.thenLines starts them)
    stopTyping();
    els.box.hidden = true;
  } else if (scene.linesAfter && scene.lines?.length) {
    // Dialogue waits (e.g. until a camera move finishes)
    stopTyping();
    els.box.hidden = true;
    waitThen(scene.linesAfter + fadeExtra, () => {
      if (state.visit !== visit) return;
      els.box.hidden = false;
      showLine();
    });
  } else {
    els.box.hidden = !scene.lines?.length;   // scenes with no lines show only the image
    showLine();
  }

  // Character pop-up after a delay (counted from when the scene is visible,
  // so the white fade from the door doesn't eat into it)
  popup.hide();
  if (scene.popup) {
    popup.showLater(scene.popup.after ?? 0, fadeExtra, scene.popup);
  }
}

function setBackground(key, highlights, zoomOut) {
  const url = BACKGROUNDS[key];
  const css = url ? `url("${encodeURI(url)}")` : "none";
  if (els.bg.style.backgroundImage === css) {
    setFraming(url, zoomOut);
    setHighlights(url, highlights);
    return;
  }
  els.bg.classList.add("fading");
  setTimeout(() => {
    els.bg.style.backgroundImage = css;
    setFraming(url, zoomOut);
    setHighlights(url, highlights);
    els.bg.classList.remove("fading");
  }, 250);
}

// zoomOut (e.g. 0.9): show the whole image at that fraction of the window's
// height, centered, with white space around it and softly faded edges.
// Leave it out and the image fills the whole window as usual.
function setFraming(url, zoomOut) {
  if (!url || !zoomOut) {
    els.bg.classList.remove("framed");
    return;
  }
  const img = new Image();
  img.onload = () => {
    els.bg.style.setProperty("--img-ratio", img.naturalWidth / img.naturalHeight);
    els.bg.style.setProperty("--frame-h", zoomOut);
    els.bg.classList.add("framed");
  };
  img.src = encodeURI(url);
}

// Red outlines drawn on top of the scene image. Positions are in the image's
// own pixels (open it in any image editor to read x/y), so they stay on the
// right spot at every window size and move with the look-around.
function setHighlights(url, highlights = []) {
  const svg = els.highlights;
  svg.innerHTML = "";
  if (!url || !highlights.length) return;

  const img = new Image();
  img.onload = () => {
    // Match the SVG's coordinate system to the image (cropped like the background)
    svg.setAttribute("viewBox", `0 0 ${img.naturalWidth} ${img.naturalHeight}`);
    highlights.forEach(({ x, y, rx, ry, rotate = 0 }) => {
      const ring = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
      ring.setAttribute("class", "highlight-ring");
      ring.setAttribute("cx", x);
      ring.setAttribute("cy", y);
      ring.setAttribute("rx", rx);
      ring.setAttribute("ry", ry);
      ring.setAttribute("pathLength", "1");
      ring.setAttribute("transform", `rotate(${rotate} ${x} ${y})`);
      svg.appendChild(ring);
    });
  };
  img.src = encodeURI(url);
}

function setCharacters(scene) {
  // Accept either `characters: [...]` or the older `character: "id"` form
  const list = scene.characters
    ?? (scene.character ? [{ id: scene.character, position: scene.position }] : []);

  els.characters.innerHTML = "";
  els.props.innerHTML = "";

  // Characters with `floor` are placed IN the scene image at real scale;
  // the rest are the usual big sprites over the scene
  const placed = list.filter((c) => c.floor !== undefined);
  const overlay = list.filter((c) => c.floor === undefined);

  overlay.forEach(({ id, position = "center", flip = false, scale = 1 }) => {
    const src = CHARACTERS[id];
    if (!src) {
      console.error(`Character "${id}" is not in CHARACTERS.`);
      return;
    }
    const img = document.createElement("img");
    img.className = `character pos-${position}`;
    img.src = encodeURI(src);
    img.alt = "";
    img.style.setProperty("--flip", flip ? -1 : 1);
    img.style.setProperty("--scale", scale);
    els.characters.appendChild(img);
  });

  if (placed.length) placeCharacters(scene, placed);
}

// Put characters into the scene image, using the image's own pixels:
//   x:      where the character stands, left to right
//   floor:  where their feet touch the floor
//   height: how tall the whole GIF is
// Because these are image pixels, the character stays in scale with the
// room at any window size and moves with it during look-around.
const GIF_FEET = 0.04;   // empty space under the feet in the character GIFs (4% of their height)

function placeCharacters(scene, placed) {
  const bgUrl = BACKGROUNDS[scene.background];
  if (!bgUrl) return;
  const bgImg = new Image();
  bgImg.onload = () => {
    if (SCENES[state.sceneId] !== scene) return;   // player already moved on
    const W = bgImg.naturalWidth;
    const H = bgImg.naturalHeight;
    placed.forEach(({ id, x, floor, height, flip = false, mood, hidden = false }) => {
      const src = CHARACTERS[id];
      if (!src) {
        console.error(`Character "${id}" is not in CHARACTERS.`);
        return;
      }
      const img = document.createElement("img");
      img.className = "placed-character";
      img.src = encodeURI(src);
      img.alt = "";
      const heightPct = (height / H) * 100;
      img.style.left = `${(x / W) * 100}%`;
      img.style.height = `${heightPct}%`;
      img.style.bottom = `${(1 - floor / H) * 100 - heightPct * GIF_FEET}%`;
      img.style.setProperty("--flip", flip ? -1 : 1);
      img.dataset.id = id;
      if (mood) img.classList.add(`mood-${mood}`);   // e.g. mood: "sad"
      if (hidden) img.classList.add("offstage");     // hidden: true = not here yet (a line with enter: id brings them in)
      if (mood === "sad") addSadEmote(img, (x / W) * 100, (1 - floor / H) * 100, heightPct);
      if (mood === "bored") addBoredEmote(img, (x / W) * 100, (1 - floor / H) * 100, heightPct);
      els.props.appendChild(img);
    });
  };
  bgImg.src = encodeURI(bgUrl);
}

// A little ink-drawn rain cloud over a sad character's head, with drops
// falling from it. Placed in the same image-percent space as the character.
function addSadEmote(img, leftPct, floorPct, heightPct) {
  const emote = document.createElement("div");
  emote.className = "mood-emote sad";
  emote.dataset.for = img.dataset.id;
  emote.style.left = `${leftPct + heightPct * 0.06}%`;        // a touch to the side of her head
  emote.style.bottom = `${floorPct + heightPct * 0.95}%`;      // just above the top of her head
  emote.style.height = `${heightPct * 0.22}%`;
  emote.innerHTML = `
    <svg viewBox="0 0 60 50" aria-hidden="true">
      <path class="cloud" d="M14 26c-6 0-9-4-9-8s4-8 9-7c1-6 6-9 11-9 6 0 10 4 11 9 2-2 5-3 8-2 5 1 7 5 6 9 4 1 6 4 5 7-1 3-4 4-7 4H14z"/>
      <path class="cloud-line" d="M20 17c1-2 3-3 5-3M38 15c1-1 3-2 4-1"/>
      <path class="drop d1" d="M18 33c-1 3-2 4-2 6a2 2 0 0 0 4 0c0-2-1-3-2-6z"/>
      <path class="drop d2" d="M30 33c-1 3-2 4-2 6a2 2 0 0 0 4 0c0-2-1-3-2-6z"/>
      <path class="drop d3" d="M42 33c-1 3-2 4-2 6a2 2 0 0 0 4 0c0-2-1-3-2-6z"/>
    </svg>`;
  els.props.appendChild(emote);
}

// A bored character: an ink speech bubble over their head with "..." dots
// that appear one by one, plus a drifting "zz".
function addBoredEmote(img, leftPct, floorPct, heightPct) {
  const emote = document.createElement("div");
  emote.className = "mood-emote bored";
  emote.dataset.for = img.dataset.id;
  emote.style.left = `${leftPct + heightPct * 0.07}%`;
  emote.style.bottom = `${floorPct + heightPct * 0.95}%`;
  emote.style.height = `${heightPct * 0.17}%`;
  emote.innerHTML = `
    <svg viewBox="0 0 60 50" aria-hidden="true">
      <path class="bubble" d="M10 6h40a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H26l-9 8 2-8h-9a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7z"/>
      <circle class="dot b1" cx="20" cy="20" r="3"/>
      <circle class="dot b2" cx="30" cy="20" r="3"/>
      <circle class="dot b3" cx="40" cy="20" r="3"/>
      <text class="zz" x="52" y="4">z</text>
    </svg>`;
  els.props.appendChild(emote);
}

// A placed character walks up close to the screen (e.g. Marty reacting).
// A copy of the GIF starts exactly where they stand in the room, then grows
// and moves toward the viewer; the original in the room is hidden.
const APPROACH_MS = 1600;
function approachCharacter(id) {
  const original = els.props.querySelector(`.placed-character[data-id="${id}"]`);
  if (!original) return;
  const from = original.getBoundingClientRect();
  const layer = els.characters.getBoundingClientRect();
  const vw = layer.width, vh = layer.height;

  const img = document.createElement("img");
  img.className = "approach-character";
  img.src = original.src;
  img.alt = "";
  img.style.setProperty("--flip", original.style.getPropertyValue("--flip") || 1);
  img.style.left = `${from.left - layer.left + from.width / 2}px`;
  img.style.top = `${from.top - layer.top}px`;
  img.style.height = `${from.height}px`;
  els.characters.appendChild(img);
  original.style.visibility = "hidden";
  // their mood emote (e.g. the sad rain cloud) stays behind with the original
  els.props.querySelectorAll(`.mood-emote[data-for="${id}"]`).forEach((e) => { e.style.visibility = "hidden"; });

  void img.offsetWidth;                          // start from the room position...
  img.classList.add("close");                    // ...then animate to the close-up
  const centerX = from.left - layer.left + from.width / 2;
  img.style.left = `${vw / 2 + (centerX - vw / 2) * 0.45}px`;  // drifts toward the middle
  img.style.top = `${vh * 0.1}px`;
  img.style.height = `${vh * 1.05}px`;           // big: feet go below the screen edge
}

// Show one line in the dialogue box outside the normal scene lines
function sayLine(speaker, text, onDone = () => {}, opts = {}) {
  clearChoices();
  els.box.hidden = false;
  els.box.classList.toggle("narration", !!opts.narration);   // white narration box
  setSpeaker(speaker);
  typeText(text, onDone);
}

// Start the current scene's lines from the top (used after a pop-up card)
function startSceneLines() {
  const scene = SCENES[state.sceneId];
  if (!scene?.lines?.length) return;
  state.lineIndex = 0;
  els.box.hidden = false;
  showLine();
}

// speaker can be a character id (shows their filename name) or plain text
function setSpeaker(speaker) {
  const name = characterName(speaker) ?? speaker;
  els.speaker.hidden = !name;
  els.speaker.textContent = name || "";
  els.box.dataset.speaker = name || "";   // lets style.css color the box per speaker
}

// The lines playing now: a sequence step's lines, or the scene's own lines
function currentLines(scene) {
  return state.stepLines ?? scene?.lines ?? [];
}

// scene.sequence: steps that play one after another, e.g.
//   { popup: { label, text, then: ms } }   SAGE's card, then it leaves after `then` ms
//   { lines: [...], after: ms }            dialogue, then the next step after `after` ms
//   { popup: { label, text, options } }    SAGE with choices (usually the last step)
function runSequence(scene, i, visit) {
  if (state.visit !== visit || SCENES[state.sceneId] !== scene) return;
  const s = scene.sequence?.[i];
  if (!s) return;
  state.seqIndex = i;
  if (s.lines) {
    state.stepLines = s.lines;
    state.lineIndex = 0;
    els.box.hidden = false;
    showLine();
  } else if (s.enter) {
    walkIn(s.enter);                        // { enter: "id", after: ms }: someone walks in
    waitThen(s.after ?? 1800, () => runSequence(scene, i + 1, visit));
  } else if (s.end) {
    closeDoorOutro();                       // { end: true }: back outside the door, door shuts
  } else if (s.popup) {
    stopTyping();
    els.box.hidden = true;
    const cfg = s.popup.options || s.popup.compose
      ? s.popup
      : { ...s.popup, thenLines: s.popup.then ?? 2500, onThen: () => runSequence(scene, i + 1, visit) };
    popup.show(cfg);
  }
}

function showLine() {
  const scene = SCENES[state.sceneId];
  const lines = currentLines(scene);
  const raw = lines[state.lineIndex] ?? "";
  // A line is either plain text, or { speaker, text } to set who says it
  const line = typeof raw === "string" ? { text: raw } : raw;
  setSpeaker("speaker" in line ? line.speaker : scene.speaker);
  if (line.exit) walkAway(line.exit);       // { exit: "daniel" }: that character leaves
  if (line.enter) walkIn(line.enter);       // { enter: "daniel" }: that character comes in
  els.box.classList.toggle("narration", !!line.narration);   // white narration box
  const visit = state.visit;
  const index = state.lineIndex;
  const inStep = !!state.stepLines;
  typeText(line.text ?? "", () => {
    const isLast = index >= lines.length - 1;
    // In a sequence: after the step's last line, go on to the next step
    if (inStep && isLast) {
      const step = scene.sequence[state.seqIndex];
      waitThen(step?.after ?? 1500, () => {
        state.stepLines = null;
        runSequence(scene, state.seqIndex + 1, visit);
      });
      return;
    }
    // Last line finished: show choices if there are any
    if (isLast && scene.choices) {
      showChoices(scene.choices);
    }
    // autoAdvance: next line comes up by itself after this many ms
    // (waitThen: a click / Space does the step right away instead of waiting)
    if (!isLast && scene.autoAdvance) {
      waitThen(scene.autoAdvance, () => {
        if (state.visit === visit && state.lineIndex === index && !state.typing) advance();
      });
    }
    // endAfter: after the last line, fade out to the door closing (door is completed)
    // popupAfterLines: after the last line, the dialogue box goes away and SAGE pops up
    if (isLast && scene.popupAfterLines) {
      waitThen(scene.popupAfterLines.after ?? 1500, () => {
        if (state.visit !== visit) return;
        els.box.hidden = true;
        popup.show(scene.popupAfterLines);
      });
    }
    if (isLast && scene.endAfter != null) {
      waitThen(scene.endAfter, () => { if (state.visit === visit) closeDoorOutro(); });
    }
  });
}

// A hidden placed character (hidden: true) walks in, e.g. through a door
function walkIn(id) {
  const el = els.props.querySelector(`.placed-character[data-id="${id}"]`);
  if (!el) return;
  el.classList.remove("offstage");
  el.classList.add("walking-in");
}

// A placed character walks off to the side and fades out
function walkAway(id) {
  const el = els.props.querySelector(`.placed-character[data-id="${id}"]`);
  el?.classList.add("walking-away");
}

// Camera moves on the scene image. Each shot: { x, y } = point in the image's
// pixels to center on, zoom = how far in (1 = whole image), ms = how long
// the move takes, wait = pause before it starts. Uses scene.zoomOut framing.
const camera = (() => {
  let cur = { x: 0.5, y: 0.5, z: 1 };
  let raf = null;
  let token = 0;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function apply() {
    els.bg.style.setProperty("--cx", cur.x);
    els.bg.style.setProperty("--cy", cur.y);
    els.bg.style.setProperty("--cz", cur.z);
  }

  function tween(to, ms, my) {
    return new Promise((resolve) => {
      const from = { ...cur };
      const start = performance.now();
      const step = (now) => {
        if (my !== token) return resolve();
        const t = Math.min(1, (now - start) / Math.max(ms, 1));
        const k = ease(t);
        cur = {
          x: from.x + (to.x - from.x) * k,
          y: from.y + (to.y - from.y) * k,
          z: from.z + (to.z - from.z) * k,
        };
        apply();
        if (t < 1) raf = requestAnimationFrame(step);
        else resolve();
      };
      raf = requestAnimationFrame(step);
    });
  }

  async function run(shots, extraDelay = 0) {
    const my = ++token;
    cancelAnimationFrame(raf);
    cur = { x: 0.5, y: 0.5, z: 1 };            // every scene starts on the whole image
    apply();
    els.bg.classList.toggle("camera", !!shots?.length);
    if (!shots?.length) return;
    // Image size, to turn pixel points into fractions
    const url = BACKGROUNDS[SCENES[state.sceneId]?.background];
    const size = await new Promise((res) => {
      const img = new Image();
      img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => res(null);
      img.src = encodeURI(url);
    });
    if (!size || my !== token) return;
    let first = true;
    for (const shot of shots) {
      const wait = (shot.wait ?? 0) + (first ? extraDelay : 0);
      first = false;
      if (wait) await new Promise((res) => setTimeout(res, wait));
      if (my !== token) return;
      await tween({ x: shot.x / size.w, y: shot.y / size.h, z: shot.zoom ?? 1 }, shot.ms ?? 1500, my);
      if (my !== token) return;
    }
  }

  return { run };
})();

// Timed "continue" steps (next line, SAGE popping up, fading to the door).
// Only one waits at a time; a click / Space runs it right away (skipWait).
let pendingStep = null;
function waitThen(ms, fn) {
  cancelWait();
  const s = { fn, timer: setTimeout(() => { if (pendingStep === s) pendingStep = null; fn(); }, ms) };
  pendingStep = s;
}
function cancelWait() {
  if (pendingStep) { clearTimeout(pendingStep.timer); pendingStep = null; }
}
function skipWait() {
  if (!pendingStep) return false;
  const s = pendingStep;
  pendingStep = null;
  clearTimeout(s.timer);
  s.fn();
  return true;
}

function advance() {
  if (state.typing) { finishTyping(); return; }   // show the whole line at once
  if (skipWait()) return;                  // skip a timed wait
  if (els.box.hidden) return;              // no dialogue showing yet

  const scene = SCENES[state.sceneId];
  if (!scene) return;

  if (state.lineIndex < currentLines(scene).length - 1) {
    state.lineIndex++;
    showLine();
  } else if (!scene.choices && scene.next) {
    goToScene(scene.next);
  }
  // Otherwise: waiting for a choice, or this is an ending.
}


/* ---------- 7. CHOICES ---------- */
function showChoices(choices) {
  clearChoices();
  els.box.classList.remove("ready");

  choices
    .filter((c) => !c.requires || c.requires(state.flags))
    .forEach((choice, i) => {
      const btn = document.createElement("button");
      btn.className = "btn choice-btn";
      btn.type = "button";
      btn.textContent = choice.text;
      btn.style.animationDelay = `${i * 80}ms`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        applyFlags(choice.set);
        goToScene(choice.next);
      });
      els.choices.appendChild(btn);
    });

  els.choices.querySelector("button")?.focus();
}

function clearChoices() {
  els.choices.innerHTML = "";
}

function applyFlags(changes) {
  if (!changes) return;
  for (const [key, value] of Object.entries(changes)) {
    if (typeof value === "number") {
      state.flags[key] = (state.flags[key] || 0) + value;
    } else {
      state.flags[key] = value;
    }
  }
}


/* ---------- 8. TYPEWRITER EFFECT ---------- */
let typeTimer = null;
let typeTarget = "";
let typeDone = null;

function typeText(text, onDone) {
  stopTyping();
  typeTarget = text;
  typeDone = onDone;
  state.typing = true;
  els.box.classList.remove("ready");
  els.text.textContent = "";

  let i = 0;
  typeTimer = setInterval(() => {
    els.text.textContent = text.slice(0, ++i);
    if (i >= text.length) finishTyping();
  }, TYPE_SPEED);
}

function finishTyping() {
  stopTyping();
  els.text.textContent = typeTarget;
  els.box.classList.add("ready");
  const done = typeDone;
  typeDone = null;
  done?.();
}

function stopTyping() {
  clearInterval(typeTimer);
  state.typing = false;
}


/* ---------- 9. INPUT ---------- */
els.menuBtn.addEventListener("click", leaveDoor);   // back arrow (top-left of every scene)
// One click / Space press moves the story on instantly: it finishes text
// that's typing (dialogue or SAGE's card), or skips the wait to the next
// line / pop-up / options / door closing.
function continueStory() {
  if (doorOpening) return;
  if (popupOpen) { popup.skip(); return; }
  advance();
}

// Click anywhere in a scene (except on buttons and text boxes you type in)
els.gameScreen.addEventListener("click", (e) => {
  if (e.target.closest("button, input, textarea, label, a, .ai-compose, .ai-suggest, .settings, .guide")) return;
  continueStory();
});

document.addEventListener("keydown", (e) => {
  if (doorOpening) { e.preventDefault(); return; } // ignore keys mid-transition
  const onTitle = els.titleScreen.classList.contains("active");
  if (onTitle) return; // title screen: only the door button responds
  if (e.key === " " || e.key === "Enter") {
    // Let these handle their own keys (typing, picking an option, buttons)
    if (document.activeElement?.closest?.("textarea, input, .choice-btn, .ai-option, .ai-chip, .compose-send, .settings, .guide, .back-btn")) return;
    e.preventDefault();                    // (also stops SAGE's button "clicking" when focused)
    continueStory();
  }
});

// Preload images so scene changes are smooth
[...Object.values(BACKGROUNDS), ...Object.values(CHARACTERS)].forEach((src) => {
  new Image().src = encodeURI(src);
});


/* ---------- 10. TITLE EYES (the "o" in Common) ---------- */
// Each expression sets eye height (h), width (w), eye rotation (rL / rR),
// look direction (lx / ly, in em) and head tilt. Add your own!
const EYE_EXPRESSIONS = {
  neutral:   {},
  happy:     { h: 0.45, ly: -0.03 },
  surprised: { h: 1.35, w: 1.2 },
  squint:    { h: 0.35 },
  sleepy:    { h: 0.22, ly: 0.05 },
  curious:   { tilt: 14, lx: 0.05 },
  wink:      { hR: 0.1, tilt: -6 },
  worried:   { rL: 14, rR: -14, h: 0.85, ly: 0.03 },
  mischief:  { rL: -12, rR: 12, h: 0.6, lx: -0.06 },
};

// Gives any ".o-eyes" element its own expressive, mouse-following eyes.
//   isAwake():  when this returns false the eyes stay still
//   hoverHappy: CSS selector; hovering a matching element makes the eyes happy
function createEyes(box, { isAwake, hoverHappy }) {
  const [left, right] = box.querySelectorAll(".o-eye");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastMouse = 0;

  function set(name, look = {}) {
    const e = { ...EYE_EXPRESSIONS[name], ...look };
    box.style.setProperty("--lx", `${e.lx ?? 0}em`);
    box.style.setProperty("--ly", `${e.ly ?? 0}em`);
    box.style.setProperty("--tilt", `${e.tilt ?? 0}deg`);
    for (const [eye, side] of [[left, "L"], [right, "R"]]) {
      eye.style.setProperty("--h", e[`h${side}`] ?? e.h ?? 1);
      eye.style.setProperty("--w", e.w ?? 1);
      eye.style.setProperty("--r", `${e[`r${side}`] ?? 0}deg`);
    }
  }

  function blink() {
    box.classList.add("blink");
    setTimeout(() => box.classList.remove("blink"), 130);
  }

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Idle behavior: glance around, blink, and pull a face now and then
  function tick() {
    const awake = isAwake();
    const mouseRecentlyMoved = Date.now() - lastMouse < 2500;

    if (awake && !mouseRecentlyMoved) {
      const roll = Math.random();
      if (roll < 0.45) {
        set("neutral", { lx: rand(-0.07, 0.07), ly: rand(-0.06, 0.05) });
      } else if (roll < 0.65) {
        blink();
      } else {
        set(pick(["happy", "surprised", "squint", "sleepy", "curious", "wink", "worried", "mischief"]));
        setTimeout(() => { if (isAwake()) set("neutral"); }, rand(900, 1600));
      }
    } else if (awake && Math.random() < 0.3) {
      blink(); // still blink while following the mouse
    }
    setTimeout(tick, rand(1100, 2600));
  }

  // Follow the mouse while it moves over the title screen
  document.addEventListener("mousemove", (e) => {
    if (!isAwake()) return;
    lastMouse = Date.now();
    const r = box.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.min(dist / 300, 1); // farther cursor = eyes pushed further
    const mood = e.target.closest?.(hoverHappy) ? "happy" : "neutral";
    set(mood, { lx: (dx / dist) * 0.08 * reach, ly: (dy / dist) * 0.07 * reach });
  });

  if (!reduceMotion) tick();

  return { set, blink };
}

// The "o" in the title
const titleEyes = createEyes($("o-eyes"), {
  isAwake: () => els.titleScreen.classList.contains("active") && !doorOpening && !popupOpen,
  hoverHappy: ".door.is-front",
});

// The same little character, popping up big from the bottom of the screen
const buddyEyes = createEyes($("buddy-eyes"), {
  isAwake: () => popupOpen,
  hoverHappy: ".o-buddy",
});


/* ---------- 11. LOOK AROUND (scene follows the mouse) ---------- */
// The scene drifts opposite the cursor so it feels like looking around.
// How far it moves is set in style.css (.scene-bg and .characters-layer).
const LOOK_SMOOTHING = 0.06; // 0.02 = slow and floaty, 0.2 = snappy

(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };

  // Mouse position as -1 (left/top) to 1 (right/bottom) of the window
  els.gameScreen.addEventListener("mousemove", (e) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  });
  // Drift back to center when the mouse leaves the window
  document.addEventListener("mouseleave", () => { target.x = 0; target.y = 0; });

  function frame() {
    current.x += (target.x - current.x) * LOOK_SMOOTHING;
    current.y += (target.y - current.y) * LOOK_SMOOTHING;
    els.gameScreen.style.setProperty("--look-x", current.x.toFixed(4));
    els.gameScreen.style.setProperty("--look-y", current.y.toFixed(4));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();


/* ---------- 12. DOOR CIRCLE (title screen) ---------- */
// Builds the doors from DOORS and turns the circle with the mouse wheel,
// dragging, the arrow buttons, or the left/right arrow keys.
// Clicking a side door turns it to the front; clicking the front door opens it.
const doorCircle = (() => {
  const N = DOORS.length;
  const STEP = (2 * Math.PI) / N;     // angle between doors
  const TURN_SMOOTHING = 0.12;        // lower = slower, floatier turning
  const mod = (n) => ((n % N) + N) % N;

  let target = 0;       // where the circle is turning to (counts doors, can go past N)
  let current = 0;      // where it is right now (eases toward target)
  let frontIndex = -1;
  let dragged = false;

  const doorEls = DOORS.map((door, i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "door";
    el.style.setProperty("--door-color", door.color);
    el.setAttribute("aria-label", door.name);
    el.innerHTML = `
      <span class="door-frame">
        <span class="door-light"></span>
        <span class="door-leaf">
          <!-- Ink line drawing, like the kitchen sketches: two raised panels
               with beveled corners (like the cabinets) and a round knob -->
          <svg class="door-art" viewBox="0 0 48 100" preserveAspectRatio="none" aria-hidden="true">
            <g class="panel">
              <rect class="panel-face" x="11" y="11" width="26" height="30"/>
              <rect x="7" y="7" width="34" height="38"/>
              <rect x="11" y="11" width="26" height="30"/>
              <path d="M7 7L11 11M41 7L37 11M7 45L11 41M41 45L37 41"/>
              <rect class="sketch" x="7.5" y="6.6" width="33.6" height="38.6"/>
            </g>
            <g class="panel">
              <rect class="panel-face" x="11" y="55" width="26" height="34"/>
              <rect x="7" y="51" width="34" height="42"/>
              <rect x="11" y="55" width="26" height="34"/>
              <path d="M7 51L11 55M41 51L37 55M7 93L11 89M41 93L37 89"/>
              <rect class="sketch" x="6.6" y="51.4" width="34.6" height="41.4"/>
            </g>
            <path class="hatch" d="M43 70L46 67M43 75L46 72M43 80L46 77M43 85L46 82M43 90L46 87M43 95L46 92"/>
          </svg>
          <span class="door-knob"><span></span></span>
          <span class="door-check" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>
          </span>
        </span>
      </span>
      <span class="door-shadow"></span>`;
    el.addEventListener("click", () => {
      if (dragged || doorOpening || popupOpen) return;
      const settled = Math.abs(target - current) < 0.15;
      if (i === frontIndex && settled) {
        if (state.completed.has(door.id)) locked(el);   // already done: stays shut
        else openDoor(door);
      } else {
        turnTo(i);
      }
    });
    els.doorRing.appendChild(el);
    return el;
  });

  function turn(dir) {
    if (!doorOpening && !popupOpen) target += dir;
  }
  function turnTo(i) {
    let d = mod(i - target);
    if (d > N / 2) d -= N;          // go the short way around
    target += d;
  }

  // Place every door on the oval each frame
  function render() {
    current += (target - current) * TURN_SMOOTHING;
    if (Math.abs(target - current) < 0.001) current = target;

    doorEls.forEach((el, i) => {
      const angle = (i - current) * STEP;
      const cos = Math.cos(angle);
      const front = (1 + cos) / 2;            // 1 = front of circle, 0 = back
      el.style.setProperty("--sx", Math.sin(angle).toFixed(4));
      el.style.setProperty("--lift", (1 - cos).toFixed(4));
      el.style.setProperty("--s", (0.5 + 0.5 * front).toFixed(4));
      el.style.setProperty("--o", (0.3 + 0.7 * front).toFixed(3));
      el.style.setProperty("--blur", `${((1 - front) * 2.5).toFixed(2)}px`);
      el.style.zIndex = Math.round(front * 100);
    });

    const f = mod(Math.round(current));
    if (f !== frontIndex) {
      const doorHadFocus = document.activeElement?.classList.contains("door");
      frontIndex = f;
      doorEls.forEach((el, i) => {
        el.classList.toggle("is-front", i === f);
        el.tabIndex = i === f ? 0 : -1;       // Tab reaches only the front door
      });
      showName();
      if (doorHadFocus) doorEls[f].focus({ preventScroll: true });
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // Mouse wheel / trackpad: one door per scroll "notch"
  let wheelTotal = 0;
  let lastTurn = 0;
  els.titleScreen.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (popupOpen) return;
    if (doorOpening) return;
    wheelTotal += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const now = performance.now();
    if (Math.abs(wheelTotal) >= 40 && now - lastTurn > 200) {
      turn(Math.sign(wheelTotal));
      wheelTotal = 0;
      lastTurn = now;
    }
  }, { passive: false });

  // Click-and-drag (or swipe) sideways to turn
  let dragX = null;
  els.titleScreen.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".ring-arrow")) return;
    dragX = e.clientX;
    dragged = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (dragX === null || doorOpening) return;
    const dx = e.clientX - dragX;
    if (Math.abs(dx) > 60) {
      turn(dx < 0 ? 1 : -1);
      dragX = e.clientX;
      dragged = true;
    }
  });
  window.addEventListener("pointerup", () => {
    dragX = null;
    setTimeout(() => { dragged = false; }, 0); // after the click that follows a drag
  });

  // Arrow buttons and arrow keys
  els.ringPrev.addEventListener("click", () => turn(-1));
  els.ringNext.addEventListener("click", () => turn(1));
  document.addEventListener("keydown", (e) => {
    if (!els.titleScreen.classList.contains("active") || doorOpening) return;
    if (e.key === "ArrowLeft")  { e.preventDefault(); turn(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); turn(1); }
  });

  // Name under the circle; finished doors say so
  function showName() {
    const door = DOORS[frontIndex];
    if (!door) return;
    const done = state.completed.has(door.id);
    els.doorName.textContent = done ? `${door.name} ✓` : door.name;
    els.doorName.classList.toggle("done", done);
  }

  // Clicking a finished door: it rattles but stays shut
  function locked(el) {
    el.classList.remove("rattle");
    void el.offsetWidth;
    el.classList.add("rattle");
    els.doorName.textContent = `${DOORS[frontIndex].name} · completed`;
    titleEyes.blink();
  }

  // A door is finished: checkmark draws on, door locks
  function markComplete(id) {
    const i = DOORS.findIndex((d) => d.id === id);
    if (i < 0) return;
    state.completed.add(id);
    doorEls[i].classList.add("done");
    doorEls[i].setAttribute("aria-label", `${DOORS[i].name} (completed)`);
    showName();
  }

  // Reset doors (settings): every door opens again, without checkmarks
  function resetAll() {
    doorEls.forEach((el, i) => {
      el.classList.remove("done", "rattle");
      el.setAttribute("aria-label", DOORS[i].name);
    });
    turnTo(0);                 // back to the first door (Introduction)
    showName();
  }

  updateDoorCount();     // show 0/7 (the total comes from DOORS)
  return { turn, turnTo, markComplete, reset: resetAll };
})();


/* ---------- 13. POP-UP CHARACTER ---------- */
// The title's little blue "o" pops up big from the bottom of the screen and
// the background blurs. Scenes trigger it with
//   popup: {
//     after: ms,                       // wait before popping up
//     label: "Scenario", text: "...",  // card above the character (types itself out)
//     options: [{ text, next, set }],  // numbered choices that fly out of it, 1 by 1
//     next: "id",                      // where clicking the character goes (optional)
//   }
const AI_TYPE_SPEED = 28;       // milliseconds per letter for the card text
const OPTION_STAGGER = 550;     // milliseconds between each option coming out

const popup = (() => {
  const overlay = $("o-popup");
  const buddy = $("o-buddy");
  const card = $("ai-card");
  const label = $("ai-label");
  const text = $("ai-text");
  const optionsBox = $("ai-options");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null;
  let typeTimer = null;
  let pending = [];            // timeouts to cancel if the pop-up closes early
  let nextScene = null;
  let options = [];

  const later = (fn, ms) => pending.push(setTimeout(fn, ms));

  function show(config = {}) {
    if (popupOpen) return;
    nextScene = config.next ?? null;
    options = config.options ?? [];
    popupOpen = true;
    // Corner mode: jump to the corner layout without animating between layouts
    overlay.classList.add("no-anim");
    overlay.classList.toggle("corner", config.corner === "bottom-right");
    void overlay.offsetWidth;
    overlay.classList.remove("no-anim");
    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");

    // Little entrance performance: surprised, then a happy blink
    buddyEyes.set("surprised");
    later(() => { buddyEyes.blink(); buddyEyes.set("happy"); }, 700);
    later(() => buddyEyes.set("neutral"), 1700);
    buddy.focus({ preventScroll: true });

    // Card above the character, then the options
    label.textContent = config.label ?? "";
    text.textContent = "";
    card.hidden = !config.text;
    buildOptions();
    if (config.text) {
      step(() => {
        card.classList.add("visible");
        typeCard(config.text, () => {
          if (config.compose) step(() => composer.open(config.compose), 600);
          // thenLines: card stays up this long, then SAGE leaves and the scene's lines play
          else if (config.thenLines != null) step(() => { hide(); (config.onThen ?? startSceneLines)(); }, config.thenLines);
          else step(revealOptions, 500);
        });
      }, 750);
    } else {
      step(revealOptions, 900);
    }
  }

  // A timed step that a click / Space can run right away (see skip())
  let nextStep = null;
  function step(fn, ms) {
    const run = () => {
      clearTimeout(id);
      if (nextStep === run) nextStep = null;
      fn();
    };
    const id = setTimeout(run, ms);
    pending.push(id);
    nextStep = run;
  }

  // Click / Space while SAGE is up: finish the typing, or jump to the next step
  let finishCard = null;      // set while the card text is typing
  let revealing = false;      // options still flying out
  function skip() {
    if (!popupOpen) return;
    if (finishCard) { finishCard(); return; }
    if (nextStep) { nextStep(); return; }
    if (revealing) {          // show all remaining options at once
      [...optionsBox.children].forEach((btn) => { btn.classList.add("out"); btn.tabIndex = 0; });
      revealing = false;
      return;
    }
    composer.skip();          // SAGE writing a message: finish it
  }

  // Split "Talk to [[Marty]]" into plain and red segments
  function parseSegments(full) {
    return full.split(/(\[\[.*?\]\])/).filter(Boolean).map((part) =>
      part.startsWith("[[") && part.endsWith("]]")
        ? { t: part.slice(2, -2).split("|")[0], red: true, color: part.slice(2, -2).split("|")[1] }   // [[Eve|gold]] picks a color
        : { t: part, red: false });
  }

  // Draw the first `count` characters across the segments
  function renderSegments(segs, count) {
    text.textContent = "";
    let left = count;
    for (const seg of segs) {
      if (left <= 0) break;
      const piece = seg.t.slice(0, left);
      left -= piece.length;
      if (seg.red) {
        const span = document.createElement("span");
        span.className = seg.color ? `ai-${seg.color}` : "ai-red";   // [[Marty]] = red, [[Eve|gold]] = dark yellow
        span.textContent = piece;
        text.appendChild(span);
      } else {
        text.appendChild(document.createTextNode(piece));
      }
    }
  }

  // Typewriter for the card text, with a blinking cursor while it types
  function typeCard(full, onDone) {
    clearInterval(typeTimer);
    const segs = parseSegments(full);
    const total = segs.reduce((n, s) => n + s.t.length, 0);
    if (reduceMotion) { renderSegments(segs, total); onDone(); return; }
    let i = 0;
    text.classList.add("typing");
    const done = () => {
      clearInterval(typeTimer);
      finishCard = null;
      renderSegments(segs, total);
      later(() => text.classList.remove("typing"), 1500);
      onDone();
    };
    finishCard = done;                        // a click / Space shows it all at once
    typeTimer = setInterval(() => {
      renderSegments(segs, ++i);
      if (i >= total) done();
    }, AI_TYPE_SPEED);
  }

  // Options start hidden inside the character...
  function buildOptions() {
    optionsBox.innerHTML = "";
    options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ai-option slot-${i + 1}`;
      btn.innerHTML = `<span class="ai-option-num">${i + 1}</span><span class="ai-option-text"></span>`;
      btn.querySelector(".ai-option-text").textContent = opt.text;
      // Point value on the option (hidden when points are switched off)
      const pts = opt.pointsHint ?? pointsLabel(opt.interaction);
      if (pts) {
        const badge = document.createElement("span");
        badge.className = "ai-option-points";
        if (INTERACTIONS[opt.interaction]?.points < 0) badge.classList.add("negative");
        badge.textContent = pts;
        btn.appendChild(badge);
      }
      btn.tabIndex = -1;
      btn.addEventListener("click", () => choose(i));
      optionsBox.appendChild(btn);
    });
  }

  // ...then fly out one by one
  function revealOptions() {
    const btns = [...optionsBox.children];
    revealing = btns.length > 0;
    btns.forEach((btn, i) => {
      later(() => {
        if (btn.classList.contains("out")) return;   // already shown by a skip
        btn.classList.add("out");
        btn.tabIndex = 0;
        buddyEyes.blink();                    // a little blink as each one pops out
        if (i === btns.length - 1) revealing = false;
      }, i * OPTION_STAGGER);
    });
  }

  function choose(i) {
    const opt = options[i];
    const btns = [...optionsBox.children];
    if (!opt || !btns[i]?.classList.contains("out")) return;
    applyFlags(opt.set);                      // remember the choice for later scenes
    if (opt.interaction) awardPoints(opt.interaction);   // points for this choice
    if (opt.ai && state.currentDoor) state.aiDoors.add(state.currentDoor.id);   // you let SAGE help here
    btns.forEach((b, j) => b.classList.toggle("chosen", j === i));
    optionsBox.classList.add("has-choice");
    buddyEyes.set("happy");
    if (opt.next) later(() => goToScene(opt.next), 600);
  }

  // Wait, then pop up (cancelled if the player leaves the scene first)
  function showLater(delay, extra = 0, config) {
    clearTimeout(timer);
    timer = setTimeout(() => show(config), delay + extra);
  }

  function hide() {
    clearTimeout(timer);
    clearInterval(typeTimer);
    pending.forEach(clearTimeout);
    pending = [];
    nextStep = null;
    finishCard = null;
    revealing = false;
    if (!popupOpen) return;
    popupOpen = false;
    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");
    card.classList.remove("visible");
    text.classList.remove("typing");
    optionsBox.classList.remove("has-choice");
    optionsBox.innerHTML = "";
    composer.close();
  }

  /* ---------- Message box with live suggestions ----------
     The player types to a character (e.g. Marty). As they type, the AI
     checks which parts of the model response they've already covered and
     suggests the next one, or finishes the sentence they've started.
     It also nudges them away from blaming or shouting. */
  const composer = (() => {
    const form = $("ai-compose");
    const input = $("compose-input");
    const formLabel = $("compose-label");
    const suggestBox = $("ai-suggest");
    const tip = $("ai-tip");
    const chip = $("ai-chip");
    let cfg = null;
    let current = null;          // { insert(value) => newValue } for the shown suggestion
    let debounce = null;
    let sent = false;
    let writing = false;         // true while the AI types the message itself
    let autoTimer = null;
    const hint = form.querySelector(".compose-hint");
    const DEFAULT_HINT = hint.textContent;
    // compose.fields: several separate answer boxes (one per answer); all must be filled to send
    const fieldsBox = document.createElement("div");
    fieldsBox.className = "compose-fields";
    input.after(fieldsBox);
    let fieldInputs = [];
    const fieldValues = () => fieldInputs.map((f) => f.value.trim());
    let baseHint = DEFAULT_HINT;     // the hint for the current box (changes for free writing)

    // Phrases that tend to sound like blame; the tip appears instead of the usual one
    const HARSH = [
      /\byou (always|never)\b/, /\blazy\b/, /\bgross\b/, /\bdisgusting\b/, /\bseriously\b/,
      /\bugh+\b/, /\bwtf\b/, /\bsick of\b/, /\bannoying\b/, /\bselfish\b/, /\bstupid\b/,
      /\bidiot\b/, /\bshut up\b/, /\bcan'?t believe\b/, /\bwhat is wrong with you\b/, /!{2,}/,
      /\b(damn|crap|shit\w*|fuck\w*|bitch\w*|asshole|jerk|slob|pig|pathetic|useless|ridiculous|dumb|hate)\b/,
      /\bgrow up\b/, /\bfor once\b/, /\bevery single time\b/, /\bdo your (damn |own )?(dishes|job)\b/,
    ];
    // Phrases that sound considerate
    const POLITE = [
      /\bplease\b/, /\bthanks?\b|\bthank you\b/, /\bsorry\b/, /\bappreciate\b/, /\bi feel\b/,
      /\bi'?ve noticed\b|\bi noticed\b/, /\bcould we\b|\bcan we\b|\bcould you\b|\bcan you\b|\bwould you mind\b/,
      /\bhey\b|\bhi\b/, /\bno worries\b|\bno big deal\b|\bi know you'?re busy\b/, /\bfair\b/, /\bwe both\b/,
      /\benjoy\b/, /\bfor you\b/, /\bhope you\b/, /\bsaved\b/,   // warm, generous (notes)
    ];

    // How mean does the message sound? -> "nice", "neutral" or "mean"
    // coverage = how much of the model message was covered, 0 to 1
    function rateTone(raw, coverage) {
      const lower = raw.toLowerCase().replace(/[‘’]/g, "'");
      const letters = raw.replace(/[^a-z]/gi, "");
      const shouting = letters.length >= 8 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.6;
      let mean = HARSH.filter((re) => re.test(lower)).length * 2;
      if (shouting) mean += 3;
      if (/^\s*(do|wash|clean) (the |your )?dishes\b/.test(lower)) mean += 1;   // curt order
      mean += Math.min(Math.max((raw.match(/!/g) || []).length - 2, 0), 4) * 0.5;   // lots of "!"
      const nice = POLITE.filter((re) => re.test(lower)).length + coverage * 2.5;
      if (mean >= 3 || (mean >= 2 && nice < 2)) return "mean";
      if (mean < 1 && nice >= 2.5) return "nice";
      return "neutral";
    }

    const norm = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
    const words = (s) => norm(s).split(" ").filter(Boolean);
    const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    function covered(part, said) {
      const hits = part.keys.filter((k) => new RegExp(`\\b${escapeRe(k)}\\b`).test(said)).length;
      return hits >= (part.need ?? 2);
    }

    // Is the sentence they're typing the start of a model part? Then offer to finish it.
    function continuation(raw, todo) {
      const fragmentRaw = raw.split(/[.!?]\s*/).pop();
      const fw = words(fragmentRaw);
      if (!fw.length || norm(fragmentRaw).length < 3) return null;
      for (const part of todo) {
        const pw = words(part.text);
        if (fw.length >= pw.length) continue;
        const last = fw.length - 1;
        const same = fw.slice(0, last).every((w, i) => w === pw[i]) && pw[last].startsWith(fw[last]);
        if (same) {
          return {
            part,
            preview: "…" + part.text.split(" ").slice(last).join(" "),
            insert: (v) => v.slice(0, v.length - fragmentRaw.length) + part.text,
          };
        }
      }
      return null;
    }
    // Insults that make a free-written message negative (used by rateIdeas)
    const IDEA_INSULTS = [
      /\byou'?re (so |such an? |being )?(lazy|stupid|dumb|pathetic|useless|a loser|an idiot|dramatic|overreacting)\b/,
      /\byou are (so |such an? |being )?(lazy|stupid|dumb|pathetic|useless|a loser|an idiot|dramatic|overreacting)\b/,
      /\b(idiot|loser)\b/, /\bshut up\b/, /\bgrow up\b/, /\bman up\b/, /\bsuck it up\b/,
      /\b(fuck|shit|bitch)\w*/,
    ];


    // Free writing scored by ideas (compose.categories, e.g. supporting Eve):
    //   "match"    = clearly one of the ideas (a category's words show up)
    //   "negative" = blaming / harsh / dismissive toward them
    //   "near"     = anything else: kind enough, but a bit off
    // Returns { level, category } (category = id of the idea that matched best)
    // fields mode: each box is one answer. A new right step = +perIdea.interaction,
    // a repeat of a step already counted = 0, none of the steps = perIdea.wrong
    function scoreFields(values) {
      const seen = new Set();
      let right = 0, wrong = 0;
      for (const v of values) {
        if (!v) continue;
        const said = " " + norm(v) + " ";
        const has = (k) => new RegExp(`\\b${escapeRe(norm(k))}\\b`).test(said);
        const hits = cfg.categories.filter((c) => c.keys.some(has));
        if (!hits.length) { wrong++; continue; }
        const fresh = hits.find((c) => !seen.has(c.id));
        if (fresh) { seen.add(fresh.id); right++; }
      }
      return { right, wrong, ids: [...seen] };
    }

    // perIdea mode: every different category your words touch counts once (up to perIdea.max)
    function countIdeas(raw) {
      const said = " " + norm(raw) + " ";
      const has = (k) => new RegExp(`\\b${escapeRe(norm(k))}\\b`).test(said);
      return cfg.categories.filter((c) => c.keys.some(has)).slice(0, cfg.perIdea.max ?? Infinity);
    }

    function rateIdeas(raw) {
      const said = " " + norm(raw) + " ";
      const has = (k) => new RegExp(`\\b${escapeRe(norm(k))}\\b`).test(said);
      // Only insults aimed at them count here (not sympathetic words like "I hate that this happened")
      const insult = IDEA_INSULTS.some((re) => re.test(raw.toLowerCase().replace(/[‘’]/g, "'")));
      const negative = insult || (cfg.negative ?? []).some(has);
      if (negative) return { level: "negative", category: null };
      // The best ideal ("match") category wins if any matched; otherwise the best of the rest
      // (e.g. "okay"), so "Hi! Want help with those boxes?" scores as the ideal offer to help.
      const pick = (cats) => {
        let best = null, bestHits = 0;
        for (const cat of cats) {
          const hits = cat.keys.filter(has).length;
          if (hits > bestHits) { best = cat; bestHits = hits; }
        }
        return best;
      };
      const isIdeal = (c) => (c.level ?? "match") === "match";
      const best = pick(cfg.categories.filter(isIdeal)) ?? pick(cfg.categories.filter((c) => !isIdeal(c)));
      // a category can set its own level (e.g. "okay" for the +10 places)
      if (best) return { level: best.level ?? "match", category: best.id };
      // shortIsRude: a curt one- or two-word answer that matches nothing reads as ignoring them
      if (cfg.shortIsRude && norm(raw).split(" ").filter(Boolean).length <= 2) return { level: "negative", category: null };
      return { level: "near", category: null };
    }

    function updateIdeas(raw) {
      suggestBox.hidden = !cfg.hints;           // no suggestions: it's all you (hints only when you click SAGE)
      chip.hidden = true;
      current = null;
      if (!raw.trim()) { hint.textContent = baseHint; buddyEyes.set("curious"); return; }
      if (cfg.perIdea && fieldInputs.length) {
        const { right, wrong } = scoreFields(fieldValues());
        buddyEyes.set(wrong ? "worried" : right ? "happy" : "curious");
        const each = INTERACTIONS[cfg.perIdea.interaction]?.points ?? 0;
        const off = INTERACTIONS[cfg.perIdea.wrong]?.points ?? 0;
        hint.textContent = pointsShown
          ? `Right now: ${right} right (+${right * each}), ${wrong} off (${wrong * off})  ·  ${baseHint}`
          : baseHint;
        return;
      }
      if (cfg.perIdea) {
        const n = countIdeas(raw).length;
        buddyEyes.set(n ? "happy" : "curious");
        const each = INTERACTIONS[cfg.perIdea.interaction]?.points ?? 0;
        hint.textContent = pointsShown
          ? `Right now: ${n} right step${n === 1 ? "" : "s"} (+${n * each})  ·  ${baseHint}`
          : baseHint;
        return;
      }
      const r = rateIdeas(raw);
      buddyEyes.set(r.level === "negative" ? "worried" : r.level === "match" ? "happy" : "curious");
      if (pointsShown) {
        const cat = cfg.categories.find((c) => c.id === r.category);
        hint.textContent = `Right now: ${pointsLabel(cfg.interactions?.[r.level])}${cat ? ` (${cat.label})` : ""}  ·  ${baseHint}`;
      } else {
        hint.textContent = baseHint;
      }
    }

    function update() {
      if (!cfg || sent) return;
      if (cfg.categories) { updateIdeas(fieldInputs.length ? fieldValues().join(" / ") : input.value); return; }
      const raw = input.value;
      const said = norm(raw);
      const todo = cfg.model.filter((p) => !covered(p, said));
      const letters = raw.replace(/[^a-z]/gi, "");
      const shouting = letters.length >= 8 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.6;
      const harsh = HARSH.some((re) => re.test(raw.toLowerCase()));

      let message, suggestion = null;
      const cont = continuation(raw, todo);
      if (cont) {
        suggestion = cont;
        message = "You could finish that with:";
      } else if (todo.length) {
        const part = todo[0];
        const glue = (v) => (v && !/\s$/.test(v) ? v + " " : v);
        suggestion = { preview: part.text, insert: (v) => glue(v) + part.text };
        message = said ? part.tip.replace(/^Start friendly and name the topic\. Try:$/, "Try naming the topic:") : part.tip;
      } else {
        message = "That sounds clear, calm and fair. Press Send when you're ready.";
      }
      if (shouting) message = "All caps can read like shouting. Try a calmer tone. Maybe:";
      else if (harsh) message = "That might sound like blame. Try describing what happened instead, like:";

      if (cfg.suggestOnClick && !revealed) {
        // Suggestions only once you click SAGE: until then, SAGE just offers a hint
        current = null;
        chip.hidden = true;
        chip.textContent = "";
        tip.textContent = cfg.hintOffer ?? "Want a hint on what to say? Click me.";
        suggestBox.hidden = false;
        buddyEyes.set(shouting || harsh ? "worried" : "curious");
      } else {
        const changed = chip.textContent !== (suggestion ? `“${suggestion.preview}”` : "");
        tip.textContent = message;
        current = suggestion;
        chip.hidden = !suggestion;
        chip.textContent = suggestion ? `“${suggestion.preview}”` : "";
        suggestBox.hidden = false;
        if (changed) buddyEyes.blink();
        buddyEyes.set(shouting || harsh ? "worried" : todo.length ? "curious" : "happy");
      }
      // Testing: show what this message would score right now
      if (pointsShown && cfg.interactions && !cfg.autoWrite) {
        const type = cfg.interactions[rateTone(raw, (cfg.model.length - todo.length) / cfg.model.length)];
        hint.textContent = raw.trim()
          ? `Tone right now: ${pointsLabel(type)}  ·  ${baseHint}`
          : baseHint;
      } else if (!cfg.autoWrite) {
        hint.textContent = baseHint;          // points switched off: plain hint
      }
    }

    function accept() {
      if (!current) return false;
      input.value = current.insert(input.value);
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      update();
      return true;
    }


    // compose.hints: SAGE offers a hint in the corner; clicking SAGE shows the next one.
    // Using a hint counts as letting SAGE help in this door (reliance on AI, results page).
    let hintIndex = 0;
    // compose.suggestOnClick: the live suggestions (model) stay hidden until you click SAGE;
    // after that they keep updating as you write
    let revealed = false;
    function showHintOffer() {
      suggestBox.hidden = false;
      chip.hidden = true;
      current = null;
      tip.textContent = cfg.hintOffer ?? "Want a hint on what to say? Click me.";
    }
    function giveHint() {
      if (!cfg || sent || writing || !form.classList.contains("open")) return false;
      if (cfg.suggestOnClick && !cfg.autoWrite) {
        if (state.currentDoor) state.aiDoors.add(state.currentDoor.id);   // counts toward reliance on AI
        applyFlags({ usedHint: true });
        revealed = true;
        update();                      // show SAGE's suggestion for what you have so far
        buddyEyes.blink();
        return true;
      }
      if (!cfg.hints?.length) return false;
      const n = cfg.hints.length;
      const more = hintIndex < n - 1;
      tip.textContent = cfg.hints[hintIndex % n] + (more ? "  (Click me for another hint.)" : "");
      hintIndex++;
      suggestBox.hidden = false;
      chip.hidden = true;
      buddyEyes.blink();
      buddyEyes.set("happy");
      if (state.currentDoor) state.aiDoors.add(state.currentDoor.id);   // counts toward reliance on AI
      applyFlags({ usedHint: true });
      return true;
    }
    function open(config) {
      revealed = false;            // suggestOnClick: hidden again until SAGE is clicked
      cfg = config;
      sent = false;
      formLabel.textContent = config.label ?? "Your message";
      input.placeholder = config.placeholder ?? "";
      input.value = "";
      input.disabled = false;
      input.readOnly = !!config.autoWrite;
      baseHint = config.categories ? "Enter sends · Shift+Enter for a new line" : DEFAULT_HINT;
      hint.textContent = baseHint;
      form.classList.remove("ready-to-send");
      form.classList.toggle("auto", !!config.autoWrite);
      form.classList.toggle("open-type", !config.autoWrite && config.style !== "note");   // you type it yourself: black box
      form.classList.toggle("note", config.style === "note");   // looks like a paper note
      // Separate answer boxes instead of the one big box
      fieldsBox.innerHTML = "";
      fieldInputs = [];
      const multi = Array.isArray(config.fields);
      form.classList.toggle("multi", multi);
      input.style.display = multi ? "none" : "";
      if (multi) {
        fieldInputs = config.fields.map((ph) => {
          const f = document.createElement("input");
          f.type = "text";
          f.className = "compose-input compose-field";
          f.placeholder = ph;
          f.setAttribute("aria-label", ph);
          f.addEventListener("input", () => { clearTimeout(debounce); debounce = setTimeout(update, 350); });
          f.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            const empty = fieldInputs.find((g) => !g.value.trim());   // Enter: next empty box, or send
            if (empty) empty.focus(); else send();
          });
          fieldsBox.appendChild(f);
          return f;
        });
        baseHint = `Answer all ${fieldInputs.length} · Enter goes to the next box`;
        hint.textContent = baseHint;
      }
      overlay.classList.add("composing");
      form.classList.add("open");
      form.setAttribute("aria-hidden", "false");
      setTimeout(() => (fieldInputs[0] ?? input).focus({ preventScroll: true }), 350);
      if (config.autoWrite) autoWrite();
      else update();
      hintIndex = 0;
      if (config.hints && !config.autoWrite) showHintOffer();   // SAGE offers a hint in the corner
    }

    // The AI types the whole model message into the box itself, then waits
    // for the player to press Enter (or click Send)
    const AUTO_TYPE_SPEED = 32;      // milliseconds per letter
    let finishWriting = null;        // set while SAGE is writing; a click / Space finishes it
    function autoWrite() {
      const full = cfg.model.map((p) => p.text).join(" ");
      writing = true;
      hint.textContent = "SAGE is writing your message... (click or Space to finish)";
      tip.textContent = "Writing it for you...";
      chip.hidden = true;
      suggestBox.hidden = false;
      buddyEyes.set("curious");
      let i = 0;
      clearInterval(autoTimer);
      const done = () => {
        clearInterval(autoTimer);
        finishWriting = null;
        input.value = full;
        input.scrollTop = input.scrollHeight;
        writing = false;
        tip.textContent = "Done. Press Enter to send it.";
        hint.textContent = "Press Enter to send";
        form.classList.add("ready-to-send");
        buddyEyes.set("happy");
        buddyEyes.blink();
        input.focus({ preventScroll: true });
      };
      finishWriting = done;
      autoTimer = setInterval(() => {
        input.value = full.slice(0, ++i);
        input.scrollTop = input.scrollHeight;
        if (i % 40 === 0) buddyEyes.blink();
        if (i >= full.length) done();
      }, AUTO_TYPE_SPEED);
    }
    function skip() { finishWriting?.(); }

    function close() {
      cfg = null;
      current = null;
      writing = false;
      finishWriting = null;
      clearInterval(autoTimer);
      form.classList.remove("ready-to-send", "auto");
      clearTimeout(debounce);
      overlay.classList.remove("composing");
      form.classList.remove("open");
      form.setAttribute("aria-hidden", "true");
      suggestBox.hidden = true;
      input.blur();
    }

    function send() {
      const message = fieldInputs.length ? fieldValues().join(" / ") : input.value.trim();
      if (!cfg || sent || writing) return;     // not until the AI has finished writing
      if (!message) { input.focus(); buddyEyes.blink(); return; }
      const emptyField = fieldInputs.find((f) => !f.value.trim());   // every box needs an answer first
      if (emptyField) { emptyField.focus(); buddyEyes.blink(); hint.textContent = `Answer all ${fieldInputs.length} boxes to continue`; return; }
      sent = true;
      form.classList.remove("ready-to-send");
      const said = norm(message);
      const flag = cfg.flag ?? "message";
      let tone;
      if (cfg.perIdea && fieldInputs.length) {
        // One answer per box: +points per right step, perIdea.wrong for each answer that's none of them
        const { right, wrong, ids } = scoreFields(fieldValues());
        tone = "count" + right;
        applyFlags({ [flag]: message, [flag + "Count"]: right, [flag + "Wrong"]: wrong, [flag + "Ideas"]: ids.join(",") });
        const parts = [[cfg.perIdea.interaction, right], [cfg.perIdea.wrong, wrong]].filter(([t, n]) => INTERACTIONS[t] && n > 0);
        let net = 0;
        for (const [t, n] of parts) {
          const p = INTERACTIONS[t].points * n;
          state.points += p;
          state.pointLog.push({ door: state.currentDoor?.id ?? null, type: t, points: p });
          net += p;
        }
        if (parts.length) updatePointsHud({ label: `${right} right · ${wrong} off`, points: net });
        fieldInputs.forEach((f) => { f.disabled = true; });
      } else if (cfg.perIdea) {
        // One big box: every different step mentioned counts (up to perIdea.max)
        // +points for each different right step; reply key = "count0" ... "count3"
        const found = countIdeas(message);
        tone = "count" + found.length;
        applyFlags({ [flag]: message, [flag + "Count"]: found.length, [flag + "Ideas"]: found.map((c) => c.id).join(",") });
        awardPoints(cfg.perIdea.interaction, found.length);
      } else if (cfg.categories) {
        // Scored by ideas: reply key = the matched idea's id, or "near" / "negative"
        const r = rateIdeas(message);
        tone = r.category ?? r.level;
        applyFlags({ [flag]: message, [flag + "Level"]: r.level, [flag + "Idea"]: r.category ?? "" });
        if (cfg.interactions?.[r.level]) awardPoints(cfg.interactions[r.level]);
      } else {
        const score = cfg.model.filter((p) => covered(p, said)).length;
        tone = cfg.tone ?? rateTone(message, score / cfg.model.length);   // a scene can fix the tone
        applyFlags({ [flag]: message, [flag + "Score"]: score, [flag + "Tone"]: tone });
        if (cfg.interactions?.[tone]) awardPoints(cfg.interactions[tone]);   // scored by tone
      }
      input.disabled = true;
      form.classList.remove("open");
      form.setAttribute("aria-hidden", "true");
      overlay.classList.remove("composing");
      suggestBox.hidden = true;
      buddyEyes.set("happy");
      buddyEyes.blink();
      typeCard(cfg.sentText ?? "Sent. Let's see how Marty takes it.", () => {});

      const { reaction, next } = cfg;
      if (reaction) {
        // AI ducks away, Marty walks up close, then answers in the text box.
        // Plain timeouts (not later()) because hide() cancels the popup's own timers.
        const sceneId = state.sceneId;
        const stillHere = () => state.sceneId === sceneId;
        // With a character: they walk up close and reply (replies by tone).
        // With narration: true instead, a white narration box shows `text`.
        setTimeout(() => {
          if (!stillHere()) return;
          hide();
          if (reaction.character) approachCharacter(reaction.character);
        }, 1600);
        setTimeout(() => {
          if (!stillHere()) return;
          // A reply is text, or { speaker, text } when a different person answers
          const r = reaction.replies?.[tone] ?? reaction.text ?? "";
          const reply = typeof r === "object" ? r.text : r;
          const speaker = typeof r === "object" && r.speaker ? r.speaker
            : reaction.narration ? null : (reaction.speaker ?? reaction.character);
          sayLine(speaker, reply, () => {
            // Leave the reply on screen, then fade out to the door closing
            if (reaction.endAfter == null) return;
            waitThen(reaction.endAfter, () => { if (stillHere()) closeDoorOutro(); });   // click / Space skips the wait
          }, { narration: !!reaction.narration });
        }, 1600 + (reaction.character ? APPROACH_MS + 200 : 700));
      } else if (next) {
        later(() => goToScene(next), 1800);
      }
    }

    input.addEventListener("input", () => {
      clearTimeout(debounce);
      debounce = setTimeout(update, 350);   // wait for a short pause in typing
    });
    input.addEventListener("click", () => { if (writing) skip(); });   // click the note/box to finish SAGE's writing
    input.addEventListener("keydown", (e) => {
      if (writing && (e.key === " " || e.key === "Enter")) { e.preventDefault(); skip(); return; }   // finish SAGE's writing
      if (e.key === "Tab" && !e.shiftKey && current) { e.preventDefault(); accept(); }
      else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
    });
    // Enter still sends the AI's finished message if the player clicked away from the box
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || !form.classList.contains("ready-to-send")) return;
      if (e.target.closest?.(".ai-compose")) return;   // the box handles it itself
      e.preventDefault();
      e.stopImmediatePropagation();
      send();
    }, true);
    chip.addEventListener("click", accept);
    form.addEventListener("submit", (e) => { e.preventDefault(); send(); });

    return { open, close, skip, hint: giveHint };
  })();

  buddy.addEventListener("click", () => {
    if (composer.hint()) return;   // in a typing moment: SAGE gives a hint
    if (nextScene) {
      goToScene(nextScene);        // goToScene hides the pop-up
    } else {
      buddyEyes.blink();           // nothing next: just a friendly blink
      buddyEyes.set("happy");
    }
  });

  // Number keys 1-4 pick an option
  document.addEventListener("keydown", (e) => {
    if (!popupOpen || e.target.closest?.("textarea, input")) return;  // not while typing
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= options.length) choose(n - 1);
  });

  return { show, showLater, hide, skip };
})();

// Apply the points setting and show the starting total (0 / 175)
setPointsShown(pointsShown);
updatePointsHud();

/* ---------- SETTINGS (gear, lower-left) ----------
   Opens a small panel. "Show points" switches the points display on/off
   (tags on choices, the running total, the +10 pops, the live tone score).
   Points keep counting either way. */
(() => {
  const btn = $("settings-btn");
  const panel = $("settings-panel");
  const toggle = $("toggle-points");
  toggle.checked = pointsShown;

  function setOpen(open) {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.classList.toggle("open", open);
  }
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });
  toggle.addEventListener("change", () => setPointsShown(toggle.checked));
  // Reset doors: click twice to confirm (the first click asks)
  const reset = $("reset-doors");
  let confirmTimer = null;
  function unarm() {
    clearTimeout(confirmTimer);
    reset.classList.remove("armed");
    reset.textContent = "Reset doors";
  }
  reset.addEventListener("click", () => {
    if (!reset.classList.contains("armed")) {
      reset.classList.add("armed");
      reset.textContent = "Click again to reset everything";
      confirmTimer = setTimeout(unarm, 3500);
      return;
    }
    unarm();
    setOpen(false);
    resetGame();
  });
  // Clicks inside the panel don't reach the game (e.g. advancing dialogue)
  $("settings").addEventListener("click", (e) => e.stopPropagation());
  $("settings").addEventListener("pointerdown", (e) => e.stopPropagation());
  // Close when clicking elsewhere or pressing Escape
  document.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
})();

/* ---------- SAGE'S WELCOME + HOW TO PLAY ----------
   A new game (page load or Reset doors) starts with SAGE asking if you'd like
   a quick look at how the game works: Yes shows the rules, No closes it.
   The ? button next to the gear shows the rules any time. */
const guide = (() => {
  const box = $("guide");
  const ask = $("guide-ask");
  const rules = $("guide-rules");
  const eyes = $("guide-eyes");
  let prevPopupOpen = false;
  let lastFocus = null;

  function open(showRules) {
    if (box.hidden) {
      lastFocus = document.activeElement;
      prevPopupOpen = popupOpen;
      popupOpen = true;              // the door circle ignores clicks / keys while this is open
    }
    ask.hidden = showRules;
    rules.hidden = !showRules;
    box.hidden = false;
    box.classList.remove("show");
    void box.offsetWidth;
    box.classList.add("show");
    eyes.classList.remove("blink");
    void eyes.offsetWidth;
    eyes.classList.add("blink");
    setTimeout(() => eyes.classList.remove("blink"), 160);
    setTimeout(() => $(showRules ? "guide-close" : "guide-yes").focus({ preventScroll: true }), 50);
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    box.classList.remove("show");
    popupOpen = prevPopupOpen;
    lastFocus?.focus?.({ preventScroll: true });
  }

  $("guide-yes").addEventListener("click", () => open(true));
  $("guide-no").addEventListener("click", close);
  $("guide-close").addEventListener("click", close);
  $("rules-btn").addEventListener("click", () => open(true));
  // Clicks / keys inside don't reach the game (e.g. advancing dialogue)
  box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) close(); });
  box.addEventListener("pointerdown", (e) => e.stopPropagation());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  return {
    welcome: () => open(false),      // SAGE's "want a quick look?" question
    rules: () => open(true),
    close,
  };
})();

// Start everything over: no finished doors, no points, no choices
function resetGame() {
  if (!els.titleScreen.classList.contains("active")) returnToTitle();   // from a door or the results
  document.body.classList.remove("on-results");
  state.completed.clear();
  state.aiDoors.clear();
  state.points = 0;
  state.pointLog = [];
  state.flags = {};
  state.currentDoor = null;
  doorCircle.reset();
  updateDoorCount();
  updatePointsHud();
  guide.welcome();                   // a brand-new game: SAGE says hi again
}

// A brand-new game when the page loads: SAGE pops in once the title is up
setTimeout(() => guide.welcome(), 1200);

/* ---------- RESULTS (after all 7 doors) ----------
   Shows the final points with their title (Terrible ... Perfect connection)
   and how much you leaned on SAGE: the share of doors where you picked a
   "let SAGE help" option (options marked  ai: true ). */
function showResults() {
  const points = state.points;
  const g = gradeFor(points);
  const pct = (n) => Math.max(0, Math.min(100, n));
  const ai = Math.round((state.aiDoors.size / DOORS.length) * 100);

  $("res-points").textContent = points;
  $("res-max").textContent = MAX_POINTS;
  $("res-grade").textContent = g.label;
  $("res-ai").textContent = ai;
  const n = state.aiDoors.size;
  $("res-ai-note").textContent = n === 0
    ? "You handled every door on your own."
    : `You let SAGE help in ${n} of ${DOORS.length} doors.`;
  // the 5 titles, worst to best, with yours highlighted
  const scale = $("res-scale");
  scale.innerHTML = "";
  [...GRADES].reverse().forEach((x) => {
    const li = document.createElement("li");
    li.textContent = x.label.replace(" connection", "");
    if (x === g) { li.classList.add("current"); li.setAttribute("aria-current", "true"); }
    scale.appendChild(li);
  });
  // bars start empty, then fill
  const pf = $("res-points-fill"), af = $("res-ai-fill");
  pf.style.width = "0%";
  af.style.width = "0%";
  els.results.dataset.grade = String(g.grade).toLowerCase();

  els.whiteout.classList.add("on");
  setTimeout(() => {
    showScreen(els.results);
    document.body.classList.add("on-results");
    els.whiteout.classList.remove("on");
    setTimeout(() => {
      pf.style.width = `${pct((points / MAX_POINTS) * 100)}%`;
      af.style.width = `${ai}%`;
    }, 500);
    $("play-again").focus({ preventScroll: true });
  }, 900);
}
$("play-again").addEventListener("click", () => resetGame());
