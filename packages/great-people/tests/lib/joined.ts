import {
  GreatArtist,
  GreatEngineer,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import EngineerSpecialist from '../../EngineerSpecialist';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Rule from '@civ-clone/core-rule/Rule';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';
import { addJoined } from '@civ-clone/core-great-person/greatPeople';
import { expect } from 'chai';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import { joinedYieldRules } from '@civ-clone/base-unit-action-great-person/join';
import { kinds } from '@civ-clone/core-great-person/greatPeople';
import setUp from './setUp';

/** What a set's glue is tested with for joined great people. */
export type JoinedTestOptions = {
  /** The glue's `register`. */
  register: (game: Game) => void;
  /** The set's own Entertainer, Tax Collector and Scientist. */
  entertainer: typeof Specialist;
  taxCollector: typeof Specialist;
  scientist: typeof Specialist;
  /** The set's rules for what its specialists make. */
  specialistRules: (game: Game) => Rule<any, any>[];
  /**
   * The set's rules for what its buildings multiply, and buildings that multiply what a kind adds: the Library a
   *  Scientist's research, the Factory an Engineer's shields.
   */
  buildings?: {
    modifierRules: (game: Game) => Rule<any, any>[];
    multiplied: [typeof GreatPerson, typeof CityImprovement][];
  };
};

// The total of each yield among `yields`, by class name.
const totals = (yields: Yield[]): { [name: string]: number } =>
  yields.reduce((byClass: { [name: string]: number }, each: Yield) => {
    byClass[each.constructor.name] =
      (byClass[each.constructor.name] ?? 0) + each.value();

    return byClass;
  }, {});

/** Tests a set's glue makes a joined great person add what three of its kind's specialists make, as the set has it. */
export const testJoined = (
  name: string,
  {
    register,
    entertainer,
    taxCollector,
    scientist,
    specialistRules,
    buildings,
  }: JoinedTestOptions
): void =>
  describe(`${name}: joined great people`, (): void => {
    // What `Kind` joining adds to a city of 4, of the yield it adds, with `Building` there or not.
    const addedBy = async (
      Kind: typeof GreatPerson,
      Building: typeof CityImprovement | null
    ): Promise<[string, number]> => {
      const { city, game } = await setUp(
        (game: Game): void => {
          game.extension(greatPersonKinds).register(...kinds);
          game.rules.register(
            ...specialistRules(game),
            ...(buildings?.modifierRules(game) ?? [])
          );
          register(game);
          game.rules.register(...joinedYieldRules(game));
        },
        { size: 4 }
      );

      if (Building !== null) {
        game.cityImprovements.register(new Building(city, game.rules));
      }

      const before = totals(city.yields());

      addJoined(city, Kind, game);

      const [added] = Object.entries(totals(city.yields())).filter(
        ([yieldName, value]) => value !== (before[yieldName] ?? 0)
      );

      expect(added).to.not.equal(undefined);

      return [added[0], added[1] - (before[added[0]] ?? 0)];
    };

    (buildings?.multiplied ?? []).forEach(([Kind, Building]): void =>
      it(`should have what a ${Kind.name} who has joined a city adds multiplied by its ${Building.name}, as the set's rules have it`, async (): Promise<void> => {
        const [yieldName, without] = await addedBy(Kind, null),
          [withName, withBuilding] = await addedBy(Kind, Building);

        expect(withName).to.equal(yieldName);
        expect(without).to.be.greaterThan(0);
        expect(withBuilding).to.be.greaterThan(without);
      })
    );

    (
      [
        [GreatArtist, entertainer],
        [GreatEngineer, EngineerSpecialist],
        [GreatMerchant, taxCollector],
        [GreatScientist, scientist],
      ] as [typeof GreatPerson, typeof Specialist][]
    ).forEach(([Kind, SpecialistType]): void =>
      it(`should have a ${Kind.name} who has joined a city add what three of its ${SpecialistType.name}s make`, async (): Promise<void> => {
        const withRules = (game: Game): void => {
            game.extension(greatPersonKinds).register(...kinds);
            game.rules.register(...specialistRules(game));
            register(game);
            game.rules.register(...joinedYieldRules(game));
          },
          specialists = await setUp(withRules, { size: 4 }),
          joined = await setUp(withRules, { size: 4 }),
          before = totals(joined.city.yields());

        specialists.specialise(SpecialistType, SpecialistType, SpecialistType);
        addJoined(joined.city, Kind, joined.game);

        const [added] = Object.entries(totals(joined.city.yields())).filter(
            ([yieldName, value]) => value !== (before[yieldName] ?? 0)
          ),
          made = totals(specialists.city.yields());

        expect(added).to.not.equal(undefined);
        expect(added[1] - (before[added[0]] ?? 0)).to.equal(
          made[added[0]] - (before[added[0]] ?? 0)
        );
        expect(added[1] - (before[added[0]] ?? 0)).to.be.greaterThan(0);
      })
    );
  });

export default testJoined;
