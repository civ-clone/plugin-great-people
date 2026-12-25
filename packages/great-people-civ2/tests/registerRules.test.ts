import {
  battleStrengthsOf,
  givenBattleStrengthsOf,
} from '@civ-clone/great-people/generals';
import * as Specialists from '@civ-clone/civ2-city/Specialists';
import * as Wonders from '@civ-clone/civ2-wonder/Wonders';
import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatPersonPoints,
  GreatScientistPoints,
} from '@civ-clone/core-great-person/Yields';
import { Grassland } from '@civ-clone/civ2-world/Terrains';
import {
  citizensOf,
  improvementYields,
  register,
  specialists,
  wonders,
} from '../registerRules';
import {
  GOLDEN_AGE,
  startGoldenAge,
} from '@civ-clone/base-golden-age/goldenAge';
import BaseProduction from '@civ-clone/base-terrain-yield-production/Production';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import { GREAT_PEOPLE } from '@civ-clone/base-golden-age/causes';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { Production } from '@civ-clone/civ2-city/Yields';
import Generator from '@civ-clone/core-world-generator/Generator';
import Terrain from '@civ-clone/core-terrain/Terrain';
import World from '@civ-clone/core-world/World';
import stagedHappiness from '@civ-clone/civ2-city-happiness/lib/stagedHappiness';
import tileYield from '@civ-clone/civ2-city/Rules/City/tile-yield';
import '@civ-clone/civ2-world/registerTerrains';
import '@civ-clone/civ2-world/registerTerrainFeatures';
import '@civ-clone/civ2-world/registerTileImprovements';
import City from '@civ-clone/core-city/City';
import Yield from '@civ-clone/core-yield/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import { expect } from 'chai';
import { HitPoints } from '@civ-clone/core-unit/Yields';
import UnitYield from '@civ-clone/core-unit/Rules/Yield';
import { Citadel } from '@civ-clone/base-great-improvement/Improvements';
import CitadelEffect from '@civ-clone/base-great-improvement/Rules/CitadelEffect';
import Unit from '@civ-clone/core-unit/Unit';
import {
  Factory,
  Library,
} from '@civ-clone/civ2-city-improvement/CityImprovements';
import cityImprovementYieldRules from '@civ-clone/civ2-city-improvement/Rules/City/yield-modifier';
import testImprovementYields from '@civ-clone/great-people/tests/lib/improvementYields';
import testJoined from '@civ-clone/great-people/tests/lib/joined';
import setUp from '@civ-clone/great-people/tests/lib/setUp';
import { Luxuries } from '@civ-clone/civ2-city/Yields';
import registerAvailableSpecialists from '@civ-clone/civ2-city/registerAvailableSpecialists';
import specialistAvailable, {
  specialistSize,
} from '@civ-clone/civ2-city/Rules/City/specialist-available';
import cityYieldRules from '@civ-clone/civ2-city/Rules/City/yield';
import testEngineers from '@civ-clone/great-people/tests/lib/engineers';
import testDisorder from '@civ-clone/great-people/tests/lib/disorder';
import civilDisorder from '@civ-clone/civ2-city-happiness/Rules/City/civil-disorder';
import happinessYields from '@civ-clone/civ2-city-happiness/Rules/City/yield';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import registerUnitRules from '@civ-clone/civ2-unit/registerRules';
import { register as registerWorld } from '@civ-clone/civ2-world/registerRules';
import {
  GreatEngineer,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Unit from '@civ-clone/core-unit/Unit';
import { Warrior } from '@civ-clone/civ2-unit/Units';
import { greatPersonUnitRules } from '@civ-clone/base-unit-action-great-person/unitRules';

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

describe('great-people-civ2', (): void => {
  it("should name every one of Civilization II's Wonders, each once", (): void => {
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

// Land everywhere, each tile's terrain set as it's needed.
class GrasslandGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Grassland());
  }
}

describe('great-people-civ2: golden ages', (): void => {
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
      'great-people-civ2:city/yield-modifier/golden-age',
      'great-people-civ2:research:city/yield-modifier/golden-age',
      'great-people-civ2:gold:city/yield-modifier/golden-age',
    ]);
  });

  it("should count a city's citizens for the meter as Civilization II's staged happiness does", async (): Promise<void> => {
    const { city, game } = await setUp(register, { size: 4 }),
      { content, happy, unhappy } = stagedHappiness(city, city.yields(), {
        cityGrowthRegistry: game.cityGrowth,
        playerGovernmentRegistry: game.playerGovernments,
        specialistRegistry: game.specialists,
      });

    expect(citizensOf(game)(city, city.yields())).to.eql({
      content,
      happy,
      unhappy,
    });
  });
});

testEngineers('great-people-civ2', {
  register,
  offerSetSpecialists: registerAvailableSpecialists,
  setSpecialists: [
    Specialists.Entertainer,
    Specialists.TaxCollector,
    Specialists.Scientist,
  ],
  luxuries: Luxuries,
  specialistRules: (game: Game) => [
    ...cityYieldRules(
      game.cityImprovements,
      game.playerGovernments,
      game.specialists,
      game.difficulty,
      game.clients
    ).filter((rule) => rule.id()?.includes('/yield/specialist/')),
    ...specialistAvailable(game.cityGrowth),
  ],
  sizeForOthers: specialistSize,
});

