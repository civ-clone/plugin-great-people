import { GreatPersonPoints } from '@civ-clone/core-great-person/Yields';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Game from '@civ-clone/core-game/Game';
import Specialist from '@civ-clone/core-city/Specialist';
import Wonder from '@civ-clone/core-wonder/Wonder';
/** A specialist type and the points it earns. */
export type SpecialistPoints = [typeof Specialist, typeof GreatPersonPoints];
/**
 * Each of a city's specialists earns `each` points of its kind, counting `most` of them at most in each city, in the
 *  order the city has them (D10): `table` says which kind each specialist type earns. A specialist of a type not in
 *  it earns none, and doesn't count towards `most`.
 */
export declare const specialistPoints: (
  game: Pick<Game, 'specialists'>,
  table: SpecialistPoints[],
  {
    prefix,
    each,
    most,
  }?: {
    prefix?: string | undefined;
    each?: number | undefined;
    most?: number | undefined;
  }
) => CityYield[];
/** A Wonder and the points it earns. */
export type WonderPoints = [typeof Wonder, typeof GreatPersonPoints];
/**
 * Each Wonder of `table` earns its city `each` points a turn of the kind beside it, while it isn't obsolete
 *  (`isObsolete`, the set's own reading).
 */
export declare const wonderPoints: (
  game: Pick<Game, 'wonders'>,
  table: WonderPoints[],
  isObsolete: (WonderType: typeof Wonder) => boolean,
  {
    prefix,
    each,
  }?: {
    prefix?: string | undefined;
    each?: number | undefined;
  }
) => CityYield[];
/**
 * Every city of `from` or more earns `each` points a turn (D2): Engineer points if it makes more shields than trade,
 *  and otherwise half Scientist points and half Merchant points. It is measured on the shields and trade its tiles and
 *  the set's own yield rules give it before any modifier, so luxuries or taxes don't change it, and before corruption
 *  or waste. Food doesn't count.
 */
export declare const basePoints: (
  game: Pick<Game, 'cityGrowth'>,
  {
    prefix,
    each,
    from,
  }?: {
    prefix?: string | undefined;
    each?: number | undefined;
    from?: number | undefined;
  }
) => CityYield[];
