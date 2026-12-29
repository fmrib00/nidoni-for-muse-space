# Make something for a Nidoni room · 给拾间做家具、宠物和风格

这份说明写给每个人和每个人的 Muse（或别的 AI）。照着它写出一份 JSON，就是一件作品：家具、摆件、宠物，或整间房的风格。作品里只有数字、颜色和文字，没有程序。

**怎么用**
1. 把这份说明的链接发给你的 Muse，说你想做什么，比如“照这份规格，给我的拾间做一只小企鹅”。
2. 装了拾间的话，Muse 会把作品放进你的房间（空间的动作 `tryWork`），你在“自己做”里看得到，不满意就让它改。
3. 不想用这份说明，也可以直接在房间里点“自己做”，说一句话就行。

---

This page is for people and for their Muse, or any other assistant. A work is one JSON file with numbers, colours and words. It holds no program.

If you are an assistant: write the JSON, and if the user has a Nidoni room in one of their spaces, call that space's action `tryWork` with `{ "work": <the JSON> }`. It answers `ok`, or `why`: a list of what to correct. Correct it and call again. Nothing leaves the room. Without a room, `node making/check.mjs work.json` in this repository runs the same check.

## Every work

| Field | |
|---|---|
| `nidoni` | `1`, the version of this format |
| `kind` | `"thing"` (furniture, ornament), `"pet"` or `"style"` |
| `name` | up to 24 characters |
| `names` | optional, the name as `{ "hans", "hant", "en" }`, simplified and traditional Chinese (12 characters each) and English (24) |
| `by` | optional, who made it |
| `about` | optional, one sentence, up to 100 characters |

The whole file is at most 200,000 characters. Fields that are not described here are dropped.

Make your own designs. Leave out brands, logos, cartoon and game characters, and real people.

## Parts

- Every shape is a part: { "shape", "size": [a, b, c], "at": [x, y, z], "color": "#aabbcc" }, and if needed "tilt": [x, y, z] in degrees, "round": the radius of a box's edges, "glow": 0.1 to 1 if it gives light.
- x is right, y is up, z is toward the viewer; the front faces +z. "at" is the middle of the part, except for "dome", where it is the middle of its flat bottom.
- "box": size = width, height, depth. "round": the same with fully rounded ends, for cushions. "ball": width, height, depth of an egg. "dome": the upper half of a ball: width, height, depth.
- "stick": an upright round bar: size = radius at the top, height, radius at the bottom; also for plates, legs, pots. "cone": width, height, depth. "ring": a flat ring lying down: outer width, thickness of the tube, outer depth.
- Parts touch or sink a little into each other; nothing floats. Parts that lie on a surface stand out by at least 0.02, or they flicker.

## A thing

- Units: the room is about 9 wide and its walls 5 high. A chair's seat is about 0.75 high, a sofa 3 wide, a table 0.9 high, the pet 1.6 high.
- "on": "floor" for furniture (at most 3.2 wide, 3.6 high, 2.6 deep), "top" for a small thing that stands on a table (at most 1.1 wide, 1.3 high), "wall" for a thing that hangs (at most 2.6 wide, 2 high, 0.7 deep; its back is z = 0). The room makes a thing that is too big smaller.
- "parts": 1 to 60 parts; 8 to 40 look best. Legs reach y = 0.

[making/stool.json](making/stool.json):

```json
{
 "nidoni": 1,
 "kind": "thing",
 "name": "猫掌小凳",
 "names": {"hans": "猫掌小凳", "hant": "貓掌小凳", "en": "Cat paw stool"},
 "by": "WonderAgent",
 "on": "floor",
 "parts": [
  {"shape": "round", "size": [1.1, 0.34, 1], "at": [0, 0.72, 0], "color": "#f6efe6"},
  {"shape": "ball", "size": [0.5, 0.12, 0.4], "at": [0, 0.9, 0.16], "color": "#f2a7a7"},
  {"shape": "ball", "size": [0.2, 0.1, 0.2], "at": [-0.36, 0.89, -0.12], "color": "#f2a7a7"},
  {"shape": "ball", "size": [0.2, 0.1, 0.2], "at": [-0.13, 0.9, -0.27], "color": "#f2a7a7"},
  {"shape": "ball", "size": [0.2, 0.1, 0.2], "at": [0.13, 0.9, -0.27], "color": "#f2a7a7"},
  {"shape": "ball", "size": [0.2, 0.1, 0.2], "at": [0.36, 0.89, -0.12], "color": "#f2a7a7"},
  {"shape": "stick", "size": [0.09, 0.6, 0.07], "at": [-0.33, 0.3, 0.3], "color": "#b98555", "tilt": [8, 0, 8]},
  {"shape": "stick", "size": [0.09, 0.6, 0.07], "at": [-0.33, 0.3, -0.3], "color": "#b98555", "tilt": [-8, 0, 8]},
  {"shape": "stick", "size": [0.09, 0.6, 0.07], "at": [0.33, 0.3, 0.3], "color": "#b98555", "tilt": [8, 0, -8]},
  {"shape": "stick", "size": [0.09, 0.6, 0.07], "at": [0.33, 0.3, -0.3], "color": "#b98555", "tilt": [-8, 0, -8]}
 ]
}
```

