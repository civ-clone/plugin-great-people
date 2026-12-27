import City from '@civ-clone/core-city/City';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { VetoRule } from '@civ-clone/base-great-improvement/greatImprovements';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
/** Told to the engine's listeners when a great person is born: the great person, and the city it was born in. */
export declare const GREAT_PERSON_BORN = 'great-people:born';
/**
 * Told to the engine's listeners when a golden age starts, or one on is lengthened: the player, its cause, the turns
 *  it adds and whether it lengthened one.
 */
export declare const GOLDEN_AGE_STARTED = 'great-people:golden-age-started';
/**
 * Told to the engine's listeners when a great work is made (with Culture, `@civ-clone/great-people-culture`): its player
 *  and the city. Not the great person, used up by then.
 */
export declare const GREAT_WORK_CREATED = 'great-people:great-work-created';
/** Told to the engine's listeners when a player's golden age ends: the player. */
export declare const GOLDEN_AGE_ENDED = 'great-people:golden-age-ended';
/**
 * Told to the engine's listeners when a great person hurries a build: its player, the city and the shields. Not the
 *  great person, which is used up by then.
 */
export declare const GREAT_PERSON_HURRIED = 'great-people:hurried';
/**
 * Told to the engine's listeners when a great person's trade mission brings gold: its player, the rival's city and
 *  the gold. Not the great person, which is used up by then.
 */
export declare const GREAT_PERSON_TRADED = 'great-people:traded';
/**
 * Told to the engine's listeners when a great person joins a city for good: its player, the city and the great
 *  person's kind. Not the great person, which is used up by then.
 */
export declare const GREAT_PERSON_JOINED = 'great-people:joined';
/**
 * Told to the engine's listeners when a great person builds a great improvement: its player, the tile and the
 *  improvement. Not the great person, which is used up by then.
 */
export declare const GREAT_IMPROVEMENT_BUILT = 'great-people:improvement-built';
/**
 * base-unit-action-rules' `CanImprove`, from the copy the sets use (`criteria`, its worker criteria, which give it
 *  from the release that has it), or `null` from one before: a module every release has, so nothing is imported that
 *  an older one lacks.
 */
export declare const canImproveOf: (criteria?: object) => VetoRule | null;
/**
 * The rules that keep workers from being offered what a great improvement took the place of on its tile
 *  (base-great-improvement's `greatImprovementVetoes`), of the `CanImprove` type `criteria` give (`canImproveOf`):
 *  none where they give none.
 */
export declare const vetoRules: (
  game: Pick<Game, 'tileImprovements'>,
  criteria?: object
) => Rule<[Tile, typeof TileImprovement, Player], boolean>[];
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
export declare const register: (game: Game) => void;
/**
 * Whether a great improvement on a tile takes nothing away, for computer players: whether it has no Irrigation,
 *  Farmland or Mine, which a great improvement takes the place of (base-great-improvement). Roads and the like stay.
 */
export declare const losesNothingOf: (
  game: Pick<Game, 'tileImprovements'>
) => (tile: Tile) => boolean;
/**
 * The buildings that multiply what a great person of each kind adds to a city, by class name, as both sets name them:
 *  research, shields, gold, and luxuries.
 */
export declare const MULTIPLIERS: {
  [kind: string]: string[];
};
/** How many of `city`'s buildings multiply what a great person of `Kind` adds (`MULTIPLIERS`), for computer players. */
export declare const multipliersOf: (
  game: Pick<Game, 'cityImprovements'>
) => (city: City, Kind: typeof GreatPerson) => number;
export default register;
