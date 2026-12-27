/// <reference path="./images.d.ts" />
import {
  POINTS_SPRITE,
  VETERAN_SPRITE,
  SIZE,
  drawGoldenAge,
  drawGoldenAgeMark,
  drawHurryMark,
  drawIcon,
  drawImproveMark,
  drawImprovement,
  drawGreatWorkMark,
  drawJoinMark,
  drawPoints,
  drawVeteran,
  drawPointsDrawn,
  drawResearchMark,
  drawTradeMark,
  goldenAgeMark,
  hurryMark,
  icons,
  improveMark,
  improvementKinds,
  improvementSpriteOf,
  greatWorkMark,
  joinMark,
  researchMark,
  spriteOf,
  tileSizes,
  tradeMark,
} from './icons';
import { improvementLooks } from '@civ-clone/ui-map/lib/improvementLooks';
import { greatPersonLooks } from './unitLooks';
import { unitLooks } from '@civ-clone/ui-map/lib/unitLooks';
import { civ2UnitAnchors, unitArt } from './unitArt';
import { yieldsCell } from './joinedCells';
import {
  orderMarks,
  unitActionIcons,
} from '@civ-clone/ui-assets/lib/unitActionIcon';
import engineer from './art/people_engineer.png';
import engineerWoman from './art/people_engineer_f.png';
import civ1Engineer from './art/civ1/people_engineer.png';
import civ1EngineerWoman from './art/civ1/people_engineer_f.png';
import civ2AncientEngineer from './art/civ2/people/ancient/engineer-male.png';
import civ2AncientEngineerWoman from './art/civ2/people/ancient/engineer-female.png';
import civ2RenaissanceEngineer from './art/civ2/people/renaissance/engineer-male.png';
import civ2RenaissanceEngineerWoman from './art/civ2/people/renaissance/engineer-female.png';
import civ2IndustrialEngineer from './art/civ2/people/industrial/engineer-male.png';
import civ2IndustrialEngineerWoman from './art/civ2/people/industrial/engineer-female.png';
import civ2ModernEngineer from './art/civ2/people/modern/engineer-male.png';
import civ2ModernEngineerWoman from './art/civ2/people/modern/engineer-female.png';
import civ2SmallEngineer from './art/civ2/people/small/engineer-male.png';
import civ2SmallEngineerWoman from './art/civ2/people/small/engineer-female.png';
import { City, Player } from '@civ-clone/ui-protocol/types';
import { PlayerStat, playerStats } from '@civ-clone/ui-client/lib/playerStats';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import { ShownLine } from '@civ-clone/ui-client/lib/shownLines';
import { citySections } from '@civ-clone/ui-client/lib/citySections';
import civilopediaKinds from '@civ-clone/ui-client/lib/civilopediaKinds';
import { neighbourOrders } from '@civ-clone/ui-client/lib/unitActions';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import progressBar from '@civ-clone/ui-component-progress-bar/ProgressBar';
import statPill from '@civ-clone/ui-component-stat-pill/StatPill';
import { t } from 'i18next';
import tooltip from '@civ-clone/ui-component-tooltip/Tooltip';
import { greatGeneralMark } from './marks';
import { unitMarks } from '@civ-clone/ui-client/lib/unitMarks';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';
import { yieldKinds } from '@civ-clone/ui-assets/lib/yieldKinds';
import { specialistKinds } from '@civ-clone/ui-client/lib/specialists';
import {
  ENGINEER_SPECIALIST_FACE,
  ENGINEER_SPECIALIST_ORDER,
  ENGINEER_SPECIALIST_SPRITE,
  ENGINEER_SPECIALIST_WOMAN_SPRITE,
  researchPrompt,
} from './research';
import { unitActionPrompts } from '@civ-clone/ui-client/lib/unitActionPrompts';