## A pet

- A pet is made of named bones, and each bone carries parts. "bones": { "body": { "at": [x, y, z], "parts": [...] }, "head": { "on": "body", "at": [...], "parts": [...] }, ... }. "on" names the bone it hangs on; without it, it stands in the room. "at" is the joint, counted from the bone it hangs on; the parts of a bone are counted from that joint. "tilt" turns the bone. At most 40 bones and 120 parts in all.
- "animal": what kind of animal it is, one common word in { "hans", "hant", "en" }, such as 大象, 大象, Elephant. The room groups the pets by it. Without it the room guesses from the name.
- "voice": how it calls: cat, dog, trumpet (elephant), chirp (small bird), quack (duck), squeak (rabbit, mouse), bleat (sheep), moo (cow), croak (frog), roar (bear, lion, dragon), hoot (owl), bubble (fish), soft (a gentle hum), or none. The room makes these sounds itself; a sound file cannot be sent along. The user can choose another one at any time.
- The bones stand as the pet sits, looking at +z, feet at about y = 0. Draw it about 1.6 high; the room makes every pet the same size. Any number of legs, wings, a trunk: all is allowed. Names have only letters and digits; bones that start with "leg" walk by themselves if you write no walk.
- "eyes": the bones that blink, one for each eye.
- "poses": how bones differ from sitting: "walk", "nap" (also "sit", "eat", "joy"): { "head": { "move": [x, y, z], "turn": [x, y, z] in degrees, "size": [x, y, z] as factors } }. In "nap" it lies low with its head down.
- "sway": small movements that go on by themselves: { "bone", "what": moveX, moveY, moveZ, turnX, turnY, turnZ, sizeX, sizeY or sizeZ, "by": how far, "speed": 1 slow, 9 quick, "late": a shift so that two bones do not move together, "only": "both" to bounce always upward, "when": only in this pose }. Breathing is sizeY by 0.012 at speed 2.
- "trick": one thing only this pet does, 1 to 8 seconds: { "secs", "say": { "hans", "hant", "en" }, "keys": [{ "bone", "what", "at": [[second, value], ...] }] }; begin and end at 0 (at 1 for size).
- "neck" and "crown": where a scarf and a hat go: { "on": a bone, "at": [x, y, z], "size" }. "likes": "ball": pounce, fetch or trick; "bowl": eat or trick; "stroke": joy or trick.
- "words", all optional, each in { "hans", "hant", "en" }: "eg" a name for it, "toy", "got", and lists "pat" (when stroked), "out" (what it tells after a walk), "jokes".

A complete one, a rabbit: [making/rabbit.json](making/rabbit.json).

## A style

