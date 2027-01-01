import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatGeneralAuraRange from '@civ-clone/base-great-general/Rules/GreatGeneralAuraRange';
import High from '@civ-clone/core-rule/Priorities/High';
import Land from '@civ-clone/base-unit-type-land/Land';
import { Plains } from './lib/setUp';
import Player from '@civ-clone/core-player/Player';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { auraTiles } from '../generals';
import { expect } from 'chai';
import { greatPeopleBorn } from '@civ-clone/core-great-person/GreatPeopleBorn';
import { register } from '../registerRules';
import { unitGreatGeneralAura } from '../registerAdditionalData';

class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

class Soldier extends Land {}

// A world of one of `player`'s soldiers on every tile, with one of `other`'s beside each, and a General of `player`'s.
const field = async () => {
  const game = new Game();

  register(game);

  const world = await new World(
      new PlainsGenerator(12, 12),
      game.rules,
      game.landMasses
    ).build(),
    [player, other] = [new Player(game.rules), new Player(game.rules)],
    place = <T extends Unit>(
      Type: new (...args: any[]) => T,
      owner: Player,
      tile: Tile
    ): T => {
      const unit = new Type(null, owner, tile, game.rules);

      game.units.register(unit);

      return unit;
    },
    soldiers = world
      .entries()
      .map((tile: Tile): Unit => place(Soldier, player, tile));

  world.entries().forEach((tile: Tile): Unit => place(Soldier, other, tile));

  const general = place(GreatGeneral, player, world.get(5, 5));

  game.extension(greatPeopleBorn).forPlayer(player).add('GreatGeneral');

  return {
    game,
    general,
    other,
    place,
    player,
    soldiers,
    world,
    auras: (): number[] =>
      soldiers.map((unit) => unitGreatGeneralAura(unit, game)),
  };
};

describe("great-people: the tiles a Great General's coming and going changes", (): void => {
  it('should have every tile whose units’ aura a move changes, and none out of reach of both its ends', async (): Promise<void> => {
    const { auras, game, general, player, soldiers, world } = await field();

    // A step, a step over the world's edge, and a journey (a railroad's, or a ship's) with nothing in common.
    (
      [
        [6, 5],
        [0, 0],
        [11, 11],
        [5, 6],
      ] as [number, number][]
    ).forEach(([x, y]): void => {
      const before = auras(),
        from = general.tile(),
        to = world.get(x, y);

      general.setTile(to);

      const after = auras(),
        tiles = auraTiles(general, player, [from, to], game),
        changed = soldiers
          .filter((unit, index) => before[index] !== after[index])
          .map((unit) => unit.tile()),
        reached = soldiers
          .filter((unit, index) => before[index] + after[index] > 0)
          .map((unit) => unit.tile());

      expect(changed).to.not.be.empty;
      expect(tiles).to.include.members(changed);
      expect(tiles).to.have.members(reached);
    });
  });

  it('should go by the range the rules give, and have none where they give none', async (): Promise<void> => {
    const { game, general, player } = await field(),
      count = (): number =>
        auraTiles(general, player, [general.tile()], game).length;
    let range: number | undefined = 1;

    expect(count()).to.equal(25);

    game.rules.register(
      new GreatGeneralAuraRange(
        new High(),
        new Effect((): number => range as number)
      )
    );

    expect(count()).to.equal(9);

    range = 0;

    expect(count()).to.equal(1);
  });

  it('should have only tiles with units of the player asked about that can have an aura, and none for any other unit', async (): Promise<void> => {
    const { game, general, other, place, player, soldiers } = await field(),
      here = [general.tile()];

    soldiers.forEach((unit) => game.units.unregister(unit));

    // Another great person, who never has an aura.
    place(GreatGeneral, player, general.tile());

    // None of his own side's to lead: the other side's soldiers are nothing to him, until he changes hands.
    expect(auraTiles(general, player, here, game)).to.eql([]);
    expect(auraTiles(general, other, here, game)).to.have.length(25);
    expect(auraTiles(soldiers[0], other, here, game)).to.eql([]);
  });
});
