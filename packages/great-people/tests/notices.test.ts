import {
  GREAT_PERSON_HURRIED,
  GREAT_PERSON_TRADED,
  register,
} from '../registerRules';
import City from '@civ-clone/core-city/City';
import { GreatEngineer } from '@civ-clone/core-great-person/Kinds';
import GreatPersonHurried from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurried';
import GreatPersonTraded from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTraded';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';
import setUp from './lib/setUp';

describe('notices', (): void => {
  it("should tell the engine's listeners the player, the city and the amount of each hurry and trade mission, not the used-up great person", async (): Promise<void> => {
    const { city, game, player } = await setUp(register),
      rival = new City(
        new Player(game.rules),
        city.tile().getNeighbours()[0],
        'Rival',
        game.rules
      ),
      engineer = new GreatEngineer(null, player, city.tile(), game.rules),
      told: [string, unknown[]][] = [];

    [GREAT_PERSON_HURRIED, GREAT_PERSON_TRADED].forEach((event: string): void =>
      game.engine.on(event, (...args: unknown[]): number =>
        told.push([event, args])
      )
    );

    engineer.destroy();
    game.rules.process(GreatPersonHurried, engineer, city, 165);
    game.rules.process(GreatPersonTraded, engineer, rival, 40);

    // Compared one by one: a deep diff of a city is too big to show.
    expect(told.map(([event]) => event)).to.eql([
      GREAT_PERSON_HURRIED,
      GREAT_PERSON_TRADED,
    ]);
    expect(told[0][1][0]).to.equal(player);
    expect(told[0][1][1]).to.equal(city);
    expect(told[0][1][2]).to.equal(165);
    expect(told[1][1][0]).to.equal(player);
    expect(told[1][1][1]).to.equal(rival);
    expect(told[1][1][2]).to.equal(40);
  });
});
