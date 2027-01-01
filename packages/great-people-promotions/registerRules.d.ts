import { GreatGeneralGame } from '@civ-clone/base-great-general/greatGenerals';
import ExperienceGained from '@civ-clone/base-unit-experience/Rules/ExperienceGained';
import GreatGeneralExperiencePoints from './GreatGeneralExperiencePoints';
import Game from '@civ-clone/core-game/Game';
import GrantPromotion from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import JoinedGeneralExperience from './JoinedGeneralExperience';
/** What the rules read of a game. */
export type GreatPeoplePromotionsGame = Pick<
  Game,
  'extension' | 'rules' | 'unitImprovements'
>;
/**
 * A unit built in a city a Great General has joined starts with the experience it answers (`JoinedGeneralExperience`)
 *  instead of as a veteran: answered before Promotions' own rule for veterans from buildings. A unit that can't gain
 *  experience (one with no promotion class) is a veteran as without Promotions. By default it is enough for the unit's
 *  next level (base-unit-experience's `experienceToNextLevel`), so it can be promoted at once. A unit that was given
 *  experience or a promotion as it was built (by a Barracks, say) is given none: the General's is never added to it.
 */
export declare const joinedGeneralExperienceRules: (
  game: GreatPeoplePromotionsGame,
  {
    prefix,
  }?: {
    prefix?: string;
  }
) => (GrantPromotion | JoinedGeneralExperience)[];
/** Where Great General points come from with Promotions: experience gained in battle. */
export declare const EXPERIENCE = 'experience';
/** The share of a unit's experience from a battle that counts towards a Great General (`generalExperienceRules`). */
export declare const EXPERIENCE_SHARE = 0.12;
/**
 * Experience gained in a battle counts towards a Great General too, on top of the battle's own points: a unit's
 *  experience for a win that counted (base-great-general's `battleCounted`: at war, over a combat unit, not the
 *  barbarians') earns its player the first `GreatGeneralExperiencePoints` answer (`share` of it, without another), for
 *  the unit's tile, from `EXPERIENCE`. So a game with Promotions has its Generals sooner, from the same battles.
 */
export declare const generalExperienceRules: (
  game: GreatGeneralGame,
  {
    prefix,
    share,
  }?: {
    prefix?: string;
    share?: number;
  }
) => (ExperienceGained | GreatGeneralExperiencePoints)[];
/** The rules of a game with both Great people and Promotions, in `game`. */
export declare const register: (
  game: GreatPeoplePromotionsGame & GreatGeneralGame
) => void;
export default register;
