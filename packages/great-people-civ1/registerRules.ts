import {
  ApolloProgram,
  Colossus,
  CopernicusObservatory,
  CureForCancer,
  DarwinsVoyage,
  GreatLibrary,
  GreatWall,
  HangingGardens,
  HooverDam,
  IsaacNewtonsCollege,
  JsBachsCathedral,
  Lighthouse,
  MagellansExpedition,
  ManhattanProject,
  MichelangelosChapel,
  Oracle,
  Pyramids,
  SetiProgram,
  ShakespearesTheatre,
  UnitedNations,
  WomensSuffrage,
} from '@civ-clone/civ1-wonder/Wonders';
import {
  Entertainer,
  Scientist,
  TaxCollector,
} from '@civ-clone/library-city/Specialists';
import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatMerchantPoints,
  GreatScientistPoints,
} from '@civ-clone/core-great-person/Yields';
import {
  SpecialistPoints,
  WonderPoints,
  basePoints,
  specialistPoints,
  wonderPoints,
} from '@civ-clone/great-people/points';
import {
  calculateCitizenState,
  citizenSummary,
} from '@civ-clone/base-city-happiness/lib/calculateCitizenState';
import { hurryBySize } from '@civ-clone/base-unit-action-great-person/hurry';
import {
  engineerRules,
  offerEngineers,
} from '@civ-clone/great-people/engineers';
import {
  Academy,
  CustomsHouse,
  Landmark,
  Manufactory,
} from '@civ-clone/base-great-improvement/Improvements';
import {
  GreatArtist,
  GreatEngineer,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  GreatImprovementYield,
  citadelUnfortify,
  greatImprovementYields,
} from '@civ-clone/base-great-improvement/greatImprovements';
import {
  JoinedSpecialist,
  joinedAsSpecialists,
} from '@civ-clone/base-unit-action-great-person/join';
import City from '@civ-clone/core-city/City';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Luxuries from '@civ-clone/base-city-yield-luxuries/Luxuries';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import { Research } from '@civ-clone/base-city-yield-research/Research';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import EngineerSpecialist from '@civ-clone/great-people/EngineerSpecialist';
import Game from '@civ-clone/core-game/Game';
import { MeterWeights } from '@civ-clone/base-golden-age/styles';
import Yield from '@civ-clone/core-yield/Yield';
import {
  goldenAgeYields,
  setGoldenAgeRules,
} from '@civ-clone/great-people/goldenAges';
import { civ4Style } from '@civ-clone/core-great-person/styles';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { isObsolete } from '@civ-clone/base-wonder/lib/obsolete';
import { researchWhatIsLeft } from '@civ-clone/base-unit-action-great-person/research';
import { tradeMissionGold } from '@civ-clone/great-people/trade';

/** The kind each of Civilization's specialists earns points of, and the plugin's Engineer. */
export const specialists: SpecialistPoints[] = [
  [Entertainer, GreatArtistPoints],
  [TaxCollector, GreatMerchantPoints],
  [Scientist, GreatScientistPoints],
  [EngineerSpecialist, GreatEngineerPoints],
];

/** The kind each of Civilization's Wonders earns points of, while it isn't obsolete (§4). */
export const wonders: WonderPoints[] = [
  [ApolloProgram, GreatEngineerPoints],
  [Colossus, GreatMerchantPoints],
  [CopernicusObservatory, GreatScientistPoints],
  [CureForCancer, GreatScientistPoints],
  [DarwinsVoyage, GreatScientistPoints],
  [GreatLibrary, GreatScientistPoints],
  [GreatWall, GreatEngineerPoints],
  [HangingGardens, GreatArtistPoints],
  [HooverDam, GreatEngineerPoints],
  [IsaacNewtonsCollege, GreatScientistPoints],
  [JsBachsCathedral, GreatArtistPoints],
  [Lighthouse, GreatMerchantPoints],
  [MagellansExpedition, GreatMerchantPoints],
  [ManhattanProject, GreatEngineerPoints],
  [MichelangelosChapel, GreatArtistPoints],
  [Oracle, GreatArtistPoints],
  [Pyramids, GreatEngineerPoints],
  [SetiProgram, GreatScientistPoints],
  [ShakespearesTheatre, GreatArtistPoints],
  [UnitedNations, GreatMerchantPoints],
  [WomensSuffrage, GreatArtistPoints],
];

