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
import * as Governments from '@civ-clone/civ2-government/Governments';
import {
  Forest,
  Grassland,
  Hills,
  Ocean,
  Plains,
} from '@civ-clone/civ2-world/Terrains';
import {
  Irrigation,
  Mine,
  Pollution,
} from '@civ-clone/civ2-world/TileImprovements';
import {
  citizensOf,
  goldenAgeTileStep,
  improvementYields,
  register,
  specialists,
  wonders,
} from '../registerRules';
import { GOLDEN_AGE } from '@civ-clone/base-golden-age/goldenAge';
import Game from '@civ-clone/core-game/Game';
import Government from '@civ-clone/core-government/Government';
import { LEADER_CELEBRATION } from '@civ-clone/civ2-city/lib/celebrating';
import LandMassRegistry from '@civ-clone/core-world/LandMassRegistry';
import { PendingEffect } from '@civ-clone/core-pending-effect';
import Player from '@civ-clone/core-player/Player';
import { Production } from '@civ-clone/civ2-city/Yields';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Land } from '@civ-clone/core-terrain/Types';
import Terrain from '@civ-clone/core-terrain/Terrain';
import World from '@civ-clone/core-world/World';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { civ4Production } from '@civ-clone/base-golden-age/styles';
import stagedHappiness from '@civ-clone/civ2-city-happiness/lib/stagedHappiness';
import tileYield from '@civ-clone/civ2-city/Rules/City/tile-yield';
import { tileYieldSteps } from '@civ-clone/civ2-city/lib/tileYieldPipeline';
import worldTileYield from '@civ-clone/civ2-world/Rules/Tile/yield';
import worldYieldModifier from '@civ-clone/civ2-world/Rules/Tile/yield-modifier';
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

class LandGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Land());
  }
}

describe('great-people-civ2: golden ages', (): void => {
  const governments = [
      Governments.Anarchy,
      Governments.Despotism,
      Governments.Monarchy,
      Governments.Communism,
      Governments.Fundamentalism,
      Governments.Republic,
      Governments.Democracy,
    ],
    // The tiles, as civ2-city's own tests lay them: each a terrain and its improvements.
    tiles: [typeof Terrain, (typeof TileImprovement)[]][] = [
      [Hills, [Mine]],
      [Forest, []],
      [Plains, [Irrigation]],
      [Grassland, []],
      [Forest, [Pollution]],
      [Hills, [Mine, Pollution]],
      [Ocean, []],
    ],
    // What `tiles` give a city of `government`'s, celebrating or not, with a golden age on or not, through
    //  civ2-world's square rules, civ2-city's steps and the glue's shield, as `City#tileYields` has them.
    shields = async (
      government: typeof Government,
      { celebrating = false, goldenAge = false } = {}
    ): Promise<number[]> => {
      const ruleRegistry = new RuleRegistry(),
        tileImprovementRegistry = new TileImprovementRegistry(),
        terrainFeatureRegistry = new TerrainFeatureRegistry(),
        playerGovernmentRegistry = {
          getByPlayer: () => ({
            is: (...Types: (typeof Government)[]) =>
              Types.some((Type) => Type === government),
            get: () => new government(),
          }),
        } as any,
        playerResearchRegistry = {
          getByPlayer: () => ({ completed: () => false }),
        } as any,
        celebrations = {
          getByTarget: () =>
            celebrating ? [{ handler: () => LEADER_CELEBRATION }] : [],
        } as any,
        game = new Game(),
        world = await new World(
          new LandGenerator(5, 5),
          ruleRegistry,
          new LandMassRegistry()
        ).build(),
        player = new Player(ruleRegistry),
        city = new City(player, world.get(2, 2), 'Test', ruleRegistry);

      ruleRegistry.register(
        ...worldTileYield(tileImprovementRegistry, terrainFeatureRegistry),
        ...worldYieldModifier(
          tileImprovementRegistry,
          playerGovernmentRegistry
        ),
        ...tileYield(
          tileImprovementRegistry,
          playerGovernmentRegistry,
          playerResearchRegistry,
          celebrations
        ),
        ...civ4Production(game, {
          prefix: 'test',
          priority: goldenAgeTileStep,
        })
      );

      if (goldenAge) {
        game.pendingEffects.register(
          new PendingEffect(GOLDEN_AGE, player, {
            firstTurn: '0',
            endTurn: '99',
          })
        );
      }

      return tiles.map(([TerrainType, Improvements], x) => {
        const tile = world.get(x % 5, Math.floor(x / 5) * 4);

        tile.setTerrain(new TerrainType());
        Improvements.forEach((Improvement) =>
          tileImprovementRegistry.register(new Improvement(tile))
        );
        tile.clearYieldCache(player);

        return city
          .tileYields(tile)
          .filter((tileYield) => tileYield instanceof Production)
          .reduce((total, tileYield) => total + tileYield.value(), 0);
      });
    };

  it('should add a shield to each worked tile with shields, after the government and pollution, with every government, celebrating or not', async (): Promise<void> => {
    for (const government of governments) {
      for (const celebrating of [false, true]) {
        const without = await shields(government, { celebrating }),
          withOne = await shields(government, {
            celebrating,
            goldenAge: true,
          });

        expect(
          withOne,
          `${government.name}${celebrating ? ', celebrating' : ''}`
        ).to.eql(without.map((value) => value + (value >= 1 ? 1 : 0)));
      }
    }
  });

  it("should come after Despotism's penalty, so a Forest's 2 shields become 3", async (): Promise<void> => {
    const [, forest] = await shields(Governments.Despotism, {
      goldenAge: true,
    });

    expect(forest).to.equal(3);
  });

  it('should sit after pollution and before the floor in the pipeline', (): void => {
    expect(goldenAgeTileStep.value()).to.be.above(tileYieldSteps.pollution);
    expect(goldenAgeTileStep.value()).to.be.below(tileYieldSteps.floor);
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
