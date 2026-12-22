// Plays games in a web-renderer checkout with the packages in it, checks what must hold in all of them, and reports
//  how great people go:
//
//   node integration/run.js <web-renderer> [set …]
//
// GREAT_PEOPLE_SEEDS (how many games each way), GREAT_PEOPLE_PROMOTED_SEEDS (how many of those with Promotions too),
//  GREAT_PEOPLE_JOBS (how many at once) and GREAT_PEOPLE_TURNS change
//  how much is played. Each game is played under `nice`, as the machine may be shared.
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const [webRenderer, ...sets] = process.argv.slice(2),
  SEEDS = Number(process.env.GREAT_PEOPLE_SEEDS ?? 3),
  // How many of the seeds are played a third way too, with Promotions ticked as well.
  PROMOTED = Number(process.env.GREAT_PEOPLE_PROMOTED_SEEDS ?? 1),
  JOBS = Number(process.env.GREAT_PEOPLE_JOBS ?? 2),
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'great-people-')),
  bundle = path.join(directory, 'play.js'),
  problems = [];

const check = (what, holds, detail = '') => {
    console.log(
      `${holds ? 'ok  ' : 'FAIL'} ${what}${holds ? '' : ` ${detail}`}`
    );

    if (!holds) {
      problems.push(what);
    }
  },
  play = (scenario, file, env) =>
    new Promise((resolve) =>
      execFile(
        'nice',
        ['-n', '10', process.execPath, bundle, scenario, file],
        { env: { ...process.env, ...env }, maxBuffer: 1e9 },
        (error, stdout) => {
          try {
            resolve(JSON.parse(stdout.trim().split('\n').pop()));
          } catch (e) {
            resolve({ error: String(error ?? e).slice(0, 400) });
          }
        }
      )
    ),
  // Runs `jobs`, `JOBS` at a time, and gives their results in order.
  all = async (jobs) => {
    const results = [],
      waiting = jobs.map((job, index) => [job, index]);

    await Promise.all(
      Array.from({ length: JOBS }, async () => {
        for (let next = waiting.shift(); next; next = waiting.shift()) {
          results[next[1]] = await next[0]();
        }
      })
    );

    return results;
  },
  sum = (values) => values.reduce((total, value) => total + value, 0),
  // Cities and their sizes, all players together, at the game's end.
  citiesIn = (game) =>
    game.end
      ? {
          cities: sum(game.end.map(({ cities }) => cities)),
          sizes: sum(game.end.map(({ sizes }) => sizes)),
        }
      : { cities: 0, sizes: 0 },
  kindsIn = (game) =>
    (game.born ?? []).reduce((kinds, { kind }) => {
      kinds[kind] = (kinds[kind] ?? 0) + 1;

      return kinds;
    }, {});

