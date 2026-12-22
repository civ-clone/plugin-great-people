import { SpecialistPoints, WonderPoints } from '@civ-clone/great-people/points';
import { GreatImprovementYield } from '@civ-clone/base-great-improvement/greatImprovements';
import { JoinedSpecialist } from '@civ-clone/base-unit-action-great-person/join';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import { MeterWeights } from '@civ-clone/base-golden-age/styles';
import Priority from '@civ-clone/core-rule/Priority';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
/** The kind each of Civilization II's specialists earns points of, and the plugin's Engineer. */
export declare const specialists: SpecialistPoints[];
/** The kind each of Civilization II's Wonders earns points of, while it isn't obsolete (§4). */
export declare const wonders: WonderPoints[];
/**
 * A city's content, happy and unhappy citizens, as Civilization II's own staged happiness works them out from
 *  `cityYields`, its yields as the set's pass worked them out: for the golden age meter.
 */
export declare const citizensOf: (
  game: Pick<Game, 'cityGrowth' | 'playerGovernments' | 'specialists'>
) => (city: City, cityYields: Yield[]) => MeterWeights;
/**
 * Where the golden age's shield goes among Civilization II's tile yield steps: after the government's penalty and
 *  pollution's halving, as in Civilization's tiles, and before the floor (§3). The pipeline has no step of its own for
 *  it, so it sits between the two steps' priorities.
 */
export declare const goldenAgeTileStep: Priority;
/**
 * What one of each kind's specialists makes under Civilization II's rules, for a great person who joins a city (three
 *  times this): an Entertainer's 2 luxuries, a Tax Collector's 3 gold and a Scientist's 3 research (civ2-city's
 *  `data/cityRules`), and the Engineer's 2 shields.
 */
export declare const joinedSpecialists: JoinedSpecialist[];
/**
 * What each great improvement adds to its tile: 3 of its yield, research, shields, trade or luxuries, as in
 *  Civilization V. Each reaches the city working the tile among its own yields, which the set's buildings multiply.
 */
export declare const improvementYields: GreatImprovementYield[];
/**
 * A Citadel's damage to each enemy unit beside it a turn: 1 hit point's worth, a tenth of the unit's hit points (as a
 *  step of civ2-unit's healing is), truncated, and at least 1.
 */
export declare const citadelDamageOf: (unit: Unit) => number;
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
export declare const register: (game: Game) => void;
export default register;