describe('great-people-civ2: walking', function (): void {
  this.timeout(60000);

  // Civilization II's zones of control, with civ2-unit's own rules: the unit stands at (3, 3) and steps west to
  //  (2, 3), both beside a Warrior of a rival at peace, on (3, 2), beside its city on (3, 1).
  const pastRival = async (Mover: typeof Unit): Promise<boolean> => {
    const game = new Game(),
      addPlayer = (): Player => {
        const player = new Player(game.rules);

        game.playerResearch.register(
          new PlayerResearch(player, new AdvanceRegistry(), game.rules)
        );

        return player;
      };

    registerWorld(game);
    registerUnitRules(game);
    game.rules.register(...greatPersonUnitRules({ prefix: 'test' }));

    const world = await new World(
        new GrasslandGenerator(7, 7),
        game.rules,
        game.landMasses
      ).build(),
      player = addPlayer(),
      rival = addPlayer(),
      rivalCity = new City(rival, world.get(3, 1), 'Rival', game.rules),
      mover = new Mover(null, player, world.get(3, 3), game.rules);

    game.cities.register(rivalCity);
    game.cityGrowth.register(new CityGrowth(rivalCity, game.rules));
    new Warrior(null, rival, world.get(3, 2), game.rules);
    game.interactions.register(new Peace(player, rival, game.rules));
    mover.moves().set(1);

    return mover
      .actions(world.get(2, 3))
      .some((action): boolean => action.constructor.name === 'Move');
  };

  it("should let a great person walk past a rival's unit at peace beside its city, which holds a Warrior up", async (): Promise<void> => {
    expect(await pastRival(GreatEngineer)).to.equal(true);
    expect(await pastRival(GreatMerchant)).to.equal(true);
    expect(await pastRival(Warrior)).to.equal(false);
  });
});

testDisorder('great-people-civ2', {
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
    ...civilDisorder(game.cityGrowth, game.specialists, game.playerGovernments),
  ],
});

testJoined('great-people-civ2', {
  register,
  entertainer: Specialists.Entertainer,
  taxCollector: Specialists.TaxCollector,
  scientist: Specialists.Scientist,
  specialistRules: (game: Game) =>
    cityYieldRules(
      game.cityImprovements,
      game.playerGovernments,
      game.specialists,
      game.difficulty,
      game.clients
    ).filter((rule) => rule.id()?.includes('/yield/specialist/')),
  buildings: {
    modifierRules: (game: Game) =>
      cityImprovementYieldRules({
        cityImprovementRegistry: game.cityImprovements,
        playerResearchRegistry: game.playerResearch,
        requirementRegistry: game.requirements,
        wonderRegistry: game.wonders,
      }),
    multiplied: [
      [GreatScientist, Library],
      [GreatEngineer, Factory],
    ],
  },
});

testImprovementYields('great-people-civ2', {
  register,
  workedTileRules: (game: Game) =>
    cityYieldRules(
      game.cityImprovements,
      game.playerGovernments,
      game.specialists,
      game.difficulty,
      game.clients
    ).filter((rule) => rule.id()?.endsWith('/yield/worked-tiles') ?? false),
  modifierRules: (game: Game) =>
    cityImprovementYieldRules({
      cityImprovementRegistry: game.cityImprovements,
      playerResearchRegistry: game.playerResearch,
      requirementRegistry: game.requirements,
      wonderRegistry: game.wonders,
    }),
  Library,
});

describe('great-people-civ2: great improvements', (): void => {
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

  it("should have a Citadel do a tenth of an enemy unit's hit points of damage to it, never killing it", async (): Promise<void> => {
    const { city, game } = await setUp(register),
      unit = new Unit(null, city.player(), city.tile(), game.rules),
      citadel = new Citadel(city.tile(), game.rules);

    game.rules.register(
      new UnitYield(
        new Effect((unit: Unit, unitYield: Yield): void => {
          if (unitYield instanceof HitPoints) {
            unitYield.set(20);
          }
        })
      )
    );

    game.rules.process(CitadelEffect, unit, citadel, city.player());
    expect(unit.hitPoints()).to.eql([18, 20]);

    unit.setDamage(17);
    game.rules.process(CitadelEffect, unit, citadel, city.player());
    expect(unit.hitPoints()).to.eql([1, 20]);

    game.rules.process(CitadelEffect, unit, citadel, city.player());
    expect(unit.hitPoints()).to.eql([1, 20]);
  });
});

describe('great-people-civ2: Great Generals', (): void => {
  it("should reckon a battle's odds at the strengths its rounds are fought at, not the single roll's", (): void => {
    const game = new Game(),
      unset = new Game();

    register(game);

    // The glue gives its rounds' strengths; a game without it has the single roll's.
    expect(givenBattleStrengthsOf(game)).to.not.null;
    expect(battleStrengthsOf(game)).to.equal(givenBattleStrengthsOf(game));
    expect(givenBattleStrengthsOf(unset)).to.null;
  });
});
