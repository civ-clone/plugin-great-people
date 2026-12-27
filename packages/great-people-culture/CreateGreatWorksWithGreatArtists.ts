import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import CreateGreatWork from '@civ-clone/base-unit-action-great-person/CreateGreatWork';
import Game from '@civ-clone/core-game/Game';
import GoldenAgeMeterPoints from '@civ-clone/base-golden-age/Rules/GoldenAgeMeterPoints';
import GreatArtist from '@civ-clone/core-great-person/GreatArtist';
import JoinAsGreatPerson from '@civ-clone/base-unit-action-great-person/JoinAsGreatPerson';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';

/** What the strategy reads of a game. */
export type CreateGreatWorksGame = Pick<Game, 'rules' | 'units'>;

/**
 * Whether `city` is in civil disorder (the set's `CivilDisorder`), or its unhappy citizens outweigh its happy and
 *  content ones as the golden age meter weighs them (the set's `GoldenAgeMeterPoints`): such a city is better off with
 *  a Great Artist joined, for its luxuries, than with a Great Work.
 */
export const isUnhappy = (city: City, game: Pick<Game, 'rules'>): boolean => {
  const yields = city.yields();

  return (
    game.rules
      .process(CivilDisorder, city, yields)
      .some((disorder: unknown): boolean => disorder === true) ||
    game.rules
      .process(GoldenAgeMeterPoints, city, yields)
      .filter(
        (points: unknown): points is number =>
          typeof points === 'number' && Number.isFinite(points)
      )
      .reduce((total: number, points: number): number => total + points, 0) < 0
  );
};

const offered = <T>(unit: Unit, Type: new (...args: any[]) => T): T | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof Type) as T | undefined) ??
  null;

/**
 * A computer player's Great Artist in one of its cities makes a Great Work there at the start of its turn, or joins the
 *  city where it is in disorder or unhappy (`isUnhappy`), rather than starting a golden age: with Culture,
 *  a Great Work lasts. It acts ahead of the great people's other strategies, which a priority rule sees to.
 */
export class CreateGreatWorksWithGreatArtists extends Strategy {
  private _game: CreateGreatWorksGame;

  constructor(game: CreateGreatWorksGame) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return action instanceof BeforeTurn;
  }

  attempt(action: PlayerAction): boolean {
    if (!this.handles(action)) {
      return false;
    }

    let acted = false;

    this._game.units
      .getByPlayer(action.player() as Player)
      .filter(
        (unit: Unit): boolean =>
          !unit.destroyed() && unit instanceof GreatArtist
      )
      .forEach((unit: Unit): void => {
        const work = offered(unit, CreateGreatWork);

        if (work === null) {
          return;
        }

        const join = isUnhappy(work.city(), this._game)
          ? offered(unit, JoinAsGreatPerson)
          : null;

        unit.action(join ?? work);
        acted = true;
      });

    return acted;
  }
}

export default CreateGreatWorksWithGreatArtists;
