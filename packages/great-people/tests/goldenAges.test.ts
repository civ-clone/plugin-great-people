import { GREAT_PEOPLE } from '@civ-clone/base-golden-age/causes';
import { expect } from 'chai';
import { goldenAgeMeters } from '@civ-clone/base-golden-age/GoldenAgeMeter';
import { playerGoldenAge } from '../registerAdditionalData';
import { register } from '../registerRules';
import { setGoldenAgeRules } from '../goldenAges';
import setUp from './lib/setUp';
import { startGoldenAge } from '@civ-clone/base-golden-age/goldenAge';

describe('golden ages', (): void => {
  it("should send a player their golden age, its turns left and the meter's figures", async (): Promise<void> => {
    const { game, player } = await setUp((game) => {
      register(game);
      game.rules.register(
        ...setGoldenAgeRules(game, () => ({ content: 0, happy: 2, unhappy: 0 }))
      );
    });

    expect(playerGoldenAge(player, game)).to.eql({
      active: false,
      turnsLeft: 0,
      meter: { points: 0, threshold: 500 },
      fromGreatPeople: 0,
      fromMeter: 0,
    });

    startGoldenAge(player, GREAT_PEOPLE, game);

    expect(playerGoldenAge(player, game)).to.eql({
      active: true,
      turnsLeft: 8,
      meter: { points: 0, threshold: 500 },
      fromGreatPeople: 1,
      fromMeter: 0,
    });
  });

  it('should send the meter in whole points, rounded down', async (): Promise<void> => {
    const { game, player } = await setUp((game) => {
      register(game);
      game.rules.register(
        ...setGoldenAgeRules(game, () => ({ content: 0, happy: 2, unhappy: 0 }))
      );
    });

    game.extension(goldenAgeMeters).forPlayer(player).add(12.8);

    expect(playerGoldenAge(player, game).meter.points).to.equal(12);
  });

  it('should start none without a set: the add-on alone gives no length', async (): Promise<void> => {
    const { game, player } = await setUp(register);

    expect(startGoldenAge(player, GREAT_PEOPLE, game)).to.equal(false);
    expect(playerGoldenAge(player, game).active).to.equal(false);
  });
});
