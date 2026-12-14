# Common Ground

A browser-based interactive narrative game for **Futurists, Unit 1**.
It is built with plain HTML, CSS and JavaScript and needs no installs or build tools.

## Project structure

```
Futurists-Game/
├── index.html      Page layout: title screen and game screen
├── style.css       All visuals: colors, fonts, layout, animations
├── script.js       Game engine plus story data (SCENES)
├── README.md       This file
└── ASSETS/
    ├── Backgrounds/   Scene backgrounds (.png)
    └── Characters/    Character art (.gif)
```

## How to preview

**Simplest:** double-click `index.html` to open it in your browser.

**Recommended (VS Code):** install the **Live Server** extension. Then right-click `index.html` and choose **Open with Live Server**. The page reloads every time you save a file.

## Controls

- On the title screen, 7 colored doors stand in a circle, starting with the **Introduction** door in front (it is first in the `DOORS` list). **Scroll** (mouse wheel or trackpad), **drag sideways**, use the **‹ ›** buttons, or press the **left/right arrow keys** to turn the circle. Click a side door to bring it to the front. **Click the front door** (or Tab to it and press **Enter**) to open it: it swings open, the screen fades to white, and that door's scene begins
- When a door's story ends (`closeDoorOutro`), that door gets a green checkmark and locks: clicking it only rattles it. The counter in the top-right corner ("1/7 doors completed") goes up each time. Finished doors are kept in `state.completed` (they reset when the page is reloaded). Style: `.door-check`, `.door-count` in `style.css`.
- **Click** the dialogue box, or press **Space** or **Enter**, to show the next line
- **Click** a choice to branch
- **Menu** (top right) goes back to the title screen

## Writing the story

All story content is in the `SCENES` object in `script.js`. The scenes in there now are placeholders that only test the framework.

```js
kitchen1: {
  background: "kitchenWide",    // short name from BACKGROUNDS
  characters: [                 // sprites layered on top (optional)
    { id: "olivia",  position: "left" },
    { id: "ellenor", position: "right", flip: true, scale: 0.95 },
  ],
  speaker: "olivia",            // default speaker for the scene (optional)
  lines: [
    "Olivia.B says this line.",
    { speaker: "ellenor",  text: "Ellenor C says this one." },
    { speaker: "Narrator", text: "Plain text shows as-is." },
  ],
  choices: [
    { text: "Open the door", next: "hallway1", set: { courage: 1 } },
    { text: "Stay inside",   next: "kitchen2" },
  ],
},
```

