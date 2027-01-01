import * as attackModule from '@civ-clone/base-unit-action-attack/Attack';
import * as bribeModule from '@civ-clone/base-unit-action-bribe-unit/BribeUnit';
import * as orderCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/orders';
import {
  BattleFoughtType,
  BattleStrengths,
  attackStrengths,
  registerGreatGenerals,
  stepsBetween,
} from '@civ-clone/base-great-general/greatGenerals';
import { GENERAL_AURA, GENERAL_POINTS, GENERAL_THRESHOLD } from './numbers';
import BattleStrength from '@civ-clone/base-unit-action-attack/Rules/BattleStrength';
import Game from '@civ-clone/core-game/Game';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatGeneralAuraRange from '@civ-clone/base-great-general/Rules/GreatGeneralAuraRange';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitTrait from '@civ-clone/core-unit/UnitTrait';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

type TraitType = typeof UnitTrait;

/** The function exported as `name` from `module`, or `null`: for a module every release has, so nothing is imported an older one lacks. */
const exported = <T>(module: object, name: string): T | null => {
  const value = (module as Record<string, unknown>)[name];

  return typeof value === 'function' ? (value as T) : null;
};

/**
 * base-unit-action-attack's `BattleFought`, from the copy the sets use (`attack`, its `Attack` module, which gives it
 *  from the release that has it), or `null` from one before: then the points come from a `Defeated` rule instead.
 */
export const battleFoughtOf = (
  attack: object = attackModule
): BattleFoughtType | null =>
  exported<BattleFoughtType>(attack, 'BattleFought');

/**
 * The traits a great person has where the sets' releases have them: base-unit-action-bribe-unit's `Unbribable` (from
 *  `bribe`, its `BribeUnit` module) and base-unit-action-rules' `NoHomeCity` (from `orders`, its order criteria). Each
 *  only where its release gives it.
 */
export const greatPersonTraitsOf = (
  bribe: object = bribeModule,
  orders: object = orderCriteria
): TraitType[] =>
  [
    exported<TraitType>(bribe, 'Unbribable'),
    exported<TraitType>(orders, 'NoHomeCity'),
  ].filter((Trait): Trait is TraitType => Trait !== null);

// The strengths each game's battles are fought at, where its set's glue says (`useBattleStrengths`).
const battleStrengths = new WeakMap<object, BattleStrengths>();

/**
 * Has `game`'s Great Generals reckon the odds of a battle at `strengths`: a set's glue calls it for a set that fights
 *  in its own way (Civilization II's rounds, base-combat-rounds' `roundsStrengths`). Without, the single roll's
 *  (base-great-general's `attackStrengths`).
 */
export const useBattleStrengths = (
  game: object,
  strengths: BattleStrengths
): void => {
  battleStrengths.set(game, strengths);
};

/**
 * The strengths `game`'s battles are fought at, for its Great Generals: its set's glue's, else the single roll's, with
 *  the sets' `BattleStrength` rules (Civ1's difficulty handicaps). A set fighting in rounds has its own instead.
 */
export const battleStrengthsOf = (game: Game): BattleStrengths => {
  const given = battleStrengths.get(game);

  if (given !== undefined) {
    return given;
  }

  let strengths = singleRollStrengths.get(game);

  if (strengths === undefined) {
    strengths = attackStrengths(game.rules, BattleStrength);
    singleRollStrengths.set(game, strengths);
  }

  return strengths;
};

/** The strengths `game`'s set's glue gave (`useBattleStrengths`), or `null` where it gave none. */
export const givenBattleStrengthsOf = (game: object): BattleStrengths | null =>
  battleStrengths.get(game) ?? null;

// The single roll's strengths, made once for each game.
const singleRollStrengths = new WeakMap<object, BattleStrengths>();

// The games whose Generals also come from experience, and whose joined Generals give it (great-people-promotions).
const fromExperience = new WeakSet<object>();

/** Notes that `game`'s Great Generals also come from experience, and a joined one gives it: Promotions' glue says. */
export const generalsFromExperience = (game: object): void => {
  fromExperience.add(game);
};

/** Whether `game`'s Great Generals also come from experience (`generalsFromExperience`), for its Civilopedia. */
export const generalsCountExperience = (game: object): boolean =>
  fromExperience.has(game);

/**
 * Great Generals, in `game` (base-great-general): points from battles won at war against the odds, for the winner's
 *  player (at `BattleFought`, where the sets' base-unit-action-attack has it, `battleFoughtOf`; before, a `Defeated`
 *  rule ahead of the sets' own), their own threshold, rising with each General born (`GENERAL_THRESHOLD`), and the
 *  General's aura (`GENERAL_AURA`). The odds are at the strengths a set's glue gives (`useBattleStrengths`), or else
 *  those `BattleFought` says the battle was fought at, where it says, or else the single roll's.
 */
export const registerGenerals = (
  game: Game,
  {
    BattleFought = battleFoughtOf(),
  }: { BattleFought?: BattleFoughtType | null } = {}
): void => {
  registerGreatGenerals(game, {
    prefix: 'great-people',
    BattleFought,
    // Asked at each battle, as a set's glue may be registered after the add-on.
    strengths: (attacker, defender, action) =>
      battleStrengthsOf(game)(attacker, defender, action),
    // The strengths `BattleFought` says a battle was fought at, unless a set's glue gave its own: the rounds' modifiers,
    //  which base-combat-rounds' resolver doesn't report.
    useFought: (): boolean => givenBattleStrengthsOf(game) === null,
    points: GENERAL_POINTS,
    threshold: GENERAL_THRESHOLD,
    aura: GENERAL_AURA,
  });
};

/**
 * The tiles of `player`'s units whose aura `unit` may change by coming to, or going from, any of `tiles`: those within the
 *  aura's range of one (`GreatGeneralAuraRange`, in moves, as `auraOf` counts them), but for great people, who never have
 *  one. None where `unit` is no Great General, so it costs nothing to ask of every unit's move, nor where no rule gives
 *  it a range.
 */
export const auraTiles = (
  unit: Unit,
  player: Player,
  tiles: Tile[],
  game: Pick<Game, 'rules' | 'units'> = defaultGame
): Tile[] => {
  if (!(unit instanceof GreatGeneral)) {
    return [];
  }

  const range = game.rules
    .process(GreatGeneralAuraRange, unit)
    .find(
      (answer: unknown): answer is number =>
        typeof answer === 'number' && answer >= 0
    );

  if (range === undefined) {
    return [];
  }

  return [
    ...new Set(
      game.units
        .getByPlayer(player)
        .filter(
          (other: Unit): boolean =>
            !(other instanceof GreatPerson) &&
            tiles.some(
              (tile: Tile): boolean => stepsBetween(tile, other.tile()) <= range
            )
        )
        .map((other: Unit): Tile => other.tile())
    ),
  ];
};
