"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auraTiles = exports.registerGenerals = exports.generalsCountExperience = exports.generalsFromExperience = exports.givenBattleStrengthsOf = exports.battleStrengthsOf = exports.useBattleStrengths = exports.greatPersonTraitsOf = exports.battleFoughtOf = void 0;
const attackModule = __importStar(require("@civ-clone/base-unit-action-attack/Attack"));
const bribeModule = __importStar(require("@civ-clone/base-unit-action-bribe-unit/BribeUnit"));
const orderCriteria = __importStar(require("@civ-clone/base-unit-action-rules/lib/criteria/orders"));
const greatGenerals_1 = require("@civ-clone/base-great-general/greatGenerals");
const numbers_1 = require("./numbers");
const BattleStrength_1 = __importDefault(require("@civ-clone/base-unit-action-attack/Rules/BattleStrength"));
const GreatGeneral_1 = __importDefault(require("@civ-clone/core-great-person/GreatGeneral"));
const GreatGeneralAuraRange_1 = __importDefault(require("@civ-clone/base-great-general/Rules/GreatGeneralAuraRange"));
const GreatPerson_1 = __importDefault(require("@civ-clone/core-great-person/GreatPerson"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/** The function exported as `name` from `module`, or `null`: for a module every release has, so nothing is imported an older one lacks. */
const exported = (module, name) => {
    const value = module[name];
    return typeof value === 'function' ? value : null;
};
/**
 * base-unit-action-attack's `BattleFought`, from the copy the sets use (`attack`, its `Attack` module, which gives it
 *  from the release that has it), or `null` from one before: then the points come from a `Defeated` rule instead.
 */
const battleFoughtOf = (attack = attackModule) => exported(attack, 'BattleFought');
exports.battleFoughtOf = battleFoughtOf;
/**
 * The traits a great person has where the sets' releases have them: base-unit-action-bribe-unit's `Unbribable` (from
 *  `bribe`, its `BribeUnit` module) and base-unit-action-rules' `NoHomeCity` (from `orders`, its order criteria). Each
 *  only where its release gives it.
 */
const greatPersonTraitsOf = (bribe = bribeModule, orders = orderCriteria) => [
    exported(bribe, 'Unbribable'),
    exported(orders, 'NoHomeCity'),
].filter((Trait) => Trait !== null);
exports.greatPersonTraitsOf = greatPersonTraitsOf;
// The strengths each game's battles are fought at, where its set's glue says (`useBattleStrengths`).
const battleStrengths = new WeakMap();
/**
 * Has `game`'s Great Generals reckon the odds of a battle at `strengths`: a set's glue calls it for a set that fights
 *  in its own way (Civilization II's rounds, base-combat-rounds' `roundsStrengths`). Without, the single roll's
 *  (base-great-general's `attackStrengths`).
 */
const useBattleStrengths = (game, strengths) => {
    battleStrengths.set(game, strengths);
};
exports.useBattleStrengths = useBattleStrengths;
/**
 * The strengths `game`'s battles are fought at, for its Great Generals: its set's glue's, else the single roll's, with
 *  the sets' `BattleStrength` rules (Civ1's difficulty handicaps). A set fighting in rounds has its own instead.
 */
const battleStrengthsOf = (game) => {
    const given = battleStrengths.get(game);
    if (given !== undefined) {
        return given;
    }
    let strengths = singleRollStrengths.get(game);
    if (strengths === undefined) {
        strengths = (0, greatGenerals_1.attackStrengths)(game.rules, BattleStrength_1.default);
        singleRollStrengths.set(game, strengths);
    }
    return strengths;
};
exports.battleStrengthsOf = battleStrengthsOf;
/** The strengths `game`'s set's glue gave (`useBattleStrengths`), or `null` where it gave none. */
const givenBattleStrengthsOf = (game) => { var _a; return (_a = battleStrengths.get(game)) !== null && _a !== void 0 ? _a : null; };
exports.givenBattleStrengthsOf = givenBattleStrengthsOf;
// The single roll's strengths, made once for each game.
const singleRollStrengths = new WeakMap();
// The games whose Generals also come from experience, and whose joined Generals give it (great-people-promotions).
const fromExperience = new WeakSet();
/** Notes that `game`'s Great Generals also come from experience, and a joined one gives it: Promotions' glue says. */
const generalsFromExperience = (game) => {
    fromExperience.add(game);
};
exports.generalsFromExperience = generalsFromExperience;
/** Whether `game`'s Great Generals also come from experience (`generalsFromExperience`), for its Civilopedia. */
const generalsCountExperience = (game) => fromExperience.has(game);
exports.generalsCountExperience = generalsCountExperience;
/**
 * Great Generals, in `game` (base-great-general): points from battles won at war against the odds, for the winner's
 *  player (at `BattleFought`, where the sets' base-unit-action-attack has it, `battleFoughtOf`; before, a `Defeated`
 *  rule ahead of the sets' own), their own threshold, rising with each General born (`GENERAL_THRESHOLD`), and the
 *  General's aura (`GENERAL_AURA`). The odds are at the strengths a set's glue gives (`useBattleStrengths`), or else
 *  those `BattleFought` says the battle was fought at, where it says, or else the single roll's.
 */
const registerGenerals = (game, { BattleFought = (0, exports.battleFoughtOf)(), } = {}) => {
    (0, greatGenerals_1.registerGreatGenerals)(game, {
        prefix: 'great-people',
        BattleFought,
        // Asked at each battle, as a set's glue may be registered after the add-on.
        strengths: (attacker, defender, action) => (0, exports.battleStrengthsOf)(game)(attacker, defender, action),
        // The strengths `BattleFought` says a battle was fought at, unless a set's glue gave its own: the rounds' modifiers,
        //  which base-combat-rounds' resolver doesn't report.
        useFought: () => (0, exports.givenBattleStrengthsOf)(game) === null,
        points: numbers_1.GENERAL_POINTS,
        threshold: numbers_1.GENERAL_THRESHOLD,
        aura: numbers_1.GENERAL_AURA,
    });
};
exports.registerGenerals = registerGenerals;
/**
 * The tiles of `player`'s units whose aura `unit` may change by coming to, or going from, any of `tiles`: those within the
 *  aura's range of one (`GreatGeneralAuraRange`, in moves, as `auraOf` counts them), but for great people, who never have
 *  one. None where `unit` is no Great General, so it costs nothing to ask of every unit's move, nor where no rule gives
 *  it a range.
 */
const auraTiles = (unit, player, tiles, game = defaultGame_1.defaultGame) => {
    if (!(unit instanceof GreatGeneral_1.default)) {
        return [];
    }
    const range = game.rules
        .process(GreatGeneralAuraRange_1.default, unit)
        .find((answer) => typeof answer === 'number' && answer >= 0);
    if (range === undefined) {
        return [];
    }
    return [
        ...new Set(game.units
            .getByPlayer(player)
            .filter((other) => !(other instanceof GreatPerson_1.default) &&
            tiles.some((tile) => (0, greatGenerals_1.stepsBetween)(tile, other.tile()) <= range))
            .map((other) => other.tile())),
    ];
};
exports.auraTiles = auraTiles;
//# sourceMappingURL=generals.js.map