// The three postcards. Each scene is painted procedurally (paint.js) twice:
// once as the original, once as the twin. A difference is a named spot where
// the twin's painting changes; x/y/r is the clickable circle in the shared
// 560x420 picture space, and `found` is the line the game says when you get it.

export const PICTURE_W = 560;
export const PICTURE_H = 420;

export const SCENES = [
  {
    id: 'harbour',
    name: 'Harbour at Dawn',
    blurb: 'Fishing boats, a sleepy lighthouse and the first light on the water. Seven things on the twin postcard are not as the painter left them.',
    timeLimit: 120,
    seed: 1103,
    differences: [
      { id: 'lamp',   x: 470, y: 96,  r: 34, found: 'The lighthouse lamp is lit on one postcard and dark on the other.' },
      { id: 'sail',   x: 152, y: 262, r: 46, found: 'The big sail changed its colours.' },
      { id: 'bird',   x: 318, y: 66,  r: 30, found: 'One gull more (or less) over the harbour.' },
      { id: 'flag',   x: 96,  y: 138, r: 28, found: 'The flag over the harbour house swapped its colour.' },
      { id: 'window', x: 252, y: 208, r: 26, found: 'Somebody is awake in that window — on one postcard only.' },
      { id: 'barrel', x: 386, y: 356, r: 32, found: 'A barrel on the dock appeared out of nowhere.' },
      { id: 'buoy',   x: 502, y: 330, r: 30, found: 'The channel buoy was repainted.' },
    ],
  },
  {
    id: 'market',
    name: 'Market Street',
    blurb: 'Awnings, lanterns, a clock that cannot agree with itself, and a cat who may or may not be supervising. Seven differences hide in the bustle.',
    timeLimit: 110,
    seed: 2207,
    differences: [
      { id: 'clock',   x: 280, y: 74,  r: 34, found: 'The tower clock tells two different times.' },
      { id: 'awning',  x: 118, y: 212, r: 44, found: 'The left stall got a new awning.' },
      { id: 'lantern', x: 424, y: 126, r: 28, found: 'One lantern on the string changed its glow.' },
      { id: 'fruit',   x: 188, y: 332, r: 36, found: 'Apples on one postcard, oranges on the other.' },
      { id: 'cat',     x: 468, y: 246, r: 30, found: 'The supervisor cat is present on only one postcard.' },
      { id: 'sign',    x: 356, y: 200, r: 30, found: 'The shop sign swapped its sun for a moon.' },
      { id: 'flowers', x: 74,  y: 136, r: 30, found: 'The window box bloomed in a different colour.' },
    ],
  },
  {
    id: 'camp',
    name: 'Forest Camp',
    blurb: 'A tent under the pines, an owl on night duty and a fire that cannot decide how tall to be. The last seven differences are the sneakiest.',
    timeLimit: 100,
    seed: 3313,
    differences: [
      { id: 'moon',     x: 482, y: 62,  r: 34, found: 'A full moon on one postcard, a crescent on the other.' },
      { id: 'owl',      x: 96,  y: 128, r: 32, found: 'The owl has its eyes open on one postcard only.' },
      { id: 'tentdoor', x: 206, y: 296, r: 40, found: 'The tent door is open on one postcard, zipped on the other.' },
      { id: 'shrooms',  x: 424, y: 358, r: 32, found: 'Extra toadstools sprouted by the path.' },
      { id: 'fire',     x: 332, y: 336, r: 38, found: 'The campfire burned taller on one postcard.' },
      { id: 'pack',     x: 118, y: 362, r: 32, found: 'The backpack changed its colour.' },
      { id: 'lantern',  x: 452, y: 206, r: 30, found: 'The hanging lantern is lit on one postcard only.' },
    ],
  },
];
