// Each from its own module: the package's index registers the add-on, which its loading has done already.
import {
  Academy,
  Citadel,
  CustomsHouse,
  Landmark,
  Manufactory,
} from '@civ-clone/base-great-improvement/Improvements';
import BuildGreatImprovement from '@civ-clone/base-unit-action-great-person/BuildGreatImprovement';
import City from '@civ-clone/core-city/City';
import JoinAsGreatPerson from '@civ-clone/base-unit-action-great-person/JoinAsGreatPerson';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import CompleteResearch from '@civ-clone/base-unit-action-great-person/CompleteResearch';
import {
  GOLDEN_AGE_ENDED,
  GOLDEN_AGE_STARTED,
  GREAT_IMPROVEMENT_BUILT,
  GREAT_PERSON_BORN,
  GREAT_PERSON_JOINED,
  GREAT_PERSON_HURRIED,
  GREAT_PERSON_TRADED,
  GREAT_WORK_CREATED,
} from '@civ-clone/great-people/registerRules';
import CreateGreatWork from '@civ-clone/base-unit-action-great-person/CreateGreatWork';
import EngineerSpecialist from '@civ-clone/great-people/EngineerSpecialist';
import GreatEngineer from '@civ-clone/core-great-person/GreatEngineer';
import GreatMerchant from '@civ-clone/core-great-person/GreatMerchant';
import HurryBuild from '@civ-clone/base-unit-action-great-person/HurryBuild';
import TradeMission from '@civ-clone/base-unit-action-great-person/TradeMission';
import { GoldenAgeCause } from '@civ-clone/base-golden-age/causes';
import Player from '@civ-clone/core-player/Player';
import StartGoldenAge from '@civ-clone/base-unit-action-great-person/StartGoldenAge';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatArtist from '@civ-clone/core-great-person/GreatArtist';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatScientist from '@civ-clone/core-great-person/GreatScientist';
import Notification from '@civ-clone/ui-protocol/Notification';
import {
  TileChanges,
  contribute,
} from '@civ-clone/ui-worker-client/contributions';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import {
  GENERAL_AURA,
  GREAT_WORK_CULTURE,
} from '@civ-clone/great-people/numbers';
import {
  auraTiles,
  generalsCountExperience,
} from '@civ-clone/great-people/generals';
import { hasGreatWorks } from '@civ-clone/great-people/greatWorks';
import { CivilopediaValues } from '@civ-clone/ui-protocol/civilopedia';

/**
 * What the Great General's pages say of the game's rules: where its points come from (`points`: battles, or their
 *  experience too with Promotions), what a joined one does (`joins`: veterans, or experience), and its aura's range
 *  (`range`, in tiles) and share (`share`, a percentage), from the add-on's numbers.
 */
export const generalValues = (game: Game): CivilopediaValues => {
  const experience = generalsCountExperience(game);

  return {
    points: experience ? 'experience' : 'battles',
    joins: experience ? 'experience' : 'veterans',
    range: GENERAL_AURA.range,
    share: Math.round(GENERAL_AURA.share * 100),
  };
};

// A Great General who comes, goes or changes hands changes the aura of the units near, with nothing else to send them
//  again: only its own player's, and only they are sent them. Any other unit changes nothing (`auraTiles`).
const auraChanges: TileChanges[] = [
  ...['unit:created', 'unit:destroyed'].map(
    (event): TileChanges => [
      event,
      (viewer, unit: Unit): Tile[] =>
        viewer.owns(unit.player())
          ? auraTiles(unit, unit.player(), [unit.tile()])
          : [],
      { ours: true },
    ]
  ),
  [
    'unit:moved',
    (viewer, unit: Unit, action: { from(): Tile; to(): Tile }): Tile[] =>
      // An order carried out where it stands, such as Fortify, is a move too.
      viewer.owns(unit.player()) && action.from() !== action.to()
        ? auraTiles(unit, unit.player(), [action.from(), action.to()])
        : [],
    { ours: true },
  ],
  // Both the player it has gone to and the one it has left.
  [
    'unit:transferred',
    (viewer, unit: Unit, player: Player, previousPlayer: Player): Tile[] =>
      [player, previousPlayer]
        .filter((owner) => viewer.owns(owner))
        .flatMap((owner) => auraTiles(unit, owner, [unit.tile()])),
    { ours: true },
  ],
];

// Great people's worker part, in a game that has the add-on:
//  - a city's great people (`greatPeople`) are its own player's: no one else is sent them, nor a unit's Great
//    General's aura (`greatGeneralAura`), which is kept up to date as Generals come and go (`auraChanges`);
//  - a player is told when a great person is born in one of their cities, or a Great General of their victories, and
//    opening the notice goes to it;
//  - a player's golden age and meter (`goldenAge`) are theirs alone, for the top bar;
//  - a player is told when their golden age starts, is lengthened or ends;
//  - a player is told how many shields a Great Engineer added to a city's build, and how much gold a Great Merchant's
//    trade mission brought, and opening either notice goes to the city;
//  - each kind of great person has a page in the Civilopedia, linked to its own order's (the Great Scientist's
//    Research, the Great Engineer's hurrying, the Great Merchant's trade mission), and the order to start a golden age
//    and the Engineer specialist have one;
//  - a player is told when one of their great people joins a city, and opening the notice goes to the city; and when
//    one builds a great improvement (the notice names the tile, but the renderer's notices open only a city or a unit);
//  - joining a city and building a great improvement have pages, and so does each great improvement, as a tile
//    improvement, linked to the kind that builds it.
// Each great improvement and the kind that builds it.
const improvementsBuiltBy: [typeof GreatPerson, typeof TileImprovement][] = [
  [GreatScientist, Academy],
  [GreatEngineer, Manufactory],
  [GreatMerchant, CustomsHouse],
  [GreatArtist, Landmark],
  [GreatGeneral, Citadel],
];

