import {
  canGainExperience,
  experienceDependencies,
  experienceOf,
  experienceToNextLevel,
  levelsTakenOf,
} from '@civ-clone/base-unit-experience/experience';
import {
  GreatGeneralGame,
  battleCounted,
  earnGreatGeneralPoints,
  mayBeBornWith,
} from '@civ-clone/base-great-general/greatGenerals';
import Criterion from '@civ-clone/core-rule/Criterion';
import ExperienceCause from '@civ-clone/base-unit-experience/ExperienceCause';
import ExperienceGained from '@civ-clone/base-unit-experience/Rules/ExperienceGained';
import GreatGeneralExperiencePoints from './GreatGeneralExperiencePoints';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { GrantAnswer } from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import GrantPromotion from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import High from '@civ-clone/core-rule/Priorities/High';
import JoinedGeneralExperience from './JoinedGeneralExperience';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionCause from '@civ-clone/core-unit-promotion/PromotionCause';
import Unit from '@civ-clone/core-unit/Unit';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { generalsFromExperience } from '@civ-clone/great-people/generals';

/** What the rules read of a game. */
export type GreatPeoplePromotionsGame = Pick<
  Game,
  'extension' | 'rules' | 'unitImprovements'
>;

/** Whether `source`, the grant's, is a kind of great person: one that has joined the city (`joinedGeneralRules`). */
const isKind = (source: unknown): source is typeof GreatPerson =>
  typeof source === 'function' &&
  (source === GreatPerson ||
    Object.prototype.isPrototypeOf.call(GreatPerson, source));

/**
 * A unit built in a city a Great General has joined starts with the experience it answers (`JoinedGeneralExperience`)
 *  instead of as a veteran: answered before Promotions' own rule for veterans from buildings. A unit that can't gain
 *  experience (one with no promotion class) is a veteran as without Promotions. By default it is enough for the unit's
 *  next level (base-unit-experience's `experienceToNextLevel`), so it can be promoted at once. A unit that was given
 *  experience or a promotion as it was built (by a Barracks, say) is given none: the General's is never added to it.
 */
export const joinedGeneralExperienceRules = (
  game: GreatPeoplePromotionsGame,
  { prefix = 'great-people-promotions' }: { prefix?: string } = {}
): (GrantPromotion | JoinedGeneralExperience)[] => [
  new GrantPromotion(
    `${prefix}:unit/grant-promotion/joined-general`,
    new High(),
    new Criterion(
      (
        unit: Unit,
        PromotionType: typeof Promotion,
        cause: PromotionCause,
        source: unknown
      ): boolean => cause === 'building' && isKind(source)
    ),
    new Criterion((unit: Unit): boolean =>
      canGainExperience(unit, experienceDependencies(game))
    ),
    new Effect(
      (
        unit: Unit,
        PromotionType: typeof Promotion,
        cause: PromotionCause,
        source: unknown
      ): GrantAnswer => {
        const dependencies = experienceDependencies(game);

        // Asked here, as the set's own grants (its Barracks) are made by rules whose effects run before this one's.
        if (
          experienceOf(unit, dependencies) > 0 ||
          levelsTakenOf(unit, dependencies) > 0 ||
          game.unitImprovements
            .getByUnit(unit)
            .some((improvement): boolean => improvement instanceof Promotion)
        ) {
          return { xp: 0 };
        }

        const [xp] = game.rules.process(
          JoinedGeneralExperience,
          unit,
          source as typeof GreatPerson
        );

        return { xp: xp ?? 0 };
      }
    )
  ),
  new JoinedGeneralExperience(
    `${prefix}:unit/joined-general-experience/next-level`,
    new Criterion(
      (unit: Unit, Kind: typeof GreatPerson): boolean =>
        Kind === GreatGeneral ||
        Object.prototype.isPrototypeOf.call(GreatGeneral, Kind)
    ),
    new Effect(
      (unit: Unit): number =>
        experienceToNextLevel(unit, experienceDependencies(game)) ?? 0
    )
  ),
];

/** Where Great General points come from with Promotions: experience gained in battle. */
export const EXPERIENCE = 'experience';

/** The share of a unit's experience from a battle that counts towards a Great General (`generalExperienceRules`). */
export const EXPERIENCE_SHARE = 0.12;

/**
 * Experience gained in a battle counts towards a Great General too, on top of the battle's own points: a unit's
 *  experience for a win that counted (base-great-general's `battleCounted`: at war, over a combat unit, not the
 *  barbarians') earns its player the first `GreatGeneralExperiencePoints` answer (`share` of it, without another), for
 *  the unit's tile, from `EXPERIENCE`. So a game with Promotions has its Generals sooner, from the same battles.
 */
export const generalExperienceRules = (
  game: GreatGeneralGame,
  {
    prefix = 'great-people-promotions',
    share = EXPERIENCE_SHARE,
  }: { prefix?: string; share?: number } = {}
): (ExperienceGained | GreatGeneralExperiencePoints)[] => [
  new GreatGeneralExperiencePoints(
    `${prefix}:great-general/experience-points/share`,
    new Effect((unit: Unit, amount: number): number => amount * share)
  ),
  new ExperienceGained(
    `${prefix}:unit/experience-gained/great-general-points`,
    new Criterion(
      (unit: Unit, amount: number, cause: ExperienceCause): boolean =>
        cause === 'battle' && battleCounted(unit)
    ),
    new Effect((unit: Unit, amount: number): void => {
      const points =
        game.rules
          .process(GreatGeneralExperiencePoints, unit, amount)
          .find(
            (value: unknown): value is number =>
              typeof value === 'number' && Number.isFinite(value) && value >= 0
          ) ?? 0;

      // Born with the unit only where it may be (a land unit on land), as for the battle's own points.
      earnGreatGeneralPoints(
        unit.player(),
        points,
        EXPERIENCE,
        unit.tile(),
        game,
        { here: mayBeBornWith(unit) }
      );
    })
  ),
];

/** The rules of a game with both Great people and Promotions, in `game`. */
export const register = (
  game: GreatPeoplePromotionsGame & GreatGeneralGame
): void => {
  game.rules.register(
    ...joinedGeneralExperienceRules(game),
    ...generalExperienceRules(game)
  );
  generalsFromExperience(game);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
