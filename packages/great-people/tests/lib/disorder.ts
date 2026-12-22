import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Game from '@civ-clone/core-game/Game';
import Rule from '@civ-clone/core-rule/Rule';
import { bankGreatPersonPoints } from '@civ-clone/core-great-person/greatPeople';
import { expect } from 'chai';
import { greatPersonProgress } from '@civ-clone/core-great-person/GreatPersonProgress';
import setUp from './setUp';

/**
 * What `testDisorder` needs of a set's glue: its rules, and the set's own rules for its citizens' moods, the unhappy
 *  citizens a city's size brings and its `CivilDisorder` rules.
 */
export interface DisorderOptions {
  register: (game: Game) => void;
  happinessRules: (game: Game) => Rule[];
}

/**
 * That a set's own civil disorder, its happiness and `CivilDisorder` rules as the set has them, still stops a city
 *  earning great person points: a city grown until its citizens riot banks none, where one a size smaller does.
 */
export const testDisorder = (
  name: string,
  { register, happinessRules }: DisorderOptions
): void =>
  describe(`${name}: civil disorder`, function (): void {
    this.timeout(30000);

    it("should bank no points in a city in the set's own civil disorder, and points a size smaller", async (): Promise<void> => {
      const { city, game } = await setUp((game: Game): void => {
          register(game);
          game.rules.register(...happinessRules(game));
        }),
        growth = game.cityGrowth.getByCity(city),
        inDisorder = (): boolean =>
          game.rules
            .process(CivilDisorder, city, city.yields())
            .some((result: boolean): boolean => result),
        banked = (): number =>
          Object.values(
            game.extension(greatPersonProgress).getByCity(city)?.points() ?? {}
          ).reduce((total: number, value: number): number => total + value, 0);

      while (!inDisorder() && growth.size() < 30) {
        growth.grow();
      }

      expect(inDisorder()).to.equal(true);

      bankGreatPersonPoints(city, city.yields(), game, 1);

      expect(banked()).to.equal(0);

      growth.shrink();

      expect(inDisorder()).to.equal(false);

      bankGreatPersonPoints(city, city.yields(), game, 2);

      expect(banked()).to.be.above(0);
    });
  });

export default testDisorder;
