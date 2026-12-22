import * as attackModule from '@civ-clone/base-unit-action-attack/Attack';
import * as bribeModule from '@civ-clone/base-unit-action-bribe-unit/BribeUnit';
import * as orderCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/orders';
import {
  battleFoughtOf,
  battleStrengthsOf,
  greatPersonTraitsOf,
  registerGenerals,
  useBattleStrengths,
} from '../generals';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Game from '@civ-clone/core-game/Game';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatPersonThreshold from '@civ-clone/core-great-person/Rules/GreatPersonThreshold';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import UnitTrait from '@civ-clone/core-unit/UnitTrait';
import { expect } from 'chai';
import { register } from '../registerRules';
import { thresholdOf } from '@civ-clone/core-great-person/greatPeople';

// A rule type like base-unit-action-attack's `BattleFought`, in a release that has it.
class Fought extends Rule<[Unit, Unit, unknown], void> {}

// Traits like base-unit-action-bribe-unit's and base-unit-action-rules', in releases that have them.
class NotBribed extends UnitTrait {}
class NoHome extends UnitTrait {}

const ids = (game: Game, start: string): string[] =>
  game.rules
    .entries()
    .map((rule): string => rule.id() ?? '')
    .filter((id): boolean => id.startsWith(start));

describe('great-people: Great Generals', (): void => {
  it("should find base-unit-action-attack's BattleFought where the sets' copy has it, and nothing where it hasn't", (): void => {
    expect(battleFoughtOf({ BattleFought: Fought })).to.equal(Fought);
    expect(battleFoughtOf({})).to.equal(null);
    // The copy installed here, whichever release it is.
    expect(battleFoughtOf()).to.equal(
      (attackModule as Record<string, unknown>)['BattleFought'] ?? null
    );
  });

  it("should find the great people's traits where the sets' copies have them, each on its own", (): void => {
    expect(
      greatPersonTraitsOf({ Unbribable: NotBribed }, { NoHomeCity: NoHome })
    ).to.eql([NotBribed, NoHome]);
    expect(greatPersonTraitsOf({}, { NoHomeCity: NoHome })).to.eql([NoHome]);
    expect(greatPersonTraitsOf({}, {})).to.eql([]);
    expect(greatPersonTraitsOf()).to.have.length(
      ['Unbribable' in bribeModule, 'NoHomeCity' in orderCriteria].filter(
        Boolean
      ).length
    );
  });

  it('should count battles at BattleFought where it is found, and always at a Defeated rule ahead of the sets’ too', (): void => {
    const found = new Game(),
      missing = new Game();

    registerGenerals(found, { BattleFought: Fought });
    registerGenerals(missing, { BattleFought: null });

    expect(
      found.rules.entries().filter((rule): boolean => rule instanceof Fought)
    ).to.have.length(1);
    // Both, so a `BattleFought` the sets' `Attack` never processes loses nothing; each battle is counted once.
    expect(ids(found, 'great-people:unit/defeated/')).to.eql([
      'great-people:unit/defeated/great-general-points',
    ]);

    const [fallback] = missing.rules
      .entries()
      .filter((rule): boolean => rule instanceof Defeated);

    expect(fallback?.id()).to.equal(
      'great-people:unit/defeated/great-general-points'
    );
    expect(fallback?.priority().value()).to.be.below(1000);
  });

  it('should register the Generals with the add-on: their threshold, the aura and their strategy', (): void => {
    const game = new Game(),
      player = new Player(game.rules);

    register(game);

    expect(
      ids(game, 'great-people:unit/strength/great-general-aura')
    ).to.have.length(1);
    expect(
      game.rules
        .entries()
        .filter((rule): boolean => rule instanceof GreatPersonThreshold)
        .map((rule): string => rule.id() ?? '')
    ).to.include('great-people:great-person/threshold/great-general');
    expect(thresholdOf(player, GreatGeneral, game)).to.equal(10);
  });

  it("should reckon the odds at the strengths a set's glue gives, and the single roll's without", (): void => {
    const game = new Game(),
      rounds = (): [number, number] => [1, 1];

    expect(battleStrengthsOf(game)).to.not.equal(rounds);
    // The single roll's, made once.
    expect(battleStrengthsOf(game)).to.equal(battleStrengthsOf(game));

    useBattleStrengths(game, rounds);

    expect(battleStrengthsOf(game)).to.equal(rounds);
    expect(battleStrengthsOf(new Game())).to.not.equal(rounds);
  });
});
