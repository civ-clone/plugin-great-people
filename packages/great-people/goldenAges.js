"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.goldenAgeYields = exports.setGoldenAgeRules = void 0;
const numbers_1 = require("./numbers");
const styles_1 = require("@civ-clone/base-golden-age/styles");
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const YieldModifier_1 = __importDefault(require("@civ-clone/core-city/Rules/YieldModifier"));
/**
 * The golden age rules every set's glue shares (D4, §7): 8 turns, 1 great person, then 2, then 3, and the meter from
 *  each city's citizens, as the set's own happiness reads them (`citizens`), filling at Civilization V's threshold
 *  with a hundredth more for each city beyond the first. What a golden age adds is the glue's
 *  (`goldenAgeYields`), as the set's own yields are.
 */
const setGoldenAgeRules = (game, citizens, { prefix = 'great-people' } = {}) => [
    ...(0, styles_1.goldenAgeLength)(numbers_1.GOLDEN_AGE_TURNS, { prefix }),
    ...(0, styles_1.greatPeopleRequirement)(game, { prefix }),
    ...(0, styles_1.meterPoints)(citizens, numbers_1.METER_WEIGHTS, { prefix }),
    ...(0, styles_1.civ5MeterThreshold)(game, { prefix, ...numbers_1.METER_THRESHOLD }),
];
exports.setGoldenAgeRules = setGoldenAgeRules;
/**
 * What a golden age adds to each of its player's cities (D4): `shares` of what the city makes of each yield before any
 *  building's modifier (as a Library's science is), rounded to the nearest, by default half its shields
 *  (`Production`) and a quarter of its science (`Research`) and tax (`Gold`), the set's own yields. Rounded down, a
 *  quarter would give a city making 2 or 3 science none.
 */
const goldenAgeYields = (game, { Production, Research, Gold, }, { prefix = 'great-people', shares = numbers_1.GOLDEN_AGE_SHARES } = {}) => [
    ['', Production, shares.production],
    [':research', Research, shares.research],
    [':gold', Gold, shares.gold],
].map(([part, YieldType, share]) => new YieldModifier_1.default(`${prefix}${part}:city/yield-modifier/golden-age`, new Criterion_1.default((city) => (0, goldenAge_1.goldenAgeApplies)(city.player(), game)), new Effect_1.default((city, yields, base) => {
    const added = Math.round(base
        .filter((cityYield) => cityYield instanceof YieldType)
        .reduce((total, cityYield) => total + cityYield.value(), 0) * share);
    return added > 0 ? [new YieldType(added, goldenAge_1.GOLDEN_AGE)] : [];
})));
exports.goldenAgeYields = goldenAgeYields;
//# sourceMappingURL=goldenAges.js.map