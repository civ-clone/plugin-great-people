"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tradeMissionGold = void 0;
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GreatPersonTradeMission_1 = __importDefault(require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonTradeMission"));
const numbers_1 = require("./numbers");
const trade_1 = require("@civ-clone/base-unit-action-great-person/trade");
/**
 * What a Great Merchant's trade mission brings (§6): `base` gold, and `multiplier` times what the rival city made of
 *  the yield its history records (its trade) over its recorded turns (`tradeMissionHistory`), by default 50 and 4
 *  times its trade over its last 8 turns (`TRADE_MISSION`).
 */
const tradeMissionGold = (game, { prefix = 'great-people', base = numbers_1.TRADE_MISSION.base, multiplier = numbers_1.TRADE_MISSION.multiplier, } = {}) => [
    new GreatPersonTradeMission_1.default(`${prefix}:great-person/trade-mission/gold`, new Effect_1.default((unit, city) => base + multiplier * (0, trade_1.tradeMissionHistory)(city, game))),
];
exports.tradeMissionGold = tradeMissionGold;
//# sourceMappingURL=trade.js.map