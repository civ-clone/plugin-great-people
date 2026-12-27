"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.getAdditionalData = exports.unitGreatGeneralAura = exports.playerGoldenAge = exports.cityGreatPeople = exports.cityGreatWorksOf = exports.cityJoinedGreatPeople = void 0;
const greatWork_1 = require("@civ-clone/base-unit-action-great-person/greatWork");
const AdditionalDataRegistry_1 = require("@civ-clone/core-data-object/AdditionalDataRegistry");
const AdditionalData_1 = __importDefault(require("@civ-clone/core-data-object/AdditionalData"));
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const causes_1 = require("@civ-clone/base-golden-age/causes");
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const GoldenAgesStarted_1 = require("@civ-clone/base-golden-age/GoldenAgesStarted");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const GreatPersonProgress_1 = require("@civ-clone/core-great-person/GreatPersonProgress");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const GreatPersonKinds_1 = require("@civ-clone/core-great-person/GreatPersonKinds");
const GreatGeneral_1 = __importDefault(require("@civ-clone/core-great-person/GreatGeneral"));
const GreatPersonJoinedYield_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoinedYield"));
const Unit_1 = __importDefault(require("@civ-clone/core-unit/Unit"));
const Yield_1 = __importDefault(require("@civ-clone/core-yield/Yield"));
const greatGenerals_1 = require("@civ-clone/base-great-general/greatGenerals");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
// The name the page knows a yield by: its group's class name, the class straight under `Yield` (`Gold`), not the name
//  it is saved under, which differs for some (`GoldYield`).
const yieldNameOf = (value) => {
    let group = value.constructor;
    while (group !== Yield_1.default &&
        Object.getPrototypeOf(group) !== Yield_1.default &&
        Object.getPrototypeOf(group) !== Function.prototype) {
        group = Object.getPrototypeOf(group);
    }
    return group.name;
};
const tenths = (value) => Math.round(value * 10) / 10, byMost = (entries) => entries
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points || (a.kind < b.kind ? -1 : 1));
/** The great people who have joined `city`, by kind, and what each kind adds. */
const cityJoinedGreatPeople = (city, game = defaultGame_1.defaultGame) => {
    const known = game.extension(GreatPersonKinds_1.greatPersonKinds);
    return Object.entries((0, greatPeople_1.joinedTo)(city, game))
        .filter(([, count]) => count > 0)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([kind, count]) => {
        const Kind = known.named(kind), yields = Kind === null
            ? []
            : game.rules
                .process(GreatPersonJoinedYield_1.default, city, Kind, count)
                .flat()
                .filter((answer) => answer instanceof Yield_1.default);
        return {
            kind,
            count,
            yields: yields.map((joinedYield) => ({
                yield: yieldNameOf(joinedYield),
                value: tenths(joinedYield.value()),
            })),
            veterans: Kind !== null &&
                (Kind === GreatGeneral_1.default ||
                    Object.prototype.isPrototypeOf.call(GreatGeneral_1.default, Kind)),
        };
    });
};
exports.cityJoinedGreatPeople = cityJoinedGreatPeople;
/** The great works made in `city` and what they add, as a client shows them: nothing where there are none. */
const cityGreatWorksOf = (city, game = defaultGame_1.defaultGame) => {
    const count = (0, greatWork_1.greatWorksIn)(city, game);
    return count <= 0
        ? {}
        : {
            greatWorks: {
                count,
                yields: (0, greatWork_1.greatWorkYields)(city, game).map((workYield) => ({
                    yield: yieldNameOf(workYield),
                    value: tenths(workYield.value()),
                })),
            },
        };
};
exports.cityGreatWorksOf = cityGreatWorksOf;
/** `city`'s great people, as a client shows them, without working out its yields again. */
const cityGreatPeople = (city, game = defaultGame_1.defaultGame) => {
    var _a, _b;
    return ({
        progresses: (0, greatPeople_1.progressesOf)(city, game).map(({ points, threshold, tallies }) => ({
            points: tenths(points),
            threshold: Number.isFinite(threshold) ? threshold : null,
            kinds: byMost(tallies.map(([Kind, value]) => ({
                kind: (0, DataObject_1.typeNameOf)(Kind),
                points: tenths(value),
            }))),
        })),
        joined: (0, exports.cityJoinedGreatPeople)(city, game),
        ...(0, exports.cityGreatWorksOf)(city, game),
        perTurn: byMost(Object.entries((_b = (_a = game.extension(GreatPersonProgress_1.greatPersonProgress).getByCity(city)) === null || _a === void 0 ? void 0 : _a.banked()) !== null && _b !== void 0 ? _b : {}).map(([kind, value]) => ({ kind, points: tenths(value) }))),
    });
};
exports.cityGreatPeople = cityGreatPeople;
/** `player`'s golden age and meter, as a client shows them. */
const playerGoldenAge = (player, game = defaultGame_1.defaultGame) => {
    const { points, threshold } = (0, goldenAge_1.meterOf)(player, game), left = (0, goldenAge_1.turnsLeft)(player, game), started = game.extension(GoldenAgesStarted_1.goldenAgesStarted);
    return {
        active: (0, goldenAge_1.inGoldenAge)(player, game),
        turnsLeft: left,
        meter: {
            points: Math.floor(points),
            threshold: Number.isFinite(threshold) ? threshold : null,
        },
        fromGreatPeople: started.count(player, causes_1.GREAT_PEOPLE),
        fromMeter: started.count(player, causes_1.METER),
    };
};
exports.playerGoldenAge = playerGoldenAge;
/**
 * The share of attack and defence a Great General's aura gives `unit`, to two decimal places: 0 for a unit beyond the
 *  reach of every one of its player's Generals.
 */
const unitGreatGeneralAura = (unit, game = defaultGame_1.defaultGame) => Math.round((0, greatGenerals_1.auraOf)(unit, game) * 100) / 100;
exports.unitGreatGeneralAura = unitGreatGeneralAura;
/**
 * Each of the player's cities' great people, as `greatPeople`, which only the city's player is sent, the player's
 *  golden age and meter, as `goldenAge`, sent to that player alone, and each unit's Great General's aura, as
 *  `greatGeneralAura`, sent to the unit's player alone.
 */
const getAdditionalData = (game = defaultGame_1.defaultGame) => [
    new AdditionalData_1.default(Unit_1.default, 'greatGeneralAura', (unit) => (0, exports.unitGreatGeneralAura)(unit, game)),
    new AdditionalData_1.default(Player_1.default, 'goldenAge', (player) => (0, exports.playerGoldenAge)(player, game)),
    new AdditionalData_1.default(City_1.default, 'greatPeople', (city) => (0, exports.cityGreatPeople)(city, game)),
];
exports.getAdditionalData = getAdditionalData;
const register = (game = defaultGame_1.defaultGame, additionalDataRegistry = AdditionalDataRegistry_1.instance) => additionalDataRegistry.register(...(0, exports.getAdditionalData)(game));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)();
exports.default = exports.register;
//# sourceMappingURL=registerAdditionalData.js.map