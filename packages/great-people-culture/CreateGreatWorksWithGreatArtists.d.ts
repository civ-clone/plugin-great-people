import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** What the strategy reads of a game. */
export type CreateGreatWorksGame = Pick<Game, 'rules' | 'units'>;
/**
 * Whether `city` is in civil disorder (the set's `CivilDisorder`), or its unhappy citizens outweigh its happy and
 *  content ones as the golden age meter weighs them (the set's `GoldenAgeMeterPoints`): such a city is better off with
 *  a Great Artist joined, for its luxuries, than with a Great Work.
 */
export declare const isUnhappy: (city: City, game: Pick<Game, "rules">) => boolean;
/**
 * A computer player's Great Artist in one of its cities makes a Great Work there at the start of its turn, or joins the
 *  city where it is in disorder or unhappy (`isUnhappy`), rather than starting a golden age: with Culture,
 *  a Great Work lasts. It acts ahead of the great people's other strategies, which a priority rule sees to.
 */
export declare class CreateGreatWorksWithGreatArtists extends Strategy {
    private _game;
    constructor(game: CreateGreatWorksGame);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
}
export default CreateGreatWorksWithGreatArtists;
