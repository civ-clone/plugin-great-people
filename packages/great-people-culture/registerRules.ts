import {
  greatWorkYieldOf,
  registerGreatWorks,
} from '@civ-clone/base-unit-action-great-person/greatWork';
import CreateGreatWorksWithGreatArtists, {
  CreateGreatWorksGame,
} from './CreateGreatWorksWithGreatArtists';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Culture from '@civ-clone/base-yield-culture/Culture';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { GREAT_WORK_CULTURE } from '@civ-clone/great-people/numbers';
import GreatWorkCreated from '@civ-clone/base-unit-action-great-person/Rules/GreatWorkCreated';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { GREAT_WORK_CREATED } from '@civ-clone/great-people/registerRules';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { greatWorksOffered } from '@civ-clone/great-people/greatWorks';

/** What the rules read of a game. */
export type GreatPeopleCultureGame = CreateGreatWorksGame &
  Pick<Game, 'cities' | 'classes' | 'engine' | 'extension' | 'strategies'>;

/**
 * The rules of a game with both Great people and Culture, in `game`: a Great Artist can make a Great Work in one of its
 *  player's cities (`CreateGreatWork`), as well as join it, adding `GREAT_WORK_CULTURE` culture there a turn for good;
 *  listeners are told; and computer players make one in a city that isn't unhappy, and join one that is, ahead of
 *  starting a golden age with the Artist.
 */
export const register = (game: GreatPeopleCultureGame): void => {
  const prefix = 'great-people-culture',
    strategy = new CreateGreatWorksWithGreatArtists(game);

  greatWorksOffered(game);
  registerGreatWorks(game, { prefix });

  game.rules.register(
    greatWorkYieldOf(Culture, GREAT_WORK_CULTURE, { prefix }),
    new GreatWorkCreated(
      `${prefix}:great-work/created/tell`,
      new Effect((unit: Unit, city: City): void => {
        game.engine.emit(GREAT_WORK_CREATED, unit.player(), city);
      })
    ),
    // Ahead of the great people's other strategies, which would have the Artist start a golden age.
    new PriorityRule(
      `${prefix}:strategy/priority/create-great-works`,
      new Criterion(
        (action: PlayerAction, candidate: Strategy): boolean =>
          candidate === strategy && action instanceof BeforeTurn
      ),
      new Effect((): Priority => new Priority(0))
    )
  );

  game.strategies.register(strategy);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
