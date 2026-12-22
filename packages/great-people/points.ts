import {
  GreatEngineerPoints,
  GreatMerchantPoints,
  GreatPersonPoints,
  GreatScientistPoints,
} from '@civ-clone/core-great-person/Yields';
import {
  BASE_POINTS,
  BASE_POINTS_FROM_SIZE,
  SPECIALISTS_COUNTED,
  SPECIALIST_POINTS,
  WONDER_POINTS,
} from './numbers';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Specialist from '@civ-clone/core-city/Specialist';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Wonder from '@civ-clone/core-wonder/Wonder';
import Yield from '@civ-clone/core-yield/Yield';

// What earns great person points, as rules a set's glue registers with its own tables: its specialists, its Wonders,
//  and every city of a size. Each is a plain city `Yield` rule, so the points are among the city's yields, banked once
//  a turn by `core-great-person`.

/** A specialist type and the points it earns. */
export type SpecialistPoints = [typeof Specialist, typeof GreatPersonPoints];

/**
 * Each of a city's specialists earns `each` points of its kind, counting `most` of them at most in each city, in the
 *  order the city has them (D10): `table` says which kind each specialist type earns. A specialist of a type not in
 *  it earns none, and doesn't count towards `most`.
 */
export const specialistPoints = (
  game: Pick<Game, 'specialists'>,
  table: SpecialistPoints[],
  {
    prefix = 'great-people',
    each = SPECIALIST_POINTS,
    most = SPECIALISTS_COUNTED,
  } = {}
): CityYield[] => {
  const pointsOf = (specialist: Specialist): typeof GreatPersonPoints | null =>
      table.find(
        ([SpecialistType]): boolean => specialist instanceof SpecialistType
      )?.[1] ?? null,
    counted = (city: City): (typeof GreatPersonPoints)[] =>
      game.specialists
        .getByCity(city)
        .map(pointsOf)
        .filter((Points): Points is typeof GreatPersonPoints => Points !== null)
        .slice(0, most);

  return [
    new CityYield(
      `${prefix}:city/yield/specialist-points`,
      // Worked out once, in the effect, as a city's yields are worked out often: nothing for a city with none.
      new Effect((city: City): Yield[] =>
        counted(city).map(
          (Points): Yield => new Points(each, 'great-people:specialist')
        )
      )
    ),
  ];
};

/** A Wonder and the points it earns. */
export type WonderPoints = [typeof Wonder, typeof GreatPersonPoints];

/**
 * Each Wonder of `table` earns its city `each` points a turn of the kind beside it, while it isn't obsolete
 *  (`isObsolete`, the set's own reading).
 */
export const wonderPoints = (
  game: Pick<Game, 'wonders'>,
  table: WonderPoints[],
  isObsolete: (WonderType: typeof Wonder) => boolean,
  { prefix = 'great-people', each = WONDER_POINTS } = {}
): CityYield[] => {
  // Each of the city's Wonders in the table, then whether it's obsolete, once for each: what's obsolete is worked out
  //  from everyone's research.
  const earning = (city: City): (typeof GreatPersonPoints)[] =>
    game.wonders
      .getByCity(city)
      .flatMap((wonder): (typeof GreatPersonPoints)[] => {
        const earned = table
          .filter(([WonderType]): boolean => wonder instanceof WonderType)
          .map(([, Points]) => Points);

        return earned.length === 0 ||
          isObsolete(wonder.constructor as typeof Wonder)
          ? []
          : earned;
      });

  return [
    new CityYield(
      `${prefix}:city/yield/wonder-points`,
      // Worked out once, in the effect: nothing for a city with none.
      new Effect((city: City): Yield[] =>
        earning(city).map(
          (Points): Yield => new Points(each, 'great-people:wonder')
        )
      )
    ),
  ];
};

// What `yields` have of `Type` itself, not of a kind of it: what the tiles give, not what corruption or waste (which
//  are kinds of trade and shields) takes away from it.
const gross = (yields: Yield[], Type: typeof Yield): number =>
  yields
    .filter((cityYield): boolean => cityYield.constructor === Type)
    .reduce((total, cityYield): number => total + cityYield.value(), 0);

/**
 * Every city of `from` or more earns `each` points a turn (D2): Engineer points if it makes more shields than trade,
 *  and otherwise half Scientist points and half Merchant points. It is measured on the shields and trade its tiles and
 *  the set's own yield rules give it before any modifier, so luxuries or taxes don't change it, and before corruption
 *  or waste. Food doesn't count.
 */
export const basePoints = (
  game: Pick<Game, 'cityGrowth'>,
  {
    prefix = 'great-people',
    each = BASE_POINTS,
    from = BASE_POINTS_FROM_SIZE,
  } = {}
): CityYield[] => [
  new CityYield(
    `${prefix}:city/yield/base-points`,
    new Criterion(
      (city: City): boolean => game.cityGrowth.getByCity(city).size() >= from
    ),
    new Effect((city: City, yields: Yield[]): Yield[] =>
      gross(yields, Production) > gross(yields, Trade)
        ? [new GreatEngineerPoints(each, 'great-people:base')]
        : [
            new GreatScientistPoints(each / 2, 'great-people:base'),
            new GreatMerchantPoints(each / 2, 'great-people:base'),
          ]
    )
  ),
];
