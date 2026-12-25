import { MeterWeights } from '@civ-clone/base-golden-age/styles';
import City from '@civ-clone/core-city/City';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import Game from '@civ-clone/core-game/Game';
import Rule from '@civ-clone/core-rule/Rule';
import Yield from '@civ-clone/core-yield/Yield';
/**
 * The golden age rules every set's glue shares (D4, §7): 8 turns, 1 great person, then 2, then 3, and the meter from
 *  each city's citizens, as the set's own happiness reads them (`citizens`), filling at Civilization V's threshold
 *  with a hundredth more for each city beyond the first. What a golden age adds is the glue's
 *  (`goldenAgeYields`), as the set's own yields are.
 */
export declare const setGoldenAgeRules: (
  game: Pick<Game, 'cities' | 'extension'>,
  citizens: (city: City, cityYields: Yield[]) => MeterWeights,
  {
    prefix,
  }?: {
    prefix?: string | undefined;
  }
) => Rule<any, any>[];
/**
 * What a golden age adds to each of its player's cities (D4): `shares` of what the city makes of each yield before any
 *  building's modifier (as a Library's science is), rounded to the nearest, by default half its shields
 *  (`Production`) and a quarter of its science (`Research`) and tax (`Gold`), the set's own yields. Rounded down, a
 *  quarter would give a city making 2 or 3 science none.
 */
export declare const goldenAgeYields: (
  game: Pick<Game, 'pendingEffects' | 'turn'>,
  {
    Production,
    Research,
    Gold,
  }: {
    Production: typeof Yield;
    Research: typeof Yield;
    Gold: typeof Yield;
  },
  {
    prefix,
    shares,
  }?: {
    prefix?: string | undefined;
    shares?:
      | {
          production: number;
          research: number;
          gold: number;
        }
      | undefined;
  }
) => YieldModifier[];