(async () => {
  await require('./build')(path.resolve(webRenderer), bundle);

  for (const set of sets.length > 0 ? sets : ['civ1', 'civ2']) {
    const seeds = Array.from({ length: SEEDS }, (_, index) => index + 1),
      games = await all(
        seeds.flatMap((seed) =>
          ['plain', 'ticked', ...(seed <= PROMOTED ? ['promoted'] : [])].map(
            (scenario) => async () => {
              const file = path.join(
                  directory,
                  `${set}-${scenario}-${seed}.json`
                ),
                env = {
                  GREAT_PEOPLE_SET: set,
                  GREAT_PEOPLE_SEED: String(seed),
                  GREAT_PEOPLE_GOLDEN_AGE: '3',
                  GREAT_PEOPLE_ENGINEERS: '1',
                  GREAT_PEOPLE_SETTLED: '10',
                },
                game = await play(scenario, file, env);

              return {
                ...game,
                scenario,
                seed,
                ...(scenario !== 'plain' &&
                !game.error &&
                !game.stalled &&
                !game.over
                  ? { loaded: await play('load', file, env) }
                  : {}),
              };
            }
          )
        )
      ),
      plain = games.filter(({ scenario }) => scenario === 'plain'),
      ticked = games.filter(({ scenario }) => scenario === 'ticked'),
      promoted = games.filter(({ scenario }) => scenario === 'promoted');

    games.forEach((game) =>
      check(
        `${set} seed ${game.seed} ${game.scenario}: plays to the end with nothing going wrong`,
        !game.error &&
          game.stalled === undefined &&
          game.errors.length === 0 &&
          game.failed.length === 0,
        JSON.stringify([game.error, game.stalled, game.errors, game.failed])
      )
    );
    ticked.forEach(({ seed, scenario, born = [] }) => {
      const names = born.map(({ name }) => name);

      check(
        `${set} seed ${seed} ${scenario}: each great person born has a name of its own, none twice`,
        names.every((name) => typeof name === 'string' && name !== '') &&
          new Set(names).size === names.length,
        JSON.stringify(names)
      );
    });
    plain.forEach(({ seed, mentionsInSave, born }) =>
      check(
        `${set} seed ${seed}: a game without it has none of it, and its save doesn't mention it`,
        mentionsInSave === 0 && (born ?? []).length === 0,
        JSON.stringify([mentionsInSave, born])
      )
    );
    ticked.forEach(({ atSave, loaded, over, seed }) => {
      // Nothing carries on from a game that was won before the save.
      if (over) {
        console.log(`     ${set} seed ${seed}: over, so not loaded again`);

        return;
      }

      check(
        `${set} seed ${seed}: the save has Engineers in it`,
        (atSave ?? []).some(({ specialists = [] }) =>
          specialists.some((kinds) => kinds.includes('EngineerSpecialist'))
        ),
        JSON.stringify((atSave ?? []).map(({ specialists }) => specialists))
      );
      check(
        `${set} seed ${seed}: the save has joined great people and great improvements with their owners in it`,
        (atSave ?? []).some(({ joined = [] }) =>
          joined.some((kinds) => Object.keys(kinds).length > 0)
        ) &&
          (atSave ?? []).some(({ improvements = [] }) =>
            improvements.some((one) => /:Academy$/.test(one))
          ) &&
          (atSave ?? []).some(({ improvements = [] }) =>
            improvements.some((one) => /:Citadel$/.test(one))
          ),
        JSON.stringify(
          (atSave ?? []).map(({ joined, improvements }) => [
            joined,
            improvements,
          ])
        )
      );
      check(
        `${set} seed ${seed}: loads as it was saved, its trade history, specialists, joined great people and great improvements too`,
        JSON.stringify(loaded?.atLoad) === JSON.stringify(atSave),
        JSON.stringify([loaded?.loadFailed, loaded?.atLoad, atSave])
      );
      check(
        `${set} seed ${seed}: plays on once loaded`,
        loaded !== undefined &&
          !loaded.error &&
          loaded.stalled === undefined &&
          loaded.errors?.length === 0,
        JSON.stringify([loaded?.error, loaded?.stalled, loaded?.errors])
      );
    });

    ticked.forEach(({ atSave, loaded, over, seed }) => {
      if (over || loaded === undefined) {
        return;
      }

      // The harness starts one for every player 3 turns before the end, but a game can run on a few turns before it's
      //  saved, so some may be over by then. Each still under way (`atLoad` matching `atSave` says it's kept) must end
      //  on its last turn, once, unless great people lengthened it after the load: never before.
      const underWay = (atSave ?? [])
        .map(({ goldenAge }, player) => ({ goldenAge, player }))
        .filter(({ goldenAge }) => goldenAge !== null);

      check(
        `${set} seed ${seed}: a golden age under way at the save ends on its last turn once loaded, once`,
        underWay.length > 0 &&
          underWay.every(({ goldenAge, player }) => {
            const ends = (loaded.goldenAgesEnded ?? []).filter(
                (ended) => ended.player === player
              ),
              lengthened = (loaded.goldenAges ?? []).some(
                (started) =>
                  started.player === player &&
                  started.extended &&
                  started.turn < goldenAge.endTurn
              );

            // A player defeated since ends theirs then.
            if (ends.some(({ defeated }) => defeated)) {
              return ends.length === 1;
            }

            return (
              ends.every(({ turn }) => turn >= goldenAge.endTurn) &&
              (lengthened ||
                ends.filter(({ turn }) => turn === goldenAge.endTurn).length ===
                  1)
            );
          }),
        JSON.stringify([underWay, loaded.goldenAges, loaded.goldenAgesEnded])
      );
    });

    ticked.forEach(
      ({ seed, end = [], goldenAges = [], goldenAgesEnded = [] }) => {
        // An age the harness started ends as any other does; one lengthened by another doesn't end twice. Each player's
        //  last may still be under way at the end.
        const ends = goldenAges.filter(({ extended }) => !extended).length;

        check(
          `${set} seed ${seed}: each golden age ends once, however often it was lengthened`,
          goldenAgesEnded.length <= ends &&
            goldenAgesEnded.length >= ends - end.length,
          JSON.stringify([goldenAges, goldenAgesEnded])
        );
      }
    );

    ticked.forEach(({ seed, used = [] }) => {
      if (used.length === 0) {
        return;
      }

      check(
        `${set} seed ${seed}: each Great Scientist given the Research order is gone, and its player has an advance more (or, for a computer player, what Withheld holds back)`,
        used.every(
          ({ advances: [before, after], gone, player }) =>
            gone && (after === before + 1 || (player !== 0 && after === before))
        ),
        JSON.stringify(used)
      );
    });

    ticked.forEach(
      ({ seed, baseChecks = {}, earned = {}, specialists = {} }) => {
        const { counted: checked = 0, wrong = 0, examples = [] } = baseChecks,
          counted = ['Entertainer', 'TaxCollector', 'Scientist'].reduce(
            (total, type) => total + (specialists[type] ?? 0),
            0
          ),
          fromSpecialists = Object.values(
            earned['great-people:specialist'] ?? {}
          ).reduce((total, value) => total + value, 0);

        check(
          `${set} seed ${seed}: base points are an Engineer's where a city makes more shields than trade before modifiers, and a Scientist's and a Merchant's otherwise`,
          checked > 0 && wrong === 0,
          JSON.stringify([checked, wrong, examples])
        );
        check(
          `${set} seed ${seed}: specialists earn points under the set's own rules, where there are any`,
          counted === 0 || fromSpecialists > 0,
          JSON.stringify([specialists, earned['great-people:specialist']])
        );
      }
    );

    ticked.forEach((game, index) => {
      const without = plain[index] ?? {},
        [first] = game.born ?? [];

      console.log(
        `     ${set} seed ${game.seed}, ${
          game.turn
        } turns: first great person ${
          first ? `on turn ${first.turn}, a ${first.kind}` : 'never'
        }; ${JSON.stringify(kindsIn(game))}; researched ${JSON.stringify(
          (game.used ?? []).map(
            ({ turn, player, advances: [before, after] }) =>
              `turn ${turn}, player ${player}, ${before} to ${after} advances`
          )
        )}; furthest city at the end ${JSON.stringify(
          (game.end ?? []).map(({ furthest }) => furthest)
        )}; cities and sizes ${JSON.stringify(
          citiesIn(without)
        )} without, ${JSON.stringify(citiesIn(game))} with; ${
          without.seconds
        }s, ${game.seconds}s`
      );
    });
    ticked.forEach((game) => {
      const ages = (game.goldenAges ?? []).filter(
          ({ cause }) => cause !== 'harness'
        ),
        byCause = ages.reduce((causes, { cause }) => {
          causes[cause] = (causes[cause] ?? 0) + 1;

          return causes;
        }, {}),
        // One that lengthened one under way, or began the turn after one ended.
        straightOn = ages.filter(
          ({ extended, player, turn }) =>
            extended ||
            (game.goldenAgesEnded ?? []).some(
              (ended) => ended.player === player && ended.turn === turn
            )
        ).length,
        { all = 0, goldenAge = 0 } = game.shields ?? {};

      console.log(
        `     ${set} seed ${game.seed}: golden ages by cause ${JSON.stringify(
          byCause
        )} (${ages
          .map(
            ({ turn, player, cause, extended }) =>
              `turn ${turn} player ${player} ${cause}${
                extended ? ' lengthened' : ''
              }`
          )
          .join(
            ', '
          )}); straight on from another ${straightOn}; turns in one, by player ${JSON.stringify(
          game.goldenAgeTurns
        )}; shields from the bonus ${goldenAge} of worked tiles' ${all} (${
          all === 0 ? 0 : Math.round((1000 * goldenAge) / all) / 10
        }%); meter every 10 turns ${JSON.stringify(game.meters)}`
      );
    });

    // Joining and great improvements: by kind, their yields' share of each city yield, and what Citadels did.
    const byKind = (entries) =>
        entries.reduce((kinds, { kind }) => {
          kinds[kind] = (kinds[kind] ?? 0) + 1;

          return kinds;
        }, {}),
      shares = (settledYields = {}) =>
        Object.fromEntries(
          Object.entries(settledYields)
            .filter(([, { joined, improvements }]) => joined + improvements > 0)
            .map(([name, { all, joined, improvements }]) => [
              name,
              `joined ${Math.round(joined)} (${
                all === 0 ? 0 : Math.round((1000 * joined) / all) / 10
              }%), improvements ${Math.round(improvements)} (${
                all === 0 ? 0 : Math.round((1000 * improvements) / all) / 10
              }%) of ${Math.round(all)}`,
            ])
        );

    ticked.forEach(
      ({
        seed,
        joins = [],
        improvementsBuilt = [],
        citadels,
        settledYields,
        loaded,
        end = [],
      }) => {
        console.log(
          `     ${set} seed ${seed}: advances at the end ${sum(
            end.map(({ advances }) => advances)
          )}, cities and sizes ${JSON.stringify(
            citiesIn({ end })
          )}; joined ${JSON.stringify(
            byKind(joins)
          )}, improvements built ${JSON.stringify(
            byKind(improvementsBuilt)
          )} (${joins.filter(({ player }) => player !== 0).length} joins and ${
            improvementsBuilt.filter(({ player }) => player !== 0).length
          } improvements by computer players); yields ${JSON.stringify(
            shares(settledYields)
          )}; once loaded ${JSON.stringify(
            shares(loaded?.settledYields)
          )}; Citadels ${JSON.stringify(
            citadels
          )}, once loaded ${JSON.stringify(loaded?.citadels)}`
        );
        [citadels, loaded?.citadels]
          .filter((counted) => counted !== undefined)
          .forEach((counted) =>
            check(
              `${set} seed ${seed}: a Citadel ${
                set === 'civ2'
                  ? 'damages each unit it affects'
                  : 'leaves each unit it affects unfortified'
              }`,
              set === 'civ2'
                ? counted.damage <= counted.affected
                : counted.damage === 0 &&
                    counted.unfortified <= counted.affected,
              JSON.stringify(counted)
            )
          );
      }
    );

    // Great Generals, with the add-on and with Promotions too: how many were born, their points by source, the battles
    //  their aura had a part in, and what computer players did with them; and where the points are counted.
    [...ticked, ...promoted].forEach(
      ({
        seed,
        scenario,
        born = [],
        generalPoints = {},
        aura = {},
        joins = [],
        improvementsBuilt = [],
        defeatedOrder = [],
        battleFought,
        atSave,
        loaded,
        over,
        end = [],
        generalTurns = { atWar: 0, withStack: 0 },
      }) => {
        console.log(
          `     ${set} seed ${seed} ${scenario}: Great Generals born ${
            born.filter(({ kind }) => kind === 'GreatGeneral').length
          } (turns ${JSON.stringify(
            born
              .filter(({ kind }) => kind === 'GreatGeneral')
              .map(({ turn }) => turn)
          )}), points by source ${JSON.stringify(
            generalPoints
          )}, each player's at the end ${JSON.stringify(
            end.map(({ generalPoints: points }) => points)
          )}; battles the aura had a part in ${
            aura.battles
          }, results it turned the winner's way ${aura.won}, failed to save ${
            aura.lost
          }; Generals' turns at war ${generalTurns.atWar}, with a stack ${
            generalTurns.withStack
          }; by computer players, Citadels built ${
            improvementsBuilt.filter(
              ({ player, kind }) => player !== 0 && kind === 'Citadel'
            ).length
          }, Generals joined ${
            joins.filter(
              ({ player, kind }) => player !== 0 && kind === 'GreatGeneral'
            ).length
          }; counted at ${battleFought ? 'BattleFought' : 'Defeated'}`
        );
        check(
          `${set} seed ${seed} ${scenario}: battles are counted ${
            battleFought
              ? 'at BattleFought'
              : 'before any of the set’s Defeated rules'
          }`,
          battleFought
            ? !defeatedOrder.includes(
                'great-people:unit/defeated/great-general-points'
              )
            : defeatedOrder[0] ===
                'great-people:unit/defeated/great-general-points',
          JSON.stringify(defeatedOrder)
        );
        check(
          `${set} seed ${seed} ${scenario}: ${
            scenario === 'promoted'
              ? 'experience counts towards Great Generals'
              : 'only battles count towards Great Generals'
          }`,
          scenario === 'promoted'
            ? (generalPoints.battle ?? 0) === 0 ||
                (generalPoints.experience ?? 0) > 0
            : generalPoints.experience === undefined,
          JSON.stringify(generalPoints)
        );

        if (!over) {
          check(
            `${set} seed ${seed} ${scenario}: the save has a Great General in it, and a load keeps it and the points`,
            (atSave ?? []).some(({ greatPeople = [] }) =>
              greatPeople.includes('GreatGeneral')
            ) &&
              JSON.stringify(
                (loaded?.atLoad ?? []).map(({ generalPoints, greatPeople }) => [
                  generalPoints,
                  greatPeople,
                ])
              ) ===
                JSON.stringify(
                  (atSave ?? []).map(({ generalPoints, greatPeople }) => [
                    generalPoints,
                    greatPeople,
                  ])
                ),
            JSON.stringify([loaded?.atLoad, atSave])
          );
        }

        if (scenario === 'promoted' && !over) {
          check(
            `${set} seed ${seed} promoted: loads as it was saved`,
            JSON.stringify(loaded?.atLoad) === JSON.stringify(atSave),
            JSON.stringify([loaded?.loadFailed, loaded?.atLoad, atSave])
          );
        }
      }
    );

    // The Great Engineers' hurries and the Great Merchants' trade missions, and the specialists, ticked and unticked.
    const hurries = ticked.flatMap(({ hurries = [] }) => hurries),
      trades = ticked.flatMap(({ trades = [] }) => trades),
      mix = (games) =>
        games.reduce((types, { specialists = {} }) => {
          Object.entries(specialists).forEach(([type, count]) => {
            types[type] = (types[type] ?? 0) + count;
          });

          return types;
        }, {}),
      share = ({ shields, cost }) =>
        cost > 0 ? Math.round((100 * shields) / cost) : 0;

    ticked.forEach(({ seed, hurries = [], trades = [] }) =>
      console.log(
        `     ${set} seed ${seed}: hurries ${hurries.length} (${hurries
          .map(
            ({ turn, player, shields, item, wonder }) =>
              `turn ${turn} player ${player} ${shields} to ${item}${
                wonder ? ' (Wonder)' : ''
              } ${share(
                hurries.find((one) => one.turn === turn && one.item === item)
              )}%`
          )
          .join(', ')}); trade missions ${trades.length} (${trades
          .map(
            ({ turn, player, gold, rival }) =>
              `turn ${turn} player ${player} ${gold} gold from player ${rival}`
          )
          .join(', ')})`
      )
    );
    console.log(
      `     ${set} hurries in all: ${hurries.length}, ${sum(
        hurries.map(({ shields }) => shields)
      )} shields, ${
        hurries.filter(({ wonder }) => wonder).length
      } of them Wonders, each a share of its cost ${JSON.stringify(
        hurries.filter(({ wonder }) => wonder).map(share)
      )}%, ${
        hurries.filter(({ player }) => player !== 0).length
      } by computer players; trade missions: ${trades.length}, ${sum(
        trades.map(({ gold }) => gold)
      )} gold, ${
        trades.filter(({ player }) => player !== 0).length
      } by computer players; specialists, city-turns, without ${JSON.stringify(
        mix(plain)
      )}, with ${JSON.stringify(mix(ticked))}`
    );
    games.forEach(({ seed, scenario, specialistOrder = {}, loaded }) =>
      [
        ['started', specialistOrder.started],
        ['loaded', loaded?.specialistOrder?.loaded],
      ]
        .filter(([, order]) => order !== undefined)
        .forEach(([when, order]) =>
          check(
            `${set} seed ${seed} ${scenario}, ${when}: the Entertainer is the first specialist, and the Engineer ${
              scenario !== 'plain' ? 'the last' : 'not there'
            }`,
            order[0] === 'Entertainer' &&
              (scenario !== 'plain'
                ? order[order.length - 1] === 'EngineerSpecialist' &&
                  order.indexOf('EngineerSpecialist') === order.length - 1
                : !order.includes('EngineerSpecialist')),
            JSON.stringify(order)
          )
        )
    );
    plain.forEach(({ seed, specialists = {} }) =>
      check(
        `${set} seed ${seed}: a game without it has no Engineer specialists`,
        (specialists.EngineerSpecialist ?? 0) === 0,
        JSON.stringify(specialists)
      )
    );

    const bySource = {},
      specialistsSeen = {};

    ticked.forEach(({ earned = {}, specialists = {} }) => {
      Object.entries(earned).forEach(([source, kinds]) =>
        Object.entries(kinds).forEach(([kind, value]) => {
          const short = source.replace('great-people:', ''),
            entry = (bySource[short] ??= {});

          entry[kind.replace('Points', '')] =
            Math.round(
              ((entry[kind.replace('Points', '')] ?? 0) + value) * 10
            ) / 10;
        })
      );
      Object.entries(specialists).forEach(([type, count]) => {
        specialistsSeen[type] = (specialistsSeen[type] ?? 0) + count;
      });
    });

    console.log(
      `     ${set} points earned, by source and kind (all games, before disorder): ${JSON.stringify(
        bySource
      )}; specialists, city-turns: ${JSON.stringify(
        specialistsSeen
      )}; Research orders given: ${sum(
        ticked.map(({ used = [] }) => used.length)
      )}, ${sum(
        ticked.map(
          ({ used = [] }) => used.filter(({ player }) => player !== 0).length
        )
      )} of them by computer players`
    );
    console.log(
      `     ${set} in all: ${sum(
        ticked.map((game) => (game.born ?? []).length)
      )} great people in ${ticked.length} games; cities ${sum(
        plain.map((game) => citiesIn(game).cities)
      )} without, ${sum(ticked.map((game) => citiesIn(game).cities))} with`
    );
  }

  console.log(
    problems.length === 0 ? 'All hold.' : `${problems.length} FAILED`
  );
  process.exit(problems.length === 0 ? 0 : 1);
})();
