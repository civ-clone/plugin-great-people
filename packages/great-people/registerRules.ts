import City from '@civ-clone/core-city/City';
import GreatImprovementBuilt from '@civ-clone/base-unit-action-great-person/Rules/GreatImprovementBuilt';
import GreatPersonJoined from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoined';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import {
  VetoRule,
  citadelRules,
  greatImprovementVetoes,
  registerGreatImprovements,
} from '@civ-clone/base-great-improvement/greatImprovements';
import * as workerCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import {
  joinRules,
  joinedGeneralRules,
  joinedYieldRules,
} from '@civ-clone/base-unit-action-great-person/join';
import { improveRules } from '@civ-clone/base-unit-action-great-person/improve';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import { GoldenAgeCause } from '@civ-clone/base-golden-age/causes';
import GoldenAgeEnded from '@civ-clone/base-golden-age/Rules/GoldenAgeEnded';
import GoldenAgeStarted from '@civ-clone/base-golden-age/Rules/GoldenAgeStarted';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonBorn from '@civ-clone/core-great-person/Rules/GreatPersonBorn';
import EngineerSpecialist from './EngineerSpecialist';
import Farmland from '@civ-clone/base-tile-improvement-farmland/Farmland';
import GreatPersonHurried from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurried';
import GreatPersonTraded from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTraded';
import Irrigation from '@civ-clone/base-tile-improvement-irrigation/Irrigation';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
import Unit from '@civ-clone/core-unit/Unit';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { goldenAgeRules } from '@civ-clone/base-unit-action-great-person/goldenAge';
import { hurryRules } from '@civ-clone/base-unit-action-great-person/hurry';
import { tradeMissionRules } from '@civ-clone/base-unit-action-great-person/trade';
import { greatPersonTraitsOf, registerGenerals } from './generals';
import { keepGreatPersonName, nameGreatPerson } from './names';
import { greatPersonUnitRules } from '@civ-clone/base-unit-action-great-person/unitRules';
import { registerGoldenAges } from '@civ-clone/base-golden-age/goldenAge';
import { registerGreatPeople } from '@civ-clone/core-great-person/greatPeople';
import { registerGreatPersonStrategies } from '@civ-clone/base-strategy-great-person/register';
import { researchRules } from '@civ-clone/base-unit-action-great-person/research';

/** Told to the engine's listeners when a great person is born: the great person, and the city it was born in. */
export const GREAT_PERSON_BORN = 'great-people:born';

/**
 * Told to the engine's listeners when a golden age starts, or one on is lengthened: the player, its cause, the turns
 *  it adds and whether it lengthened one.
 */
export const GOLDEN_AGE_STARTED = 'great-people:golden-age-started';

/**
 * Told to the engine's listeners when a great work is made (with Culture, `@civ-clone/great-people-culture`): its player
 *  and the city. Not the great person, used up by then.
 */
export const GREAT_WORK_CREATED = 'great-people:great-work-created';

/** Told to the engine's listeners when a player's golden age ends: the player. */
export const GOLDEN_AGE_ENDED = 'great-people:golden-age-ended';

/**
 * Told to the engine's listeners when a great person hurries a build: its player, the city and the shields. Not the
 *  great person, which is used up by then.
 */
export const GREAT_PERSON_HURRIED = 'great-people:hurried';

/**
 * Told to the engine's listeners when a great person's trade mission brings gold: its player, the rival's city and
 *  the gold. Not the great person, which is used up by then.
 */
export const GREAT_PERSON_TRADED = 'great-people:traded';

/**
 * Told to the engine's listeners when a great person joins a city for good: its player, the city and the great
 *  person's kind. Not the great person, which is used up by then.
 */
export const GREAT_PERSON_JOINED = 'great-people:joined';

/**
 * Told to the engine's listeners when a great person builds a great improvement: its player, the tile and the
 *  improvement. Not the great person, which is used up by then.
 */
export const GREAT_IMPROVEMENT_BUILT = 'great-people:improvement-built';

/**
 * base-unit-action-rules' `CanImprove`, from the copy the sets use (`criteria`, its worker criteria, which give it
 *  from the release that has it), or `null` from one before: a module every release has, so nothing is imported that
 *  an older one lacks.
 */
