import { GreatArtist, GreatGeneral } from '@civ-clone/core-great-person/Kinds';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GrantPromotion from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import Criterion from '@civ-clone/core-rule/Criterion';
import JoinedGeneralExperience from '../JoinedGeneralExperience';
import PromotionClass from '@civ-clone/core-unit-promotion/Rules/PromotionClass';
import Unit from '@civ-clone/core-unit/Unit';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import { expect } from 'chai';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import {
  EXPERIENCE_SHARE,
  generalExperienceRules,
  joinedGeneralExperienceRules,
  register,
} from '../registerRules';
import {
  battlePointsRules,
  battleRules,
  battleWon,
  greatGeneralThresholdRules,
  greatGeneralPointsOf,
} from '@civ-clone/base-great-general/greatGenerals';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import ExperienceGained from '@civ-clone/base-unit-experience/Rules/ExperienceGained';
import { greatGeneralProgress } from '@civ-clone/base-great-general/GreatGeneralProgress';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatPersonBorn from '@civ-clone/core-great-person/Rules/GreatPersonBorn';
import Land from '@civ-clone/base-unit-type-land/Land';
import { Land as LandTerrain } from '@civ-clone/core-terrain/Types';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Rule from '@civ-clone/core-rule/Rule';
import { squaredLevelThresholdRules } from '@civ-clone/base-unit-experience/numbers';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import UnitYield from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { Attack } from '@civ-clone/core-unit/Yields';
import { addJoined } from '@civ-clone/core-great-person/greatPeople';
import {
  experienceDependencies,
  experienceOf,
} from '@civ-clone/base-unit-experience/experience';
import { experienceRules } from '@civ-clone/base-unit-experience/experienceRules';
import { joinedGeneralRules } from '@civ-clone/base-unit-action-great-person/join';

class Soldier extends Unit {}

// A land unit.
class Trooper extends Land {}

// A row of plains.
class Row extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

class Plains extends LandTerrain {}
class Messenger extends Unit {}

// A game with Civilization IV's levels (2, 5, 10 …), where a Soldier can gain experience and a Messenger can't, and a
//  rule like Promotions' own turning any other veteran from a building into a point of experience.
const setUp = () => {
  const game = new Game(),
    grant = (unit: Unit, source: unknown) =>
      grantPromotion(
        unit,
        Veteran,
        'building',
        {
          ruleRegistry: game.rules,
          unitImprovementRegistry: game.unitImprovements,
        },
        source
      ),
    unit = (Type: typeof Unit): Unit =>
      new Type(null, null as never, null as never, game.rules);

  game.rules.register(
    ...squaredLevelThresholdRules(),
    new PromotionClass(
      new Criterion((UnitType: typeof Unit): boolean => UnitType === Soldier),
      new Effect((): string => 'soldier')
    ),
    new GrantPromotion(new Low(), new Effect(() => ({ xp: 1 }))),
    ...joinedGeneralExperienceRules(game)
  );

  return { game, grant, unit };
};

describe('great-people-promotions', (): void => {
  it("should give a unit built where a Great General has joined enough experience for its next level, not a veteran's", (): void => {
    const { game, grant, unit } = setUp(),
      soldier = unit(Soldier);

    expect(grant(soldier, GreatGeneral)).to.eql({ xp: 2 });
    expect(game.unitImprovements.getByUnit(soldier)).to.eql([]);
  });

  it('should leave grants from anything else, and a unit that gains no experience, to the other rules', (): void => {
    const { game, grant, unit } = setUp(),
      messenger = unit(Messenger);

    expect(grant(unit(Soldier), 'Barracks')).to.eql({ xp: 1 });
    expect(grant(messenger, GreatGeneral)).to.eql({ xp: 1 });
  });

  it('should give no experience for a kind with no answer, and take the amount from the rule', (): void => {
    const { game, grant, unit } = setUp();

    expect(grant(unit(Soldier), GreatArtist)).to.eql({ xp: 0 });

    game.rules.register(
      new JoinedGeneralExperience(new Low(), new Effect((): number => 7))
    );

    expect(grant(unit(Soldier), GreatArtist)).to.eql({ xp: 7 });
    expect(grant(unit(Soldier), GreatGeneral)).to.eql({ xp: 2 });
  });

  it("should give a unit built with a Barracks where a Great General has joined only the Barracks' experience", (): void => {
    const { game } = setUp(),
      city = new City(null as never, null as never, 'City', game.rules),
      build = (): Unit =>
        new Soldier(city, null as unknown as Player, null as never, game.rules);

    game.rules.register(
      ...experienceRules(game),
      // A Soldier can attack.
      new UnitYield(
        new Effect((unit: Unit, unitYield: Yield): void => {
          if (unitYield instanceof Attack) {
            unitYield.set(1);
          }
        })
      ),
      ...joinedGeneralRules(game, { prefix: 'test', Veteran })
    );
    addJoined(city, GreatGeneral, game);

    const general = build();

    // The General's alone: enough for the next level.
    expect(experienceOf(general, experienceDependencies(game))).to.equal(2);

    // As a set's Barracks do, before the General's rule: Promotions turns it into a point of experience.
    game.rules.register(
      new UnitCreated(
        new Effect((unit: Unit): void => {
          grantPromotion(
            unit,
            Veteran,
            'building',
            {
              ruleRegistry: game.rules,
              unitImprovementRegistry: game.unitImprovements,
            },
            'Barracks'
          );
        })
      )
    );

    const both = build();

    expect(experienceOf(both, experienceDependencies(game))).to.equal(1);
    expect(game.unitImprovements.getByUnit(both)).to.eql([]);
  });
});

