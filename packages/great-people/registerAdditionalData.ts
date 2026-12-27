import {
  greatWorkYields,
  greatWorksIn,
} from '@civ-clone/base-unit-action-great-person/greatWork';
import {
  AdditionalDataRegistry,
  instance as additionalDataRegistryInstance,
} from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import {
  inGoldenAge,
  meterOf,
  turnsLeft,
} from '@civ-clone/base-golden-age/goldenAge';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import { GREAT_PEOPLE, METER } from '@civ-clone/base-golden-age/causes';
import Player from '@civ-clone/core-player/Player';
import { goldenAgesStarted } from '@civ-clone/base-golden-age/GoldenAgesStarted';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { greatPersonProgress } from '@civ-clone/core-great-person/GreatPersonProgress';
import {
  joinedTo,
  progressesOf,
} from '@civ-clone/core-great-person/greatPeople';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatPersonJoinedYield from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoinedYield';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { auraOf } from '@civ-clone/base-great-general/greatGenerals';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** One of a city's progresses towards a great person, as a client shows it. */
export type CityGreatPersonProgress = {
  /** Its points, to one decimal place. */
  points: number;
  /** What it fills at, or `null` where nothing says. */
  threshold: number | null;
  /** Each kind's points in it, by the kind's class name, the most first, to one decimal place. */
  kinds: { kind: string; points: number }[];
};

/** The great people of a kind who have joined a city for good, as a client shows them. */
export type CityJoinedGreatPeople = {
  /** The kind's class name. */
  kind: string;
  /** How many have joined. */
  count: number;
  /** What they add together, each yield by its group's class name (`Gold`), before the city's buildings multiply it. */
  yields: { yield: string; value: number }[];
  /** Whether they make the units built there veterans instead: Great Generals do. */
  veterans: boolean;
};

/** A city's great people, as a client shows them. */
export type CityGreatPeople = {
  progresses: CityGreatPersonProgress[];
  /** Those who have joined it, by kind, in the order of the kinds' names. */
  joined: CityJoinedGreatPeople[];
  /** What it banked at its last turn's start, by the kind's class name, the most first: none in civil disorder. */
  perTurn: { kind: string; points: number }[];
  /** The great works made there (with Culture) and what they add together: left out where there are none. */
  greatWorks?: {
    count: number;
    yields: { yield: string; value: number }[];
  };
};

// The name the page knows a yield by: its group's class name, the class straight under `Yield` (`Gold`), not the name
//  it is saved under, which differs for some (`GoldYield`).
const yieldNameOf = (value: Yield): string => {
  let group: Function = value.constructor;

  while (
    group !== Yield &&
    Object.getPrototypeOf(group) !== Yield &&
    Object.getPrototypeOf(group) !== Function.prototype
  ) {
    group = Object.getPrototypeOf(group);
  }

  return group.name;
};

const tenths = (value: number): number => Math.round(value * 10) / 10,
  byMost = (
    entries: { kind: string; points: number }[]
  ): { kind: string; points: number }[] =>
    entries
      .filter(({ points }): boolean => points > 0)
      .sort(
        (a, b): number => b.points - a.points || (a.kind < b.kind ? -1 : 1)
      );

/** The great people who have joined `city`, by kind, and what each kind adds. */
export const cityJoinedGreatPeople = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'> = defaultGame
): CityJoinedGreatPeople[] => {
  const known = game.extension(greatPersonKinds);

  return Object.entries(joinedTo(city, game))
    .filter(([, count]): boolean => count > 0)
    .sort(([a], [b]): number => (a < b ? -1 : a > b ? 1 : 0))
    .map(([kind, count]): CityJoinedGreatPeople => {
      const Kind = known.named(kind),
        yields =
          Kind === null
            ? []
            : game.rules
                .process(GreatPersonJoinedYield, city, Kind, count)
                .flat()
                .filter(
                  (answer: unknown): answer is Yield => answer instanceof Yield
                );

      return {
        kind,
        count,
        yields: yields.map((joinedYield: Yield) => ({
          yield: yieldNameOf(joinedYield),
          value: tenths(joinedYield.value()),
        })),
        veterans:
          Kind !== null &&
          (Kind === GreatGeneral ||
            Object.prototype.isPrototypeOf.call(GreatGeneral, Kind)),
      };
    });
};

