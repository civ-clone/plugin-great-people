import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { hasGreatWorks } from '@civ-clone/great-people/greatWorks';
import {
  CreateGreatWorksWithGreatArtists,
  isUnhappy,
} from '../CreateGreatWorksWithGreatArtists';
import { GREAT_WORK_CREATED } from '@civ-clone/great-people/registerRules';
import { register } from '../registerRules';
import setUp, { Plains } from '../../great-people/tests/lib/setUp';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import Civilization from '@civ-clone/core-civilization/Civilization';
import CreateGreatWork from '@civ-clone/base-unit-action-great-person/CreateGreatWork';
import Culture from '@civ-clone/base-yield-culture/Culture';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GoldenAgeMeterPoints from '@civ-clone/base-golden-age/Rules/GoldenAgeMeterPoints';
import { GREAT_WORK_CULTURE } from '@civ-clone/great-people/numbers';
import {
  GreatArtist,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import JoinAsGreatPerson from '@civ-clone/base-unit-action-great-person/JoinAsGreatPerson';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { greatWorksIn } from '@civ-clone/base-unit-action-great-person/greatWork';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { joinRules } from '@civ-clone/base-unit-action-great-person/join';
import { joinedTo } from '@civ-clone/core-great-person/greatPeople';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class Testers extends Civilization {}

const culture = (city: City): number =>
    city
      .yields()
      .filter((each: Yield): boolean => each instanceof Culture)
      .reduce((sum: number, each: Yield): number => sum + each.value(), 0),
  // The bridge's rules, with the great people's own order to join a city, a happiness the meter reads, and units
  //  destroyed as a set's rules destroy them.
  withRules =
    (points: () => number = () => 1) =>
    (game: Game): void => {
      game.rules.register(
        ...joinRules(game, { prefix: 'test' }),
        new GoldenAgeMeterPoints(new Effect(points)),
        new UnitDestroyed(
          new Effect((unit: Unit): void => {
            unit.setDestroyed();
            game.units.unregister(unit);
          })
        )
      );
      register(game);
    },
  artistIn = (game: Game, player: Player, tile: Tile): Unit => {
    const unit = new GreatArtist(null, player, tile, game.rules);

    unit.moves().set(1);
    game.units.register(unit);

    return unit;
  },
  workOf = (unit: Unit): CreateGreatWork | undefined =>
    unit
      .actions(unit.tile())
      .find(
        (action): action is CreateGreatWork => action instanceof CreateGreatWork
      ),
  // As a game is saved and loaded: its classes registered, and the plugins it is played with named.
  ready = (game: Game): Game => {
    registerClasses(game);
    game.classes.register(Plains, Testers, GreatArtist);
    game.engine.registerPlugins({
      '@civ-clone/great-people-culture': 'test',
    });

    return game;
  };

describe('great-people-culture', (): void => {
  it('should offer a Great Artist in its city a Great Work, adding 6 culture there a turn for each, without joining it', async (): Promise<void> => {
    const { city, game, player } = await setUp(withRules()),
      told: [Player, City][] = [];

    // The page asks this before it offers the order or its Civilopedia page.
    expect(hasGreatWorks(game)).to.equal(true);
    expect(hasGreatWorks({})).to.equal(false);

    game.engine.on(GREAT_WORK_CREATED, (who: Player, where: City) =>
      told.push([who, where])
    );

    expect(GREAT_WORK_CULTURE).to.equal(6);
    expect(culture(city)).to.equal(0);
    expect(
      workOf(new GreatScientist(null, player, city.tile(), game.rules))
    ).to.equal(undefined);

    workOf(artistIn(game, player, city.tile()))!.perform();
    workOf(artistIn(game, player, city.tile()))!.perform();

    expect(culture(city)).to.equal(12);
    expect(greatWorksIn(city, game)).to.equal(2);
    expect(joinedTo(city, game)).to.eql({});
    // By identity: a deep comparison of a player and a city walks the whole game.
    expect(told).to.have.length(2);
    told.forEach(([who, where]): void => {
      expect(who).to.equal(player);
      expect(where).to.equal(city);
    });
  });

  it('should save and load a city with its Great Works', async (): Promise<void> => {
    const { city, game, player } = await setUp(withRules());

    player.setCivilization(new Testers());
    game.players.register(player);
    workOf(artistIn(game, player, city.tile()))!.perform();

    const file = save(ready(game), { name: 'test', createdAt: 0 }),
      loaded = new Game();

    withRules()(loaded);
    hydrate(file, ready(loaded));

    const [loadedCity] = loaded.cities.entries();

    expect(greatWorksIn(loadedCity, loaded)).to.equal(1);
    expect(culture(loadedCity)).to.equal(GREAT_WORK_CULTURE);
  });

  describe('computer players', (): void => {
    it("should make a Great Work with an Artist in a city that isn't unhappy, ahead of other strategies", async (): Promise<void> => {
      const { city, game, player } = await setUp(withRules(() => 0)),
        artist = artistIn(game, player, city.tile()),
        strategy = game.strategies
          .entries()
          .find(
            (each): each is CreateGreatWorksWithGreatArtists =>
              each instanceof CreateGreatWorksWithGreatArtists
          )!,
        turn = new BeforeTurn(player, player);

      expect(isUnhappy(city, game)).to.equal(false);
      expect(strategy.priority(turn).value()).to.equal(0);
      expect(strategy.attempt(turn)).to.equal(true);
      expect(artist.destroyed()).to.equal(true);
      expect(greatWorksIn(city, game)).to.equal(1);
      expect(strategy.attempt(turn)).to.equal(false);
    });

    it('should have an Artist join a city whose unhappy citizens outweigh the others', async (): Promise<void> => {
      const { city, game, player } = await setUp(withRules(() => -1)),
        artist = artistIn(game, player, city.tile()),
        strategy = new CreateGreatWorksWithGreatArtists(game);

      expect(isUnhappy(city, game)).to.equal(true);
      expect(
        artist.actions().some((each) => each instanceof JoinAsGreatPerson)
      ).to.equal(true);

      strategy.attempt(new BeforeTurn(player, player));

      expect(artist.destroyed()).to.equal(true);
      expect(greatWorksIn(city, game)).to.equal(0);
      expect(joinedTo(city, game)).to.eql({ GreatArtist: 1 });
    });

    it('should have an Artist join a city in civil disorder, whatever the meter makes of it', async (): Promise<void> => {
      const { city, game, player } = await setUp((game: Game): void => {
          withRules(() => 1)(game);
          game.rules.register(new CivilDisorder(new Effect(() => true)));
        }),
        artist = artistIn(game, player, city.tile()),
        strategy = new CreateGreatWorksWithGreatArtists(game);

      expect(isUnhappy(city, game)).to.equal(true);

      strategy.attempt(new BeforeTurn(player, player));

      expect(greatWorksIn(city, game)).to.equal(0);
      expect(joinedTo(city, game)).to.eql({ GreatArtist: 1 });
    });

    it('should leave an Artist outside its cities to the other strategies', async (): Promise<void> => {
      const { city, game, player } = await setUp(withRules()),
        artist = artistIn(game, player, city.tile().getNeighbour('e')),
        strategy = new CreateGreatWorksWithGreatArtists(game);

      expect(strategy.attempt(new BeforeTurn(player, player))).to.equal(false);
      expect(artist.destroyed()).to.equal(false);
    });
  });
});
