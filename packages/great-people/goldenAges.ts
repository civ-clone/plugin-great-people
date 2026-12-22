import { GOLDEN_AGE_TURNS, METER_THRESHOLD, METER_WEIGHTS } from './numbers';
import {
  MeterWeights,
  civ5MeterThreshold,
  goldenAgeLength,
  greatPeopleRequirement,
  meterPoints,
} from '@civ-clone/base-golden-age/styles';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Rule from '@civ-clone/core-rule/Rule';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * The golden age rules every set's glue shares (D4, §7): 8 turns, 1 great person, then 2, then 3, and the meter from
 *  each city's citizens, as the set's own happiness reads them (`citizens`), filling at Civilization V's threshold
 *  with a hundredth more for each city beyond the first. The production bonus is the glue's, as where it goes among
 *  the set's tile yields is.
 */
export const setGoldenAgeRules = (
  game: Pick<Game, 'cities' | 'extension'>,
  citizens: (city: City, cityYields: Yield[]) => MeterWeights,
  { prefix = 'great-people' } = {}
): Rule<any, any>[] => [
  ...goldenAgeLength(GOLDEN_AGE_TURNS, { prefix }),
  ...greatPeopleRequirement(game, { prefix }),
  ...meterPoints(citizens, METER_WEIGHTS, { prefix }),
  ...civ5MeterThreshold(game, { prefix, ...METER_THRESHOLD }),
];