/** The great works made in `city` and what they add, as a client shows them: nothing where there are none. */
export const cityGreatWorksOf = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'> = defaultGame
): Pick<CityGreatPeople, 'greatWorks'> => {
  const count = greatWorksIn(city, game);

  return count <= 0
    ? {}
    : {
        greatWorks: {
          count,
          yields: greatWorkYields(city, game).map((workYield: Yield) => ({
            yield: yieldNameOf(workYield),
            value: tenths(workYield.value()),
          })),
        },
      };
};

/** `city`'s great people, as a client shows them, without working out its yields again. */
export const cityGreatPeople = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'> = defaultGame
): CityGreatPeople => ({
  progresses: progressesOf(city, game).map(
    ({ points, threshold, tallies }): CityGreatPersonProgress => ({
      points: tenths(points),
      threshold: Number.isFinite(threshold) ? threshold : null,
      kinds: byMost(
        tallies.map(([Kind, value]) => ({
          kind: typeNameOf(Kind),
          points: tenths(value),
        }))
      ),
    })
  ),
  joined: cityJoinedGreatPeople(city, game),
  ...cityGreatWorksOf(city, game),
  perTurn: byMost(
    Object.entries(
      game.extension(greatPersonProgress).getByCity(city)?.banked() ?? {}
    ).map(([kind, value]) => ({ kind, points: tenths(value) }))
  ),
});

/** A player's golden age and meter, as a client shows them. */
export type PlayerGoldenAge = {
  /** Whether one is on. */
  active: boolean;
  /** How many turns' yields it adds to from this turn on, counting this turn's if it adds to it: 0 with none on. */
  turnsLeft: number;
  /**
   * The meter's points, in whole points (rounded down, so it never shows full before it is), and what it fills at, or
   *  `null` where nothing says. Whole points, so the player's data doesn't change each turn for a fifth of a point.
   */
  meter: { points: number; threshold: number | null };
  /** How many golden ages the player has started from great people, and from the meter. */
  fromGreatPeople: number;
  fromMeter: number;
};

/** `player`'s golden age and meter, as a client shows them. */
export const playerGoldenAge = (
  player: Player,
  game: Pick<
    Game,
    'extension' | 'pendingEffects' | 'rules' | 'turn'
  > = defaultGame
): PlayerGoldenAge => {
  const { points, threshold } = meterOf(player, game),
    left = turnsLeft(player, game),
    started = game.extension(goldenAgesStarted);

  return {
    active: inGoldenAge(player, game),
    turnsLeft: left,
    meter: {
      points: Math.floor(points),
      threshold: Number.isFinite(threshold) ? threshold : null,
    },
    fromGreatPeople: started.count(player, GREAT_PEOPLE),
    fromMeter: started.count(player, METER),
  };
};

/**
 * The share of attack and defence a Great General's aura gives `unit`, to two decimal places: 0 for a unit beyond the
 *  reach of every one of its player's Generals.
 */
export const unitGreatGeneralAura = (
  unit: Unit,
  game: Pick<Game, 'extension' | 'rules' | 'units'> = defaultGame
): number => Math.round(auraOf(unit, game) * 100) / 100;

/**
 * Each of the player's cities' great people, as `greatPeople`, which only the city's player is sent, the player's
 *  golden age and meter, as `goldenAge`, sent to that player alone, and each unit's Great General's aura, as
 *  `greatGeneralAura`, sent to the unit's player alone.
 */
export const getAdditionalData = (
  game: Pick<
    Game,
    'extension' | 'pendingEffects' | 'rules' | 'turn' | 'units'
  > = defaultGame
): AdditionalData[] => [
  new AdditionalData(Unit, 'greatGeneralAura', (unit: Unit): number =>
    unitGreatGeneralAura(unit, game)
  ),
  new AdditionalData(
    Player,
    'goldenAge',
    (player: Player): PlayerGoldenAge => playerGoldenAge(player, game)
  ),
  new AdditionalData(
    City,
    'greatPeople',
    (city: City): CityGreatPeople => cityGreatPeople(city, game)
  ),
];

export const register = (
  game: Pick<
    Game,
    'extension' | 'pendingEffects' | 'rules' | 'turn' | 'units'
  > = defaultGame,
  additionalDataRegistry: AdditionalDataRegistry = additionalDataRegistryInstance
): void => additionalDataRegistry.register(...getAdditionalData(game));

// The plugin loader imports each package for this side effect.
register();

export default register;
