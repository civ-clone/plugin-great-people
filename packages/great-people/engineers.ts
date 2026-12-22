import AvailableSpecialistRegistry from '@civ-clone/core-city/AvailableSpecialistRegistry';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import EngineerSpecialist from './EngineerSpecialist';
import Game from '@civ-clone/core-game/Game';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';

/**
 * Offers the Engineer specialist in `availableSpecialistRegistry`, after every other kind there, so a citizen taken
 *  off a tile still becomes the set's first kind (an Entertainer) and cycling a specialist reaches it last. Moved to
 *  the end if it's there already, so registering twice, or after a set's own, leaves it last.
 */
export const offerEngineers = (
  availableSpecialistRegistry: AvailableSpecialistRegistry
): void => {
  if (availableSpecialistRegistry.includes(EngineerSpecialist)) {
    availableSpecialistRegistry.unregister(EngineerSpecialist);
  }

  availableSpecialistRegistry.register(EngineerSpecialist);
};

/** Options for `engineerRules`. */
export interface EngineerRuleOptions {
  /** The rules' ids start `<prefix>:`. */
  prefix: string;
  /** The shields each Engineer makes: 2 without, as each of Civilization's specialists makes 2 of its yield. */
  shields?: number;
  /** The yield they are made as: base-terrain-yield-production's `Production` without. */
  production?: typeof Yield;
}

/**
 * A city's Engineers' shields, as one of its yields before any modifier (`YieldRule`), so a Factory's share counts
 *  them as it counts a tile's.
 */
export const engineerRules = (
  game: Pick<Game, 'specialists'>,
  { prefix, shields = 2, production = Production }: EngineerRuleOptions
): YieldRule[] => {
  const engineersOf = (city: City): Specialist[] =>
    game.specialists
      .getByCity(city)
      .filter(
        (specialist: Specialist): boolean =>
          specialist instanceof EngineerSpecialist
      );

  return [
    new YieldRule(
      `${prefix}:city/yield/specialist/EngineerSpecialist`,
      new Criterion((city: City): boolean => engineersOf(city).length > 0),
      new Effect(
        (city: City): Yield =>
          new production(
            engineersOf(city).length * shields,
            'EngineerSpecialist'
          )
      )
    ),
  ];
};