contribute('@civ-clone/ui-great-people', {
  ownerOnly: { City: ['greatPeople'], Unit: ['greatGeneralAura'] },
  playerKeys: ['goldenAge'],
  tilesChangedBy: auraChanges,
  civilopedia: (game: Game) => [
    ...game
      .extension(greatPersonKinds)
      .entries()
      .map((Kind) => ({
        Item: Kind as typeof GreatPerson,
        kind: 'greatPerson',
        ...(Kind === GreatGeneral ? { values: generalValues(game) } : {}),
        links: [
          ...(Kind === GreatScientist ? [CompleteResearch] : []),
          ...(Kind === GreatEngineer ? [HurryBuild, EngineerSpecialist] : []),
          ...(Kind === GreatMerchant ? [TradeMission] : []),
          ...(Kind === GreatGeneral ? [] : [StartGoldenAge]),
          JoinAsGreatPerson,
          ...(Kind === GreatArtist && hasGreatWorks(game)
            ? [CreateGreatWork]
            : []),
          BuildGreatImprovement,
          ...improvementsBuiltBy
            .filter(([Builder]) => Builder === Kind)
            .map(([, Improvement]) => Improvement),
        ],
      })),
    {
      Item: JoinAsGreatPerson,
      kind: 'concept',
      links: [],
      values: generalValues(game),
    },
    {
      Item: BuildGreatImprovement,
      kind: 'concept',
      links: improvementsBuiltBy.map(([, Improvement]) => Improvement),
    },
    ...improvementsBuiltBy.map(([Kind, Improvement]) => ({
      Item: Improvement,
      kind: 'tileImprovement',
      links: [Kind, BuildGreatImprovement],
    })),
    ...(hasGreatWorks(game)
      ? [
          {
            Item: CreateGreatWork,
            kind: 'concept',
            links: [GreatArtist],
            values: { culture: GREAT_WORK_CULTURE },
          },
        ]
      : []),
    { Item: CompleteResearch, kind: 'concept', links: [GreatScientist] },
    { Item: StartGoldenAge, kind: 'concept', links: [] },
    { Item: HurryBuild, kind: 'concept', links: [GreatEngineer] },
    { Item: TradeMission, kind: 'concept', links: [GreatMerchant] },
    { Item: EngineerSpecialist, kind: 'concept', links: [GreatEngineer] },
  ],
  notifications: [
    [
      GREAT_PERSON_BORN,
      (ctx, unit: GreatPerson, city: City) =>
        ctx.view.owns(unit.player())
          ? new Notification(
              `GreatPeople.${
                unit instanceof GreatGeneral ? 'generalBorn' : 'born'
              }${unit.name() === null ? '' : 'Named'}`,
              { unit, city, name: unit.name() },
              true
            )
          : null,
    ],
    [
      GREAT_PERSON_HURRIED,
      (ctx, player: Player, city: City, shields: number) =>
        ctx.view.owns(player)
          ? new Notification(
              'GreatPeople.hurried',
              { city, count: shields },
              true
            )
          : null,
    ],
    [
      GREAT_PERSON_TRADED,
      (ctx, player: Player, city: City, gold: number) =>
        ctx.view.owns(player)
          ? new Notification('GreatPeople.traded', { city, count: gold }, true)
          : null,
    ],
    [
      GREAT_PERSON_JOINED,
      (ctx, player: Player, city: City, Kind: typeof GreatPerson) =>
        ctx.view.owns(player)
          ? new Notification(
              'GreatPeople.joined',
              { city, kind: Kind.name },
              true
            )
          : null,
    ],
    [
      GREAT_WORK_CREATED,
      (ctx, player: Player, city: City) =>
        ctx.view.owns(player)
          ? new Notification(
              'GreatPeople.greatWork',
              { city, culture: GREAT_WORK_CULTURE },
              true
            )
          : null,
    ],
    [
      GREAT_IMPROVEMENT_BUILT,
      (ctx, player: Player, tile: Tile, improvement: TileImprovement) =>
        ctx.view.owns(player)
          ? new Notification(
              'GreatPeople.improvementBuilt',
              { tile, improvement: improvement.constructor.name },
              true
            )
          : null,
    ],
    [
      GOLDEN_AGE_STARTED,
      (
        ctx,
        player: Player,
        cause: GoldenAgeCause,
        turns: number,
        extended: boolean
      ) =>
        ctx.view.owns(player)
          ? new Notification(
              extended ? 'GoldenAge.extended' : 'GoldenAge.started',
              { count: turns, cause },
              true
            )
          : null,
    ],
    [
      GOLDEN_AGE_ENDED,
      (ctx, player: Player) =>
        ctx.view.owns(player)
          ? new Notification('GoldenAge.ended', {}, true)
          : null,
    ],
  ],
});
