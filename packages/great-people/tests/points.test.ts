import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatMerchantPoints,
  GreatPersonPoints,
  GreatScientistPoints,
} from '@civ-clone/core-great-person/Yields';
import { basePoints, specialistPoints, wonderPoints } from '../points';
import City from '@civ-clone/core-city/City';
import Specialist from '@civ-clone/core-city/Specialist';
import Wonder from '@civ-clone/core-wonder/Wonder';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import setUp from './lib/setUp';

class Entertainer extends Specialist {}
class Scientist extends Specialist {}
class Engineer extends Specialist {}

class Pyramids extends Wonder {}
class Colossus extends Wonder {}
class Oracle extends Wonder {}

// The points among `city`'s yields, by class name, with how many of each and their total.
const pointsOf = (city: City): { [points: string]: [number, number] } =>
  city
    .yields()
    .filter((cityYield: Yield) => cityYield instanceof GreatPersonPoints)
    .reduce((byClass: { [points: string]: [number, number] }, cityYield) => {
      const name = cityYield.constructor.name,
        [count, total] = byClass[name] ?? [0, 0];

      byClass[name] = [count + 1, total + cityYield.value()];

      return byClass;
    }, {});

describe('specialistPoints', (): void => {
  it('should give a point for each specialist of a kind in the table, three at most in a city', async (): Promise<void> => {
    const { city, specialise } = await setUp((game) =>
      game.rules.register(
        ...specialistPoints(game, [
          [Entertainer, GreatArtistPoints],
          [Scientist, GreatScientistPoints],
        ])
      )
    );

    expect(pointsOf(city)).to.eql({});

    // An Engineer earns nothing here, and doesn't count towards the three.
    specialise(Engineer, Scientist, Entertainer);

    expect(pointsOf(city)).to.eql({
      GreatArtistPoints: [1, 1],
      GreatScientistPoints: [1, 1],
    });

    specialise(Scientist, Scientist, Entertainer);

    expect(pointsOf(city)).to.eql({
      GreatArtistPoints: [1, 1],
      GreatScientistPoints: [2, 2],
    });
  });
});

describe('wonderPoints', (): void => {
  it('should give two points for each Wonder in the table, while it is not obsolete', async (): Promise<void> => {
    const obsolete: (typeof Wonder)[] = [],
      { city, game } = await setUp((game) =>
        game.rules.register(
          ...wonderPoints(
            game,
            [
              [Pyramids, GreatEngineerPoints],
              [Colossus, GreatMerchantPoints],
            ],
            (WonderType) => obsolete.includes(WonderType)
          )
        )
      );

    game.wonders.register(
      new Pyramids(city, game.rules),
      new Colossus(city, game.rules),
      new Oracle(city, game.rules)
    );

    expect(pointsOf(city)).to.eql({
      GreatEngineerPoints: [1, 2],
      GreatMerchantPoints: [1, 2],
    });

    obsolete.push(Colossus);

    expect(pointsOf(city)).to.eql({ GreatEngineerPoints: [1, 2] });
  });
});

describe('basePoints', (): void => {
  it('should give nothing to a city smaller than 3', async (): Promise<void> => {
    const { city } = await setUp(
      (game) => game.rules.register(...basePoints(game)),
      { size: 2 }
    );

    expect(pointsOf(city)).to.eql({});
  });

  it('should give an Engineer point to a city of 3 that makes more shields than trade', async (): Promise<void> => {
    const { city } = await setUp(
      (game) => game.rules.register(...basePoints(game)),
      { size: 3, shields: 3, trade: 2 }
    );

    expect(pointsOf(city)).to.eql({ GreatEngineerPoints: [1, 1] });
  });

  it("should give half a Scientist point and half a Merchant point otherwise, from the trade before a modifier's", async (): Promise<void> => {
    // The modifier doubles the trade to 4, which a city's buildings would: it isn't counted.
    const { city } = await setUp(
      (game) => game.rules.register(...basePoints(game)),
      { size: 3, shields: 2, trade: 2 }
    );

    expect(pointsOf(city)).to.eql({
      GreatMerchantPoints: [1, 0.5],
      GreatScientistPoints: [1, 0.5],
    });
  });
});