describe('great-people-promotions: experience towards a Great General', (): void => {
  // Two players met, so at war, the player's Soldier having beaten the rival's; or never met, so not at war.
  const battle = (met: boolean = true) => {
    const game = new Game(),
      player = new Player(game.rules),
      rival = new Player(game.rules),
      soldier = (owner: Player): Unit =>
        new Soldier(null, owner, null as never, game.rules),
      winner = soldier(player),
      loser = soldier(rival);

    game.rules.register(
      new UnitYield(
        new Effect((unit: Unit, unitYield: Yield): void => {
          if (unitYield instanceof Attack) {
            unitYield.set(1);
          }
        })
      ),
      ...battlePointsRules(),
      ...generalExperienceRules(game)
    );
    if (met) {
      game.interactions.register(
        new Contact(player, rival, game.rules, game.turn)
      );
    }

    battleWon(game, (): [number, number] => [1, 1])(winner, loser, {
      unit: (): Unit => winner,
    } as never);

    return { game, player, winner };
  };

  it("should add a share of the experience a unit gains in a battle that counted to its player's points", (): void => {
    const { game, player, winner } = battle(),
      progress = (): number => greatGeneralPointsOf(player, game);

    // The battle's own point, at even odds.
    expect(progress()).to.equal(1);

    game.rules.process(ExperienceGained, winner, 4, 'battle');
    expect(progress()).to.equal(1 + 4 * EXPERIENCE_SHARE);
    expect(
      game.extension(greatGeneralProgress).getByPlayer(player)?.earned()
    ).to.eql({ battle: 1, experience: 4 * EXPERIENCE_SHARE });
  });

  it('should count a battle heard by both rules once, and its experience once', (): void => {
    class Fought extends Rule<[Unit, Unit, unknown], void> {}

    const game = new Game(),
      player = new Player(game.rules),
      rival = new Player(game.rules),
      winner = new Soldier(null, player, null as never, game.rules),
      loser = new Soldier(null, rival, null as never, game.rules),
      action = { unit: (): Unit => winner };

    game.rules.register(
      new UnitYield(
        new Effect((unit: Unit, unitYield: Yield): void => {
          if (unitYield instanceof Attack) {
            unitYield.set(1);
          }
        })
      ),
      ...battlePointsRules(),
      ...battleRules(game, {
        BattleFought: Fought,
        strengths: (): [number, number] => [1, 1],
      }),
      ...generalExperienceRules(game),
      // As base-unit-experience gives the winner its experience, once, at `Defeated`.
      new Defeated(
        new Low(),
        new Effect((loser: Unit, winner: Unit): void => {
          game.rules.process(ExperienceGained, winner, 4, 'battle');
        })
      )
    );
    game.interactions.register(
      new Contact(player, rival, game.rules, game.turn)
    );

    game.rules.process(Fought, winner, loser, action);
    game.rules.process(Defeated, loser, winner, action);

    expect(
      game.extension(greatGeneralProgress).getByPlayer(player)?.earned()
    ).to.eql({ battle: 1, experience: 4 * EXPERIENCE_SHARE });
  });

  it('should have a General its experience brings born with the unit only where it may be: a land unit, on land', async (): Promise<void> => {
    // Where the General the experience of a win by a `Kind` on 3 brings is born: the battle gives 1, the experience 4.
    const bornAt = async (Kind: typeof Unit): Promise<number[]> => {
      const game = new Game(),
        world = await new World(
          new Row(1, 6),
          game.rules,
          game.landMasses
        ).build(),
        player = new Player(game.rules),
        rival = new Player(game.rules),
        city = new City(player, world.get(0, 0), 'City', game.rules),
        born: Tile[] = [],
        winner = new Kind(null, player, world.get(3, 0), game.rules),
        loser = new Soldier(null, rival, world.get(4, 0), game.rules);

      game.cities.register(city);
      game.rules.register(
        new UnitYield(
          new Effect((unit: Unit, unitYield: Yield): void => {
            if (unitYield instanceof Attack) {
              unitYield.set(1);
            }
          })
        ),
        ...battlePointsRules(),
        ...greatGeneralThresholdRules(game, { numbers: { first: 3 } }),
        ...generalExperienceRules(game, { share: 1 }),
        new GreatPersonBorn(
          new Effect((general: Unit): void => {
            born.push(general.tile());
          })
        )
      );
      game.interactions.register(
        new Contact(player, rival, game.rules, game.turn)
      );

      battleWon(game, (): [number, number] => [1, 1])(winner, loser, {
        unit: (): Unit => winner,
      } as never);
      game.rules.process(ExperienceGained, winner, 4, 'battle');

      return born.map((tile: Tile): number => tile.x());
    };

    // A land unit's: born where it stands.
    expect(await bornAt(Trooper)).to.eql([3]);
    // Any other unit's (an aircraft, say): in the nearest city.
    expect(await bornAt(Soldier)).to.eql([0]);
  });

  it("should add nothing for experience from anything but battle, nor for a battle that didn't count", (): void => {
    const counted = battle();

    counted.game.rules.process(ExperienceGained, counted.winner, 4, 'building');
    expect(greatGeneralPointsOf(counted.player, counted.game)).to.equal(1);

    const unmet = battle(false);

    unmet.game.rules.process(ExperienceGained, unmet.winner, 4, 'battle');
    expect(greatGeneralPointsOf(unmet.player, unmet.game)).to.equal(0);
  });

  it('should be registered with the add-ons', (): void => {
    const game = new Game();

    register(game);

    expect(
      game.rules
        .entries()
        .map((rule): string => rule.id() ?? '')
        .filter((id): boolean => id.includes('great-general'))
    ).to.eql([
      'great-people-promotions:great-general/experience-points/share',
      'great-people-promotions:unit/experience-gained/great-general-points',
    ]);
  });
});
