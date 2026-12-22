"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setGoldenAgeRules = void 0;
const numbers_1 = require("./numbers");
const styles_1 = require("@civ-clone/base-golden-age/styles");
/**
 * The golden age rules every set's glue shares (D4, §7): 8 turns, 1 great person, then 2, then 3, and the meter from
 *  each city's citizens, as the set's own happiness reads them (`citizens`), filling at Civilization V's threshold
 *  with a hundredth more for each city beyond the first. The production bonus is the glue's, as where it goes among
 *  the set's tile yields is.
 */
const setGoldenAgeRules = (game, citizens, { prefix = 'great-people' } = {}) => [
    ...(0, styles_1.goldenAgeLength)(numbers_1.GOLDEN_AGE_TURNS, { prefix }),
    ...(0, styles_1.greatPeopleRequirement)(game, { prefix }),
    ...(0, styles_1.meterPoints)(citizens, numbers_1.METER_WEIGHTS, { prefix }),
    ...(0, styles_1.civ5MeterThreshold)(game, { prefix, ...numbers_1.METER_THRESHOLD }),
];
exports.setGoldenAgeRules = setGoldenAgeRules;
//# sourceMappingURL=goldenAges.js.map