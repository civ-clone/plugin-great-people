// One game, as a worker plays it, for `run.js`, through the worker's own receivers as the page drives them. Each is a
//  process of its own, as plugins can't be unloaded.
//
//   plain|ticked <file>  play with the add-on unticked or ticked, and save to <file>
//   load <file>          load <file> and play on
//
// GREAT_PEOPLE_SET, GREAT_PEOPLE_TURNS, GREAT_PEOPLE_SEED and GREAT_PEOPLE_SEATS say what is played.
//  GREAT_PEOPLE_THRESHOLD, for a quick look, makes every great person take that many points instead.
//  GREAT_PEOPLE_GOLDEN_AGE starts a golden age for every player that many turns before the end (its cause `harness`,
//  so it's told apart), so one is under way at the save and ends after the load. Nothing is counted from then on.
//  GREAT_PEOPLE_GENERAL_THRESHOLD, for a quick look, makes every Great General take that many points instead.
//  GREAT_PEOPLE_METER_THRESHOLD, for a quick look, makes the golden age meter fill at that many points instead.
//  GREAT_PEOPLE_ENGINEERS, ticked, makes a citizen of each player's largest city an Engineer just before the save, so
//  every save has Engineers in it, whatever the computer players chose.
//  GREAT_PEOPLE_SETTLE (`join` or `improve`) says what computer players' great people with nothing better to do are
//  used for: the add-on's own choice without.
//  GREAT_PEOPLE_SETTLED, ticked, builds a Citadel for every player that many turns before the end, on the free tile of
//  their largest city nearest a rival's city, so Citadels are there to do something (Generals aren't born yet); and
//  just before the save, a Great Scientist joins each player's largest city and an Academy and a Landmark are built beside it, and a
//  Great General is put in it, so every save has joined great people, great improvements and a General in it.
// `promoted` plays as `ticked`, with Promotions ticked too, so experience counts towards Great Generals.
import { readFileSync, writeFileSync } from 'fs';
import {
  battleFoughtOf,
  battleStrengthsOf,
} from '@civ-clone/great-people/generals';
import {
  greatGeneralPointsOf,
  isBattle,
  isCombatUnit,
} from '@civ-clone/base-great-general/greatGenerals';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { atWarWith } from '@civ-clone/base-great-improvement/greatImprovements';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatGeneralPointsEarned from '@civ-clone/base-great-general/Rules/GreatGeneralPointsEarned';
import Priority from '@civ-clone/core-rule/Priority';
import {
  Academy,
  Citadel,
  Landmark,
  isGreatImprovement,
} from '@civ-clone/base-great-improvement/Improvements';
import {
  buildGreatImprovement,
  mayBuildGreatImprovement,
  ownerOf,
} from '@civ-clone/base-great-improvement/greatImprovements';
import CitadelEffect from '@civ-clone/base-great-improvement/Rules/CitadelEffect';
import { GreatScientist } from '@civ-clone/core-great-person/Kinds';
import SettleGreatPeople from '@civ-clone/base-strategy-great-person/Strategies/SettleGreatPeople';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import City from '@civ-clone/core-city/City';
import CompleteResearch from '@civ-clone/base-unit-action-great-person/CompleteResearch';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/ui-worker-client/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GoldenAgeMeterThreshold from '@civ-clone/base-golden-age/Rules/GoldenAgeMeterThreshold';
import GreatPersonThreshold from '@civ-clone/core-great-person/Rules/GreatPersonThreshold';
import { GreatPersonPoints } from '@civ-clone/core-great-person/Yields';
import { High, Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import {
  goldenAgeTurns,
  inGoldenAge,
  meterOf,
  startGoldenAge,
} from '@civ-clone/base-golden-age/goldenAge';
import { GOLDEN_AGE } from '@civ-clone/base-golden-age/goldenAge';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { goldenAgesStarted } from '@civ-clone/base-golden-age/GoldenAgesStarted';
import { instance as engine } from '@civ-clone/core-engine/Engine';
import { greatPeopleBorn } from '@civ-clone/core-great-person/GreatPeopleBorn';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import Wonder from '@civ-clone/core-wonder/Wonder';
import pluginSets from 'web-renderer/src/js/pluginSets';
import { pluginsFrom } from '@civ-clone/ui-worker-client/Plugins';
import {
  addJoined,
  historyOf,
  joinedTo,
  progressesOf,
} from '@civ-clone/core-great-person/greatPeople';
import { changeWorkedTile } from '@civ-clone/base-city-lifecycle/lib/assignWorkers';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

const [scenario, file] = process.argv.slice(2),
  env = process.env,
  TURNS = Number(env.GREAT_PEOPLE_TURNS ?? 150),
  ticked = scenario !== 'plain',
  promoted = scenario === 'promoted' || env.GREAT_PEOPLE_PROMOTED === '1',
  receivers = new Map<string, (data: any, meta?: any) => void>(),
  sent: { channel: string; data: any }[] = [],
  replies: number[] = [],
  born: { turn: number; kind: string; player: number; size: number }[] = [],
  // Each Research order given: whose, what it finished, the player's advances before and after, and whether the unit
  //  is gone as the set's rules have it (registries keep what's destroyed, so not among the player's units).
  used: {
    turn: number;
    player: number;
    researching: string;
    advances: [number, number];
    gone: boolean;
  }[] = [],
  history: { [turn: number]: any } = {},
  // The specialists a city can have, in their order, as the game began and as it was loaded.
  specialistOrder: { [when: string]: string[] } = {},
  orderOfSpecialists = (): string[] =>
    defaultGame.availableSpecialists
      .entries()
      .map((Type) => typeNameOf(Type as never)),
  // Each build a Great Engineer hurried: whose, the shields, what was built, whether a Wonder, and its cost.
  hurries: {
    turn: number;
    player: number;
    shields: number;
    item: string;
    wonder: boolean;
    cost: number;
  }[] = [],
  // Each trade mission: whose, the gold, the rival's seat, and how far the city was from the Merchant's birthplace.
  trades: { turn: number; player: number; gold: number; rival: number }[] = [],
  // Each golden age started or ended: whose, why, for how long, and whether it lengthened one under way.
  goldenAges: {
    turn: number;
    player: number;
    cause: string;
    turns: number;
    extended: boolean;
  }[] = [],
  // Whose, by their seat among the players as the game began or was loaded, so a player defeated since keeps theirs.
  goldenAgesEnded: { turn: number; player: number; defeated: boolean }[] = [],
  // Turns each player spent in a golden age, and the shields their cities' worked tiles gave, all of them and the
  //  golden age's alone.
  goldenAgeTurnsOf: number[] = [],
  shields = { all: 0, goldenAge: 0 },
  errors: string[] = [],
  turn = (): number => defaultGame.turn.value(),
  // Whether what happens now is counted: not once the harness has started its own golden ages, before the save.
  counting = (): boolean =>
    scenario === 'load' ||
    env.GREAT_PEOPLE_GOLDEN_AGE === undefined ||
    turn() < TURNS - Number(env.GREAT_PEOPLE_GOLDEN_AGE),
  players = (): any[] =>
    defaultGame.players.entries().filter((player: any) => !isBarbarian(player)),
  sizeOf = (city: City): number =>
    defaultGame.cityGrowth.getByCity(city).size(),
  // Each player's cities, their sizes and, ticked, their great people: what the game was like, and what a load must
  //  give back.
  state = (): any =>
    players().map((player) => {
      const cities = defaultGame.cities.getByPlayer(player);

      return {
        cities: cities.length,
        sizes: cities.reduce((total, city) => total + sizeOf(city), 0),
        advances: defaultGame.playerResearch.getByPlayer(player).complete()
          .length,
        ...(ticked
          ? {
              born: defaultGame.extension(greatPeopleBorn).born(player),
              greatPeople: defaultGame.units
                .getByPlayer(player)
                .filter((unit) => unit instanceof GreatPerson)
                .map((unit) => typeNameOf(unit.constructor as never))
                .sort(),
              // Their names, so a load must give those back too.
              greatPeopleNames: defaultGame.units
                .getByPlayer(player)
                .filter((unit) => unit instanceof GreatPerson)
                .map((unit) => unit.name())
                .sort(),
              // The furthest any of the player's cities has got, as a share of its threshold.
              furthest: Math.max(
                0,
                ...cities.flatMap((city) =>
                  progressesOf(city, defaultGame)
                    .filter(({ threshold }) => Number.isFinite(threshold))
                    .map(
                      ({ points, threshold }) =>
                        Math.round((100 * points) / threshold) / 100
                    )
                )
              ),
              // Each city's trade over its last turns, for the Merchants, and its specialists by kind.
              trade: cities.map((city) => historyOf(city, defaultGame)),
              specialists: cities.map((city) =>
                defaultGame.specialists
                  .getByCity(city)
                  .map((specialist) =>
                    typeNameOf(specialist.constructor as never)
                  )
                  .sort()
              ),
              goldenAge: goldenAgeTurns(player, defaultGame),
              goldenAges: defaultGame
                .extension(goldenAgesStarted)
                .getByPlayer(player)
                ?.started(),
              meter: meterOf(player, defaultGame),
              // Each city's joined great people, and the great improvements the player owns, where they are.
              joined: cities.map((city) => joinedTo(city, defaultGame)),
              improvements: greatImprovementsOf(player),
              // Their points towards their next Great General, to a tenth.
              generalPoints:
                Math.round(greatGeneralPointsOf(player, defaultGame) * 10) / 10,
            }
          : {}),
      };
    }),
  report = (what: object): Promise<never> => {
    // Exits once written: a pipe takes a long line in parts. Nothing goes on meanwhile.
    process.stdout.write(`\n${JSON.stringify(what)}\n`, () => process.exit(0));

    return new Promise(() => {});
  },
  transport: any = {
    receive: (channel: string, handler: any) => {
      receivers.set(channel, handler);

      return () => {};
    },
    receiveOnce: () => () => {},
    reply: (_: string, data: any, id: number) => replies.push(id),
    request: () => new Promise(() => {}),
    send: (channel: string, data: any) => {
      if (
        ['workerError', 'loadFailed', 'requestFailed', 'saveGame'].includes(
          channel
        )
      ) {
        sent.push({ channel, data });

        if (channel === 'saveGame') {
          atSave = state();
        }
      }
    },
  },
  // A game that does nothing for this long is waiting for somebody.
  STALLED = 60_000,
  until = async (done: () => boolean): Promise<void> => {
    let at = turn(),
      since = Date.now();

    while (!done()) {
      if (turn() !== at) {
        at = turn();
        since = Date.now();
      } else if (Date.now() - since > STALLED) {
        await report({ stalled: at, scenario, sent: sent.slice(-3) });
      }

      await new Promise((resolve) => setTimeout(resolve, 5));
    }
  };

// A citizen of each player's largest city taken off a tile and made an Engineer, whatever the set allows.
const makeEngineers = (): void => {
  const Engineer = defaultGame.availableSpecialists
      .entries()
      .find((Type) => typeNameOf(Type as never) === 'EngineerSpecialist'),
    [Default] = defaultGame.availableSpecialists.entries();

  if (!Engineer || !Default || Default === Engineer) {
    return;
  }

  players().forEach((player) => {
    const [city] = defaultGame.cities
        .getByPlayer(player)
        .filter((each) => !each.destroyed())
        .sort((a, b) => sizeOf(b) - sizeOf(a)),
      tile = city
        ?.tilesWorked()
        .entries()
        .find((worked) => worked !== city.tile());

    if (
      !city ||
      !tile ||
      changeWorkedTile(
        city,
        tile,
        defaultGame.playerWorlds,
        defaultGame.cityGrowth,
        defaultGame.workedTiles,
        defaultGame.specialists,
        defaultGame.availableSpecialists,
        defaultGame.rules
      ) !== 'removed'
    ) {
      return;
    }

    const made = defaultGame.specialists
      .getByCity(city)
      .filter((specialist) => specialist instanceof Default)
      .pop();

    if (made) {
      defaultGame.specialists.unregister(made);
      defaultGame.specialists.register(new Engineer(city));
    }
  });
};

const meters: { [turn: number]: number[] } = {},
  // Each unit's hit points and whether it was fortified, as a Citadel came to it.
  beforeCitadel: WeakMap<Unit, [number, boolean]> = new WeakMap(),
  isFortified = (unit: Unit): boolean =>
    unit.busy() !== null ||
    defaultGame.unitImprovements
      .getByUnit(unit)
      .some((improvement) => improvement.constructor.name === 'Fortified');

let seats: any[] | null = null;

// The great improvements `player` owns, each as where it is and what it is, in order.
function greatImprovementsOf(player: Player): string[] {
  return defaultGame.tileImprovements
    .entries()
    .filter(
      (improvement: TileImprovement) =>
        isGreatImprovement(improvement) &&
        ownerOf(improvement, defaultGame) === player
    )
    .map(
      (improvement: TileImprovement) =>
        `${improvement.tile().x()},${improvement.tile().y()}:${typeNameOf(
          improvement.constructor as never
        )}`
    )
    .sort();
}

// Each joining and great improvement built, by kind, and what a Citadel did: how many units it affected and the damage.
const joins: { turn: number; player: number; kind: string }[] = [],
  improvementsBuilt: { turn: number; player: number; kind: string }[] = [],
  citadels = { affected: 0, damage: 0, unfortified: 0, harness: 0 },
  // Each city-turn's yields: in all, from joined great people and from great improvements, by the yield's class.
  settledYields: {
    [yieldName: string]: { all: number; joined: number; improvements: number };
  } = {};

// The free tile of `player`'s largest city nearest a rival's city, or of their next largest, or `null`.
const citadelTileFor = (player: Player): Tile | null => {
  const rivals = defaultGame.cities
    .entries()
    .filter((city) => !city.destroyed() && city.player() !== player);

  for (const city of defaultGame.cities
    .getByPlayer(player)
    .filter((each) => !each.destroyed())
    .sort((a, b) => sizeOf(b) - sizeOf(a))) {
    const [tile] = city
      .tiles()
      .entries()
      .filter((each) => mayBuildGreatImprovement(player, each, defaultGame))
      .sort(
        (a, b) =>
          Math.min(...rivals.map((rival) => a.distanceFrom(rival.tile()))) -
          Math.min(...rivals.map((rival) => b.distanceFrom(rival.tile())))
      );

    if (tile) {
      return tile;
    }
  }

  return null;
};

// A Citadel for every player, or, `before` the save, a Great Scientist joining each one's largest city, and an Academy and a Landmark.
const settleForTheSave = (before: boolean): void =>
  players().forEach((player) => {
    if (!before) {
      const tile = citadelTileFor(player);

      if (tile) {
        buildGreatImprovement(Citadel, tile, player, defaultGame);
        citadels.harness++;
      }

      return;
    }

    const [city] = defaultGame.cities
      .getByPlayer(player)
      .filter((each) => !each.destroyed())
      .sort((a, b) => sizeOf(b) - sizeOf(a));

    if (!city) {
      return;
    }

    addJoined(city, GreatScientist, defaultGame);
    // A General in the city, so every save has one, with its count of Generals born.
    defaultGame
      .extension(greatPeopleBorn)
      .forPlayer(player)
      .add('GreatGeneral');
    new GreatGeneral(null, player, city.tile(), defaultGame.rules);

    // An Academy and a Landmark, on the free tiles the city works if it can, so their research and luxuries are seen.
    const worked = city.tilesWorked().entries(),
      free = city
        .tiles()
        .entries()
        .filter((each) => mayBuildGreatImprovement(player, each, defaultGame))
        .sort(
          (a, b) => Number(worked.includes(b)) - Number(worked.includes(a))
        );

    [Academy, Landmark].forEach((Improvement, index) => {
      if (free[index]) {
        buildGreatImprovement(Improvement, free[index], player, defaultGame);
      }
    });
  });

const seatOf = (player: any): number => (seats ??= players()).indexOf(player);

// Great Generals: the points earned by source, the Defeated rules' order, whether battles are counted at
//  `BattleFought`, and the battles the aura had a part in.
const AURA = 'great-people:unit/strength/great-general-aura',
  generalPoints: { [source: string]: number } = {},
  // `won`: the results it turned the winner's way, as the odds add up; `lost`: those it failed to save for the loser.
  aura = { battles: 0, won: 0, lost: 0 },
  // At the start of each turn of a player at war, each of their Generals: how many, and how many of them were with a
  //  combat unit of theirs, so the computer players' Generals aren't left behind by their stacks.
  generalTurns = { atWar: 0, withStack: 0 };

let defeatedOrder: string[] = [],
  // `null` where the sets' `Attack` has no `BattleFought`.
  battleFought: boolean | null = null;

let atSave: any = null,
  atLoad: any = null,
  over = false,
  last = -1;

console.warn = () => {};
console.error = (...what: unknown[]) => {
  errors.push(what.map((one) => String((one as any)?.stack ?? one)).join(' '));
};

// The quick looks' thresholds, for a game started here and, the same again, for one loaded (they aren't saved).
const knobs = (): void => {
  if (!ticked) {
    return;
  }

  if (env.GREAT_PEOPLE_SETTLE !== undefined) {
    defaultGame.strategies
      .entries()
      .filter((strategy) => strategy instanceof SettleGreatPeople)
      .forEach((strategy) => {
        (strategy as unknown as { _use: string })._use =
          env.GREAT_PEOPLE_SETTLE!;
      });
  }

  // What each Citadel does, counted after the set's own effect.
  defaultGame.rules.register(
    new CitadelEffect(
      new Low(),
      new Effect((unit: Unit): void => {
        if (!counting()) {
          return;
        }

        const [remaining] = unit.hitPoints(),
          [before, fortified] = beforeCitadel.get(unit) ?? [remaining, false];

        citadels.affected++;
        citadels.damage += Math.max(0, before - remaining);
        citadels.unfortified += fortified && !isFortified(unit) ? 1 : 0;
      })
    ),
    new CitadelEffect(
      new High(),
      new Effect((unit: Unit): void => {
        beforeCitadel.set(unit, [unit.hitPoints()[0], isFortified(unit)]);
      })
    )
  );

  // The Defeated rules in the order they run, as the set and the add-on left them (the harness's own come after).
  defeatedOrder = defaultGame.rules
    .get(Defeated)
    .map((rule) => rule.id() ?? '?');

  const BattleFought = battleFoughtOf();

  battleFought =
    BattleFought &&
    defaultGame.rules
      .get(BattleFought)
      .some(
        (rule) =>
          rule.id() === 'great-people:unit/battle-fought/great-general-points'
      );

  defaultGame.rules.register(
    new TurnStart(
      new Effect((player: Player): void => {
        if (
          !counting() ||
          !players().some(
            (other: Player): boolean =>
              other !== player &&
              !isBarbarian(other) &&
              atWarWith(player, other, defaultGame as never)
          )
        ) {
          return;
        }

        defaultGame.units
          .getByPlayer(player)
          .filter((unit: Unit): boolean => unit instanceof GreatGeneral)
          .forEach((general: Unit): void => {
            generalTurns.atWar++;

            if (
              defaultGame.units
                .getByTile(general.tile())
                .some(
                  (unit: Unit): boolean =>
                    unit.player() === player && isCombatUnit(unit)
                )
            ) {
              generalTurns.withStack++;
            }
          });
      })
    ),
    new GreatGeneralPointsEarned(
      new Effect((player: Player, points: number, source: string): void => {
        if (counting()) {
          generalPoints[source] =
            Math.round(((generalPoints[source] ?? 0) + points) * 100) / 100;
        }
      })
    ),
    // Each battle the aura had a part in, and how much it moved the winner's odds: the results it changed, as many as
    //  they add up to, at the share of the strengths the set fights at (for Civilization II's rounds, a likeness).
    new Defeated(
      new Priority(new High().value() - 2),
      new Effect((loser: Unit, winner: Unit, action: any): void => {
        if (!counting() || !isBattle(loser, winner, action)) {
          return;
        }

        const strengths = battleStrengthsOf(defaultGame as never),
          odds = (): number => {
            const attacked = action.unit() === winner,
              [attack, defence] = attacked
                ? strengths(winner, loser, action)
                : strengths(loser, winner, action),
              won = attacked ? attack : defence;

            return attack + defence > 0 ? won / (attack + defence) : 0.5;
          },
          withAura = odds();

        defaultGame.rules.disableById(AURA);

        const without = odds();

        defaultGame.rules.enableById(AURA);

        if (withAura !== without) {
          const key = withAura > without ? 'won' : 'lost';

          aura.battles++;
          aura[key] =
            Math.round((aura[key] + Math.abs(withAura - without)) * 1000) /
            1000;
        }
      })
    )
  );

  if (env.GREAT_PEOPLE_METER_THRESHOLD !== undefined) {
    defaultGame.rules.register(
      new GoldenAgeMeterThreshold(
        new High(),
        new Effect((): number => Number(env.GREAT_PEOPLE_METER_THRESHOLD))
      )
    );
  }

  if (env.GREAT_PEOPLE_GENERAL_THRESHOLD !== undefined) {
    defaultGame.rules.register(
      new GreatPersonThreshold(
        new High(),
        new Criterion(
          (player: Player, Kind: typeof GreatPerson): boolean =>
            Kind === GreatGeneral ||
            Object.prototype.isPrototypeOf.call(GreatGeneral, Kind)
        ),
        new Effect((): number => Number(env.GREAT_PEOPLE_GENERAL_THRESHOLD))
      )
    );
  }

  if (env.GREAT_PEOPLE_THRESHOLD !== undefined) {
    defaultGame.rules.register(
      new GreatPersonThreshold(
        new High(),
        new Effect((): number => Number(env.GREAT_PEOPLE_THRESHOLD))
      )
    );
  }
};

engine.on('game:loaded', () => {
  if (scenario === 'load') {
    knobs();
  }

  seats = players();
  atLoad = state();
  specialistOrder.loaded = orderOfSpecialists();
});
engine.on('game:over', () => {
  over = true;
});
engine.on(
  'great-people:golden-age-started',
  (player: any, cause: string, turns: number, extended: boolean) =>
    counting() &&
    goldenAges.push({
      turn: turn(),
      player: seatOf(player),
      cause,
      turns,
      extended,
    })
);
engine.on(
  'great-people:golden-age-ended',
  (player: any) =>
    counting() &&
    goldenAgesEnded.push({
      turn: turn(),
      player: seatOf(player),
      defeated: !players().includes(player),
    })
);
engine.on(
  'great-people:hurried',
  (player: Player, city: City, shields: number) => {
    const building = defaultGame.cityBuilds.getByCity(city).building(),
      item = building?.item() ?? null;

    hurries.push({
      turn: turn(),
      player: seatOf(player),
      shields,
      item: item === null ? 'nothing' : typeNameOf(item as never),
      wonder:
        item !== null && Object.prototype.isPrototypeOf.call(Wonder, item),
      cost: building?.cost().value() ?? 0,
    });
  }
);
engine.on('great-people:traded', (player: Player, city: City, gold: number) =>
  trades.push({
    turn: turn(),
    player: seatOf(player),
    gold,
    rival: seatOf(city.player()),
  })
);
engine.on(
  'great-people:joined',
  (player: Player, city: City, Kind: typeof GreatPerson) =>
    counting() &&
    joins.push({
      turn: turn(),
      player: seatOf(player),
      kind: typeNameOf(Kind as never),
    })
);
engine.on(
  'great-people:improvement-built',
  (player: Player, tile: Tile, improvement: TileImprovement) =>
    counting() &&
    improvementsBuilt.push({
      turn: turn(),
      player: seatOf(player),
      kind: typeNameOf(improvement.constructor as never),
    })
);
engine.on('great-people:born', (greatPerson: GreatPerson, city: City) => {
  born.push({
    turn: turn(),
    kind: typeNameOf(greatPerson.constructor as never),
    name: greatPerson.name(),
    player: players().indexOf(greatPerson.player()),
    size: sizeOf(city),
  });
});
// Each Research order given, by whoever gives it (the computer players' strategy, `base-strategy-great-person`, and
//  the automated local player's), as it is carried out.
const perform = CompleteResearch.prototype.perform;

CompleteResearch.prototype.perform = function (
  this: CompleteResearch,
  ...args: unknown[]
): void {
  const unit = this.unit(),
    playerResearch = defaultGame.playerResearch.getByPlayer(unit.player()),
    researching = typeNameOf(playerResearch.researching() as never),
    before = playerResearch.complete().length;

  (perform as (...args: unknown[]) => void).apply(this, args);
  used.push({
    turn: turn(),
    player: players().indexOf(unit.player()),
    researching,
    advances: [before, playerResearch.complete().length],
    gone:
      unit.destroyed() &&
      !defaultGame.units.getByPlayer(unit.player()).includes(unit),
  });
};

// What every city earns a turn, before civil disorder takes it away, by where it comes from (the glue's rules name
//  theirs: `great-people:specialist`, `:wonder`, `:base`) and by kind; and how many specialists of each type there
//  are, so that specialists' points can be checked against them.
const earned: { [source: string]: { [kind: string]: number } } = {},
  specialists: { [type: string]: number } = {},
  // Each city of size 3 or more's base points, against the shields and trade its worked tiles give it: the kind they
  //  should be, and the kind they are.
  baseChecks: {
    expected: string;
    got: string;
    tiles: [number, number];
    city: [number, number];
  }[] = [],
  // How many specialists of each type there are, city-turns, with the add-on or without.
  countSpecialists = (): void =>
    defaultGame.cities.entries().forEach((city: City): void => {
      if (city.destroyed() || isBarbarian(city.player()) || !counting()) {
        return;
      }

      defaultGame.specialists.getByCity(city).forEach((specialist) => {
        const type = specialist.constructor.name;

        specialists[type] = (specialists[type] ?? 0) + 1;
      });
    }),
  tally = (): void =>
    defaultGame.cities.entries().forEach((city: City): void => {
      if (city.destroyed() || isBarbarian(city.player())) {
        return;
      }

      const cityYields = city.yields();

      if (counting()) {
        cityYields.forEach((cityYield) =>
          cityYield.values().forEach(([value, provider]) => {
            const entry = (settledYields[cityYield.constructor.name] ??= {
              all: 0,
              joined: 0,
              improvements: 0,
            });

            entry.all += value;

            if (/^joined:/.test(String(provider))) {
              entry.joined += value;
            }

            if (
              /\b(Academy|Manufactory|CustomsHouse|Landmark)\b/.test(
                String(provider)
              )
            ) {
              entry.improvements += value;
            }
          })
        );
      }

      (counting() ? city.tilesWorked().entries() : [])
        .flatMap((tile) => city.tileYields(tile))
        .filter((tileYield) => tileYield instanceof Production)
        .forEach((tileYield) =>
          tileYield.values().forEach(([value, provider]) => {
            shields.all += value;

            if (provider === GOLDEN_AGE) {
              shields.goldenAge += value;
            }
          })
        );

      cityYields
        .filter((cityYield) => cityYield instanceof GreatPersonPoints)
        .forEach((cityYield) =>
          cityYield.values().forEach(([value, provider]) => {
            const bySource = (earned[provider] ??= {}),
              kind = cityYield.constructor.name;

            bySource[kind] =
              Math.round(((bySource[kind] ?? 0) + value) * 10) / 10;
          })
        );

      if (sizeOf(city) < 3) {
        return;
      }

      const worked = city
          .tilesWorked()
          .entries()
          .flatMap((tile) => city.tileYields(tile)),
        // The tiles' shields, and the Engineer specialists', which the base points count as the city's too.
        production =
          sum(worked.filter((tileYield) => tileYield instanceof Production)) +
          sum(
            cityYields.filter(
              (cityYield) =>
                cityYield instanceof Production &&
                cityYield
                  .values()
                  .some(([, provider]) => provider === 'EngineerSpecialist')
            )
          ),
        trade = sum(worked.filter((tileYield) => tileYield instanceof Trade)),
        base = cityYields.filter((cityYield) =>
          cityYield
            .values()
            .some(([, provider]) => provider === 'great-people:base')
        );

      // What the base points measure: the shields and trade of the set's own yields before modifiers, corruption and
      //  waste, which a Wonder's trade (Civilization's Colossus) is among, as well as the tiles' and the Engineers'. A
      //  golden age's share is a modifier's, so it isn't counted.
      const [grossShields, grossTrade] = [Production, Trade].map((Type) =>
        cityYields
          .filter((cityYield) => cityYield.constructor === Type)
          .flatMap((cityYield) => cityYield.values())
          .filter(([, provider]) => provider !== GOLDEN_AGE)
          .reduce((total, [value]) => total + value, 0)
      );

      baseChecks.push({
        expected:
          grossShields > grossTrade
            ? 'GreatEngineerPoints'
            : 'GreatMerchantPoints,GreatScientistPoints',
        got: base
          .map((cityYield) => cityYield.constructor.name)
          .sort()
          .join(','),
        tiles: [production, trade],
        city: [
          sum(
            cityYields.filter((cityYield) => cityYield instanceof Production)
          ),
          sum(cityYields.filter((cityYield) => cityYield instanceof Trade)),
        ],
        gross: [grossShields, grossTrade],
      });
    }),
  sum = (yields: { value(): number }[]): number =>
    yields.reduce((total, cityYield) => total + cityYield.value(), 0);

engine.on('turn:start', () => {
  if (turn() !== last) {
    last = turn();
    specialistOrder.started ??= orderOfSpecialists();
    countSpecialists();

    if (ticked) {
      tally();
      players().forEach((player, index) => {
        if (!counting()) {
          return;
        }

        goldenAgeTurnsOf[index] =
          (goldenAgeTurnsOf[index] ?? 0) +
          (inGoldenAge(player, defaultGame) ? 1 : 0);
      });

      if (
        env.GREAT_PEOPLE_SETTLED !== undefined &&
        scenario !== 'load' &&
        last === TURNS - Number(env.GREAT_PEOPLE_SETTLED)
      ) {
        settleForTheSave(false);
      }

      if (
        env.GREAT_PEOPLE_GOLDEN_AGE !== undefined &&
        scenario !== 'load' &&
        last === TURNS - Number(env.GREAT_PEOPLE_GOLDEN_AGE)
      ) {
        players().forEach((player) =>
          startGoldenAge(player, 'harness', defaultGame, { firstTurn: last })
        );
      }
    }

    if (last % 25 === 0) {
      history[last] = state();
    }

    if (ticked && last % 10 === 0) {
      meters[last] = players().map(
        (player) => Math.round(meterOf(player, defaultGame).points * 10) / 10
      );
    }
  }
});

new Game(transport, pluginsFrom(pluginSets as never));

(async () => {
  receivers.get('setOption')!({ name: 'automateLocalPlayer', value: true });

  const began = Date.now();
  let end = TURNS;

  if (scenario === 'load') {
    receivers.get('load')!({ data: readFileSync(file, 'utf8') });
    await until(
      () => turn() > 1 || sent.some(({ channel }) => channel === 'loadFailed')
    );

    const failed = sent.find(({ channel }) => channel === 'loadFailed');

    if (failed) {
      await report({ loadFailed: failed.data });
    }

    end = turn() + 25;
  } else {
    receivers.get('choosePluginSet')!(
      {
        id: env.GREAT_PEOPLE_SET ?? 'civ1',
        addOns: ticked
          ? ['great-people', ...(promoted ? ['promotions'] : [])]
          : [],
      },
      { id: 1 }
    );
    await until(
      () =>
        replies.includes(1) ||
        sent.some(({ channel }) => channel === 'requestFailed')
    );
    Object.entries({
      width: 60,
      height: 40,
      difficulty: 'Chieftain',
      seats: [
        { kind: 'human' },
        ...Array(Number(env.GREAT_PEOPLE_SEATS ?? 5) - 1).fill({
          kind: 'computer',
        }),
      ],
    }).forEach(([name, value]) => receivers.get('setOption')!({ name, value }));
    defaultGame.rng.restore(Number(env.GREAT_PEOPLE_SEED ?? 1), 0);

    knobs();

    receivers.get('start')!(null);
  }

  await until(() => over || turn() >= end);

  const seconds = (Date.now() - began) / 1000;

  if (ticked && scenario !== 'load' && env.GREAT_PEOPLE_ENGINEERS) {
    makeEngineers();
  }

  if (ticked && scenario !== 'load' && env.GREAT_PEOPLE_SETTLED) {
    settleForTheSave(true);
  }

  receivers.get('save')!({ name: 'integration' });
  await until(() => sent.some(({ channel }) => channel === 'saveGame'));

  const saved = [...sent]
    .reverse()
    .find(({ channel }) => channel === 'saveGame')!.data.data;

  if (scenario !== 'load') {
    writeFileSync(file, saved);
  }

  report({
    scenario,
    set: env.GREAT_PEOPLE_SET,
    seed: env.GREAT_PEOPLE_SEED,
    turn: turn(),
    over,
    seconds,
    born,
    used,
    hurries,
    trades,
    specialistOrder,
    earned,
    specialists,
    // How many cities' base points were each kind, against what their tiles say, and a few that differ.
    baseChecks: {
      counted: baseChecks.length,
      wrong: baseChecks.filter(({ expected, got }) => expected !== got).length,
      examples: baseChecks
        .filter(({ expected, got }) => expected !== got)
        .slice(0, 3),
    },
    goldenAges,
    goldenAgesEnded,
    goldenAgeTurns: goldenAgeTurnsOf,
    shields,
    meters,
    joins,
    improvementsBuilt,
    citadels,
    settledYields,
    generalPoints,
    aura,
    generalTurns,
    defeatedOrder,
    battleFought,
    mentionsInSave: (
      saved.match(
        /great-person|great-people|GreatPerson|Great(?:Scientist|Engineer|Merchant|Artist|General)|golden-age|GoldenAge|great-improvement|Academy|Manufactory|CustomsHouse|Citadel/g
      ) ?? []
    ).length,
    atLoad,
    atSave,
    history,
    end: state(),
    failed: sent
      .filter(({ channel }) =>
        ['workerError', 'requestFailed'].includes(channel)
      )
      .map(({ data }) => data)
      .slice(0, 3),
    errors: errors.slice(0, 3).map((error) => error.slice(0, 3000)),
  });
})().catch((error) => report({ error: String(error?.stack ?? error) }));
