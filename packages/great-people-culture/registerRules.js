"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const greatWork_1 = require("@civ-clone/base-unit-action-great-person/greatWork");
const CreateGreatWorksWithGreatArtists_1 = __importDefault(require("./CreateGreatWorksWithGreatArtists"));
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Culture_1 = __importDefault(require("@civ-clone/base-yield-culture/Culture"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const numbers_1 = require("@civ-clone/great-people/numbers");
const GreatWorkCreated_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatWorkCreated"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const registerRules_1 = require("@civ-clone/great-people/registerRules");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const greatWorks_1 = require("@civ-clone/great-people/greatWorks");
/**
 * The rules of a game with both Great people and Culture, in `game`: a Great Artist can make a Great Work in one of its
 *  player's cities (`CreateGreatWork`), as well as join it, adding `GREAT_WORK_CULTURE` culture there a turn for good;
 *  listeners are told; and computer players make one in a city that isn't unhappy, and join one that is, ahead of
 *  starting a golden age with the Artist.
 */
const register = (game) => {
    const prefix = 'great-people-culture', strategy = new CreateGreatWorksWithGreatArtists_1.default(game);
    (0, greatWorks_1.greatWorksOffered)(game);
    (0, greatWork_1.registerGreatWorks)(game, { prefix });
    game.rules.register((0, greatWork_1.greatWorkYieldOf)(Culture_1.default, numbers_1.GREAT_WORK_CULTURE, { prefix }), new GreatWorkCreated_1.default(`${prefix}:great-work/created/tell`, new Effect_1.default((unit, city) => {
        game.engine.emit(registerRules_1.GREAT_WORK_CREATED, unit.player(), city);
    })), 
    // Ahead of the great people's other strategies, which would have the Artist start a golden age.
    new Priority_2.default(`${prefix}:strategy/priority/create-great-works`, new Criterion_1.default((action, candidate) => candidate === strategy && action instanceof BeforeTurn_1.default), new Effect_1.default(() => new Priority_1.default(0))));
    game.strategies.register(strategy);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map