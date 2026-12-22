import * as workerCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import { canImproveOf, register, vetoRules } from '../registerRules';
import { Academy } from '@civ-clone/base-great-improvement/Improvements';
import Game from '@civ-clone/core-game/Game';
import Rule from '@civ-clone/core-rule/Rule';
import { expect } from 'chai';

// A rule type like base-unit-action-rules' `CanImprove`, in a release that has it.
class Veto extends Rule<[], boolean> {}

describe('great-people: workers on a great improvement', (): void => {
  it("should find base-unit-action-rules' CanImprove where the sets' copy has it, and nothing where it hasn't", (): void => {
    expect(canImproveOf({ CanImprove: Veto })).to.equal(Veto);
    expect(canImproveOf({})).to.equal(null);
    expect(canImproveOf({ CanImprove: 'not a rule' })).to.equal(null);
    // The copy installed here, whichever release it is.
    expect(canImproveOf()).to.equal(
      (workerCriteria as Record<string, unknown>)['CanImprove'] ?? null
    );
  });

  it('should veto another of a great improvement on its tile, with the CanImprove found', (): void => {
    const game = new Game(),
      tile = {} as never,
      rules = vetoRules(game, { CanImprove: Veto });

    expect(rules).to.have.length(1);
    expect(rules[0]).to.be.instanceOf(Veto);
    expect(vetoRules(game, {})).to.eql([]);

    game.tileImprovements.getByTile = (): never[] =>
      [new Academy(tile, game.rules)] as never[];

    expect(rules[0].validate(tile, Academy, null as never)).to.equal(true);
    expect(rules[0].process(tile, Academy, null as never)).to.equal(false);
  });

  it('should register the vetoes only where CanImprove is found', (): void => {
    const game = new Game();

    register(game);

    expect(
      game.rules
        .entries()
        .filter(
          (rule): boolean =>
            rule
              .id()
              ?.startsWith('great-people:tile-improvement/can-improve/') ??
            false
        )
    ).to.have.length(canImproveOf() === null ? 0 : 1);
  });
});