/** A city's great people, as the add-on sends them to the city's own player (`greatPeople`). */
type CityGreatPeople = {
  progresses: {
    points: number;
    threshold: number | null;
    kinds: { kind: string; points: number }[];
  }[];
  perTurn: { kind: string; points: number }[];
  joined?: {
    kind: string;
    count: number;
    yields: { yield: string; value: number }[];
    veterans?: boolean;
  }[];
  /** With Culture, the Great Works made there: left out where there are none. */
  greatWorks?: { count: number; yields: { yield: string; value: number }[] };
};

const greatPeopleOf = (city: City): CityGreatPeople | null => {
  const greatPeople = (city as { greatPeople?: unknown }).greatPeople;

  return typeof greatPeople === 'object' &&
    greatPeople !== null &&
    Array.isArray((greatPeople as CityGreatPeople).progresses) &&
    Array.isArray((greatPeople as CityGreatPeople).perTurn)
    ? (greatPeople as CityGreatPeople)
    : null;
};

/** A player's golden age and meter, as the add-on sends them to that player alone (`goldenAge`). */
type PlayerGoldenAge = {
  active: boolean;
  turnsLeft: number;
  meter: { points: number; threshold: number | null };
  fromGreatPeople: number;
  fromMeter: number;
};

const goldenAgeOf = (player: Player): PlayerGoldenAge | null => {
  const goldenAge = (player as { goldenAge?: unknown }).goldenAge;

  return typeof goldenAge === 'object' &&
    goldenAge !== null &&
    typeof (goldenAge as PlayerGoldenAge).turnsLeft === 'number' &&
    typeof (goldenAge as PlayerGoldenAge).meter === 'object'
    ? (goldenAge as PlayerGoldenAge)
    : null;
};

// The sun, at the size the top bar's icons are.
const sun = (): HTMLElement => {
  const element = document.createElement('span'),
    canvas = drawGoldenAge();

  element.className = 'yield-icon';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.imageRendering = 'pixelated';
  element.style.width = `${SIZE}px`;
  element.style.height = `${SIZE}px`;
  element.append(canvas);

  return element;
};

/**
 * The golden age in the top bar: a sun, then, while one is on, the turns it has left, in the theme's good-news colour;
 *  otherwise the happiness meter, as a bar, with how full it is. Its tooltip gives the figures, and how many golden
 *  ages the player has had from great people and from the meter. Nothing for a player whose meter has nothing in it
 *  and who has had none.
 */
export const goldenAgePill: PlayerStat['pill'] = ({ player }) => {
  const goldenAge = goldenAgeOf(player);

  if (goldenAge === null) {
    return null;
  }

  const {
    active,
    turnsLeft,
    meter: { points, threshold },
    fromGreatPeople = 0,
    fromMeter = 0,
  } = goldenAge;

  if (!active && points <= 0 && fromGreatPeople + fromMeter === 0) {
    return null;
  }

  const number = (value: number): string => t('GoldenAge.number', { value }),
    meterText =
      threshold === null
        ? number(points)
        : t('GoldenAge.meterOf', { points, threshold }),
    pill = statPill({
      className: 'golden-age',
      label: t('GoldenAge.title'),
      value: active
        ? t('GoldenAge.turnsLeft', { count: turnsLeft })
        : threshold === null
        ? number(points)
        : t('GoldenAge.percent', {
            value: Math.min(1, points / threshold),
          }),
      tone: active ? 'positive' : null,
      before: [
        sun(),
        ...(active || threshold === null
          ? []
          : [
              progressBar({
                group: 'Gold',
                stored: points,
                capacity: threshold,
                perTurn: 0,
                label: t('GoldenAge.meter'),
              }),
            ]),
      ],
    });

  return tooltip(
    pill,
    () => ({
      title: t(active ? 'GoldenAge.on' : 'GoldenAge.title'),
      rows: [
        ...(active
          ? ([
              [
                t('GoldenAge.left'),
                t('GoldenAge.turnsLeft', { count: turnsLeft }),
              ],
            ] as [string, string][])
          : []),
        [
          t('GoldenAge.meter'),
          active
            ? // Shown as text, so the meter's "/" is left as it is.
              t('GoldenAge.resting', {
                meter: meterText,
                interpolation: { escapeValue: false },
              })
            : meterText,
        ],
        [t('GoldenAge.fromGreatPeople'), number(fromGreatPeople)],
        [t('GoldenAge.fromMeter'), number(fromMeter)],
      ],
    }),
    { key: 'great-people-golden-age' }
  );
};

