import { SpecialistPoints, WonderPoints } from '@civ-clone/great-people/points';
import { GreatImprovementYield } from '@civ-clone/base-great-improvement/greatImprovements';
import { JoinedSpecialist } from '@civ-clone/base-unit-action-great-person/join';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import { MeterWeights } from '@civ-clone/base-golden-age/styles';
import Yield from '@civ-clone/core-yield/Yield';
/** The kind each of Civilization's specialists earns points of, and the plugin's Engineer. */
export declare const specialists: SpecialistPoints[];
/** The kind each of Civilization's Wonders earns points of, while it isn't obsolete (§4). */
export declare const wonders: WonderPoints[];
/**
 * A city's content, happy and unhappy citizens, as Civilization's own happiness works them out from `cityYields`, its
 *  yields as the set's pass worked them out: for the golden age meter.
 */
export declare const citizensOf: (
  game: Pick<Game, 'cityGrowth' | 'specialists'>
) => (city: City, cityYields: Yield[]) => MeterWeights;
/**
 * What one of each kind's specialists makes under Civilization's rules, for a great person who joins a city (three
 *  times this): each of the set's specialists makes 2 of its yield (civ1-city), and so does the Engineer.
 */
export declare const joinedSpecialists: JoinedSpecialist[];
/**
 * What each great improvement adds to its tile: 3 of its yield, research, shields, trade or luxuries, as in
 *  Civilization V. Each reaches the city working the tile among its own yields, which the set's buildings multiply.
 */
export declare const improvementYields: GreatImprovementYield[];
/**
 * Great people under Civilization's rules (D1, D2, D10): Civilization IV's threshold and kind, a point a turn for each
 *  of a city's specialists up to three, two for each of its Wonders while it isn't obsolete, a point for every city of
 *  size 3 or more, and a Great Scientist's research finishing the advance being researched.
 *
 * The Engineer specialist (§9) is offered after the set's own, so the Entertainer stays the kind a citizen taken off
 *  a tile becomes, and makes 2 shields, as each of the set's specialists makes 2 of its yield, earning Great Engineer
 *  points as they earn theirs. A Great Engineer adds 150 shields and 15 more for each of the city's size to its build
 *  (half Civilization V's, as these sets' Wonders cost about half its), never more than is left; a Great Merchant's trade mission
 *  brings the rival city's trade over its last 8 turns as gold.
 *
 * Golden ages (D3, D4, §7): 8 turns, and a shield more on each worked tile that gives one (Civilization IV's). A tile's
 *  own yields already take off Despotism's shield and halve for pollution (civ1-world's tile rules), and a celebrating
 *  city's rule works out the difference from them again, so the shield comes after both, whatever the government. The
 *  meter counts each city's citizens as Civilization's own happiness has them.
 *
 * A great person who joins a city adds three specialists' output (`joinedSpecialists`); each great improvement adds 3
 *  of its yield to its tile (`improvementYields`); and as Civilization's units have no hit points, a Citadel stops
 *  enemy units beside it staying fortified.
 */
export declare const register: (game: Game) => void;
export default register;
