"use strict";
// The add-on's numbers, which each set's glue uses unless it has its own. The harness reports on each.
Object.defineProperty(exports, "__esModule", { value: true });
exports.GENERAL_AURA = exports.GENERAL_THRESHOLD = exports.GENERAL_POINTS = exports.METER_THRESHOLD = exports.METER_WEIGHTS = exports.GOLDEN_AGE_TURNS = exports.BASE_POINTS_FROM_SIZE = exports.BASE_POINTS = exports.WONDER_POINTS = exports.SPECIALISTS_COUNTED = exports.SPECIALIST_POINTS = void 0;
/** Points a turn for each specialist, of the kind it earns (D10). */
exports.SPECIALIST_POINTS = 1;
/** How many of a city's specialists count towards its points (D10). */
exports.SPECIALISTS_COUNTED = 3;
/** Points a turn for each Wonder that isn't obsolete, of the kind that suits it (§4). */
exports.WONDER_POINTS = 2;
/** Points a turn every city of `BASE_POINTS_FROM_SIZE` or more earns (D2). */
exports.BASE_POINTS = 1;
/** The size a city earns `BASE_POINTS` from (D2). */
exports.BASE_POINTS_FROM_SIZE = 3;
/** How many turns a golden age lasts (D4). */
exports.GOLDEN_AGE_TURNS = 8;
/** What each content, happy and unhappy citizen adds to the golden age meter a turn, in each city (§7). */
exports.METER_WEIGHTS = { content: 0.2, happy: 1, unhappy: 1 };
/**
 * What the meter fills at (§7, Civilization V's shape): `first`, `step` more for each golden age from the meter so far,
 *  and `perCity` more of that for each city beyond the first.
 */
exports.METER_THRESHOLD = { first: 500, step: 250, perCity: 0.01 };
/**
 * What a battle won at war is worth towards a Great General (base-great-general's `pointsForOdds`): `even` at even
 *  odds, more against the odds up to `cap` times that, and a defender's win `defending` of it.
 */
exports.GENERAL_POINTS = { even: 1, cap: 3, defending: 1 };
/**
 * What a player's Great Generals take (base-great-general's threshold, `civ4ThresholdAfter` of the Generals born to
 *  them alone): `first`, then `step` more for each one born, up to `until`, then `after` more each.
 */
// In the harness's 250-turn games a player at war earned up to 14 points, most players under 5: so a warlike player
//  has a General or two by then, as Civilization IV's have a few in a game.
exports.GENERAL_THRESHOLD = { first: 10, step: 5, until: 50, after: 10 };
/** How many tiles a Great General's aura reaches, and the share of attack or defence it gives a unit there. */
exports.GENERAL_AURA = { range: 2, share: 0.15 };
//# sourceMappingURL=numbers.js.map