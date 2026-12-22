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
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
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

/** The names for `greatPerson`'s kind, or none for a kind with no list. */
export const greatPersonNamesFor = (greatPerson: GreatPerson): string[] =>
  greatPersonNames.find(
    ([Kind]): boolean => greatPerson instanceof Kind
  )?.[1] ?? [];

/**
 * Gives `greatPerson` its name, just born: the next of its kind's names not yet given in this game, counted from how
 *  many of its kind have been born to every player (which its birth has already counted, and which is saved), so no two
 *  great people of a game share a name and a loaded game goes on from where it was. Once its kind's names have all been
 *  given, or for a kind with none, it keeps the name of its kind. A great person with a name already keeps it.
 */
export const nameGreatPerson = (
  greatPerson: GreatPerson,
  game: Pick<Game, 'extension'>
): void => {
  if (greatPerson.name() !== null) {
    return;
  }

  const names = greatPersonNamesFor(greatPerson),
    kind = typeNameOf(greatPerson.constructor),
    born = game
      .extension(greatPeopleBorn)
      .entries()
      .reduce(
        (total: number, entry): number =>
          total + (entry instanceof GreatPeopleBorn ? entry.count(kind) : 0),
        0
      ),
    name = names[born - 1];

  if (name !== undefined) {
    greatPerson.setName(name);
  }
};
