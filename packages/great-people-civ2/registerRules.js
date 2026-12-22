"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.citadelDamageOf = exports.improvementYields = exports.joinedSpecialists = exports.goldenAgeTileStep = exports.citizensOf = exports.wonders = exports.specialists = void 0;
const Wonders_1 = require("@civ-clone/civ2-wonder/Wonders");
const Specialists_1 = require("@civ-clone/civ2-city/Specialists");
const Yields_1 = require("@civ-clone/core-great-person/Yields");
const points_1 = require("@civ-clone/great-people/points");
const hurry_1 = require("@civ-clone/base-unit-action-great-person/hurry");
const combatRoundsRules_1 = require("@civ-clone/base-combat-rounds/lib/combatRoundsRules");
const generals_1 = require("@civ-clone/great-people/generals");
const engineers_1 = require("@civ-clone/great-people/engineers");
const Improvements_1 = require("@civ-clone/base-great-improvement/Improvements");
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const greatImprovements_1 = require("@civ-clone/base-great-improvement/greatImprovements");
const join_1 = require("@civ-clone/base-unit-action-great-person/join");
const Gold_1 = __importDefault(require("@civ-clone/base-city-yield-gold/Gold"));
const Luxuries_1 = __importDefault(require("@civ-clone/base-city-yield-luxuries/Luxuries"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Research_1 = require("@civ-clone/base-city-yield-research/Research");
const Trade_1 = __importDefault(require("@civ-clone/base-terrain-yield-trade/Trade"));
const EngineerSpecialist_1 = __importDefault(require("@civ-clone/great-people/EngineerSpecialist"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const styles_1 = require("@civ-clone/base-golden-age/styles");
const goldenAges_1 = require("@civ-clone/great-people/goldenAges");
const stagedHappiness_1 = __importDefault(require("@civ-clone/civ2-city-happiness/lib/stagedHappiness"));
const tileYieldPipeline_1 = require("@civ-clone/civ2-city/lib/tileYieldPipeline");
const styles_2 = require("@civ-clone/core-great-person/styles");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const obsolete_1 = require("@civ-clone/base-wonder/lib/obsolete");
const research_1 = require("@civ-clone/base-unit-action-great-person/research");
const trade_1 = require("@civ-clone/base-unit-action-great-person/trade");
/** The kind each of Civilization II's specialists earns points of, and the plugin's Engineer. */
exports.specialists = [
    [Specialists_1.Entertainer, Yields_1.GreatArtistPoints],
    [Specialists_1.TaxCollector, Yields_1.GreatMerchantPoints],
    [Specialists_1.Scientist, Yields_1.GreatScientistPoints],
    [EngineerSpecialist_1.default, Yields_1.GreatEngineerPoints],
];
/** The kind each of Civilization II's Wonders earns points of, while it isn't obsolete (§4). */
exports.wonders = [
    [Wonders_1.AdamSmithsTradingCompany, Yields_1.GreatMerchantPoints],
    [Wonders_1.ApolloProgram, Yields_1.GreatEngineerPoints],
    [Wonders_1.Colossus, Yields_1.GreatMerchantPoints],
    [Wonders_1.CopernicusObservatory, Yields_1.GreatScientistPoints],
    [Wonders_1.CureForCancer, Yields_1.GreatScientistPoints],
    [Wonders_1.DarwinsVoyage, Yields_1.GreatScientistPoints],
    [Wonders_1.EiffelTower, Yields_1.GreatArtistPoints],
    [Wonders_1.GreatLibrary, Yields_1.GreatScientistPoints],
    [Wonders_1.GreatWall, Yields_1.GreatEngineerPoints],
    [Wonders_1.HangingGardens, Yields_1.GreatArtistPoints],
    [Wonders_1.HooverDam, Yields_1.GreatEngineerPoints],
    [Wonders_1.IsaacNewtonsCollege, Yields_1.GreatScientistPoints],
    [Wonders_1.JsBachsCathedral, Yields_1.GreatArtistPoints],
    [Wonders_1.KingRichardsCrusade, Yields_1.GreatEngineerPoints],
    [Wonders_1.LeonardosWorkshop, Yields_1.GreatEngineerPoints],
    [Wonders_1.Lighthouse, Yields_1.GreatMerchantPoints],
    [Wonders_1.MagellansExpedition, Yields_1.GreatMerchantPoints],
    [Wonders_1.ManhattanProject, Yields_1.GreatEngineerPoints],
    [Wonders_1.MarcoPolosEmbassy, Yields_1.GreatMerchantPoints],
    [Wonders_1.MichelangelosChapel, Yields_1.GreatArtistPoints],
    [Wonders_1.Oracle, Yields_1.GreatArtistPoints],
    [Wonders_1.Pyramids, Yields_1.GreatEngineerPoints],
    [Wonders_1.SetiProgram, Yields_1.GreatScientistPoints],
    [Wonders_1.ShakespearesTheatre, Yields_1.GreatArtistPoints],
    [Wonders_1.StatueOfLiberty, Yields_1.GreatArtistPoints],
    // Civilization II's own Wonder of war: Engineer points, as Great Generals come from battles, not from points.
    [Wonders_1.SunTzusWarAcademy, Yields_1.GreatEngineerPoints],
    [Wonders_1.UnitedNations, Yields_1.GreatMerchantPoints],
    [Wonders_1.WomensSuffrage, Yields_1.GreatArtistPoints],
];
/**
 * A city's content, happy and unhappy citizens, as Civilization II's own staged happiness works them out from
 *  `cityYields`, its yields as the set's pass worked them out: for the golden age meter.
 */
const citizensOf = (game) => (city, cityYields) => {
    const { content, happy, unhappy } = (0, stagedHappiness_1.default)(city, cityYields, {
        cityGrowthRegistry: game.cityGrowth,
        playerGovernmentRegistry: game.playerGovernments,
        specialistRegistry: game.specialists,
    });
    return { content, happy, unhappy };
};
exports.citizensOf = citizensOf;
/**
 * Where the golden age's shield goes among Civilization II's tile yield steps: after the government's penalty and
 *  pollution's halving, as in Civilization's tiles, and before the floor (§3). The pipeline has no step of its own for
 *  it, so it sits between the two steps' priorities.
 */
exports.goldenAgeTileStep = new Priority_1.default((tileYieldPipeline_1.tileYieldSteps.pollution + tileYieldPipeline_1.tileYieldSteps.floor) / 2);
/**
 * What one of each kind's specialists makes under Civilization II's rules, for a great person who joins a city (three
 *  times this): an Entertainer's 2 luxuries, a Tax Collector's 3 gold and a Scientist's 3 research (civ2-city's
 *  `data/cityRules`), and the Engineer's 2 shields.
 */
exports.joinedSpecialists = [
    [Kinds_1.GreatArtist, Luxuries_1.default, 2],
    [Kinds_1.GreatEngineer, Production_1.default, 2],
    [Kinds_1.GreatMerchant, Gold_1.default, 3],
    [Kinds_1.GreatScientist, Research_1.Research, 3],
];
/**
 * What each great improvement adds to its tile: 3 of its yield, research, shields, trade or luxuries, as in
 *  Civilization V. Each reaches the city working the tile among its own yields, which the set's buildings multiply.
 */
exports.improvementYields = [
    [Improvements_1.Academy, Research_1.Research, 3],
    [Improvements_1.Manufactory, Production_1.default, 3],
    [Improvements_1.CustomsHouse, Trade_1.default, 3],
    [Improvements_1.Landmark, Luxuries_1.default, 3],
];
/**
 * A Citadel's damage to each enemy unit beside it a turn: 1 hit point's worth, a tenth of the unit's hit points (as a
 *  step of civ2-unit's healing is), truncated, and at least 1.
 */
const citadelDamageOf = (unit) => Math.max(1, Math.trunc(unit.hitPoints()[1] / 10));
exports.citadelDamageOf = citadelDamageOf;
/**
 * Great people under Civilization II's rules (D1, D2, D10): Civilization IV's threshold and kind, a point a turn for each
 *  of a city's specialists up to three, two for each of its Wonders while it isn't obsolete, a point for every city of
 *  size 3 or more, and a Great Scientist's research finishing the advance being researched.
 *
 * The Engineer specialist (§9) is offered after the set's own, so the Entertainer stays the kind a citizen taken off
 *  a tile becomes, and makes 2 shields, as each of the set's specialists makes 2 of its yield, earning Great Engineer
 *  points as they earn theirs. A Great Engineer adds 150 shields and 15 more for each of the city's size to its build
 *  (half Civilization V's, as these sets' Wonders cost about half its), never more than is left; a Great Merchant's trade mission
 *  brings the rival city's trade over its last 8 turns as gold.
 *
 * Golden ages (D3, D4, §7): 8 turns, and a shield more on each worked tile that gives one (Civilization IV's), after
 *  the government's penalty and pollution (`goldenAgeTileStep`). The meter counts each city's citizens as Civilization
 *  II's own staged happiness has them.
 *
 * A great person who joins a city adds three specialists' output (`joinedSpecialists`); each great improvement adds 3
 *  of its yield to its tile (`improvementYields`), through the set's square steps like the tile's own; and a Citadel
 *  does 1 hit point's worth of damage, a tenth of a unit, to each enemy unit beside it a turn (`citadelDamageOf`),
 *  never killing it.
 *
 * A Great General's points reckon a battle's odds at the strengths its rounds are fought at (base-combat-rounds'
 *  `roundsStrengths`), as the set's own veteran promotion does.
 */
const register = (game) => {
    (0, engineers_1.offerEngineers)(game.availableSpecialists);
    (0, generals_1.useBattleStrengths)(game, (0, combatRoundsRules_1.roundsStrengths)(game.rules));
    game.rules.register(...(0, engineers_1.engineerRules)(game, { prefix: 'great-people-civ2' }), ...(0, hurry_1.hurryBySize)(game, {
        prefix: 'great-people-civ2',
        base: 150,
        perSize: 15,
    }), ...(0, trade_1.tradeMissionFromHistory)(game, { prefix: 'great-people-civ2' }), ...(0, styles_2.civ4Style)(game, { prefix: 'great-people-civ2' }), ...(0, points_1.specialistPoints)(game, exports.specialists, { prefix: 'great-people-civ2' }), ...(0, points_1.wonderPoints)(game, exports.wonders, (WonderType) => (0, obsolete_1.isObsolete)(WonderType, game.playerResearch, game.requirements), { prefix: 'great-people-civ2' }), ...(0, points_1.basePoints)(game, { prefix: 'great-people-civ2' }), ...(0, research_1.researchWhatIsLeft)({ prefix: 'great-people-civ2' }), ...(0, goldenAges_1.setGoldenAgeRules)(game, (0, exports.citizensOf)(game), {
        prefix: 'great-people-civ2',
    }), ...(0, styles_1.civ4Production)(game, {
        prefix: 'great-people-civ2',
        priority: exports.goldenAgeTileStep,
    }), ...(0, join_1.joinedAsSpecialists)(exports.joinedSpecialists, {
        prefix: 'great-people-civ2',
    }), ...(0, greatImprovements_1.greatImprovementYields)(game, exports.improvementYields, {
        prefix: 'great-people-civ2',
    }), ...(0, greatImprovements_1.citadelDamage)({
        prefix: 'great-people-civ2',
        damage: exports.citadelDamageOf,
    }));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map