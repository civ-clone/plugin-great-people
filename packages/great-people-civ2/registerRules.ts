import {
  AdamSmithsTradingCompany,
  ApolloProgram,
  Colossus,
  CopernicusObservatory,
  CureForCancer,
  DarwinsVoyage,
  EiffelTower,
  GreatLibrary,
  GreatWall,
  HangingGardens,
  HooverDam,
  IsaacNewtonsCollege,
  JsBachsCathedral,
  KingRichardsCrusade,
  LeonardosWorkshop,
  Lighthouse,
  MagellansExpedition,
  ManhattanProject,
  MarcoPolosEmbassy,
  MichelangelosChapel,
  Oracle,
  Pyramids,
  SetiProgram,
  ShakespearesTheatre,
  StatueOfLiberty,
  SunTzusWarAcademy,
  UnitedNations,
  WomensSuffrage,
} from '@civ-clone/civ2-wonder/Wonders';
import {
  Entertainer,
  Scientist,
  TaxCollector,
} from '@civ-clone/civ2-city/Specialists';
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
import { hurryBySize } from '@civ-clone/base-unit-action-great-person/hurry';
import { roundsStrengths } from '@civ-clone/base-combat-rounds/lib/combatRoundsRules';
import { useBattleStrengths } from '@civ-clone/great-people/generals';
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
  citadelDamage,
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
import Priority from '@civ-clone/core-rule/Priority';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { civ4Production } from '@civ-clone/base-golden-age/styles';
import { setGoldenAgeRules } from '@civ-clone/great-people/goldenAges';
import stagedHappiness from '@civ-clone/civ2-city-happiness/lib/stagedHappiness';
import { tileYieldSteps } from '@civ-clone/civ2-city/lib/tileYieldPipeline';
import { civ4Style } from '@civ-clone/core-great-person/styles';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { isObsolete } from '@civ-clone/base-wonder/lib/obsolete';
import { researchWhatIsLeft } from '@civ-clone/base-unit-action-great-person/research';
import { tradeMissionFromHistory } from '@civ-clone/base-unit-action-great-person/trade';

/** The kind each of Civilization II's specialists earns points of, and the plugin's Engineer. */
export const specialists: SpecialistPoints[] = [
  [Entertainer, GreatArtistPoints],
  [TaxCollector, GreatMerchantPoints],
  [Scientist, GreatScientistPoints],
  [EngineerSpecialist, GreatEngineerPoints],
];

/** The kind each of Civilization II's Wonders earns points of, while it isn't obsolete (§4). */
export const wonders: WonderPoints[] = [
  [AdamSmithsTradingCompany, GreatMerchantPoints],
  [ApolloProgram, GreatEngineerPoints],
  [Colossus, GreatMerchantPoints],
  [CopernicusObservatory, GreatScientistPoints],
  [CureForCancer, GreatScientistPoints],
  [DarwinsVoyage, GreatScientistPoints],
  [EiffelTower, GreatArtistPoints],
  [GreatLibrary, GreatScientistPoints],
  [GreatWall, GreatEngineerPoints],
  [HangingGardens, GreatArtistPoints],
  [HooverDam, GreatEngineerPoints],
  [IsaacNewtonsCollege, GreatScientistPoints],
  [JsBachsCathedral, GreatArtistPoints],
  [KingRichardsCrusade, GreatEngineerPoints],
  [LeonardosWorkshop, GreatEngineerPoints],
  [Lighthouse, GreatMerchantPoints],
  [MagellansExpedition, GreatMerchantPoints],
  [ManhattanProject, GreatEngineerPoints],
  [MarcoPolosEmbassy, GreatMerchantPoints],
  [MichelangelosChapel, GreatArtistPoints],
  [Oracle, GreatArtistPoints],
  [Pyramids, GreatEngineerPoints],
  [SetiProgram, GreatScientistPoints],
  [ShakespearesTheatre, GreatArtistPoints],
  [StatueOfLiberty, GreatArtistPoints],
  // Civilization II's own Wonder of war: Engineer points, as Great Generals come from battles, not from points.
  [SunTzusWarAcademy, GreatEngineerPoints],
  [UnitedNations, GreatMerchantPoints],
  [WomensSuffrage, GreatArtistPoints],
];

/**
 * A city's content, happy and unhappy citizens, as Civilization II's own staged happiness works them out from
 *  `cityYields`, its yields as the set's pass worked them out: for the golden age meter.
 */
export const citizensOf =
  (game: Pick<Game, 'cityGrowth' | 'playerGovernments' | 'specialists'>) =>
  (city: City, cityYields: Yield[]): MeterWeights => {
    const { content, happy, unhappy } = stagedHappiness(city, cityYields, {
      cityGrowthRegistry: game.cityGrowth,
      playerGovernmentRegistry: game.playerGovernments,
      specialistRegistry: game.specialists,
    });

    return { content, happy, unhappy };
  };

