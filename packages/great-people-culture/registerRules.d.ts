import { CreateGreatWorksGame } from './CreateGreatWorksWithGreatArtists';
import Game from '@civ-clone/core-game/Game';
/** What the rules read of a game. */
export type GreatPeopleCultureGame = CreateGreatWorksGame &
  Pick<Game, 'cities' | 'classes' | 'engine' | 'extension' | 'strategies'>;
/**
 * The rules of a game with both Great people and Culture, in `game`: a Great Artist can make a Great Work in one of its
 *  player's cities (`CreateGreatWork`), as well as join it, adding `GREAT_WORK_CULTURE` culture there a turn for good;
 *  listeners are told; and computer players make one in a city that isn't unhappy, and join one that is, ahead of
 *  starting a golden age with the Artist.
 */
export declare const register: (game: GreatPeopleCultureGame) => void;
export default register;