export const canImproveOf = (
  criteria: object = workerCriteria
): VetoRule | null => {
  const CanImprove = (criteria as Record<string, unknown>)['CanImprove'];

  return typeof CanImprove === 'function' ? (CanImprove as VetoRule) : null;
};

/**
 * The rules that keep workers from being offered what a great improvement took the place of on its tile
 *  (base-great-improvement's `greatImprovementVetoes`), of the `CanImprove` type `criteria` give (`canImproveOf`):
 *  none where they give none.
 */
export const vetoRules = (
  game: Pick<Game, 'tileImprovements'>,
  criteria: object = workerCriteria
): Rule<[Tile, typeof TileImprovement, Player], boolean>[] => {
  const CanImprove = canImproveOf(criteria);

  return CanImprove === null
    ? []
    : greatImprovementVetoes(CanImprove, game, { prefix: 'great-people' });
};

/**
 * The tickable Great people add-on, in `game`: each city's points banked once a turn and its great people born
 *  (`core-great-person`); golden ages, from great people and from the happiness meter (`base-golden-age`); what a great
 *  person is as a unit, the Great Scientist's research and the order to start a golden age
 *  (`base-unit-action-great-person`), the Great Engineer's hurrying and the Great Merchant's trade missions, which
 *  computer players use (`base-strategy-great-person`), with each city's trade over its last 8 turns recorded for the
 *  missions. A great person other than the General can join a city for good, and a General joining makes the city's
 *  new units veterans (`joinRules`); each can build its kind's great tile improvement at once (`improveRules`,
 *  base-great-improvement), the General a Citadel, and workers aren't offered what it took the place of on its tile
 *  where the sets have base-unit-action-rules' `CanImprove` (`canImproveOf`; before, what they build there is taken
 *  off again); computer players build with a great person that has nothing better to do where that takes no farming
 *  or mining away (`losesNothingOf`), and have it join a city otherwise. Each great person is
 *  given a real person's name when born (`nameGreatPerson`), which it keeps when it changes hands
 *  (`keepGreatPersonName`). The engine's listeners are told of each birth
 *  (`GREAT_PERSON_BORN`), of golden ages starting and ending, of each build hurried and trade mission's gold, and of
 *  each joining and great improvement built.
 *
 * Great Generals come from battles won at war, against the odds most (`registerGenerals`, base-great-general), with
 *  their own threshold, and give the units near them an aura; computer players keep theirs with their largest stack,
 *  build Citadels near the border with them, or join a city with no war.
 *
 * Great people can't be bribed and are never given a home city where the sets' releases have
 *  base-unit-action-bribe-unit's `Unbribable` and base-unit-action-rules' `NoHomeCity` (`greatPersonTraitsOf`); before,
 *  they can be bribed (at a price of 0, as they cost nothing to build) and given a home city.
 *
 * What earns points, what a great person who has joined adds and what each great improvement yields and does (the
 *  Citadel's effect), how many a great person takes, which kind is born, how long a golden age lasts, what it adds and
 *  what fills the meter are each set's glue's (`great-people-civ1`, `great-people-civ2`), which a game with this add-on
 *  and that set has too.
 */