/** A kind of great person's name, by its class name. */
export const kindName = (kind: string): string =>
  t(`${kind}.name`, { ns: 'unit', defaultValue: kind });

// The packs whose art the icons are drawn for: every one, as they're drawn in code.
const packs = ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1', 'civ2'];

// A kind's name with its icon, and a link to its Civilopedia page. In art without the icon, the initial of its name's
//  last word stands in ("S" for Great Scientist), as every kind's name starts the same.
const kindCell = (kind: string) => [
  {
    text: kindName(kind),
    picture: {
      sprite: spriteOf(kind) ?? POINTS_SPRITE,
      initial: Array.from(kindName(kind).split(' ').pop() ?? '')[0] ?? '?',
    },
    entry: { name: kind, kinds: ['greatPerson'] },
  },
];

// The Great Works row's first cell: its name with the Great Artist's icon, and a link to its Civilopedia page.
const greatWorksCell = () => [
  {
    text: t('GreatPeople.greatWorks'),
    picture: {
      sprite: spriteOf('GreatArtist') ?? POINTS_SPRITE,
      initial: Array.from(t('GreatPeople.greatWorks'))[0] ?? '?',
    },
    entry: { name: 'CreateGreatWork', kinds: ['concept'] },
  },
];

/**
 * What the city screen's Great people section says of the great people who have joined `city`: a table of each kind,
 *  how many and what they add. Nothing for a city none has joined.
 */
export const cityJoinedLines = (greatPeople: CityGreatPeople): ShownLine[] =>
  (greatPeople.joined ?? []).length === 0 && !greatPeople.greatWorks
    ? []
    : [
        {
          kind: 'table',
          // Great Works alone are no great people who have joined.
          label: t(
            (greatPeople.joined ?? []).length === 0
              ? 'GreatPeople.greatWorks'
              : 'GreatPeople.joined'
          ),
          columns: [
            t('GreatPeople.joinedKind'),
            t('GreatPeople.joinedCount'),
            t('GreatPeople.joinedAdds'),
          ],
          rows: [
            ...(greatPeople.joined ?? []).map(
              ({ kind, count, yields, veterans = false }) => ({
                cells: [kindCell(kind), count, yieldsCell(yields, veterans)],
              })
            ),
            // With Culture, the Great Works made there, which are no great people but are made by them.
            ...(greatPeople.greatWorks
              ? [
                  {
                    cells: [
                      greatWorksCell(),
                      greatPeople.greatWorks.count,
                      yieldsCell(greatPeople.greatWorks.yields, false),
                    ],
                  },
                ]
              : []),
          ],
        },
      ];

/**
 * What the city screen's Great people section says of `city`: for each of its progresses (one for all kinds, in
 *  Civilization IV's style), a meter of its points towards the threshold, as the food and production meters are, then
 *  a table of the kinds with points in it and what each earns a turn; then the great people who have joined it and
 *  what they add. Nothing for a city with no points and none joined.
 */
