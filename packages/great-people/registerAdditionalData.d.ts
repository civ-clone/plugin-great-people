import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** One of a city's progresses towards a great person, as a client shows it. */
export type CityGreatPersonProgress = {
  /** Its points, to one decimal place. */
  points: number;
  /** What it fills at, or `null` where nothing says. */
  threshold: number | null;
  /** Each kind's points in it, by the kind's class name, the most first, to one decimal place. */
  kinds: {
    kind: string;
    points: number;
  }[];
};
/** The great people of a kind who have joined a city for good, as a client shows them. */
export type CityJoinedGreatPeople = {
  /** The kind's class name. */
  kind: string;
  /** How many have joined. */
  count: number;
  /** What they add together, each yield by its group's class name (`Gold`), before the city's buildings multiply it. */
  yields: {
    yield: string;
    value: number;
  }[];
  /** Whether they make the units built there veterans instead: Great Generals do. */
  veterans: boolean;
};
/** A city's great people, as a client shows them. */
export type CityGreatPeople = {
  progresses: CityGreatPersonProgress[];
  /** Those who have joined it, by kind, in the order of the kinds' names. */
  joined: CityJoinedGreatPeople[];
  /** What it banked at its last turn's start, by the kind's class name, the most first: none in civil disorder. */
  perTurn: {
    kind: string;
    points: number;
  }[];
  /** The great works made there (with Culture) and what they add together: left out where there are none. */
  greatWorks?: {
    count: number;
    yields: {
      yield: string;
      value: number;
    }[];
  };
};
/** The great people who have joined `city`, by kind, and what each kind adds. */
export declare const cityJoinedGreatPeople: (
  city: City,
  game?: Pick<Game, 'extension' | 'rules'>
) => CityJoinedGreatPeople[];
/** The great works made in `city` and what they add, as a client shows them: nothing where there are none. */
export declare const cityGreatWorksOf: (
  city: City,
  game?: Pick<Game, 'extension' | 'rules'>
) => Pick<CityGreatPeople, 'greatWorks'>;
/** `city`'s great people, as a client shows them, without working out its yields again. */
export declare const cityGreatPeople: (
  city: City,
  game?: Pick<Game, 'extension' | 'rules'>
) => CityGreatPeople;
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
  meter: {
    points: number;
    threshold: number | null;
  };
  /** How many golden ages the player has started from great people, and from the meter. */
  fromGreatPeople: number;
  fromMeter: number;
};
/** `player`'s golden age and meter, as a client shows them. */
export declare const playerGoldenAge: (
  player: Player,
  game?: Pick<Game, 'extension' | 'pendingEffects' | 'rules' | 'turn'>
) => PlayerGoldenAge;
/**
 * The share of attack and defence a Great General's aura gives `unit`, to two decimal places: 0 for a unit beyond the
 *  reach of every one of its player's Generals.
 */
export declare const unitGreatGeneralAura: (
  unit: Unit,
  game?: Pick<Game, 'extension' | 'rules' | 'units'>
) => number;
/**
 * Each of the player's cities' great people, as `greatPeople`, which only the city's player is sent, the player's
 *  golden age and meter, as `goldenAge`, sent to that player alone, and each unit's Great General's aura, as
 *  `greatGeneralAura`, sent to the unit's player alone.
 */
export declare const getAdditionalData: (
  game?: Pick<Game, 'extension' | 'pendingEffects' | 'rules' | 'turn' | 'units'>
) => AdditionalData[];
export declare const register: (
  game?: Pick<
    Game,
    'extension' | 'pendingEffects' | 'rules' | 'turn' | 'units'
  >,
  additionalDataRegistry?: AdditionalDataRegistry
) => void;
export default register;
