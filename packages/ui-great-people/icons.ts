// Great people's icons, drawn in code as pixel art, so every pack has them and nothing is taken from any game's art.
//  Each is a badge: a dark disc with a picture of what the kind of great person is for, in the kind's colour.

/** The pictures, 10 pixels square, a row a string: `#` drawn, anything else clear. */
type Picture = readonly string[];

/** Each kind's picture and colour, by its class name. */
export const icons: { [kind: string]: [Picture, string] } = {
  // A flask.
  GreatScientist: [
    [
      '...####...',
      '....##....',
      '....##....',
      '....##....',
      '...#..#...',
      '..#....#..',
      '.#......#.',
      '#.######.#',
      '##########',
      '.########.',
    ],
    '#7fc8ff',
  ],
  // A hammer.
  GreatEngineer: [
    [
      '.######...',
      '########..',
      '.######...',
      '...##.....',
      '...##.....',
      '...##.....',
      '...##.....',
      '...##.....',
      '...##.....',
      '...##.....',
    ],
    '#e0a050',
  ],
  // A coin.
  GreatMerchant: [
    [
      '...####...',
      '.##....##.',
      '.#..##..#.',
      '#..#..#..#',
      '#..##....#',
      '#....##..#',
      '#..#..#..#',
      '.#..##..#.',
      '.##....##.',
      '...####...',
    ],
    '#f2d04b',
  ],
  // A lyre.
  GreatArtist: [
    [
      '#........#',
      '#........#',
      '.#.####.#.',
      '.##....##.',
      '.#.#..#.#.',
      '.#.#..#.#.',
      '.#.#..#.#.',
      '..#.##.#..',
      '...####...',
      '....##....',
    ],
    '#e07fd0',
  ],
  // A banner on its pole.
  GreatGeneral: [
    [
      '##........',
      '#######...',
      '#########.',
      '#######...',
      '#.........',
      '#.........',
      '#.........',
      '#.........',
      '#.........',
      '#.........',
    ],
    '#e05050',
  ],
};

/** The size the icons are drawn at, in pixels, as an interface's yield icons are. */
export const SIZE = 16;

const BADGE = '#1b222c',
  RIM = '#5a6472';

/** The sprite a kind's icon is, by the kind's class name, or null for one with no icon. */
export const spriteOf = (kind: string): string | null =>
  icons[kind] === undefined ? null : `great-people/${kind.toLowerCase()}`;

/** The sprite of the points' icon: the icon of any great person, as all their points are one yield on the screen. */
export const POINTS_SPRITE = 'great-people/points';

// Draws `picture` in `colour` on a badge, on a new canvas.
const badge = (picture: Picture, colour: string): HTMLCanvasElement => {
  const canvas = document.createElement('canvas'),
    context = canvas.getContext('2d')!;

  canvas.width = SIZE;
  canvas.height = SIZE;

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const distance = Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2);

      if (distance <= SIZE / 2) {
        context.fillStyle = distance > SIZE / 2 - 1 ? RIM : BADGE;
        context.fillRect(x, y, 1, 1);
      }
    }
  }

  context.fillStyle = colour;
  picture.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (pixel === '#') {
        context.fillRect(3 + x, 3 + y, 1, 1);
      }
    })
  );

  return canvas;
};

/** A kind's icon. */
export const drawIcon = (kind: string): HTMLCanvasElement =>
  badge(...icons[kind]);

/** The points' icon: a star, in gold. */
export const drawPoints = (): HTMLCanvasElement =>
  badge(
    [
      '....##....',
      '....##....',
      '...####...',
      '##########',
      '.########.',
      '..######..',
      '..######..',
      '.###..###.',
      '.##....##.',
      '#........#',
    ],
    '#f2d04b'
  );

/** The sprite of a veteran's mark, for what a Great General who has joined a city adds. */
export const VETERAN_SPRITE = 'great-people/veteran';

/** A veteran's mark: two chevrons, in gold, as a veteran unit's. */
export const drawVeteran = (): HTMLCanvasElement =>
  badge(
    [
      '..........',
      '....##....',
      '...####...',
      '..##..##..',
      '.##....##.',
      '....##....',
      '...####...',
      '..##..##..',
      '.##....##.',
      '..........',
    ],
    '#f2d04b'
  );

