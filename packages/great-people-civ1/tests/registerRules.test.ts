import * as Specialists from '@civ-clone/library-city/Specialists';
import * as Wonders from '@civ-clone/civ1-wonder/Wonders';
import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatPersonPoints,
  GreatScientistPoints,
} from '@civ-clone/core-great-person/Yields';
import {
  calculateCitizenState,
  citizenSummary,
} from '@civ-clone/base-city-happiness/lib/calculateCitizenState';
import {
  citizensOf,
  improvementYields,
  register,
  specialists,
  wonders,
} from '../registerRules';
import BusyFortified from '@civ-clone/base-unit-action-fortify/Rules/Fortified';
import Fortified from '@civ-clone/base-unit-improvement-fortified/UnitImprovements/Fortified';
import City from '@civ-clone/core-city/City';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import BaseProduction from '@civ-clone/base-terrain-yield-production/Production';
import { GOLDEN_AGE } from '@civ-clone/base-golden-age/goldenAge';
import { GREAT_PEOPLE } from '@civ-clone/base-golden-age/causes';
import Game from '@civ-clone/core-game/Game';
import { Production } from '@civ-clone/civ1-world/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { register as registerGreatPeople } from '@civ-clone/great-people/registerRules';
import { checkForGreatPerson } from '@civ-clone/core-great-person/greatPeople';
import { greatPersonProgress } from '@civ-clone/core-great-person/GreatPersonProgress';
import { Citadel } from '@civ-clone/base-great-improvement/Improvements';
import CitadelEffect from '@civ-clone/base-great-improvement/Rules/CitadelEffect';
import Unit from '@civ-clone/core-unit/Unit';
import {
  Factory,
  Library,
} from '@civ-clone/civ1-city-improvement/CityImprovements';
import cityImprovementYieldRules from '@civ-clone/civ1-city-improvement/Rules/City/yield-modifier';
import {
  GreatEngineer,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import testImprovementYields from '@civ-clone/great-people/tests/lib/improvementYields';
import testJoined from '@civ-clone/great-people/tests/lib/joined';
import { startGoldenAge } from '@civ-clone/base-golden-age/goldenAge';
import setUp from '@civ-clone/great-people/tests/lib/setUp';
import { Luxuries } from '@civ-clone/civ1-city/Yields';
import registerAvailableSpecialists from '@civ-clone/civ1-city/registerAvailableSpecialists';
import cityYieldRules from '@civ-clone/civ1-city/Rules/City/yield';
import testEngineers from '@civ-clone/great-people/tests/lib/engineers';
import testDisorder from '@civ-clone/great-people/tests/lib/disorder';
import civilDisorder from '@civ-clone/civ1-city-happiness/Rules/City/civil-disorder';
import happinessYields from '@civ-clone/civ1-city-happiness/Rules/City/yield';

// The total of each kind of points among `city`'s yields, by class name.
const pointsOf = (city: City): { [points: string]: number } =>
  city
    .yields()
    .filter((cityYield: Yield) => cityYield instanceof GreatPersonPoints)
    .reduce((byClass: { [points: string]: number }, cityYield) => {
      const name = cityYield.constructor.name;

      byClass[name] = (byClass[name] ?? 0) + cityYield.value();

      return byClass;
    }, {});

describe('great-people-civ1', (): void => {
  it("should name every one of Civilization's Wonders, each once", (): void => {
    const named = wonders.map(([WonderType]) => WonderType);

    expect(new Set(named).size).to.equal(named.length);
    expect(named.map((WonderType) => WonderType.name).sort()).to.eql(
      Object.values(Wonders)
        .map((WonderType) => WonderType.name)
        .sort()
    );
  });

  it('should give no Great General points from a Wonder or a specialist', (): void => {
    expect(
      [...wonders, ...specialists].map(([, Points]) => Points.name)
    ).not.to.include('GreatGeneralPoints');
  });

  it('should give a city points from its specialists, its Wonders and its size', async (): Promise<void> => {
    const { city, game, specialise } = await setUp(register, {
      size: 3,
      shields: 3,
      trade: 1,
    });

    specialise(Specialists.Scientist, Specialists.Entertainer);
    game.wonders.register(new Wonders.Pyramids(city, game.rules));

    expect(pointsOf(city)).to.eql({
      [GreatScientistPoints.name]: 1,
      [GreatArtistPoints.name]: 1,
      // Two from the Pyramids and one from its size, as it makes more shields than trade.
      [GreatEngineerPoints.name]: 3,
    });
  });
});

describe('great-people-civ1: names', (): void => {
  it("should name each great person born of a city's points, the next of its kind's names", async (): Promise<void> => {
    const { city, game } = await setUp((game: Game): void => {
        registerGreatPeople(game);
        register(game);
      }),
      bear = () => {
        game
          .extension(greatPersonProgress)
          .forCity(city)
          .setPoints('GreatScientist', 1000);

        return checkForGreatPerson(city, game);
      },
      first = bear();

    expect(first).to.be.instanceOf(GreatScientist);
    expect(first!.name()).to.equal('Euclid');
    expect(bear()!.name()).to.equal('Hypatia');
  });
});

describe('great-people-civ1: golden ages', (): void => {
  it("should add half a city's shields, and a quarter of its science and tax, in a golden age, and nothing to its tiles", async (): Promise<void> => {
    const { city, game, player } = await setUp(register, { shields: 10 }),
      fromGoldenAge = (): number =>
        city
          .yields()
          .filter((cityYield: Yield) => cityYield instanceof BaseProduction)
          .flatMap((cityYield: Yield) => cityYield.values())
          .filter(([, provider]) => provider === GOLDEN_AGE)
          .reduce((total, [value]) => total + value, 0),
      goldenAgeRules = (Type: typeof CityTileYield | typeof YieldModifier) =>
        game.rules
          .get(Type as typeof CityTileYield)
          .map((rule) => rule.id())
          .filter((id) => (id ?? '').includes('golden-age'));

    expect(fromGoldenAge()).to.equal(0);

    startGoldenAge(player, GREAT_PEOPLE, game, {
      firstTurn: game.turn.value(),
    });

    expect(fromGoldenAge()).to.equal(5);
    expect(goldenAgeRules(CityTileYield)).to.eql([]);
    expect(goldenAgeRules(YieldModifier)).to.eql([
      'great-people-civ1:city/yield-modifier/golden-age',
      'great-people-civ1:research:city/yield-modifier/golden-age',
      'great-people-civ1:gold:city/yield-modifier/golden-age',
    ]);
  });

  it("should count a city's citizens for the meter as Civilization's happiness does", async (): Promise<void> => {
    const { city, game } = await setUp(register, { size: 4 }),
      [unhappy, content, happy] = citizenSummary(
        calculateCitizenState(game.cityGrowth.getByCity(city), city.yields())
      );

    expect(citizensOf(game)(city, city.yields())).to.eql({
      content,
      happy,
      unhappy,
    });
  });
});

testEngineers('great-people-civ1', {
  register,
  offerSetSpecialists: registerAvailableSpecialists,
  setSpecialists: [
    Specialists.Entertainer,
    Specialists.TaxCollector,
    Specialists.Scientist,
  ],
  luxuries: Luxuries,
  specialistRules: (game: Game) =>
    cityYieldRules(
      game.cityImprovements,
      game.playerGovernments,
      game.specialists,
      game.tradeRoutes
    ).filter((rule) => rule.id()?.includes('/yield/specialist/')),
});

testDisorder('great-people-civ1', {
  register,
  happinessRules: (game: Game) => [
    ...happinessYields(
      game.cityGrowth,
      game.playerGovernments,
      game.units,
      game.cities,
      game.difficulty,
      game.clients
    ),
    ...civilDisorder(game.cityGrowth, game.specialists, game.pendingEffects),
  ],
});

testJoined('great-people-civ1', {
  register,
  entertainer: Specialists.Entertainer,
  taxCollector: Specialists.TaxCollector,
  scientist: Specialists.Scientist,
  specialistRules: (game: Game) =>
    cityYieldRules(
      game.cityImprovements,
      game.playerGovernments,
      game.specialists,
      game.tradeRoutes
    ).filter((rule) => rule.id()?.includes('/yield/specialist/')),
  buildings: {
    modifierRules: (game: Game) =>
      cityImprovementYieldRules(game.cityImprovements),
    multiplied: [
      [GreatScientist, Library],
      [GreatEngineer, Factory],
    ],
  },
});

testImprovementYields('great-people-civ1', {
  register,
  workedTileRules: (game: Game) =>
    cityYieldRules(
      game.cityImprovements,
      game.playerGovernments,
      game.specialists,
      game.tradeRoutes
    ).filter((rule) => rule.id() === 'civ1-city:city/yield/worked-tiles'),
  modifierRules: (game: Game) =>
    cityImprovementYieldRules(game.cityImprovements),
  Library,
});

describe('great-people-civ1: great improvements', (): void => {
  it('should have each great improvement add 3 of its yield to its tile', async (): Promise<void> => {
    const { city, game } = await setUp(register),
      tile = city.tile().getNeighbour('e');

    improvementYields.forEach(([Improvement, YieldType, value]): void => {
      const improvement = new Improvement(tile, game.rules);

      game.tileImprovements.register(improvement);
      tile.clearYieldCache(null);

      expect(
        tile
          .yields()
          .filter((tileYield) => tileYield instanceof YieldType)
          .map((tileYield) => [tileYield.value(), tileYield.values()[0][1]])
      ).to.eql([[value, Improvement.name]]);

      game.tileImprovements.unregister(improvement);
    });
    expect(improvementYields.map(([, YieldType]) => YieldType.name)).to.eql([
      'Research',
      'Production',
      'Trade',
      'Luxuries',
    ]);
  });

  it("should have a Citadel stop an enemy unit beside it staying fortified, as Civilization's units have no hit points", async (): Promise<void> => {
    const { city, game } = await setUp(register),
      unit = new Unit(null, city.player(), city.tile(), game.rules),
      fortified = new Fortified(unit);

    game.unitImprovements.register(fortified);
    unit.setBusy(new BusyFortified());
    game.rules.process(
      CitadelEffect,
      unit,
      new Citadel(city.tile(), game.rules),
      city.player()
    );

    expect(game.unitImprovements.getByUnit(unit)).to.eql([]);
    expect(unit.busy()).to.equal(null);
  });
});
