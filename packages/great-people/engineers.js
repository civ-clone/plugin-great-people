"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.engineerRules = exports.offerEngineers = void 0;
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const EngineerSpecialist_1 = __importDefault(require("./EngineerSpecialist"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
/**
 * Offers the Engineer specialist in `availableSpecialistRegistry`, after every other kind there, so a citizen taken
 *  off a tile still becomes the set's first kind (an Entertainer) and cycling a specialist reaches it last. Moved to
 *  the end if it's there already, so registering twice, or after a set's own, leaves it last.
 */
const offerEngineers = (availableSpecialistRegistry) => {
    if (availableSpecialistRegistry.includes(EngineerSpecialist_1.default)) {
        availableSpecialistRegistry.unregister(EngineerSpecialist_1.default);
    }
    availableSpecialistRegistry.register(EngineerSpecialist_1.default);
};
exports.offerEngineers = offerEngineers;
/**
 * A city's Engineers' shields, as one of its yields before any modifier (`YieldRule`), so a Factory's share counts
 *  them as it counts a tile's.
 */
const engineerRules = (game, { prefix, shields = 2, production = Production_1.default }) => {
    const engineersOf = (city) => game.specialists
        .getByCity(city)
        .filter((specialist) => specialist instanceof EngineerSpecialist_1.default);
    return [
        new Yield_1.default(`${prefix}:city/yield/specialist/EngineerSpecialist`, new Criterion_1.default((city) => engineersOf(city).length > 0), new Effect_1.default((city) => new production(engineersOf(city).length * shields, 'EngineerSpecialist'))),
    ];
};
exports.engineerRules = engineerRules;
//# sourceMappingURL=engineers.js.map