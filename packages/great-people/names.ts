import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import Game from '@civ-clone/core-game/Game';
import GreatPeopleBorn, {
  greatPeopleBorn,
} from '@civ-clone/core-great-person/GreatPeopleBorn';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Unit from '@civ-clone/core-unit/Unit';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** The longest name a unit is given, as long as a player may give one. */
export const greatPersonNameMaxLength = 24;

/**
 * The names great people are given, by kind, roughly in the order they lived, so a game's great people come along much
 *  as history's did. Each is a real person, long dead, and no longer than `greatPersonNameMaxLength`.
 */
export const greatPersonNames: [typeof GreatPerson, string[]][] = [
  [
    GreatScientist,
    [
      'Euclid',
      'Hypatia',
      'Aryabhata',
      'Zhang Heng',
      'Al-Khwarizmi',
      'Ibn al-Haytham',
      'Shen Kuo',
      'Nicolaus Copernicus',
      'Galileo Galilei',
      'Johannes Kepler',
      'Isaac Newton',
      'Maria Sibylla Merian',
      'Carl Linnaeus',
      'Antoine Lavoisier',
      'Caroline Herschel',
      'Michael Faraday',
      'Ada Lovelace',
      'Charles Darwin',
      'Gregor Mendel',
      'Dmitri Mendeleev',
      'Marie Curie',
      'Srinivasa Ramanujan',
      'Albert Einstein',
      'Lise Meitner',
      'Rosalind Franklin',
    ],
  ],
  [
    GreatEngineer,
    [
      'Imhotep',
      'Archimedes',
      'Hero of Alexandria',
      'Ma Jun',
      'Su Song',
      'Ismail al-Jazari',
      'Filippo Brunelleschi',
      'Leonardo da Vinci',
      'Mimar Sinan',
      'Christopher Wren',
      'James Watt',
      'George Stephenson',
      'Isambard Kingdom Brunel',
      'Emily Roebling',
      'Gustave Eiffel',
      'Nikola Tesla',
      'Hertha Ayrton',
      'Lillian Gilbreth',
      'Sergei Korolev',
      'Grace Hopper',
    ],
  ],
  [
    GreatMerchant,
    [
      'Marco Polo',
      'Ibn Battuta',
      'Mansa Musa',
      'Zheng He',
      'Cosimo de Medici',
      'Jakob Fugger',
      'Thomas Gresham',
      'Mitsui Takatoshi',
      'Adam Smith',
      'Josiah Wedgwood',
      'Mayer Rothschild',
      'Jamsetji Tata',
      'Zhang Jian',
      'Andrew Carnegie',
      'Madam C. J. Walker',
    ],
  ],
  [
    GreatArtist,
    [
      'Homer',
      'Sappho',
      'Li Bai',
      'Murasaki Shikibu',
      'Rumi',
      'Dante Alighieri',
      'Geoffrey Chaucer',
      'Michelangelo',
      'William Shakespeare',
      'Rembrandt',
      'Matsuo Basho',
      'Johann Sebastian Bach',
      'Wolfgang Amadeus Mozart',
      'Jane Austen',
      'Ludwig van Beethoven',
      'Katsushika Hokusai',
      'Vincent van Gogh',
      'Rabindranath Tagore',
      'Frida Kahlo',
      'Billie Holiday',
    ],
  ],
  [
    GreatGeneral,
    [
      'Sun Tzu',
      'Hannibal Barca',
      'Scipio Africanus',
      'Julius Caesar',
      'Khalid ibn al-Walid',
      'Saladin',
      'Tomoe Gozen',
      'Joan of Arc',
      'Yi Sun-sin',
      'Tokugawa Ieyasu',
      'Gustavus Adolphus',
      'John Churchill',
      'Toussaint Louverture',
      'Arthur Wellesley',
      'Giuseppe Garibaldi',
      'Ulysses S. Grant',
    ],
  ],
];

/** The list for great people of `Kind`: its own, or the nearest of its kind's it is a kind of. */
const listOf = (Kind: typeof GreatPerson): string[] | null =>
  greatPersonNames.find(
    ([Listed]): boolean => Kind === Listed || Kind.prototype instanceof Listed
  )?.[1] ?? null;

/** The names for `greatPerson`'s kind, or none for a kind with no list. */
export const greatPersonNamesFor = (greatPerson: GreatPerson): string[] =>
  listOf(greatPerson.constructor as typeof GreatPerson) ?? [];

/**
 * Gives `greatPerson` its name, just born: the next of its kind's names not yet given in this game, counted from how
 *  many great people named from the same list have been born to every player (which its birth has already counted,
 *  and which is saved), so no two great people of a game share a name, a set's own kind of a kind (a Great Inventor
 *  that is a Great Scientist) shares its kind's names, and a loaded game goes on from where it was. Once the names have
 *  all been given, or for a kind with none, it keeps the name of its kind. A great person with a name already keeps it.
 */
export const nameGreatPerson = (
  greatPerson: GreatPerson,
  game: Pick<Game, 'extension'>
): void => {
  const Kind = greatPerson.constructor as typeof GreatPerson,
    names = listOf(Kind);

  if (greatPerson.name() !== null || names === null) {
    return;
  }

  const kinds = game.extension(greatPersonKinds),
    ownKind = typeNameOf(Kind),
    born = game
      .extension(greatPeopleBorn)
      .entries()
      // By what each says it has, not `instanceof`, so a second copy of core-great-person can't make none count.
      .flatMap((entry): [string, number][] =>
        Object.entries((entry as GreatPeopleBorn).born?.() ?? {})
      )
      .reduce((total: number, [name, count]): number => {
        const BornKind = name === ownKind ? Kind : kinds.named(name);

        return BornKind !== null && listOf(BornKind) === names
          ? total + count
          : total;
      }, 0),
    name = names[born - 1];

  if (name !== undefined) {
    greatPerson.setName(name);
  }
};

/**
 * Gives `unit` back the name it lost changing hands (`previousName`, as core-unit's `Transferred` rules are told it),
 *  where it's a great person and the name is one of its kind's: a real person's name, which wasn't its old owner's to
 *  give, so Leonardo da Vinci is still Leonardo da Vinci in a captured city. Any other name its old owner gave it stays
 *  lost (one of its kind's names, given by the player, is kept as if it were its own).
 */
export const keepGreatPersonName = (
  unit: Unit,
  previousName: string | null | undefined
): void => {
  if (
    unit instanceof GreatPerson &&
    typeof previousName === 'string' &&
    unit.name() === null &&
    greatPersonNamesFor(unit).includes(previousName)
  ) {
    unit.setName(previousName);
  }
};
