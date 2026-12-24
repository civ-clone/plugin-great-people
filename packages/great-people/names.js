"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.keepGreatPersonName = exports.nameGreatPerson = exports.greatPersonNamesFor = exports.greatPersonNames = exports.greatPersonNameMaxLength = void 0;
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const GreatPeopleBorn_1 = require("@civ-clone/core-great-person/GreatPeopleBorn");
const GreatPersonKinds_1 = require("@civ-clone/core-great-person/GreatPersonKinds");
const GreatPerson_1 = __importDefault(require("@civ-clone/core-great-person/GreatPerson"));
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** The longest name a unit is given, as long as a player may give one. */
exports.greatPersonNameMaxLength = 24;
/**
 * The names great people are given, by kind, roughly in the order they lived, so a game's great people come along much
 *  as history's did. Each is a real person, long dead, and no longer than `greatPersonNameMaxLength`.
 */
exports.greatPersonNames = [
    [
        Kinds_1.GreatScientist,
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
        Kinds_1.GreatEngineer,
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
        Kinds_1.GreatMerchant,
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
        Kinds_1.GreatArtist,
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
        Kinds_1.GreatGeneral,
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
const listOf = (Kind) => {
    var _a, _b;
    return (_b = (_a = exports.greatPersonNames.find(([Listed]) => Kind === Listed || Kind.prototype instanceof Listed)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null;
};
/** The names for `greatPerson`'s kind, or none for a kind with no list. */
const greatPersonNamesFor = (greatPerson) => { var _a; return (_a = listOf(greatPerson.constructor)) !== null && _a !== void 0 ? _a : []; };
exports.greatPersonNamesFor = greatPersonNamesFor;
/**
 * Gives `greatPerson` its name, just born: the next of its kind's names not yet given in this game, counted from how
 *  many great people named from the same list have been born to every player (which its birth has already counted,
 *  and which is saved), so no two great people of a game share a name, a set's own kind of a kind (a Great Inventor
 *  that is a Great Scientist) shares its kind's names, and a loaded game goes on from where it was. Once the names have
 *  all been given, or for a kind with none, it keeps the name of its kind. A great person with a name already keeps it.
 */
const nameGreatPerson = (greatPerson, game) => {
    const Kind = greatPerson.constructor, names = listOf(Kind);
    if (greatPerson.name() !== null || names === null) {
        return;
    }
    const kinds = game.extension(GreatPersonKinds_1.greatPersonKinds), ownKind = (0, DataObject_1.typeNameOf)(Kind), born = game
        .extension(GreatPeopleBorn_1.greatPeopleBorn)
        .entries()
        // By what each says it has, not `instanceof`, so a second copy of core-great-person can't make none count.
        .flatMap((entry) => { var _a, _b, _c; return Object.entries((_c = (_b = (_a = entry).born) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : {}); })
        .reduce((total, [name, count]) => {
        const BornKind = name === ownKind ? Kind : kinds.named(name);
        return BornKind !== null && listOf(BornKind) === names
            ? total + count
            : total;
    }, 0), name = names[born - 1];
    if (name !== undefined) {
        greatPerson.setName(name);
    }
};
exports.nameGreatPerson = nameGreatPerson;
/**
 * Gives `unit` back the name it lost changing hands (`previousName`, as core-unit's `Transferred` rules are told it),
 *  where it's a great person and the name is one of its kind's: a real person's name, which wasn't its old owner's to
 *  give, so Leonardo da Vinci is still Leonardo da Vinci in a captured city. Any other name its old owner gave it stays
 *  lost (one of its kind's names, given by the player, is kept as if it were its own).
 */
const keepGreatPersonName = (unit, previousName) => {
    if (unit instanceof GreatPerson_1.default &&
        typeof previousName === 'string' &&
        unit.name() === null &&
        (0, exports.greatPersonNamesFor)(unit).includes(previousName)) {
        unit.setName(previousName);
    }
};
exports.keepGreatPersonName = keepGreatPersonName;
//# sourceMappingURL=names.js.map