/** Draws the points' star in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawPointsDrawn = (context: CanvasRenderingContext2D): void => {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5,
      radius = index % 2 === 0 ? 0.45 : 0.2;

    return [0.5 + radius * Math.cos(angle), 0.53 + radius * Math.sin(angle)];
  });

  context.save();
  context.beginPath();
  points.forEach(([x, y], index) =>
    index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)
  );
  context.closePath();
  context.fillStyle = '#f2d04b';
  context.strokeStyle = BADGE;
  context.lineWidth = 0.06;
  context.fill();
  context.stroke();
  context.restore();
};

/** The mark the Research order's button carries over the unit: a flask, in the Great Scientist's colour. */
export const researchMark = {
  colours: { K: BADGE, B: '#7fc8ff' },
  small: ['.KKK....', '..B.....', '.KBK....', 'KBBBK...', 'KBBBK...'],
  large: [
    '...KKKK.....',
    '....BK......',
    '....BK......',
    '...KBBK.....',
    '..KBBBBK....',
    '.KBBBBBBK...',
    '.KBBBBBBK...',
    '..KKKKKK....',
  ],
};

/** Draws the flask in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawResearchMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(0.4, 0.15);
  context.lineTo(0.6, 0.15);
  context.lineTo(0.6, 0.45);
  context.lineTo(0.85, 0.85);
  context.lineTo(0.15, 0.85);
  context.lineTo(0.4, 0.45);
  context.closePath();
  context.fillStyle = '#7fc8ff';
  context.strokeStyle = BADGE;
  context.lineWidth = 0.1;
  context.fill();
  context.stroke();
  context.restore();
};

/** The golden age's colour: gold, as the sun. */
export const GOLDEN = '#f5b324';

/** The golden age's icon, for the top bar: a sun, in gold. */
export const drawGoldenAge = (): HTMLCanvasElement =>
  badge(
    [
      '#...##...#',
      '.#......#.',
      '...####...',
      '#.######.#',
      '#.######.#',
      '..######..',
      '...####...',
      '.#......#.',
      '#...##...#',
      '..........',
    ],
    GOLDEN
  );

/** The mark the order to start a golden age carries over the unit: a sun. */
export const goldenAgeMark = {
  colours: { K: BADGE, G: GOLDEN },
  small: ['G.G.G...', '.KGK....', 'GGGGG...', '.KGK....', 'G.G.G...'],
  large: [
    'G..G..G.....',
    '.G.GG.G.....',
    '..KGGGK.....',
    'GGGGGGGG....',
    '..KGGGK.....',
    '.G.GG.G.....',
    'G..G..G.....',
    '............',
  ],
};

/** Draws the sun in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawGoldenAgeMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.strokeStyle = GOLDEN;
  context.lineWidth = 0.08;
  context.lineCap = 'round';

  for (let ray = 0; ray < 8; ray++) {
    const angle = (ray * Math.PI) / 4;

    context.beginPath();
    context.moveTo(0.5 + 0.3 * Math.cos(angle), 0.5 + 0.3 * Math.sin(angle));
    context.lineTo(0.5 + 0.45 * Math.cos(angle), 0.5 + 0.45 * Math.sin(angle));
    context.stroke();
  }

  context.beginPath();
  context.arc(0.5, 0.5, 0.22, 0, Math.PI * 2);
  context.fillStyle = GOLDEN;
  context.strokeStyle = BADGE;
  context.lineWidth = 0.06;
  context.fill();
  context.stroke();
  context.restore();
};

/** The Great Engineer's colour, for its order's mark. */
export const ENGINEER = icons.GreatEngineer[1];

/** The Great Merchant's colour, for its order's mark. */
export const MERCHANT = icons.GreatMerchant[1];

/** The mark the order to hurry a build carries over the unit: a hammer, in the Great Engineer's colour. */
export const hurryMark = {
  colours: { K: BADGE, E: ENGINEER },
  small: ['EEEE....', 'EEEEK...', '.KE.....', '..E.....', '..E.....'],
  large: [
    '.EEEEEK.....',
    'EEEEEEEK....',
    '.EEEEEK.....',
    '...EK.......',
    '...EK.......',
    '...EK.......',
    '...EK.......',
    '...EK.......',
  ],
};

