import { GREAT_PEOPLE } from '@civ-clone/base-golden-age/causes';
import { expect } from 'chai';
import { goldenAgeMeters } from '@civ-clone/base-golden-age/GoldenAgeMeter';
import { playerGoldenAge } from '../registerAdditionalData';
import { register } from '../registerRules';
import { goldenAgeYields, setGoldenAgeRules } from '../goldenAges';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { GOLDEN_AGE } from '@civ-clone/base-golden-age/goldenAge';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import { Research } from '@civ-clone/base-city-yield-research/Research';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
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

  it("should add half a city's shields and a quarter of its science and tax, rounded to the nearest, in a golden age alone", async (): Promise<void> => {
    const { city, game, player } = await setUp(
        (game) => {
          register(game);
          game.rules.register(
            ...setGoldenAgeRules(game, () => ({
              content: 0,
              happy: 0,
              unhappy: 0,
            })),
            ...goldenAgeYields(game, { Production, Research, Gold }),
            new YieldRule(
              new Effect((): Yield[] => [new Research(9), new Gold(7)])
            )
          );
        },
        { shields: 11 }
      ),
      // Each yield's total in `city`, and what the golden age added to it.
      totals = (
        city: City
      ): { [name: string]: [all: number, goldenAge: number] } =>
        Object.fromEntries(
          [Production, Research, Gold].map((Type) => {
            const ofType = city
              .yields()
              .filter((cityYield: Yield) => cityYield instanceof Type);

            return [
              Type.name,
              [
                ofType.reduce(
                  (total, cityYield) => total + cityYield.value(),
                  0
                ),
                ofType
                  .flatMap((cityYield) => cityYield.values())
                  .filter(([, provider]) => provider === GOLDEN_AGE)
                  .reduce((total, [value]) => total + value, 0),
              ],
            ];
          })
        );

    expect(totals(city)).to.eql({
      Production: [11, 0],
      Research: [9, 0],
      Gold: [7, 0],
    });

    startGoldenAge(player, GREAT_PEOPLE, game, {
      firstTurn: game.turn.value(),
    });

    expect(totals(city)).to.eql({
      Production: [17, 6],
      Research: [11, 2],
      Gold: [9, 2],
    });
  });
});
