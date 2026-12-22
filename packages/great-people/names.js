"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.nameGreatPerson = exports.greatPersonNamesFor = exports.greatPersonNames = exports.greatPersonNameMaxLength = void 0;
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const GreatPeopleBorn_1 = __importStar(require("@civ-clone/core-great-person/GreatPeopleBorn"));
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
/** The names for `greatPerson`'s kind, or none for a kind with no list. */
const greatPersonNamesFor = (greatPerson) => {
    var _a, _b;
    return (_b = (_a = exports.greatPersonNames.find(([Kind]) => greatPerson instanceof Kind)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : [];
};
exports.greatPersonNamesFor = greatPersonNamesFor;
/**
 * Gives `greatPerson` its name, just born: the next of its kind's names not yet given in this game, counted from how
 *  many of its kind have been born to every player (which its birth has already counted, and which is saved), so no two
 *  great people of a game share a name and a loaded game goes on from where it was. Once its kind's names have all been
 *  given, or for a kind with none, it keeps the name of its kind. A great person with a name already keeps it.
 */
const nameGreatPerson = (greatPerson, game) => {
    if (greatPerson.name() !== null) {
        return;
    }
    const names = (0, exports.greatPersonNamesFor)(greatPerson), kind = (0, DataObject_1.typeNameOf)(greatPerson.constructor), born = game
        .extension(GreatPeopleBorn_1.greatPeopleBorn)
        .entries()
        .reduce((total, entry) => total + (entry instanceof GreatPeopleBorn_1.default ? entry.count(kind) : 0), 0), name = names[born - 1];
    if (name !== undefined) {
        greatPerson.setName(name);
    }
};
exports.nameGreatPerson = nameGreatPerson;
//# sourceMappingURL=names.js.map