/**
 * A city's content, happy and unhappy citizens, as Civilization's own happiness works them out from `cityYields`, its
 *  yields as the set's pass worked them out: for the golden age meter.
 */
export const citizensOf =
  (game: Pick<Game, 'cityGrowth' | 'specialists'>) =>
  (city: City, cityYields: Yield[]): MeterWeights => {
    const [unhappy, content, happy] = citizenSummary(
      calculateCitizenState(
        game.cityGrowth.getByCity(city),
        cityYields,
        game.specialists
      )
    );

    return { content, happy, unhappy };
  };

/**
 * What one of each kind's specialists makes under Civilization's rules, for a great person who joins a city (three
 *  times this): each of the set's specialists makes 2 of its yield (civ1-city), and so does the Engineer.
 */
export const joinedSpecialists: JoinedSpecialist[] = [
  [GreatArtist, Luxuries, 2],
  [GreatEngineer, Production, 2],
  [GreatMerchant, Gold, 2],
  [GreatScientist, Research, 2],
];

/**
 * What each great improvement adds to its tile: 3 of its yield, research, shields, trade or luxuries, as in
 *  Civilization V. Each reaches the city working the tile among its own yields, which the set's buildings multiply.
 */
export const improvementYields: GreatImprovementYield[] = [
  [Academy, Research, 3],
  [Manufactory, Production, 3],
  [CustomsHouse, Trade, 3],
  [Landmark, Luxuries, 3],
];

/**
 * Great people under Civilization's rules (D1, D2, D10): Civilization IV's threshold and kind, a point a turn for each
 *  of a city's specialists up to three, two for each of its Wonders while it isn't obsolete, a point for every city of
 *  size 3 or more, and a Great Scientist's research finishing the advance being researched.
 *
 * The Engineer specialist (§9) is offered after the set's own, so the Entertainer stays the kind a citizen taken off
 *  a tile becomes, and makes 2 shields, as each of the set's specialists makes 2 of its yield, earning Great Engineer
 *  points as they earn theirs. A Great Engineer adds 150 shields and 15 more for each of the city's size to its build
 *  (half Civilization V's, as these sets' Wonders cost about half its), never more than is left; a Great Merchant's trade mission
 *  brings 50 gold and 4 times the rival city's trade over its last 8 turns (`tradeMissionGold`).
 *
 * Golden ages (D3, D4, §7): 8 turns, adding half a city's shields and a quarter of its science and tax, as shares of
 *  what its tiles and citizens make before any building's modifier (`goldenAgeYields`), as a Library's science is. The
 *  meter counts each city's citizens as Civilization's own happiness has them.
 *
 * A great person who joins a city adds three specialists' output (`joinedSpecialists`); each great improvement adds 3
 *  of its yield to its tile (`improvementYields`); and as Civilization's units have no hit points, a Citadel stops
 *  enemy units beside it staying fortified.
 */
export const register = (game: Game): void => {
  offerEngineers(game.availableSpecialists);

  game.rules.register(
    ...engineerRules(game, { prefix: 'great-people-civ1' }),
    ...hurryBySize(game, {
      prefix: 'great-people-civ1',
      base: 150,
      perSize: 15,
    }),
    ...tradeMissionGold(game, { prefix: 'great-people-civ1' }),
    ...civ4Style(game, { prefix: 'great-people-civ1' }),
    ...specialistPoints(game, specialists, { prefix: 'great-people-civ1' }),
    ...wonderPoints(
      game,
      wonders,
      (WonderType) =>
        isObsolete(WonderType, game.playerResearch, game.requirements),
      { prefix: 'great-people-civ1' }
    ),
    ...basePoints(game, { prefix: 'great-people-civ1' }),
    ...researchWhatIsLeft({ prefix: 'great-people-civ1' }),
    ...setGoldenAgeRules(game, citizensOf(game), {
      prefix: 'great-people-civ1',
    }),
    ...goldenAgeYields(
      game,
      { Production, Research, Gold },
      { prefix: 'great-people-civ1' }
    ),
    ...joinedAsSpecialists(joinedSpecialists, {
      prefix: 'great-people-civ1',
    }),
    ...greatImprovementYields(game, improvementYields, {
      prefix: 'great-people-civ1',
    }),
    ...citadelUnfortify(game, { prefix: 'great-people-civ1' })
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
