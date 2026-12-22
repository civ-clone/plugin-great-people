import {
  buildGreatImprovement,
  ownerOf,
} from '@civ-clone/base-great-improvement/greatImprovements';
import setUp, { Plains } from './lib/setUp';
import { Citadel } from '@civ-clone/base-great-improvement/Improvements';
import CitadelEffect from '@civ-clone/base-great-improvement/Rules/CitadelEffect';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileBuilt from '@civ-clone/core-tile-improvement/Rules/Built';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { register } from '../registerRules';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class Testers extends Civilization {}

// As a set's rules do, an improvement built is put on its tile.
const withBuilt = (game: Game): void => {
  game.rules.register(
    new TileBuilt(
      new Effect((tile: Tile, improvement: TileImprovement): void =>
        game.tileImprovements.register(improvement)
      )
    )
  );
  register(game);
};

// As a game is saved and loaded: its classes registered, and the plugins it is played with named.
const ready = (game: Game): Game => {
  registerClasses(game);
  game.classes.register(Plains, Testers);
  game.engine.registerPlugins({ '@civ-clone/great-people': 'test' });

  return game;
};

describe('great-people: a Citadel saved and loaded', (): void => {
  it('should be loaded with its owner, and do its work at their turn start after the load', async (): Promise<void> => {
    const { city, game, player } = await setUp(withBuilt);

    player.setCivilization(new Testers());
    game.players.register(player);

    buildGreatImprovement(Citadel, city.tile().getNeighbour('e'), player, game);

    const file = save(ready(game), { name: 'test', createdAt: 0 }),
      // As a game is loaded: into one the add-on's rules were registered with.
      loaded = new Game();

    withBuilt(loaded);
    hydrate(file, ready(loaded));

    const [citadel] = loaded.tileImprovements
        .entries()
        .filter((improvement) => improvement instanceof Citadel),
      owner = ownerOf(citadel, loaded)!,
      enemy = new Player(loaded.rules),
      affected: [Unit, TileImprovement, Player][] = [];

    expect(citadel).to.be.instanceOf(Citadel);
    expect(loaded.players.entries()).to.include(owner);

    enemy.setCivilization(new Testers());
    loaded.players.register(enemy);
    loaded.interactions.register(
      new Contact(owner, enemy, loaded.rules, loaded.turn)
    );
    loaded.rules.register(
      new CitadelEffect(
        new Effect((unit: Unit, each: TileImprovement, by: Player): void => {
          affected.push([unit, each, by]);
        })
      )
    );

    const unit = new Unit(
      null,
      enemy,
      citadel.tile().getNeighbour('e'),
      loaded.rules
    );

    loaded.units.register(unit);
    loaded.rules.process(TurnStart, owner);

    expect(affected).to.have.length(1);
    expect(affected[0][0]).to.equal(unit);
    expect(affected[0][1]).to.equal(citadel);
    expect(affected[0][2]).to.equal(owner);
  });
});
