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
exports.multipliersOf = exports.MULTIPLIERS = exports.losesNothingOf = exports.register = exports.vetoRules = exports.canImproveOf = exports.GREAT_IMPROVEMENT_BUILT = exports.GREAT_PERSON_JOINED = exports.GREAT_PERSON_TRADED = exports.GREAT_PERSON_HURRIED = exports.GOLDEN_AGE_ENDED = exports.GREAT_WORK_CREATED = exports.GOLDEN_AGE_STARTED = exports.GREAT_PERSON_BORN = void 0;
const GreatImprovementBuilt_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatImprovementBuilt"));
const GreatPersonJoined_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoined"));
const Veteran_1 = __importDefault(require("@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran"));
const greatImprovements_1 = require("@civ-clone/base-great-improvement/greatImprovements");
const workerCriteria = __importStar(require("@civ-clone/base-unit-action-rules/lib/criteria/worker"));
const join_1 = require("@civ-clone/base-unit-action-great-person/join");
const improve_1 = require("@civ-clone/base-unit-action-great-person/improve");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const GoldenAgeEnded_1 = __importDefault(require("@civ-clone/base-golden-age/Rules/GoldenAgeEnded"));
const GoldenAgeStarted_1 = __importDefault(require("@civ-clone/base-golden-age/Rules/GoldenAgeStarted"));
const GreatPersonBorn_1 = __importDefault(require("@civ-clone/core-great-person/Rules/GreatPersonBorn"));
const EngineerSpecialist_1 = __importDefault(require("./EngineerSpecialist"));
const Farmland_1 = __importDefault(require("@civ-clone/base-tile-improvement-farmland/Farmland"));
const GreatPersonHurried_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurried"));
const GreatPersonTraded_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonTraded"));
const Irrigation_1 = __importDefault(require("@civ-clone/base-tile-improvement-irrigation/Irrigation"));
const Mine_1 = __importDefault(require("@civ-clone/base-tile-improvement-mine/Mine"));
const Trade_1 = __importDefault(require("@civ-clone/base-terrain-yield-trade/Trade"));
const Transferred_1 = __importDefault(require("@civ-clone/core-unit/Rules/Transferred"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const goldenAge_1 = require("@civ-clone/base-unit-action-great-person/goldenAge");
const hurry_1 = require("@civ-clone/base-unit-action-great-person/hurry");
const trade_1 = require("@civ-clone/base-unit-action-great-person/trade");
const generals_1 = require("./generals");
const names_1 = require("./names");
const unitRules_1 = require("@civ-clone/base-unit-action-great-person/unitRules");
const goldenAge_2 = require("@civ-clone/base-golden-age/goldenAge");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const register_1 = require("@civ-clone/base-strategy-great-person/register");
const research_1 = require("@civ-clone/base-unit-action-great-person/research");
/** Told to the engine's listeners when a great person is born: the great person, and the city it was born in. */
exports.GREAT_PERSON_BORN = 'great-people:born';
/**
 * Told to the engine's listeners when a golden age starts, or one on is lengthened: the player, its cause, the turns
 *  it adds and whether it lengthened one.
 */
exports.GOLDEN_AGE_STARTED = 'great-people:golden-age-started';
/**
 * Told to the engine's listeners when a great work is made (with Culture, `@civ-clone/great-people-culture`): its player
 *  and the city. Not the great person, used up by then.
 */
exports.GREAT_WORK_CREATED = 'great-people:great-work-created';
/** Told to the engine's listeners when a player's golden age ends: the player. */
exports.GOLDEN_AGE_ENDED = 'great-people:golden-age-ended';
/**
 * Told to the engine's listeners when a great person hurries a build: its player, the city and the shields. Not the
 *  great person, which is used up by then.
 */
exports.GREAT_PERSON_HURRIED = 'great-people:hurried';
/**
 * Told to the engine's listeners when a great person's trade mission brings gold: its player, the rival's city and
 *  the gold. Not the great person, which is used up by then.
 */
exports.GREAT_PERSON_TRADED = 'great-people:traded';
/**
 * Told to the engine's listeners when a great person joins a city for good: its player, the city and the great
 *  person's kind. Not the great person, which is used up by then.
 */
exports.GREAT_PERSON_JOINED = 'great-people:joined';
/**
 * Told to the engine's listeners when a great person builds a great improvement: its player, the tile and the
 *  improvement. Not the great person, which is used up by then.
 */
exports.GREAT_IMPROVEMENT_BUILT = 'great-people:improvement-built';
/**
 * base-unit-action-rules' `CanImprove`, from the copy the sets use (`criteria`, its worker criteria, which give it
 *  from the release that has it), or `null` from one before: a module every release has, so nothing is imported that
 *  an older one lacks.
 */
const canImproveOf = (criteria = workerCriteria) => {
    const CanImprove = criteria['CanImprove'];
    return typeof CanImprove === 'function' ? CanImprove : null;
};
exports.canImproveOf = canImproveOf;
/**
 * The rules that keep workers from being offered what a great improvement took the place of on its tile
 *  (base-great-improvement's `greatImprovementVetoes`), of the `CanImprove` type `criteria` give (`canImproveOf`):
 *  none where they give none.
 */
const vetoRules = (game, criteria = workerCriteria) => {
    const CanImprove = (0, exports.canImproveOf)(criteria);
    return CanImprove === null
        ? []
        : (0, greatImprovements_1.greatImprovementVetoes)(CanImprove, game, { prefix: 'great-people' });
};
exports.vetoRules = vetoRules;
/**
 * The tickable Great people add-on, in `game`: each city's points banked once a turn and its great people born
 *  (`core-great-person`); golden ages, from great people and from the happiness meter (`base-golden-age`); what a great
 *  person is as a unit, the Great Scientist's research and the order to start a golden age
 *  (`base-unit-action-great-person`), the Great Engineer's hurrying and the Great Merchant's trade missions, which
 *  computer players use (`base-strategy-great-person`), with each city's trade over its last 8 turns recorded for the
 *  missions. A great person other than the General can join a city for good, and a General joining makes the city's
 *  new units veterans (`joinRules`); each can build its kind's great tile improvement at once (`improveRules`,
 *  base-great-improvement), the General a Citadel, and workers aren't offered what it took the place of on its tile
 *  where the sets have base-unit-action-rules' `CanImprove` (`canImproveOf`; before, what they build there is taken
 *  off again); computer players build with a great person that has nothing better to do where that takes no farming
 *  or mining away (`losesNothingOf`), and have it join a city otherwise. Each great person is
 *  given a real person's name when born (`nameGreatPerson`), which it keeps when it changes hands
 *  (`keepGreatPersonName`). The engine's listeners are told of each birth
 *  (`GREAT_PERSON_BORN`), of golden ages starting and ending, of each build hurried and trade mission's gold, and of
 *  each joining and great improvement built.
 *
 * Great Generals come from battles won at war, against the odds most (`registerGenerals`, base-great-general), with
 *  their own threshold, and give the units near them an aura; computer players keep theirs with their largest stack,
 *  build Citadels near the border with them, or join a city with no war.
 *
 * Great people can't be bribed and are never given a home city where the sets' releases have
 *  base-unit-action-bribe-unit's `Unbribable` and base-unit-action-rules' `NoHomeCity` (`greatPersonTraitsOf`); before,
 *  they can be bribed (at a price of 0, as they cost nothing to build) and given a home city.
 *
 * What earns points, what a great person who has joined adds and what each great improvement yields and does (the
 *  Citadel's effect), how many a great person takes, which kind is born, how long a golden age lasts, what it adds and
 *  what fills the meter are each set's glue's (`great-people-civ1`, `great-people-civ2`), which a game with this add-on
 *  and that set has too.
 */
const register = (game) => {
    (0, greatPeople_1.registerGreatPeople)(game, {
        prefix: 'great-people',
        history: { yield: Trade_1.default },
    });
    game.classes.register(EngineerSpecialist_1.default);
    (0, goldenAge_2.registerGoldenAges)(game, { prefix: 'great-people' });
    (0, greatImprovements_1.registerGreatImprovements)(game, { prefix: 'great-people' });
    game.rules.register(...(0, exports.vetoRules)(game));
    (0, generals_1.registerGenerals)(game);
    game.rules.register(...(0, unitRules_1.greatPersonUnitRules)({
        prefix: 'great-people',
        traits: (0, generals_1.greatPersonTraitsOf)(),
    }), ...(0, research_1.researchRules)(game, { prefix: 'great-people' }), ...(0, goldenAge_1.goldenAgeRules)(game, { prefix: 'great-people' }), ...(0, hurry_1.hurryRules)(game, { prefix: 'great-people' }), ...(0, trade_1.tradeMissionRules)(game, { prefix: 'great-people' }), ...(0, join_1.joinRules)(game, { prefix: 'great-people' }), ...(0, join_1.joinedYieldRules)(game, { prefix: 'great-people' }), ...(0, join_1.joinedGeneralRules)(game, { prefix: 'great-people', Veteran: Veteran_1.default }), ...(0, improve_1.improveRules)(game, { prefix: 'great-people' }), ...(0, greatImprovements_1.citadelRules)(game, { prefix: 'great-people' }), new GreatPersonJoined_1.default('great-people:great-person/joined/tell', new Effect_1.default((unit, city) => {
        game.engine.emit(exports.GREAT_PERSON_JOINED, unit.player(), city, unit.constructor);
    })), new GreatImprovementBuilt_1.default('great-people:great-person/improvement-built/tell', new Effect_1.default((unit, improvement) => {
        game.engine.emit(exports.GREAT_IMPROVEMENT_BUILT, unit.player(), improvement.tile(), improvement);
    })), new GreatPersonHurried_1.default('great-people:great-person/hurried/tell', new Effect_1.default((unit, city, shields) => {
        game.engine.emit(exports.GREAT_PERSON_HURRIED, unit.player(), city, shields);
    })), new GreatPersonTraded_1.default('great-people:great-person/traded/tell', new Effect_1.default((unit, city, gold) => {
        game.engine.emit(exports.GREAT_PERSON_TRADED, unit.player(), city, gold);
    })), new GreatPersonBorn_1.default('great-people:great-person/born/name', new High_1.default(), new Effect_1.default((greatPerson) => (0, names_1.nameGreatPerson)(greatPerson, game))), new Transferred_1.default('great-people:great-person/transferred/name', 
    // Before the sets' own rules, which tell the engine's listeners of the transfer.
    new High_1.default(), new Effect_1.default((unit, _to, _from, previousName) => (0, names_1.keepGreatPersonName)(unit, previousName))), new GreatPersonBorn_1.default('great-people:great-person/born/tell', new Effect_1.default((greatPerson, city) => {
        game.engine.emit(exports.GREAT_PERSON_BORN, greatPerson, city);
    })), new GoldenAgeStarted_1.default('great-people:golden-age/started/tell', new Effect_1.default((player, cause, turns, extended) => {
        game.engine.emit(exports.GOLDEN_AGE_STARTED, player, cause, turns, extended);
    })), new GoldenAgeEnded_1.default('great-people:golden-age/ended/tell', new Effect_1.default((player) => {
        game.engine.emit(exports.GOLDEN_AGE_ENDED, player);
    })));
    (0, register_1.registerGreatPersonStrategies)(game, {
        hurry: true,
        trade: true,
        engineer: EngineerSpecialist_1.default,
        settle: 'choose',
        multipliers: (0, exports.multipliersOf)(game),
        losesNothing: (0, exports.losesNothingOf)(game),
        generals: true,
    });
};
exports.register = register;
/**
 * Whether a great improvement on a tile takes nothing away, for computer players: whether it has no Irrigation,
 *  Farmland or Mine, which a great improvement takes the place of (base-great-improvement). Roads and the like stay.
 */
const losesNothingOf = (game) => (tile) => !game.tileImprovements
    .getByTile(tile)
    .some((improvement) => improvement instanceof Irrigation_1.default ||
    improvement instanceof Farmland_1.default ||
    improvement instanceof Mine_1.default);
exports.losesNothingOf = losesNothingOf;
/**
 * The buildings that multiply what a great person of each kind adds to a city, by class name, as both sets name them:
 *  research, shields, gold, and luxuries.
 */
exports.MULTIPLIERS = {
    GreatScientist: ['Library', 'University', 'ResearchLab'],
    GreatEngineer: [
        'Factory',
        'PowerPlant',
        'HydroPlant',
        'NuclearPlant',
        'SolarPlant',
        'ManufacturingPlant',
    ],
    GreatMerchant: ['Marketplace', 'Bank', 'StockExchange'],
    GreatArtist: ['Marketplace', 'Bank', 'StockExchange'],
};
/** How many of `city`'s buildings multiply what a great person of `Kind` adds (`MULTIPLIERS`), for computer players. */
const multipliersOf = (game) => (city, Kind) => game.cityImprovements
    .getByCity(city)
    .filter((improvement) => { var _a; return ((_a = exports.MULTIPLIERS[Kind.name]) !== null && _a !== void 0 ? _a : []).includes(improvement.constructor.name); }).length;
exports.multipliersOf = multipliersOf;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map