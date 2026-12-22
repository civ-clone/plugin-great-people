"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.basePoints = exports.wonderPoints = exports.specialistPoints = void 0;
const Yields_1 = require("@civ-clone/core-great-person/Yields");
const numbers_1 = require("./numbers");
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Trade_1 = __importDefault(require("@civ-clone/base-terrain-yield-trade/Trade"));
/**
 * Each of a city's specialists earns `each` points of its kind, counting `most` of them at most in each city, in the
 *  order the city has them (D10): `table` says which kind each specialist type earns. A specialist of a type not in
 *  it earns none, and doesn't count towards `most`.
 */
const specialistPoints = (game, table, { prefix = 'great-people', each = numbers_1.SPECIALIST_POINTS, most = numbers_1.SPECIALISTS_COUNTED, } = {}) => {
    const pointsOf = (specialist) => {
        var _a, _b;
        return (_b = (_a = table.find(([SpecialistType]) => specialist instanceof SpecialistType)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null;
    }, counted = (city) => game.specialists
        .getByCity(city)
        .map(pointsOf)
        .filter((Points) => Points !== null)
        .slice(0, most);
    return [
        new Yield_1.default(`${prefix}:city/yield/specialist-points`, 
        // Worked out once, in the effect, as a city's yields are worked out often: nothing for a city with none.
        new Effect_1.default((city) => counted(city).map((Points) => new Points(each, 'great-people:specialist')))),
    ];
};
exports.specialistPoints = specialistPoints;
/**
 * Each Wonder of `table` earns its city `each` points a turn of the kind beside it, while it isn't obsolete
 *  (`isObsolete`, the set's own reading).
 */
const wonderPoints = (game, table, isObsolete, { prefix = 'great-people', each = numbers_1.WONDER_POINTS } = {}) => {
    // Each of the city's Wonders in the table, then whether it's obsolete, once for each: what's obsolete is worked out
    //  from everyone's research.
    const earning = (city) => game.wonders
        .getByCity(city)
        .flatMap((wonder) => {
        const earned = table
            .filter(([WonderType]) => wonder instanceof WonderType)
            .map(([, Points]) => Points);
        return earned.length === 0 ||
            isObsolete(wonder.constructor)
            ? []
            : earned;
    });
    return [
        new Yield_1.default(`${prefix}:city/yield/wonder-points`, 
        // Worked out once, in the effect: nothing for a city with none.
        new Effect_1.default((city) => earning(city).map((Points) => new Points(each, 'great-people:wonder')))),
    ];
};
exports.wonderPoints = wonderPoints;
// What `yields` have of `Type` itself, not of a kind of it: what the tiles give, not what corruption or waste (which
//  are kinds of trade and shields) takes away from it.
const gross = (yields, Type) => yields
    .filter((cityYield) => cityYield.constructor === Type)
    .reduce((total, cityYield) => total + cityYield.value(), 0);
/**
 * Every city of `from` or more earns `each` points a turn (D2): Engineer points if it makes more shields than trade,
 *  and otherwise half Scientist points and half Merchant points. It is measured on the shields and trade its tiles and
 *  the set's own yield rules give it before any modifier, so luxuries or taxes don't change it, and before corruption
 *  or waste. Food doesn't count.
 */
const basePoints = (game, { prefix = 'great-people', each = numbers_1.BASE_POINTS, from = numbers_1.BASE_POINTS_FROM_SIZE, } = {}) => [
    new Yield_1.default(`${prefix}:city/yield/base-points`, new Criterion_1.default((city) => game.cityGrowth.getByCity(city).size() >= from), new Effect_1.default((city, yields) => gross(yields, Production_1.default) > gross(yields, Trade_1.default)
        ? [new Yields_1.GreatEngineerPoints(each, 'great-people:base')]
        : [
            new Yields_1.GreatScientistPoints(each / 2, 'great-people:base'),
            new Yields_1.GreatMerchantPoints(each / 2, 'great-people:base'),
        ])),
];
exports.basePoints = basePoints;
//# sourceMappingURL=points.js.map