export const cityGreatPeopleLines = (city: City): ShownLine[] | null => {
  const greatPeople = greatPeopleOf(city);

  if (
    greatPeople === null ||
    (greatPeople.progresses.length === 0 &&
      (greatPeople.joined ?? []).length === 0 &&
      !greatPeople.greatWorks)
  ) {
    return null;
  }

  const perTurn = (kind: string): number =>
      greatPeople.perTurn.find((entry) => entry.kind === kind)?.points ?? 0,
    // What a progress banked at the start of the last turn: its own kinds' points, which in Civilization IV's style
    //  are every kind's.
    progressPerTurn = (kinds: { kind: string }[]): number =>
      kinds.reduce((total, { kind }) => total + perTurn(kind), 0);

  return [
    ...greatPeople.progresses.flatMap(
      ({ points, threshold, kinds }): ShownLine[] => [
        {
          kind: 'progress',
          label: t('GreatPeople.progress'),
          yield: 'GreatPersonPoints',
          stored: points,
          capacity: threshold,
          perTurn: progressPerTurn(kinds),
        },
        {
          kind: 'table',
          label: t('GreatPeople.kinds'),
          columns: [
            t('GreatPeople.kind'),
            t('GreatPeople.kindPoints'),
            t('GreatPeople.perTurn'),
          ],
          rows: kinds.map(({ kind, points: kindPoints }) => ({
            cells: [kindCell(kind), kindPoints, perTurn(kind)],
          })),
        },
      ]
    ),
    ...cityJoinedLines(greatPeople),
  ];
};

/** Each great improvement's look on the 3D map: a built-in landmark like what it adds to, as a Holy Site is a temple. */
export const improvementLooksOf: {
  [improvement: string]: {
    like: 'Library' | 'Factory' | 'Marketplace' | 'Colosseum' | 'Barracks';
    scale: number;
  };
} = {
  Academy: { like: 'Library', scale: 0.8 },
  Manufactory: { like: 'Factory', scale: 0.8 },
  CustomsHouse: { like: 'Marketplace', scale: 0.8 },
  Landmark: { like: 'Colosseum', scale: 0.8 },
  Citadel: { like: 'Barracks', scale: 1 },
};

