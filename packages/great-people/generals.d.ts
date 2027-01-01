import {
  BattleFoughtType,
  BattleStrengths,
} from '@civ-clone/base-great-general/greatGenerals';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitTrait from '@civ-clone/core-unit/UnitTrait';
type TraitType = typeof UnitTrait;
/**
 * base-unit-action-attack's `BattleFought`, from the copy the sets use (`attack`, its `Attack` module, which gives it
 *  from the release that has it), or `null` from one before: then the points come from a `Defeated` rule instead.
 */
export declare const battleFoughtOf: (
  attack?: object
) => BattleFoughtType | null;
/**
 * The traits a great person has where the sets' releases have them: base-unit-action-bribe-unit's `Unbribable` (from
 *  `bribe`, its `BribeUnit` module) and base-unit-action-rules' `NoHomeCity` (from `orders`, its order criteria). Each
 *  only where its release gives it.
 */
export declare const greatPersonTraitsOf: (
  bribe?: object,
  orders?: object
) => TraitType[];
/**
 * Has `game`'s Great Generals reckon the odds of a battle at `strengths`: a set's glue calls it for a set that fights
 *  in its own way (Civilization II's rounds, base-combat-rounds' `roundsStrengths`). Without, the single roll's
 *  (base-great-general's `attackStrengths`).
 */
export declare const useBattleStrengths: (
  game: object,
  strengths: BattleStrengths
) => void;
/**
 * The strengths `game`'s battles are fought at, for its Great Generals: its set's glue's, else the single roll's, with
 *  the sets' `BattleStrength` rules (Civ1's difficulty handicaps). A set fighting in rounds has its own instead.
 */
export declare const battleStrengthsOf: (game: Game) => BattleStrengths;
/** The strengths `game`'s set's glue gave (`useBattleStrengths`), or `null` where it gave none. */
export declare const givenBattleStrengthsOf: (
  game: object
) => BattleStrengths | null;
/** Notes that `game`'s Great Generals also come from experience, and a joined one gives it: Promotions' glue says. */
export declare const generalsFromExperience: (game: object) => void;
/** Whether `game`'s Great Generals also come from experience (`generalsFromExperience`), for its Civilopedia. */
export declare const generalsCountExperience: (game: object) => boolean;
/**
 * Great Generals, in `game` (base-great-general): points from battles won at war against the odds, for the winner's
 *  player (at `BattleFought`, where the sets' base-unit-action-attack has it, `battleFoughtOf`; before, a `Defeated`
 *  rule ahead of the sets' own), their own threshold, rising with each General born (`GENERAL_THRESHOLD`), and the
 *  General's aura (`GENERAL_AURA`). The odds are at the strengths a set's glue gives (`useBattleStrengths`), or else
 *  those `BattleFought` says the battle was fought at, where it says, or else the single roll's.
 */
export declare const registerGenerals: (
  game: Game,
  {
    BattleFought,
  }?: {
    BattleFought?: BattleFoughtType | null;
  }
) => void;
/**
 * The tiles of `player`'s units whose aura `unit` may change by coming to, or going from, any of `tiles`: those within the
 *  aura's range of one (`GreatGeneralAuraRange`, in moves, as `auraOf` counts them), but for great people, who never have
 *  one. None where `unit` is no Great General, so it costs nothing to ask of every unit's move, nor where no rule gives
 *  it a range.
 */
export declare const auraTiles: (
  unit: Unit,
  player: Player,
  tiles: Tile[],
  game?: Pick<Game, 'rules' | 'units'>
) => Tile[];
export {};
