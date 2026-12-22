"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.generalExperienceRules = exports.EXPERIENCE_SHARE = exports.EXPERIENCE = exports.joinedGeneralExperienceRules = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const greatGenerals_1 = require("@civ-clone/base-great-general/greatGenerals");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const ExperienceGained_1 = __importDefault(require("@civ-clone/base-unit-experience/Rules/ExperienceGained"));
const GreatGeneralExperiencePoints_1 = __importDefault(require("./GreatGeneralExperiencePoints"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GrantPromotion_1 = __importDefault(require("@civ-clone/core-unit-promotion/Rules/GrantPromotion"));
const GreatGeneral_1 = __importDefault(require("@civ-clone/core-great-person/GreatGeneral"));
const GreatPerson_1 = __importDefault(require("@civ-clone/core-great-person/GreatPerson"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const JoinedGeneralExperience_1 = __importDefault(require("./JoinedGeneralExperience"));
const Promotion_1 = __importDefault(require("@civ-clone/core-unit-promotion/Promotion"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const generals_1 = require("@civ-clone/great-people/generals");
/** Whether `source`, the grant's, is a kind of great person: one that has joined the city (`joinedGeneralRules`). */
const isKind = (source) => typeof source === 'function' &&
    (source === GreatPerson_1.default ||
        Object.prototype.isPrototypeOf.call(GreatPerson_1.default, source));
/**
 * A unit built in a city a Great General has joined starts with the experience it answers (`JoinedGeneralExperience`)
 *  instead of as a veteran: answered before Promotions' own rule for veterans from buildings. A unit that can't gain
 *  experience (one with no promotion class) is a veteran as without Promotions. By default it is enough for the unit's
 *  next level (base-unit-experience's `experienceToNextLevel`), so it can be promoted at once. A unit that was given
 *  experience or a promotion as it was built (by a Barracks, say) is given none: the General's is never added to it.
 */
const joinedGeneralExperienceRules = (game, { prefix = 'great-people-promotions' } = {}) => [
    new GrantPromotion_1.default(`${prefix}:unit/grant-promotion/joined-general`, new High_1.default(), new Criterion_1.default((unit, PromotionType, cause, source) => cause === 'building' && isKind(source)), new Criterion_1.default((unit) => (0, experience_1.canGainExperience)(unit, (0, experience_1.experienceDependencies)(game))), new Effect_1.default((unit, PromotionType, cause, source) => {
        const dependencies = (0, experience_1.experienceDependencies)(game);
        // Asked here, as the set's own grants (its Barracks) are made by rules whose effects run before this one's.
        if ((0, experience_1.experienceOf)(unit, dependencies) > 0 ||
            (0, experience_1.levelsTakenOf)(unit, dependencies) > 0 ||
            game.unitImprovements
                .getByUnit(unit)
                .some((improvement) => improvement instanceof Promotion_1.default)) {
            return { xp: 0 };
        }
        const [xp] = game.rules.process(JoinedGeneralExperience_1.default, unit, source);
        return { xp: xp !== null && xp !== void 0 ? xp : 0 };
    })),
    new JoinedGeneralExperience_1.default(`${prefix}:unit/joined-general-experience/next-level`, new Criterion_1.default((unit, Kind) => Kind === GreatGeneral_1.default ||
        Object.prototype.isPrototypeOf.call(GreatGeneral_1.default, Kind)), new Effect_1.default((unit) => { var _a; return (_a = (0, experience_1.experienceToNextLevel)(unit, (0, experience_1.experienceDependencies)(game))) !== null && _a !== void 0 ? _a : 0; })),
];
exports.joinedGeneralExperienceRules = joinedGeneralExperienceRules;
/** Where Great General points come from with Promotions: experience gained in battle. */
exports.EXPERIENCE = 'experience';
/** The share of a unit's experience from a battle that counts towards a Great General (`generalExperienceRules`). */
exports.EXPERIENCE_SHARE = 0.12;
/**
 * Experience gained in a battle counts towards a Great General too, on top of the battle's own points: a unit's
 *  experience for a win that counted (base-great-general's `battleCounted`: at war, over a combat unit, not the
 *  barbarians') earns its player the first `GreatGeneralExperiencePoints` answer (`share` of it, without another), for
 *  the unit's tile, from `EXPERIENCE`. So a game with Promotions has its Generals sooner, from the same battles.
 */
const generalExperienceRules = (game, { prefix = 'great-people-promotions', share = exports.EXPERIENCE_SHARE, } = {}) => [
    new GreatGeneralExperiencePoints_1.default(`${prefix}:great-general/experience-points/share`, new Effect_1.default((unit, amount) => amount * share)),
    new ExperienceGained_1.default(`${prefix}:unit/experience-gained/great-general-points`, new Criterion_1.default((unit, amount, cause) => cause === 'battle' && (0, greatGenerals_1.battleCounted)(unit)), new Effect_1.default((unit, amount) => {
        var _a;
        const points = (_a = game.rules
            .process(GreatGeneralExperiencePoints_1.default, unit, amount)
            .find((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0)) !== null && _a !== void 0 ? _a : 0;
        // Born with the unit only where it may be (a land unit on land), as for the battle's own points.
        (0, greatGenerals_1.earnGreatGeneralPoints)(unit.player(), points, exports.EXPERIENCE, unit.tile(), game, { here: (0, greatGenerals_1.mayBeBornWith)(unit) });
    })),
];
exports.generalExperienceRules = generalExperienceRules;
/** The rules of a game with both Great people and Promotions, in `game`. */
const register = (game) => {
    game.rules.register(...(0, exports.joinedGeneralExperienceRules)(game), ...(0, exports.generalExperienceRules)(game));
    (0, generals_1.generalsFromExperience)(game);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map