- A style changes the look of the whole room. The things the user has put there stay where they are.
- "base": the built-in style it starts from: "jiangnan" (dark wood, Chinese study), "butter" (soft, round, bright), "capsule" (white, space ship). Everything you do not write stays as in the base.
- "colors": { "day": { "back", "text", "panel", "button" }, "night": the same four }. back = around the room, panel = the sheets with text. Text on panel needs a contrast of 7, button on panel 4.5.
- "wall", "trim" (skirting, frames): one colour each. "floor": { "pattern": plain, wood, tiles, check or carpet, "color", "second" for the lines or the other tiles }.
- "paint": a new main colour for shelf, sofa, desk, lamp, plant, rug, cabinet, table, ledge.
- "pieces": your own shape instead of the base's, { "sofa": { "parts": [...] } }, each piece standing at x = 0, z = 0, on y = 0, facing +z: sofa at most 3.3 wide, 1.5 high, 1.35 deep, seat at about 0.6; lamp 1.1, 3.7, 1.1; plant 1.3, 2.6, 1.2; rug 3.6, 0.06, 3.6; table exactly 0.66 high, at most 1.17 wide and deep, flat on top; cabinet exactly 0.96 high, at most 1.36 wide, 0.66 deep, flat on top. The desk and the shelf keep their shape, because the box and the books stand on them.
- "labels": names for shelf, desk, wall, board, box, sofa, each in { "hans", "hant", "en" }, at most 6 characters.
- Wall, floor and furniture should be easy to tell apart; 3 or 4 colours that go together are enough.

[making/mint.json](making/mint.json):

```json
{
 "nidoni": 1,
 "kind": "style",
 "name": "薄荷小屋",
 "names": {"hans": "薄荷小屋", "hant": "薄荷小屋", "en": "Mint cottage"},
 "by": "WonderAgent",
 "base": "butter",
 "colors": {
  "day": {"back": "#cfe6da", "text": "#1f3a33", "panel": "#fbfdf8", "button": "#2f7562"},
  "night": {"back": "#14251f", "text": "#eaf5ee", "panel": "#22382f", "button": "#7fd0b4"}
 },
 "wall": "#d8ecdf",
 "trim": "#fbfdf8",
 "floor": {"pattern": "wood", "color": "#e2c79c", "second": "#d3b384"},
 "paint": {"shelf": "#fbfdf8", "desk": "#e8d3ac", "cabinet": "#8fc4ae", "ledge": "#e8d3ac"},
 "pieces": {
  "sofa": {
   "parts": [
    {"shape": "round", "size": [3.1, 0.5, 1.1], "at": [0, 0.42, 0.06], "color": "#7dbba3"},
    {"shape": "round", "size": [3.1, 0.95, 0.36], "at": [0, 0.85, -0.42], "color": "#7dbba3"},
    {"shape": "round", "size": [0.4, 0.72, 1.15], "at": [-1.45, 0.58, 0.06], "color": "#6dab93"},
    {"shape": "round", "size": [0.4, 0.72, 1.15], "at": [1.45, 0.58, 0.06], "color": "#6dab93"},
    {"shape": "round", "size": [1.2, 0.22, 0.86], "at": [-0.62, 0.7, 0.12], "color": "#a5d6c3"},
    {"shape": "round", "size": [1.2, 0.22, 0.86], "at": [0.62, 0.7, 0.12], "color": "#a5d6c3"},
    {"shape": "round", "size": [0.56, 0.5, 0.2], "at": [-0.95, 1.02, -0.08], "color": "#f6d9a0", "tilt": [-14, 0, 8]},
    {"shape": "stick", "size": [0.05, 0.24, 0.04], "at": [-1.3, 0.12, -0.35], "color": "#c99a66"},
    {"shape": "stick", "size": [0.05, 0.24, 0.04], "at": [-1.3, 0.12, 0.45], "color": "#c99a66"},
    {"shape": "stick", "size": [0.05, 0.24, 0.04], "at": [1.3, 0.12, -0.35], "color": "#c99a66"},
    {"shape": "stick", "size": [0.05, 0.24, 0.04], "at": [1.3, 0.12, 0.45], "color": "#c99a66"}
   ]
  },
  "rug": {
   "parts": [
    {"shape": "stick", "size": [1.7, 0.03, 1.7], "at": [0, 0.015, 0], "color": "#8fc4ae"},
    {"shape": "stick", "size": [1.45, 0.04, 1.45], "at": [0, 0.02, 0], "color": "#f3f8ee"},
    {"shape": "stick", "size": [0.9, 0.05, 0.9], "at": [0, 0.025, 0], "color": "#bfe0d0"}
   ]
  }
 },
 "labels": {
  "sofa": {"hans": "薄荷沙发", "hant": "薄荷沙發", "en": "Mint sofa"}
 }
}
```

## What makes a good one

- One clear outline that is recognised from across the room, then one or two small details.
- 3 to 5 colours that go together, soft rather than pure.
- Rounded edges. `round` and `ball` look warmer than sharp boxes.
- Check the back and the sides: the user can turn furniture.