/**
 * Where the golden age's shield goes among Civilization II's tile yield steps: after the government's penalty and
 *  pollution's halving, as in Civilization's tiles, and before the floor (§3). The pipeline has no step of its own for
 *  it, so it sits between the two steps' priorities.
 */
export const goldenAgeTileStep = new Priority(
  (tileYieldSteps.pollution + tileYieldSteps.floor) / 2
);

/**
 * What one of each kind's specialists makes under Civilization II's rules, for a great person who joins a city (three
 *  times this): an Entertainer's 2 luxuries, a Tax Collector's 3 gold and a Scientist's 3 research (civ2-city's
 *  `data/cityRules`), and the Engineer's 2 shields.
 */
export const joinedSpecialists: JoinedSpecialist[] = [
  [GreatArtist, Luxuries, 2],
  [GreatEngineer, Production, 2],
  [GreatMerchant, Gold, 3],
  [GreatScientist, Research, 3],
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
 * A Citadel's damage to each enemy unit beside it a turn: 1 hit point's worth, a tenth of the unit's hit points (as a
 *  step of civ2-unit's healing is), truncated, and at least 1.
 */
export const citadelDamageOf = (unit: Unit): number =>
  Math.max(1, Math.trunc(unit.hitPoints()[1] / 10));

/**
 * Great people under Civilization II's rules (D1, D2, D10): Civilization IV's threshold and kind, a point a turn for each
 *  of a city's specialists up to three, two for each of its Wonders while it isn't obsolete, a point for every city of
 *  size 3 or more, and a Great Scientist's research finishing the advance being researched.
 *
 * The Engineer specialist (§9) is offered after the set's own, so the Entertainer stays the kind a citizen taken off
 *  a tile becomes, and makes 2 shields, as each of the set's specialists makes 2 of its yield, earning Great Engineer
 *  points as they earn theirs. A Great Engineer adds 150 shields and 15 more for each of the city's size to its build
 *  (half Civilization V's, as these sets' Wonders cost about half its), never more than is left; a Great Merchant's trade mission
 *  brings the rival city's trade over its last 8 turns as gold.
 *
 * Golden ages (D3, D4, §7): 8 turns, and a shield more on each worked tile that gives one (Civilization IV's), after
 *  the government's penalty and pollution (`goldenAgeTileStep`). The meter counts each city's citizens as Civilization
 *  II's own staged happiness has them.
 *
 * A great person who joins a city adds three specialists' output (`joinedSpecialists`); each great improvement adds 3
 *  of its yield to its tile (`improvementYields`), through the set's square steps like the tile's own; and a Citadel
 *  does 1 hit point's worth of damage, a tenth of a unit, to each enemy unit beside it a turn (`citadelDamageOf`),
 *  never killing it.
 *
 * A Great General's points reckon a battle's odds at the strengths its rounds are fought at (base-combat-rounds'
 *  `roundsStrengths`), as the set's own veteran promotion does.
 */
export const register = (game: Game): void => {
  offerEngineers(game.availableSpecialists);
  useBattleStrengths(game, roundsStrengths(game.rules));

  game.rules.register(
    ...engineerRules(game, { prefix: 'great-people-civ2' }),
    ...hurryBySize(game, {
      prefix: 'great-people-civ2',
      base: 150,
      perSize: 15,
    }),
    ...tradeMissionFromHistory(game, { prefix: 'great-people-civ2' }),
    ...civ4Style(game, { prefix: 'great-people-civ2' }),
    ...specialistPoints(game, specialists, { prefix: 'great-people-civ2' }),
    ...wonderPoints(
      game,
      wonders,
      (WonderType) =>
        isObsolete(WonderType, game.playerResearch, game.requirements),
      { prefix: 'great-people-civ2' }
    ),
    ...basePoints(game, { prefix: 'great-people-civ2' }),
    ...researchWhatIsLeft({ prefix: 'great-people-civ2' }),
    ...setGoldenAgeRules(game, citizensOf(game), {
      prefix: 'great-people-civ2',
    }),
    ...civ4Production(game, {
      prefix: 'great-people-civ2',
      priority: goldenAgeTileStep,
    }),
    ...joinedAsSpecialists(joinedSpecialists, {
      prefix: 'great-people-civ2',
    }),
    ...greatImprovementYields(game, improvementYields, {
      prefix: 'great-people-civ2',
    }),
    ...citadelDamage({
      prefix: 'great-people-civ2',
      damage: citadelDamageOf,
    })
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
