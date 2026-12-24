import {
  GreatEngineer,
  GreatGeneral,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  greatPersonNameMaxLength,
  greatPersonNames,
  greatPersonNamesFor,
} from '../names';
import Unit from '@civ-clone/core-unit/Unit';
import { GREAT_PERSON_BORN, register } from '../registerRules';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonBorn from '@civ-clone/core-great-person/Rules/GreatPersonBorn';
import Player from '@civ-clone/core-player/Player';
import Effect from '@civ-clone/core-rule/Effect';
import Normal from '@civ-clone/core-rule/Priorities/Normal';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
import { expect } from 'chai';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import { greatPeopleBorn } from '@civ-clone/core-great-person/GreatPeopleBorn';
import setUp from './lib/setUp';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** A great person of `Kind` born to `player` in `city`, as core-great-person and base-great-general bear them. */
const bear = (
  game: Game,
  Kind: typeof GreatPerson,
  player: Player,
  city: City
): GreatPerson => {
  game.extension(greatPeopleBorn).forPlayer(player).add(typeNameOf(Kind));

  const greatPerson = new Kind(null, player, city.tile(), game.rules);

  game.rules.process(GreatPersonBorn, greatPerson, city);

  return greatPerson;
};

describe('names', (): void => {
  it('should have names for each kind, none longer than a player may give and none given twice', (): void => {
    const all = greatPersonNames.flatMap(([, names]) => names);

    greatPersonNames.forEach(([, names]): void => {
      expect(names).to.not.be.empty;
    });
    all.forEach((name: string): void => {
      expect(name.length, name).to.be.at.most(greatPersonNameMaxLength);
      expect(name.trim(), name).to.equal(name);
    });
    expect(new Set(all).size).to.equal(all.length);
  });

  it("should name each great person born with the next of its kind's names, counted across every player", async (): Promise<void> => {
    const { city, game, player } = await setUp(register),
      rival = new Player(game.rules),
      [first, second, third] = greatPersonNamesFor(
        new GreatScientist(null, player, city.tile(), game.rules)
      );

    expect(bear(game, GreatScientist, player, city).name()).to.equal(first);
    expect(bear(game, GreatScientist, rival, city).name()).to.equal(second);
    expect(bear(game, GreatEngineer, player, city).name()).to.equal(
      greatPersonNamesFor(
        new GreatEngineer(null, player, city.tile(), game.rules)
      )[0]
    );
    expect(bear(game, GreatScientist, player, city).name()).to.equal(third);
  });

  it("should give a set's own kind of a kind its kind's names, counted with it", async (): Promise<void> => {
    class GreatInventor extends GreatScientist {}

    const { city, game, player } = await setUp(register);

    game.extension(greatPersonKinds).register(GreatInventor);

    expect(bear(game, GreatScientist, player, city).name()).to.equal('Euclid');
    expect(bear(game, GreatInventor, player, city).name()).to.equal('Hypatia');
    expect(bear(game, GreatScientist, player, city).name()).to.equal(
      'Aryabhata'
    );
  });

  it('should name a Great General born of battles too', async (): Promise<void> => {
    const { city, game, player } = await setUp(register);

    expect(bear(game, GreatGeneral, player, city).name()).to.equal('Sun Tzu');
  });

  it("should have named the great person before the engine's listeners are told of its birth", async (): Promise<void> => {
    const { city, game, player } = await setUp(register),
      told: (string | null)[] = [];

    game.engine.on(GREAT_PERSON_BORN, (greatPerson: GreatPerson): number =>
      told.push(greatPerson.name())
    );

    bear(game, GreatScientist, player, city);

    expect(told).to.eql(['Euclid']);
  });

  it("should leave a great person with its kind's name once its kind's names have all been given", async (): Promise<void> => {
    const { city, game, player } = await setUp(register),
      names = greatPersonNamesFor(
        new GreatGeneral(null, player, city.tile(), game.rules)
      );

    names.forEach((name: string): void => {
      expect(bear(game, GreatGeneral, player, city).name()).to.equal(name);
    });

    expect(bear(game, GreatGeneral, player, city).name()).to.be.null;
  });

  it('should keep a name a great person already has', async (): Promise<void> => {
    const { city, game, player } = await setUp(register);

    game.extension(greatPeopleBorn).forPlayer(player).add('GreatScientist');

    const scientist = new GreatScientist(null, player, city.tile(), game.rules);

    scientist.setName('Ada');
    game.rules.process(GreatPersonBorn, scientist, city);

    expect(scientist.name()).to.equal('Ada');
  });

  it("should keep a great person's name when it changes hands, but not one its old owner gave it", async (): Promise<void> => {
    const { city, game, player } = await setUp(register),
      rival = new Player(game.rules),
      scientist = bear(game, GreatScientist, player, city),
      renamed = bear(game, GreatScientist, player, city),
      warrior = new Unit(null, player, city.tile(), game.rules);

    renamed.setName('Bob');
    warrior.setName('Euclid');

    [scientist, renamed, warrior].forEach((unit) => unit.transfer(rival));

    expect(scientist.name()).to.equal('Euclid');
    expect(renamed.name()).to.null;
    expect(warrior.name()).to.null;
  });

  it('should give a great person its name back before the sets tell of the transfer', async (): Promise<void> => {
    const { city, game, player } = await setUp(register),
      rival = new Player(game.rules),
      scientist = bear(game, GreatScientist, player, city),
      told: (string | null)[] = [];

    // As the sets' own rules are, which tell the engine's listeners of the transfer.
    game.rules.register(
      new Transferred(
        new Normal(),
        new Effect((unit: Unit): number => told.push(unit.name()))
      )
    );

    scientist.transfer(rival);

    expect(told).to.eql(['Euclid']);
  });
});
