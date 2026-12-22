import { Academy } from '@civ-clone/base-great-improvement/Improvements';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Research } from '@civ-clone/base-city-yield-research/Research';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import TileBuilt from '@civ-clone/core-tile-improvement/Rules/Built';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import Yield from '@civ-clone/core-yield/Yield';
import { buildGreatImprovement } from '@civ-clone/base-great-improvement/greatImprovements';
import { expect } from 'chai';
import { register as registerAddOn } from '../../registerRules';
import setUp from './setUp';

/** What a set's glue is tested with for what a great improvement adds to the city working it. */
export type ImprovementYieldTestOptions = {
  /** The glue's `register`, and the set's rules for what a city's worked tiles yield it. */
  register: (game: Game) => void;
  workedTileRules: (game: Game) => Rule<any, any>[];
  /** The set's rules for what its buildings multiply, and its Library. */
  modifierRules: (game: Game) => Rule<any, any>[];
  Library: typeof CityImprovement;
};

// The city's research, in all.
const researchOf = (yields: Yield[]): number =>
  yields
    .filter((cityYield: Yield): boolean => cityYield instanceof Research)
    .reduce(
      (total: number, cityYield: Yield): number => total + cityYield.value(),
      0
    );

/**
 * Tests a set's glue makes an Academy on a tile a city works add its research to the city, which the city's Library
 *  multiplies as it does the rest.
 */
export const testImprovementYields = (
  name: string,
  {
    register,
    workedTileRules,
    modifierRules,
    Library,
  }: ImprovementYieldTestOptions
): void =>
  describe(`${name}: what a great improvement adds to its city`, (): void => {
    // What an Academy on a tile the city works adds to its research, with a Library there or not.
    const addedBy = async (library: boolean): Promise<number> => {
      const { city, game } = await setUp((game: Game): void => {
          game.rules.register(
            ...workedTileRules(game),
            ...modifierRules(game),
            // As the set's rules do, an improvement built is put on its tile.
            new TileBuilt(
              new Effect((tile: Tile, improvement: TileImprovement): void =>
                game.tileImprovements.register(improvement)
              )
            )
          );
          // The add-on's own, as a game with it and the set has: building one forgets the tile's yields.
          registerAddOn(game);
          register(game);
        }),
        tile = city.tile().getNeighbour('e');

      // A player of the game, whose yields are forgotten as the Academy is built.
      game.players.register(city.player());

      if (library) {
        game.cityImprovements.register(new Library(city, game.rules));
      }

      game.workedTiles.register(new WorkedTile(tile, city));

      const before = researchOf(city.yields());

      buildGreatImprovement(Academy, tile, city.player(), game);

      return researchOf(city.yields()) - before;
    };

    it("should have an Academy on a tile a city works add its research to the city's, multiplied by its Library", async (): Promise<void> => {
      const without = await addedBy(false),
        withLibrary = await addedBy(true);

      expect(without).to.equal(3);
      expect(withLibrary).to.be.greaterThan(without);
    });
  });

export default testImprovementYields;
