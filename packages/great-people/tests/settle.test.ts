import {
  GreatArtist,
  GreatEngineer,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { expect } from 'chai';
import { multipliersOf } from '../registerRules';
import setUp from './lib/setUp';

class Library extends CityImprovement {}
class University extends CityImprovement {}
class Marketplace extends CityImprovement {}
class Temple extends CityImprovement {}

describe('great-people: settling great people', (): void => {
  it("should count a city's buildings that multiply what each kind adds, for computer players choosing where to join", async (): Promise<void> => {
    const { city, game } = await setUp(() => {}),
      multipliers = multipliersOf(game);

    [Library, University, Marketplace, Temple].forEach((Building) =>
      game.cityImprovements.register(new Building(city, game.rules))
    );

    expect(
      [GreatScientist, GreatEngineer, GreatMerchant, GreatArtist].map((Kind) =>
        multipliers(city, Kind)
      )
    ).to.eql([2, 0, 1, 1]);
  });
});
