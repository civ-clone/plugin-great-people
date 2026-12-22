"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EngineerSpecialist = void 0;
const Specialist_1 = __importDefault(require("@civ-clone/core-city/Specialist"));
/**
 * A citizen who works no tile and makes shields: the Great Engineer's specialist (§9), offered after a set's own
 *  specialists. Its class name is unique among the specialists a game can have (`EngineerSpecialist`, not `Engineer`,
 *  which Civilization II's unit is called).
 */
class EngineerSpecialist extends Specialist_1.default {
}
exports.EngineerSpecialist = EngineerSpecialist;
exports.default = EngineerSpecialist;
//# sourceMappingURL=EngineerSpecialist.js.map