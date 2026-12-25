import {
  GOLDEN_AGE_SHARES,
  GOLDEN_AGE_TURNS,
  METER_THRESHOLD,
  METER_WEIGHTS,
} from './numbers';
import {
  MeterWeights,
  civ5MeterThreshold,
  goldenAgeLength,
  greatPeopleRequirement,
  meterPoints,
} from '@civ-clone/base-golden-age/styles';
import {
  GOLDEN_AGE,
  goldenAgeApplies,
} from '@civ-clone/base-golden-age/goldenAge';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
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

/**
 * What a golden age adds to each of its player's cities (D4): `shares` of what the city makes of each yield before any
 *  building's modifier (as a Library's science is), rounded to the nearest, by default half its shields
 *  (`Production`) and a quarter of its science (`Research`) and tax (`Gold`), the set's own yields. Rounded down, a
 *  quarter would give a city making 2 or 3 science none.
 */
export const goldenAgeYields = (
  game: Pick<Game, 'pendingEffects' | 'turn'>,
  {
    Production,
    Research,
    Gold,
  }: { Production: typeof Yield; Research: typeof Yield; Gold: typeof Yield },
  { prefix = 'great-people', shares = GOLDEN_AGE_SHARES } = {}
): YieldModifier[] =>
  (
    [
      ['', Production, shares.production],
      [':research', Research, shares.research],
      [':gold', Gold, shares.gold],
    ] as [string, typeof Yield, number][]
  ).map(
    ([part, YieldType, share]) =>
      new YieldModifier(
        `${prefix}${part}:city/yield-modifier/golden-age`,
        new Criterion((city: City): boolean =>
          goldenAgeApplies(city.player(), game)
        ),
        new Effect((city: City, yields: Yield[], base: Yield[]): Yield[] => {
          const added = Math.round(
            base
              .filter(
                (cityYield: Yield): boolean => cityYield instanceof YieldType
              )
              .reduce(
                (total: number, cityYield: Yield): number =>
                  total + cityYield.value(),
                0
              ) * share
          );

          return added > 0 ? [new YieldType(added, GOLDEN_AGE)] : [];
        })
      )
  );
