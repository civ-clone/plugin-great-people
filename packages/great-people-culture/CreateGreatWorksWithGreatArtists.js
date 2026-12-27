"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateGreatWorksWithGreatArtists = exports.isUnhappy = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const CivilDisorder_1 = __importDefault(require("@civ-clone/core-city-happiness/Rules/CivilDisorder"));
const CreateGreatWork_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/CreateGreatWork"));
const GoldenAgeMeterPoints_1 = __importDefault(require("@civ-clone/base-golden-age/Rules/GoldenAgeMeterPoints"));
const GreatArtist_1 = __importDefault(require("@civ-clone/core-great-person/GreatArtist"));
const JoinAsGreatPerson_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/JoinAsGreatPerson"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
/**
 * Whether `city` is in civil disorder (the set's `CivilDisorder`), or its unhappy citizens outweigh its happy and
 *  content ones as the golden age meter weighs them (the set's `GoldenAgeMeterPoints`): such a city is better off with
 *  a Great Artist joined, for its luxuries, than with a Great Work.
 */
const isUnhappy = (city, game) => {
    const yields = city.yields();
    return (game.rules
        .process(CivilDisorder_1.default, city, yields)
        .some((disorder) => disorder === true) ||
        game.rules
            .process(GoldenAgeMeterPoints_1.default, city, yields)
            .filter((points) => typeof points === 'number' && Number.isFinite(points))
            .reduce((total, points) => total + points, 0) < 0);
};
exports.isUnhappy = isUnhappy;
const offered = (unit, Type) => {
    var _a;
    return (_a = unit
        .actions(unit.tile())
        .find((action) => action instanceof Type)) !== null && _a !== void 0 ? _a : null;
};
/**
 * A computer player's Great Artist in one of its cities makes a Great Work there at the start of its turn, or joins the
 *  city where it is in disorder or unhappy (`isUnhappy`), rather than starting a golden age: with Culture,
 *  a Great Work lasts. It acts ahead of the great people's other strategies, which a priority rule sees to.
 */
class CreateGreatWorksWithGreatArtists extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return action instanceof BeforeTurn_1.default;
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        let acted = false;
        this._game.units
            .getByPlayer(action.player())
            .filter((unit) => !unit.destroyed() && unit instanceof GreatArtist_1.default)
            .forEach((unit) => {
            const work = offered(unit, CreateGreatWork_1.default);
            if (work === null) {
                return;
            }
            const join = (0, exports.isUnhappy)(work.city(), this._game)
                ? offered(unit, JoinAsGreatPerson_1.default)
                : null;
            unit.action(join !== null && join !== void 0 ? join : work);
            acted = true;
        });
        return acted;
    }
}
exports.CreateGreatWorksWithGreatArtists = CreateGreatWorksWithGreatArtists;
exports.default = CreateGreatWorksWithGreatArtists;
//# sourceMappingURL=CreateGreatWorksWithGreatArtists.js.map