import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityYield from '@civ-clone/core-city/Rules/YieldModifier';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Specialist from '@civ-clone/core-city/Specialist';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';

export class Plains extends Land {}

class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

/**
 * A game with one city of one player, of `size`, whose tiles give it `shields` and `trade`, as a set's own yield
 *  rules would, registered ahead of whatever `setRules` registers. A modifier after them doubles its trade, as a set's
 *  buildings do.
 */
export const setUp = async (
  setRules: (game: Game) => void,
  { size = 1, shields = 2, trade = 1 } = {}
) => {
  const game = new Game();

  game.rules.register(
    new YieldRule(
      new Effect((): Yield[] => [new Production(shields), new Trade(trade)])
    ),
    new CityYield(
      new Effect((city: City, yields: Yield[]): Yield[] =>
        yields
          .filter((cityYield) => cityYield instanceof Trade)
          .map((cityYield) => new Trade(cityYield.value()))
      )
    )
  );
  setRules(game);

  const world = await new World(
      new PlainsGenerator(4, 4),
      game.rules,
      game.landMasses
    ).build(),
    player = new Player(game.rules),
    city = new City(
      player,
      world.get(1, 1),
      'City',
      game.rules,
      game.workedTiles
    ),
    growth = new CityGrowth(city, game.rules),
    specialise = (...Types: (typeof Specialist)[]): void =>
      game.specialists.register(...Types.map((Type) => new Type(city)));

  game.cities.register(city);
  game.cityGrowth.register(growth);

  for (let i = 1; i < size; i++) {
    growth.grow();
  }

  return { city, game, player, specialise };
};

export default setUp;
