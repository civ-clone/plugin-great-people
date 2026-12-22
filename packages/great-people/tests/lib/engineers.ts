import {
  addSpecialist,
  changeSpecialist,
} from '@civ-clone/base-city-lifecycle/lib/assignWorkers';
import {
  GreatEngineerPoints,
  GreatPersonPoints,
} from '@civ-clone/core-great-person/Yields';
import AvailableSpecialistRegistry from '@civ-clone/core-city/AvailableSpecialistRegistry';
import City from '@civ-clone/core-city/City';
import EngineerSpecialist from '../../EngineerSpecialist';
import Game from '@civ-clone/core-game/Game';
import { GreatEngineer } from '@civ-clone/core-great-person/Kinds';
import GreatPersonHurry from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurry';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Rule from '@civ-clone/core-rule/Rule';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { offerEngineers } from '../../engineers';
import setUp from './setUp';

/** What a set's glue is tested with for the Engineer specialist. */
export type EngineerTestOptions = {
  /** The glue's `register`. */
  register: (game: Game) => void;
  /** Offers the set's own specialists, as the set's own registration does before an add-on's glue. */
  offerSetSpecialists: (registry: AvailableSpecialistRegistry) => void;
  /** The set's own specialists, in its order: the first is the Entertainer. */
  setSpecialists: (typeof Specialist)[];
  /** The yield the Entertainer makes, which calms a city. */
  luxuries: typeof Yield;
  /** The set's rules for what its specialists make and which a city may have. */
  specialistRules: (game: Game) => Rule<any, any>[];
  /** The size a city needs for a specialist other than an Entertainer: 1 without. */
  sizeForOthers?: number;
};

/** Tests a set's glue offers the Engineer specialist as §9 has it. */
export const testEngineers = (
  name: string,
  {
    register,
    offerSetSpecialists,
    setSpecialists,
    luxuries,
    specialistRules,
    sizeForOthers = 1,
  }: EngineerTestOptions
): void =>
  describe(`${name}: the Engineer specialist`, (): void => {
    const withSet = (game: Game): void => {
        offerSetSpecialists(game.availableSpecialists);
        game.rules.register(...specialistRules(game));
        register(game);
      },
      kindsOf = (game: Game, city: City): string[] =>
        game.specialists
          .getByCity(city)
          .map((specialist): string => specialist.constructor.name);

    it("should offer it after the set's own, so the Entertainer stays the default, and again after registering twice", async (): Promise<void> => {
      const { game } = await setUp(withSet);

      expect(game.availableSpecialists.entries()).to.eql([
        ...setSpecialists,
        EngineerSpecialist,
      ]);

      offerEngineers(game.availableSpecialists);
      offerSetSpecialists(game.availableSpecialists);

      expect(game.availableSpecialists.entries()[0]).to.equal(
        setSpecialists[0]
      );
      expect(game.availableSpecialists.entries()).to.eql([
        ...setSpecialists,
        EngineerSpecialist,
      ]);
    });

    it('should make a citizen taken off a tile an Entertainer, whose luxuries still calm a city', async (): Promise<void> => {
      const { city, game } = await setUp(withSet, { size: sizeForOthers });

      addSpecialist(
        city,
        game.specialists,
        game.availableSpecialists,
        game.rules
      );

      expect(kindsOf(game, city)).to.eql([setSpecialists[0].name]);
      expect(
        city
          .yields()
          .filter((cityYield) => cityYield instanceof luxuries)
          .reduce((total, cityYield) => total + cityYield.value(), 0)
      ).to.be.greaterThan(0);
    });

    it('should be reached last as a player cycles a specialist, and lead back to the Entertainer', async (): Promise<void> => {
      const { city, game, specialise } = await setUp(withSet, {
          size: sizeForOthers,
        }),
        cycle = (): string => {
          const [specialist] = game.specialists.getByCity(city);

          return changeSpecialist(
            specialist,
            game.specialists,
            game.availableSpecialists,
            game.rules
          ).constructor.name;
        };

      specialise(setSpecialists[0]);

      expect(
        [...setSpecialists.slice(1), EngineerSpecialist, setSpecialists[0]].map(
          (): string => cycle()
        )
      ).to.eql([
        ...setSpecialists.slice(1).map((Kind) => Kind.name),
        EngineerSpecialist.name,
        setSpecialists[0].name,
      ]);
    });

    it('should make 2 shields, and a Great Engineer point, as the others make theirs', async (): Promise<void> => {
      const { city, specialise } = await setUp(withSet, {
          size: sizeForOthers,
          shields: 1,
          trade: 3,
        }),
        shieldsOf = (): number =>
          city
            .yields()
            .filter((cityYield) => cityYield instanceof Production)
            .reduce((total, cityYield) => total + cityYield.value(), 0),
        engineerPoints = (): number =>
          city
            .yields()
            .filter((cityYield) => cityYield instanceof GreatEngineerPoints)
            .reduce((total, cityYield) => total + cityYield.value(), 0);

      const before = shieldsOf(),
        pointsBefore = engineerPoints();

      specialise(EngineerSpecialist);

      expect(shieldsOf()).to.equal(before + 2);
      expect(engineerPoints()).to.equal(pointsBefore + 1);
      expect(
        city
          .yields()
          .filter((cityYield) => cityYield instanceof GreatPersonPoints).length
      ).to.be.greaterThan(0);
    });

    it('should count no more than three specialists a city for points, Engineers among them', async (): Promise<void> => {
      const { city, specialise } = await setUp(withSet, {
          size: Math.max(sizeForOthers, 5),
          shields: 1,
          trade: 3,
        }),
        engineerPoints = (): number =>
          city
            .yields()
            .filter(
              (cityYield) =>
                cityYield instanceof GreatEngineerPoints &&
                cityYield
                  .values()
                  .some(
                    ([, provider]) => provider === 'great-people:specialist'
                  )
            )
            .reduce((total, cityYield) => total + cityYield.value(), 0);

      specialise(
        EngineerSpecialist,
        EngineerSpecialist,
        EngineerSpecialist,
        EngineerSpecialist
      );

      expect(engineerPoints()).to.equal(3);
    });

    it("should have a Great Engineer add 150 shields and 15 more for each of the city's size", async (): Promise<void> => {
      const { city, game, player } = await setUp(withSet, { size: 3 }),
        engineer = new GreatEngineer(null, player, city.tile(), game.rules);

      expect(game.rules.process(GreatPersonHurry, engineer, city)[0]).to.equal(
        195
      );
    });
  });

export default testEngineers;