export const register = (game: Game): void => {
  registerGreatPeople(game, {
    prefix: 'great-people',
    history: { yield: Trade },
  });
  game.classes.register(EngineerSpecialist);
  registerGoldenAges(game, { prefix: 'great-people' });
  registerGreatImprovements(game, { prefix: 'great-people' });

  game.rules.register(...vetoRules(game));
  registerGenerals(game);

  game.rules.register(
    ...greatPersonUnitRules({
      prefix: 'great-people',
      traits: greatPersonTraitsOf(),
    }),
    ...researchRules(game, { prefix: 'great-people' }),
    ...goldenAgeRules(game, { prefix: 'great-people' }),
    ...hurryRules(game, { prefix: 'great-people' }),
    ...tradeMissionRules(game, { prefix: 'great-people' }),
    ...joinRules(game, { prefix: 'great-people' }),
    ...joinedYieldRules(game, { prefix: 'great-people' }),
    ...joinedGeneralRules(game, { prefix: 'great-people', Veteran }),
    ...improveRules(game, { prefix: 'great-people' }),
    ...citadelRules(game, { prefix: 'great-people' }),
    new GreatPersonJoined(
      'great-people:great-person/joined/tell',
      new Effect((unit: Unit, city: City): void => {
        game.engine.emit(
          GREAT_PERSON_JOINED,
          unit.player(),
          city,
          unit.constructor
        );
      })
    ),
    new GreatImprovementBuilt(
      'great-people:great-person/improvement-built/tell',
      new Effect((unit: Unit, improvement: TileImprovement): void => {
        game.engine.emit(
          GREAT_IMPROVEMENT_BUILT,
          unit.player(),
          improvement.tile(),
          improvement
        );
      })
    ),
    new GreatPersonHurried(
      'great-people:great-person/hurried/tell',
      new Effect((unit: Unit, city: City, shields: number): void => {
        game.engine.emit(GREAT_PERSON_HURRIED, unit.player(), city, shields);
      })
    ),
    new GreatPersonTraded(
      'great-people:great-person/traded/tell',
      new Effect((unit: Unit, city: City, gold: number): void => {
        game.engine.emit(GREAT_PERSON_TRADED, unit.player(), city, gold);
      })
    ),
    new GreatPersonBorn(
      'great-people:great-person/born/name',
      new High(),
      new Effect((greatPerson: GreatPerson): void =>
        nameGreatPerson(greatPerson, game)
      )
    ),
    new Transferred(
      'great-people:great-person/transferred/name',
      // Before the sets' own rules, which tell the engine's listeners of the transfer.
      new High(),
      new Effect(
        (
          unit: Unit,
          _to: Player,
          _from: Player,
          previousName?: string | null
        ): void => keepGreatPersonName(unit, previousName)
      )
    ),
    new GreatPersonBorn(
      'great-people:great-person/born/tell',
      new Effect((greatPerson: GreatPerson, city: City): void => {
        game.engine.emit(GREAT_PERSON_BORN, greatPerson, city);
      })
    ),
    new GoldenAgeStarted(
      'great-people:golden-age/started/tell',
      new Effect(
        (
          player: Player,
          cause: GoldenAgeCause,
          turns: number,
          extended: boolean
        ): void => {
          game.engine.emit(GOLDEN_AGE_STARTED, player, cause, turns, extended);
        }
      )
    ),
    new GoldenAgeEnded(
      'great-people:golden-age/ended/tell',
      new Effect((player: Player): void => {
        game.engine.emit(GOLDEN_AGE_ENDED, player);
      })
    )
  );
  registerGreatPersonStrategies(game, {
    hurry: true,
    trade: true,
    engineer: EngineerSpecialist,
    settle: 'choose',
    multipliers: multipliersOf(game),
    losesNothing: losesNothingOf(game),
    generals: true,
  });
};

/**
 * Whether a great improvement on a tile takes nothing away, for computer players: whether it has no Irrigation,
 *  Farmland or Mine, which a great improvement takes the place of (base-great-improvement). Roads and the like stay.
 */
export const losesNothingOf =
  (game: Pick<Game, 'tileImprovements'>) =>
  (tile: Tile): boolean =>
    !game.tileImprovements
      .getByTile(tile)
      .some(
        (improvement: TileImprovement): boolean =>
          improvement instanceof Irrigation ||
          improvement instanceof Farmland ||
          improvement instanceof Mine
      );

/**
 * The buildings that multiply what a great person of each kind adds to a city, by class name, as both sets name them:
 *  research, shields, gold, and luxuries.
 */
export const MULTIPLIERS: { [kind: string]: string[] } = {
  GreatScientist: ['Library', 'University', 'ResearchLab'],
  GreatEngineer: [
    'Factory',
    'PowerPlant',
    'HydroPlant',
    'NuclearPlant',
    'SolarPlant',
    'ManufacturingPlant',
  ],
  GreatMerchant: ['Marketplace', 'Bank', 'StockExchange'],
  GreatArtist: ['Marketplace', 'Bank', 'StockExchange'],
};

/** How many of `city`'s buildings multiply what a great person of `Kind` adds (`MULTIPLIERS`), for computer players. */
export const multipliersOf =
  (game: Pick<Game, 'cityImprovements'>) =>
  (city: City, Kind: typeof GreatPerson): number =>
    game.cityImprovements
      .getByCity(city)
      .filter((improvement): boolean =>
        (MULTIPLIERS[Kind.name] ?? []).includes(improvement.constructor.name)
      ).length;

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
