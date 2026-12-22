/** Points a turn for each specialist, of the kind it earns (D10). */
export declare const SPECIALIST_POINTS = 1;
/** How many of a city's specialists count towards its points (D10). */
export declare const SPECIALISTS_COUNTED = 3;
/** Points a turn for each Wonder that isn't obsolete, of the kind that suits it (§4). */
export declare const WONDER_POINTS = 2;
/** Points a turn every city of `BASE_POINTS_FROM_SIZE` or more earns (D2). */
export declare const BASE_POINTS = 1;
/** The size a city earns `BASE_POINTS` from (D2). */
export declare const BASE_POINTS_FROM_SIZE = 3;
/** How many turns a golden age lasts (D4). */
export declare const GOLDEN_AGE_TURNS = 8;
/** What each content, happy and unhappy citizen adds to the golden age meter a turn, in each city (§7). */
export declare const METER_WEIGHTS: {
  content: number;
  happy: number;
  unhappy: number;
};
/**
 * What the meter fills at (§7, Civilization V's shape): `first`, `step` more for each golden age from the meter so far,
 *  and `perCity` more of that for each city beyond the first.
 */
export declare const METER_THRESHOLD: {
  first: number;
  step: number;
  perCity: number;
};
/**
 * What a battle won at war is worth towards a Great General (base-great-general's `pointsForOdds`): `even` at even
 *  odds, more against the odds up to `cap` times that, and a defender's win `defending` of it.
 */
export declare const GENERAL_POINTS: {
  even: number;
  cap: number;
  defending: number;
};
/**
 * What a player's Great Generals take (base-great-general's threshold, `civ4ThresholdAfter` of the Generals born to
 *  them alone): `first`, then `step` more for each one born, up to `until`, then `after` more each.
 */
export declare const GENERAL_THRESHOLD: {
  first: number;
  step: number;
  until: number;
  after: number;
};
/** How many tiles a Great General's aura reaches, and the share of attack or defence it gives a unit there. */
export declare const GENERAL_AURA: {
  range: number;
  share: number;
};