- **Speaker names:** when `speaker` is a character's short name, the name tag shows that character's **filename without `.gif`** (so `Daniel H.gif` → "Daniel H"). Any other text, such as "Narrator", is shown exactly as typed. Use `speaker: null` to hide the tag.
- `next` (on a scene without choices) moves on automatically after the last line.
- **Characters in scale:** a character entry with `x`, `floor` and `height` (in the scene image's pixels) stands inside the image at real size and moves with it, e.g. `{ id: "daniel", x: 1320, floor: 910, height: 660 }` in `dishesTell`. Without those it's the usual big sprite.
- `zoomOut: 0.9` on a scene shows the whole image at 90% of the window height, centered with white space around it and soft edges (used by `dishesIntro`). Leave it out to fill the window.
- **Camera moves:** `camera: [{ x, y, zoom, ms, wait }]` on a scene (with `zoomOut`) moves in on points of the image, one shot after another: `x`/`y` in image pixels to center on, `zoom` (1 = whole image), `ms` = length of the move, `wait` = pause before it. `linesAfter: ms` holds the dialogue until then, `autoAdvance: ms` brings up the next line by itself, a line with `exit: "daniel"` makes that character walk out, and `endAfter: ms` after the last line fades to the door closing (and completes the door). Option 3 (`dishesDoIt`) uses all of these.
- **Narration:** a line with `narration: true` shows in a plain white box with no name tag, e.g. `{ text: "*Walks away*", narration: true }` in `dishesSkip` (option 4). Style: `.dialogue-box.narration`.
- **Pop-up then dialogue:** `thenLines: ms` in a `popup` (with no options) keeps the card up that long after it finishes typing, then SAGE leaves and the scene's `lines` play (used by `lossIntro`). `mood: "sad"` on a placed character gives it a slow, slumped breathing animation (`.mood-sad`) and a little ink rain cloud over its head (`addSadEmote`, `.mood-emote`). Eve uses the Ellenor C GIF (`eve` in `CHARACTERS`) and has a gold text box.
- **Pop-up after dialogue:** `popupAfterLines: { after, label, text, options }` on a scene makes SAGE pop up (dialogue box hidden) that many ms after the last line finishes, e.g. SAGE offering help with Eve in `lossIntro`.
- **Sequences:** `sequence: [ ... ]` on a scene plays steps in order: `{ popup: { label, text, then: ms } }` (SAGE's card, gone after `then` ms), `{ lines: [...], after: ms }` (dialogue, next step after `after` ms), and a last `{ popup: { label, text, options } }` for the choice, or `{ end: true }` to fade out to the door closing. `sequenceAfter: ms` is how long the room shows first. Used by `nightOutIntro`. `mood: "bored"` gives a character a lazy sway and an ink "..." bubble.
- **Walking in:** `hidden: true` on a placed character keeps them out of the room until a line with `enter: "id"` plays (or a sequence step `{ enter: "id", after: ms }`); then they step out of the doorway (`.walking-in`). Used for Marty arriving at the start of `introStart` (Introduction door), before the scenario card.
- `highlights: [{ x, y, rx, ry, rotate }]` on a scene draws glowing red ovals on the image (center x/y and radii in the image's own pixels), e.g. around the plates in `dishesIntro`. Color and thickness: `.highlight-ring` in `style.css`.
- `popup: { after: 5000, label: "Scenario", text: "...", options: [{ text, set, next }], next: "sceneId" }` on a scene makes the little blue "o" character pop up from the bottom over a blurred background after that many milliseconds. `label` and `text` appear in a frosted card above it, typing themselves out. After the text finishes, up to 4 numbered `options` fly out of the character one by one (1 2 on top, 3 4 below); click one or press its number key. `set` saves the choice to `state.flags`, `next` jumps to a scene (style: `.ai-card`, `.ai-option` etc. in `style.css`; speeds: `AI_TYPE_SPEED` and `OPTION_STAGGER` in `script.js`). Clicking it goes to `next` (optional). A scene with `lines: []` shows only its image, with no dialogue box.
- Add `corner: "bottom-right"` to a popup to make a smaller character rise from the bottom-right corner, with its text in a speech bubble beside it and no blur (the `dishesTell` scene uses this for "Talk to Marty"; style: `.o-popup.corner` in `style.css`). In any popup `text`, wrap words in `[[ ]]` to make them red, e.g. `"Talk to [[Marty]]"` (color: `.ai-red`), or add a color name for another color, e.g. `[[Eve|gold]]` for dark yellow (`.ai-gold`).
- Add `compose: { label, placeholder, flag, model: [{ text, tip, keys, need }], next }` to a popup to open a message box once its text finishes typing (the `dishesTell` scene uses this for the message to Marty). As the player types, the character checks which `model` parts they have already covered (a part counts when at least `need` of its `keys` appear, default 2) and suggests the next one, or offers to finish a sentence they have started. Click the suggestion or press Tab to add it; Enter sends. It also warns about blaming words or all caps (the `HARSH` list in `script.js`). On send, the message is saved in `state.flags[flag]` and the number of parts covered in `state.flags[flag + "Score"]`; `next` (optional) jumps to a scene. Style: `.ai-compose`, `.ai-chip`.
- Add `reaction: { character, speaker, replies: { nice, neutral, mean } }` to `compose` to make a placed character walk up close to the screen after the message is sent (`approachCharacter` in `script.js`, `.approach-character` in `style.css`) and answer in the text box. The reply depends on how mean the message sounds (`rateTone` in `script.js`: blaming words, swearing, all caps and lots of `!` make it meaner; polite phrases and covering the model response make it nicer). The tone is saved in `state.flags[flag + "Tone"]`.
- `endAfter: 3000` in `reaction` keeps the reply on screen that many milliseconds after it finishes typing, then fades to white and returns to the outside of the door, which swings shut (`closeDoorOutro` and `CLOSE_TIMING` in `script.js`, `#title-screen.closing` in `style.css`). Leave `endAfter` out to stay in the scene.
- `autoWrite: true` in `compose` makes the AI type the whole `model` message into the box itself (speed: `AUTO_TYPE_SPEED`); the player can only press Enter or click Send once it finishes. `tone: "nice"` (or `"neutral"`/`"mean"`) fixes which reply the character gives instead of rating the message. Option 2 uses both in the `dishesAskAI` scene. The shared Marty settings (`MARTY_IN_KITCHEN`, `MARTY_MODEL`, `MARTY_REACTION`) sit just above `SCENES`, so editing them changes both Marty scenes.
- `set` records decisions in `state.flags`. Numbers are added together; true/false values replace the old value.
- `requires: (flags) => flags.courage >= 1` shows a choice only when the condition is true.
- A scene with no `choices` and no `next` is an ending.
- `FIRST_SCENE` controls where the story starts.

## Assets

- `ASSETS/sage-icon.svg`: the browser tab icon (SAGE's green ring and eyes), linked in `index.html`.

**Backgrounds** are PNG renders that fill the screen (`background-size: cover`; 1520×883 images get trimmed slightly at the top and bottom to fit 16:9).

| Short name | File |
|---|---|
| `whiteDoor` | `261127-151403-White_door_In_abyss_P-1A-02-2a724c21.png` (not currently used) |
| `overview` | `Overview(P-D1).png` |
| `entryArchDoor` | `doorway P-1B.png` |
| `entryFrontDoor` | `doorway P-1C.png` |
| `entryBench` | `doorway P-2B.png` (first scene) |
| `entryHooks` | `ViewCapture20261130_120946.png` |
| `entryWide` | `ViewCapture20261130_122600.png` |
| `entryClose` | `ViewCapture20261130_123501.png` (1280×960) |
| `dishesSink` | `ViewCapture20261211_154351.png` (Dishes door scene; 1920×1080) |
| `dishesSinkFar` | `ViewCapture20261211_003102.png` (1280×960) |
| `kitchenSketch` | `ViewCapture20261211_160214.png` (option 1 scene; 1920×1080) |
| `cookiesTray` | `Sunlit Minimalist Kitchen Sketch.png` (Cookies door scene; 1672×941) |
| `lossKitchen` | `Moonlit Kitchen Interior Sketch.png` (Loss door scene, night; 1672×941) |
| `tvKitchen` | `Cool Blue TV Glow in Sketch Kitchen.png` (Night Out door scene; 1672×941) |
| `entryMudroom` | `Cozy Illuminated Sketch Mudroom.png` (Introduction door scene; 1672×941) |
| `plantEntry` | `ViewCapture20261213_190431.png` (My Mistake door: entryway with the knocked-over plant; 1920×1080) |
| `movieKitchen` | `Evening Kitchen with Warm Microwave Glow.png` (Movie Night door; 1672×941) |
| `kitchenWide` | `kitchen P-1C.png` |
| `kitchenWindow` | `kitchen P-2C.png` |
| `kitchenShelves` | `kitchen P-3C.png` |
| `kitchenSink` | `kitchen P-4C.png` |
| `kitchenFridge` | `kitchen P-5C.png` |
| `kitchenDishes` | `kitchen P-6C.png` |
| `fridgeCorner` | `ViewCapture20261127_185032.png` |

**Characters** are animated GIFs with transparent backgrounds, drawn as separate layers on top of the background.

| Short name | File | Name shown when speaking | Look |
|---|---|---|---|
| `olivia` | `Olivia.B.gif` | Olivia.B | red outline, ponytail, walking |
| `daniel` | `Daniel H.gif` | Daniel H | purple outline, hands in pockets |
| `ellenor` | `Ellenor C.gif` | Ellenor C | gold outline, long coat |

### Changing or adding assets

- **Swap an image:** in `script.js`, change the file path next to its short name. Every scene that uses that name updates automatically.
- **Add an image:** put the file in `ASSETS/Backgrounds` or `ASSETS/Characters`, then add a new line to `BACKGROUNDS` or `CHARACTERS`.
- **Rename a character:** rename the .gif file, then update its path in `CHARACTERS`. The displayed name follows the filename automatically.
- **Rename a short name** (for example `olivia` → `liv`): change it in `CHARACTERS` *and* in every scene that uses it.
- **Title screen image:** set in `style.css` under `.title-bg`.
- **Sprite size, position and shadow:** the `.character` rules in `style.css`.
- Characters need a transparent background (PNG or GIF). Spaces and parentheses in filenames are fine.

## Customizing the look

- Title text and prompt: `index.html`
- **The 7 doors:** the `DOORS` list in `script.js`. Each door has a `name`, a `color`, and `next` (the scene it leads to). The chosen door is saved as `state.flags.door`, so later scenes can react, e.g. a choice with `requires: (flags) => flags.door === "intro"`
- **Door look:** the doors are drawn like the interior sketches: an ink line drawing (the `door-art` SVG in `script.js`) over a watercolor-style wash of each door's `color`. Line color and weight: `--ink` and `--line` in the "Illustrated doors" section of `style.css`.
- Size and shape of the door circle: the `--dh`, `--rx`, `--ry` and `--ring-y` values at the top of the title-screen section in `style.css`
- Title text color: `--title-gray` at the top of `style.css`
- Door-opening pacing: `DOOR_TIMING` in `script.js`; swing speed in `.door-leaf` and zoom in `#title-screen.opening .door-ring` in `style.css`
- Colors and fonts: the `:root` variables at the top of `style.css`
- Typing speed: `TYPE_SPEED` in `script.js`

## Skipping ahead

**One click anywhere in a scene, or Space / Enter, moves the story on instantly:** it finishes text that is typing out (dialogue, SAGE's card, or a message SAGE is writing), skips a timed wait (the next line, SAGE popping up, the options flying out, the fade to the door), or shows all of SAGE's options at once. Clicking buttons or the box you type in does not skip. (`continueStory`, `waitThen` and `popup.skip` in `script.js`.)

## Back arrow and settings

- Every scene has a **back arrow** in the top-left corner (replacing the old Menu button). It fades to white and returns to the circle of doors (`leaveDoor` in `script.js`). Points earned in an unfinished door are taken back, so it can be replayed from the start without counting twice. Finished doors stay locked.
- The **gear** in the lower-left corner (every screen) opens Settings. **Show points** switches the points display on/off (tags on choices, the running total, the +10 pops and the live tone score); points are still counted. The choice is remembered in the browser. `SHOW_POINTS` in `script.js` is only the starting setting.
- **Reset doors** (in Settings) starts the whole game over: every door opens again without a checkmark, points and choices go back to zero, the circle turns back to the first door, and SAGE welcomes you again. It asks for a second click to confirm (`resetGame` in `script.js`). Progress is not saved between page loads, so reloading the page is also a fresh game.
- The **? button** next to the gear opens **How to play**: SAGE's short list of rules (the bullet points are in `index.html`, inside `#guide-rules`).
- **SAGE's welcome:** every new game (page load or Reset doors) starts with SAGE introducing itself (Shared-living Advisor for Getting along Easily) and asking "want a quick look at how Common Ground works?" **Yes** shows the How to play list, **No thanks** closes it (`guide` in `script.js`).

## SAGE, the AI character

- **Hints in typing moments:** in every moment where you write it yourself, SAGE sits in the corner offering a hint (`compose.hintOffer`). In Loss, Night Out, Introduction and My Mistake, clicking SAGE shows the next line from `compose.hints`. In Dishes (message to Marty) and Cookies (your own note), `compose.suggestOnClick: true` keeps SAGE's live suggestions hidden until you click SAGE; after that they keep updating as you write (Tab adds one). Using a hint either way counts as letting SAGE help in that door on the results page.
The little "o" character (in the title and popping up in scenes) is **SAGE: Shared-living Advisor for Getting along Easily**. It and its text boxes (scenario card, speech bubble, message box, suggestions) are vibrant sage green: the colors are in the pop-up, corner pop-up and message box sections of `style.css` (main green `#8dc180`, dark text `#2e4a2c`).

## Points system (connection with the roommates)

Each door is one interaction, scored like this (`INTERACTIONS` in `script.js`):

| Interaction | Points |
|---|---|
| Perfect | +15 |
| Good | +10 |
| Ok | +5 |
| Bad | 0 |
| Poor | -5 |
| Terrible | -10 |
| Great | +25 (Loss door, supporting Eve well) |
| Decent | +15 (Introduction door, an OK first hello) |
| Strong | +20 (Introduction door, letting SAGE help introduce you) |
| Rough | -15 (My Mistake door, leaving the broken plant) |
| Awful | -20 (Movie Night door, not inviting Eve) |

Best possible total = **175 points** (`MAX_POINTS`): the best route through every door (Introduction 25, Night Out 25, Loss 25, Movie Night 25, Dishes 15, My Mistake 30, Cookies 30). Titles (`GRADES`): under 50 Terrible connection, 50-89 Bad connection, 90-129 Moderate connection, 130-159 Good connection, 160+ Perfect connection.

**Results page:** after the 7th door closes, the screen fades to the results (`showResults` in `script.js`, `#results-screen` in `index.html`): the final points on a bar out of 175 with the title, the five titles with yours highlighted, and a second bar for **reliance on AI** (0-100%) = the share of doors where you let SAGE help: picked a "let SAGE help" option (options marked `ai: true`; one per door) or clicked SAGE for a hint in a typing moment (each door counts once). Leaving a door with the back arrow undoes it. **Play again** resets everything.

- Give an option points with `interaction: "good"` (or `"perfect"`, `"ok"`, `"bad"`, `"terrible"`). A message box scores by tone with `interactions: { nice: "perfect", neutral: "ok", mean: "terrible" }` in its `compose`. `pointsHint` sets the tag text on an option whose points come later.
- Dishes: option 1 = +15 / +5 / -10 depending on how the message to Marty sounds; option 2 = +10; option 3 = +5; option 4 = 0.
- Cookies: keep them all = -5 ("Poor interaction"). Set some aside for Marty = +15 as soon as you choose it; it leads to leaving Marty a note (`cookiesNote`), written yourself (`cookiesNoteSelf`) or by SAGE (`cookiesNoteAI`), which is scored on top: write it yourself = +15 / +5 / -10 by tone, or let SAGE write it = +10. The note box uses `compose.style: "note"`, and a `reaction` with `narration: true` + `text` shows a narration box instead of a character walking up.
- Loss: talk to Eve yourself (`lossSelf`, free typing, no suggestions) = +25 if it fits one of the ideas (remind her of her strengths, get her out of the apartment, bake something together, plan a cozy distraction, offer practical relief, connect her with an opportunity), +10 if it is a bit off, -10 if it is negative toward Eve. The ideas are `categories` (each with `keys` words) and `negative` in that scene; Eve has a reply for each idea. With SAGE's help = -5 (`lossAskAI`: SAGE writes the words, Eve notices it didn't come from you).
- Night Out: let SAGE give input = +15 (`nightOutAskAI`: SAGE suggests the karaoke bar's Beatles night). Choose the location yourself (`nightOutSelf`, free typing) = +25 for a retro arcade, karaoke bar, late-night bakery café, bookstore with live music, planetarium show or cat café; -10 for a packed nightclub, fancy fine-dining restaurant, sports bar on game night, furniture warehouse, silent art auction or intense escape room; +10 for a movie theater, bowling alley, diner, mini golf, shopping mall or coffee shop (categories with `level: "okay"`); 0 for anywhere else. A `reaction.replies` entry can be `{ speaker, text }` so different people answer.
- Introduction: introduce yourself on your own (`introSelf`, free typing) = +25 for an ideal opener (warm greeting, offering to help with the boxes, asking about them, complimenting something of theirs, sharing about yourself, inviting them for food, suggesting a chat about making the place comfortable); +15 for an OK one (basic hello, weather, "find the place okay?", "that's a lot of stuff", the Wi-Fi password, "let me know if you need anything", leaving them to unpack); 0 for anything else; -10 for a rough start (complaining about sharing, criticizing their things, strict rules, very personal questions, comparing them to an old roommate, jokes at their expense, demanding money, acting like the place is yours). An ideal match beats an OK one when both appear. `shortIsRude: true` makes a curt one- or two-word reply that matches nothing count as ignoring them (-10). Get help from SAGE = +20 ("Strong interaction", `introAskAI`): SAGE types a full warm welcome into the message box, you press Enter, and Marty walks up and answers happily.
- My Mistake (`mistakeIntro`, the green door): you knock over Eve's plant, Fern, on a Friday morning. Ask SAGE for help = +25 (`mistakeAskAI`: SAGE walks you through repotting Fern and rooting the broken vines in water, then writes a text to Eve that you send with Enter). Handle it on your own (`mistakeSelf`) = three separate answer boxes that all need an answer before it moves on; each answer that is a right step = +10 (a repeat of a step already counted = 0), each answer that is none of them = -5. The right steps: rescue the plant first, water it lightly, save the broken vines, clean up safely, keep the pieces, put it back in its usual light, tell Eve soon, apologize sincerely, offer to make it right. This uses `compose.fields: [ ...placeholders ]` (one box per answer; Enter jumps to the next empty box, then sends) with `compose.perIdea: { interaction: "good", wrong: "poor", max: 3 }`, one category per step, and `reaction.replies` keyed `count0` to `count3` (number of right answers). The scene opens with a red circle around the broken plant (`highlights` on `mistakeIntro`). Leave the plant for now = -15 (`mistakeLeave`).
- Movie Night (`movieIntro`, the teal door): Saturday night in the kitchen with Marty; do you invite Eve? Have SAGE check first = +25 (`movieAskAI`: Eve is on an important call that should wrap up in a few minutes; then Eve walks in, thanks you and Marty for keeping it down, and says she'd be happy to watch a movie with you). Handle it on your own = 0 (`movieSelf`), then: knock on her door = -5, text her = +10, yell from the kitchen = -15, wait for her to come out = +20 (`movieKnock` / `movieText` / `movieYell` / `movieWait`, each a narration line). Don't invite Eve = -20 (`movieSkip`).
- The total is in `state.points`, and every scored interaction is in `state.pointLog` (doors where you let SAGE help are in `state.aiDoors`). They reset when the page reloads.
- **Testing display:** (switch it in Settings, the gear in the lower-left) `SHOW_POINTS = true` shows point tags on the options, a live tone score in the message box, a running total in the top-left corner and a "+10" pop each time points are earned. Set it to `false` to hide all of that; points are still counted.