/** Draws the hammer in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawHurryMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.fillStyle = ENGINEER;
  context.strokeStyle = BADGE;
  context.lineWidth = 0.06;
  context.beginPath();
  context.rect(0.15, 0.12, 0.6, 0.22);
  context.fill();
  context.stroke();
  context.beginPath();
  context.rect(0.38, 0.34, 0.14, 0.54);
  context.fill();
  context.stroke();
  context.restore();
};

/** The mark the order to go on a trade mission carries over the unit: a coin, in the Great Merchant's colour. */
export const tradeMark = {
  colours: { K: BADGE, M: MERCHANT },
  small: ['.MMM....', 'MKMKM...', 'MMKMM...', 'MKMKM...', '.MMM....'],
  large: [
    '..MMMM......',
    '.MMKKMM.....',
    'MMKMMMMM....',
    'MMMKKMMM....',
    'MMMMMKMM....',
    'MMKKKMMM....',
    '.MMMMMM.....',
    '..MMMM......',
  ],
};

/** Draws the coin in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawTradeMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.beginPath();
  context.arc(0.5, 0.5, 0.36, 0, Math.PI * 2);
  context.fillStyle = MERCHANT;
  context.strokeStyle = BADGE;
  context.lineWidth = 0.08;
  context.fill();
  context.stroke();
  context.beginPath();
  context.arc(0.5, 0.5, 0.2, 0, Math.PI * 2);
  context.lineWidth = 0.05;
  context.stroke();
  context.restore();
};

/** The great tile improvements, by class name, each with the kind of great person who builds it, whose icon it has. */
export const improvementKinds: { [improvement: string]: string } = {
  Academy: 'GreatScientist',
  Manufactory: 'GreatEngineer',
  CustomsHouse: 'GreatMerchant',
  Landmark: 'GreatArtist',
  Citadel: 'GreatGeneral',
};

/** The sprite a great improvement is on the map, by its class name, as the packs name an improvement's. */
export const improvementSpriteOf = (improvement: string): string =>
  `improvements/${improvement.toLowerCase()}`;

/** Each pack's tile, in its own pixels: the square packs' 32 by 32, the hexagonal 32 by 36, the isometric 64 by 32. */
export const tileSizes: { [pack: string]: [number, number] } = {
  'civ1-pixelart': [32, 32],
  'hex-pixelart': [32, 36],
  'iso-pixelart': [64, 32],
  civ1: [16, 16],
  civ2: [64, 32],
};

/**
 * A great improvement's placeholder on the map, until there is art for it: the badge of the kind that builds it, at
 *  the middle of a tile `width` by `height`, drawn over the terrain as a mine is, smaller on a small tile.
 */
export const drawImprovement = (
  improvement: string,
  width: number,
  height: number
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas'),
    context = canvas.getContext('2d')!,
    size = Math.min(SIZE, Math.floor(height * 0.75));

  canvas.width = width;
  canvas.height = height;
  context.imageSmoothingEnabled = false;
  context.drawImage(
    drawIcon(improvementKinds[improvement]),
    Math.floor((width - size) / 2),
    Math.floor((height - size) / 2),
    size,
    size
  );

  return canvas;
};

/** The colour of the marks for joining a city and building a great improvement: the badge's rim, lightened. */
export const SETTLE = '#d8dee8';

/** The mark the order to join a city carries over the unit: a house. */
export const joinMark = {
  colours: { K: BADGE, W: SETTLE },
  small: ['..W.....', '.WWW....', 'WWWWW...', '.WKW....', '.WKW....'],
  large: [
    '....WW......',
    '...WWWW.....',
    '..WWWWWW....',
    '.WWWWWWWW...',
    '..WKKKKW....',
    '..WKWWKW....',
    '..WKWWKW....',
    '..WWWWWW....',
  ],
};