/**
 * Great people's page part, in a game that has the add-on:
 *  - the city screen has a section with the city's progress towards its next great person and each kind's points;
 *  - their points are a yield with its icon, a star, which has no row of its own: the section shows them;
 *  - each kind has its icon, a badge drawn in code, in every pack, for the section and the Civilopedia, and its own
 *    picture as a unit on the map (`unitArt`);
 *  - on the 3D map each great person is one figure on foot, not a squad of spearmen, in a model set's model or, where
 *    it has none for it, the built-in figures (`greatPersonLooks`);
 *  - the great people's own orders are on Shift+G, whichever the unit has: the Great Scientist's Research, its button
 *    the unit with a flask over it, the Great Engineer's order to hurry a build, with a hammer, and the Great
 *    Merchant's trade mission, with a coin, given to a rival's city beside it as a Caravan's trade route is;
 *  - the city screen draws an Engineer specialist among the citizens, a man or a woman, in every pack: the pixel-art
 *    packs' and Civilization's own `city/people_engineer`, and in Civilization II its own faces in each era's dress,
 *    after the built-in kinds of specialist (`ENGINEER_SPECIALIST_ORDER`), so its number key comes after theirs;
 *  - the Research order with nothing being researched opens the research choice first, then finishes the advance
 *    chosen;
 *  - great people have their own heading in the Civilopedia, after the units';
 *  - a Great General has its banner by it on the map, and each of its player's units its aura reaches the banner's
 *    outline (`greatGeneralMark`), on the 3D map's flags too;
 *  - the top bar shows the golden age, a sun with the turns it has left, or the happiness meter as a bar
 *    (`goldenAgePill`), after the treasury;
 *  - starting a golden age is on Shift+A, its button the unit with a sun over it;
 *  - joining a city is on Shift+J, its button the unit with a house over it, and building a great improvement is on
 *    Shift+I, with a flag on a tile;
 *  - the city screen's section shows the great people who have joined the city, and what they add;
 *  - each great improvement has a placeholder on the map in every pack (`improvements/<its class name>`, the badge of
 *    the kind that builds it), which its Civilopedia page shows too, and on the 3D map the look of a landmark
 *    (`improvementLooksOf`): an Academy a library, a Manufactory a factory, a Customs House a marketplace, a Landmark
 *    a colosseum and a Citadel barracks, each clearing its tile and taking it from a city's houses.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(yieldKinds, 'GreatPersonPoints', {
    icon: POINTS_SPRITE,
    order: 90,
    row: false,
    drawn: { version: 'great-people-1', draw: drawPointsDrawn },
  });
  scope.register(citySections, 'great-people', {
    column: 'yields',
    order: 70,
    title: () => t('GreatPeople.title'),
    lines: (city) => cityGreatPeopleLines(city),
  });
  scope.register(pluginArt, 'great-people-icons', {
    packs,
    sprites: {
      [POINTS_SPRITE]: () => Promise.resolve(drawPoints()),
      [VETERAN_SPRITE]: () => Promise.resolve(drawVeteran()),
      ...Object.fromEntries(
        Object.keys(icons).map((kind) => [
          spriteOf(kind)!,
          () => Promise.resolve(drawIcon(kind)),
        ])
      ),
    },
  });
  // Great people as units, in each pack.
  Object.entries(unitArt).forEach(([pack, sprites]) =>
    scope.register(pluginArt, `great-people-units-${pack}`, {
      packs: [pack],
      sprites,
      ...(pack === 'civ2' ? { anchors: civ2UnitAnchors } : {}),
    })
  );
  scope.register(specialistKinds, 'EngineerSpecialist', {
    order: ENGINEER_SPECIALIST_ORDER,
    icon: ENGINEER_SPECIALIST_SPRITE,
    womanIcon: ENGINEER_SPECIALIST_WOMAN_SPRITE,
    face: ENGINEER_SPECIALIST_FACE,
  });
  // The Engineer specialist among a city's citizens: a man and a woman in a hard hat and an orange boiler suit, with a
  //  spanner in hand, in the pixel-art packs' style and in Civilization's; and in Civilization II's, its faces in each
  //  era's dress, and small.
  scope.register(pluginArt, 'great-people-engineer', {
    packs: ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart'],
    sprites: {
      [ENGINEER_SPECIALIST_SPRITE]: engineer,
      [ENGINEER_SPECIALIST_WOMAN_SPRITE]: engineerWoman,
    },
  });
  scope.register(pluginArt, 'great-people-engineer-civ1', {
    packs: ['civ1'],
    sprites: {
      [ENGINEER_SPECIALIST_SPRITE]: civ1Engineer,
      [ENGINEER_SPECIALIST_WOMAN_SPRITE]: civ1EngineerWoman,
    },
  });
  scope.register(pluginArt, 'great-people-engineer-civ2', {
    packs: ['civ2'],
    // Its small faces also stand for the interface's sprites, as Civilization II's own specialists' do, where a screen
    //  draws a city's citizens without its era (the Top Cities report).
    sprites: Object.fromEntries(
      (
        [
          ['ancient', civ2AncientEngineer, civ2AncientEngineerWoman],
          [
            'renaissance',
            civ2RenaissanceEngineer,
            civ2RenaissanceEngineerWoman,
          ],
          ['industrial', civ2IndustrialEngineer, civ2IndustrialEngineerWoman],
          ['modern', civ2ModernEngineer, civ2ModernEngineerWoman],
          ['small', civ2SmallEngineer, civ2SmallEngineerWoman],
        ] as [string, string, string][]
      ).flatMap(([era, man, woman]) => [
        [`people/${era}/${ENGINEER_SPECIALIST_FACE.male}`, man],
        [`people/${era}/${ENGINEER_SPECIALIST_FACE.female}`, woman],
        ...(era === 'small'
          ? [
              [ENGINEER_SPECIALIST_SPRITE, man],
              [ENGINEER_SPECIALIST_WOMAN_SPRITE, woman],
            ]
          : []),
      ])
    ),
  });
  scope.register(unitActionKeys, 'CompleteResearch', { key: 'G' });
  scope.register(unitActionPrompts, 'CompleteResearch', {
    prompt: researchPrompt,
  });
  scope.register(orderMarks, 'great-people-research', {
    ...researchMark,
    drawn: { version: 'great-people-1', draw: drawResearchMark },
  });
  scope.register(unitActionIcons, 'CompleteResearch', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-research' },
  ]);
  scope.register(unitActionKeys, 'HurryBuild', { key: 'G' });
  scope.register(orderMarks, 'great-people-hurry', {
    ...hurryMark,
    drawn: { version: 'great-people-1', draw: drawHurryMark },
  });
  scope.register(unitActionIcons, 'HurryBuild', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-hurry' },
  ]);
  scope.register(unitActionKeys, 'TradeMission', { key: 'G' });
  scope.register(neighbourOrders, 'TradeMission', true);
  scope.register(orderMarks, 'great-people-trade', {
    ...tradeMark,
    drawn: { version: 'great-people-1', draw: drawTradeMark },
  });
  scope.register(unitActionIcons, 'TradeMission', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-trade' },
  ]);
  scope.register(playerStats, 'great-people-golden-age', {
    order: 47,
    pill: goldenAgePill,
  });
  scope.register(unitActionKeys, 'StartGoldenAge', { key: 'A' });
  scope.register(orderMarks, 'great-people-golden-age', {
    ...goldenAgeMark,
    drawn: { version: 'great-people-1', draw: drawGoldenAgeMark },
  });
  scope.register(unitActionIcons, 'StartGoldenAge', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-golden-age' },
  ]);
  scope.register(unitActionKeys, 'JoinAsGreatPerson', { key: 'J' });
  scope.register(orderMarks, 'great-people-join', {
    ...joinMark,
    drawn: { version: 'great-people-1', draw: drawJoinMark },
  });
  scope.register(unitActionIcons, 'JoinAsGreatPerson', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-join' },
  ]);
  // G, as each other kind's own order: the Artist's, with Culture.
  scope.register(unitActionKeys, 'CreateGreatWork', { key: 'G' });
  scope.register(orderMarks, 'great-people-great-work', {
    ...greatWorkMark,
    drawn: { version: 'great-people-1', draw: drawGreatWorkMark },
  });
  scope.register(unitActionIcons, 'CreateGreatWork', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-great-work' },
  ]);
  scope.register(unitActionKeys, 'BuildGreatImprovement', { key: 'I' });
  scope.register(orderMarks, 'great-people-improve', {
    ...improveMark,
    drawn: { version: 'great-people-1', draw: drawImproveMark },
  });
  scope.register(unitActionIcons, 'BuildGreatImprovement', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'great-people-improve' },
  ]);
  Object.entries(tileSizes).forEach(([pack, [width, height]]) =>
    scope.register(pluginArt, `great-people-improvements-${pack}`, {
      packs: [pack],
      sprites: Object.fromEntries(
        Object.keys(improvementKinds).map((improvement) => [
          improvementSpriteOf(improvement),
          () => Promise.resolve(drawImprovement(improvement, width, height)),
        ])
      ),
    })
  );
  Object.entries(improvementLooksOf).forEach(([improvement, look]) =>
    scope.register(improvementLooks, improvement, {
      ...look,
      clears: true,
      takes: true,
    })
  );
  Object.entries(greatPersonLooks).forEach(([kind, look]) =>
    scope.register(unitLooks, kind, look)
  );
  scope.register(unitMarks, 'great-people-general', {
    order: 30,
    reads: ['greatGeneralAura'],
    mark: greatGeneralMark,
  });
  scope.register(civilopediaKinds, 'greatPerson', {
    order: 52,
    name: kindName,
  });
};
