import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Unit from '@civ-clone/core-unit/Unit';
/** The longest name a unit is given, as long as a player may give one. */
export declare const greatPersonNameMaxLength = 24;
/**
 * The names great people are given, by kind, roughly in the order they lived, so a game's great people come along much
 *  as history's did. Each is a real person, long dead, and no longer than `greatPersonNameMaxLength`.
 */
export declare const greatPersonNames: [typeof GreatPerson, string[]][];
/** The names for `greatPerson`'s kind, or none for a kind with no list. */
export declare const greatPersonNamesFor: (
  greatPerson: GreatPerson
) => string[];
/**
 * Gives `greatPerson` its name, just born: the next of its kind's names not yet given in this game, counted from how
 *  many great people named from the same list have been born to every player (which its birth has already counted,
 *  and which is saved), so no two great people of a game share a name, a set's own kind of a kind (a Great Inventor
 *  that is a Great Scientist) shares its kind's names, and a loaded game goes on from where it was. Once the names have
 *  all been given, or for a kind with none, it keeps the name of its kind. A great person with a name already keeps it.
 */
export declare const nameGreatPerson: (
  greatPerson: GreatPerson,
  game: Pick<Game, 'extension'>
) => void;
/**
 * Gives `unit` back the name it lost changing hands (`previousName`, as core-unit's `Transferred` rules are told it),
 *  where it's a great person and the name is one of its kind's: a real person's name, which wasn't its old owner's to
 *  give, so Leonardo da Vinci is still Leonardo da Vinci in a captured city. Any other name its old owner gave it stays
 *  lost (one of its kind's names, given by the player, is kept as if it were its own).
 */
export declare const keepGreatPersonName: (
  unit: Unit,
  previousName: string | null | undefined
) => void;