/** Draws the house in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawJoinMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.lineJoin = 'round';
  context.fillStyle = SETTLE;
  context.strokeStyle = BADGE;
  context.lineWidth = 0.06;
  context.beginPath();
  context.moveTo(0.5, 0.12);
  context.lineTo(0.88, 0.48);
  context.lineTo(0.76, 0.48);
  context.lineTo(0.76, 0.86);
  context.lineTo(0.24, 0.86);
  context.lineTo(0.24, 0.48);
  context.lineTo(0.12, 0.48);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = BADGE;
  context.fillRect(0.42, 0.6, 0.16, 0.26);
  context.restore();
};

/** The mark the order to build a great improvement carries over the unit: a flag on a tile. */
export const improveMark = {
  colours: { K: BADGE, W: SETTLE },
  small: ['.WWW....', '.WWK....', '.W......', 'WWWWW...', 'KKKKK...'],
  large: [
    '..WWWWW.....',
    '..WWWWWK....',
    '..WWWWK.....',
    '..W.........',
    '..W.........',
    'WWWWWWWW....',
    'WWWWWWWW....',
    'KKKKKKKK....',
  ],
};

/** Draws the flag on its tile in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawImproveMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.fillStyle = SETTLE;
  context.strokeStyle = BADGE;
  context.lineWidth = 0.06;
  context.beginPath();
  context.rect(0.1, 0.68, 0.8, 0.18);
  context.fill();
  context.stroke();
  context.beginPath();
  context.rect(0.28, 0.12, 0.06, 0.56);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(0.34, 0.14);
  context.lineTo(0.78, 0.26);
  context.lineTo(0.34, 0.4);
  context.closePath();
  context.fill();
  context.stroke();
  context.restore();
};

/** The mark the order to create a Great Work carries over the unit: a framed picture of a hill under the sun. */
export const greatWorkMark = {
  colours: { K: BADGE, W: SETTLE },
  small: ['WWWWW...', 'WKKWW...', 'WKKKW...', 'WWWKW...', 'WWWWW...'],
  large: [
    'WWWWWWWW....',
    'WKKKKKKW....',
    'WKKKKWWW....',
    'WKKKKKKW....',
    'WKKWKKKW....',
    'WKWWWKKW....',
    'WWWWWWWW....',
    'WWWWWWWW....',
  ],
};

/** Draws the framed picture in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawGreatWorkMark = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.lineJoin = 'round';
  context.fillStyle = SETTLE;
  context.strokeStyle = BADGE;
  context.lineWidth = 0.06;
  context.beginPath();
  context.rect(0.1, 0.16, 0.8, 0.68);
  context.fill();
  context.stroke();
  context.fillStyle = BADGE;
  context.fillRect(0.2, 0.26, 0.6, 0.48);
  context.fillStyle = SETTLE;
  context.beginPath();
  context.moveTo(0.2, 0.74);
  context.lineTo(0.42, 0.46);
  context.lineTo(0.64, 0.74);
  context.closePath();
  context.fill();
  context.beginPath();
  context.arc(0.66, 0.38, 0.07, 0, Math.PI * 2);
  context.fill();
  context.restore();
};

/** The Great General's banner's colour, as its icon has it. */
const BANNER = icons.GreatGeneral[1];

/**
 * Draws a Great General's banner on its pole into a unit's corner, in a box 1 across: filled for the General itself
 *  (`own`), its outline alone for a unit its aura reaches. Drawn with the map, not cached.
 */
export const drawBanner = (
  context: CanvasRenderingContext2D,
  own: boolean
): void => {
  context.save();
  context.lineJoin = 'miter';
  context.strokeStyle = BADGE;
  context.lineWidth = 0.08;
  context.fillStyle = SETTLE;
  context.beginPath();
  context.rect(0.18, 0.1, 0.1, 0.8);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(0.28, 0.12);
  context.lineTo(0.85, 0.3);
  context.lineTo(0.28, 0.48);
  context.closePath();
  context.fillStyle = own ? BANNER : SETTLE;
  context.fill();
  context.stroke();

  if (!own) {
    context.strokeStyle = BANNER;
    context.lineWidth = 0.06;
    context.stroke();
  }

  context.restore();
};

/** Draws `drawBanner` on the 2D map, into the corner of a unit's tile it's given. */
export const drawMapBanner =
  (own: boolean) =>
  (
    context: CanvasRenderingContext2D,
    { x, y, size }: { x: number; y: number; size: number }
  ): void => {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    drawBanner(context, own);
    context.restore();
  };
