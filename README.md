# plugin-great-people

Great people for civ-clone: cities earn great person points, and a city with enough has a great person born in it. A
Great Scientist can finish the advance being researched, a Great Engineer can hurry a build, a Great Merchant can go on a
trade mission, and great people together can start a golden age. Any great person can join a city for good, or build a
great tile improvement. Cities can have Engineers, a specialist who makes shields.

## Packages

| Package                   | What it is                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `great-people`            | The add-on, ticked in New Game's Rules section: banking points, births, the orders' rules, golden ages.    |
| `great-people-civ1`       | Civilization: what earns points (specialists, Wonders, size), Civilization IV's threshold and kind.        |
| `great-people-civ2`       | Civilization II: the same, with its own specialists and Wonders.                                           |
| `great-people-promotions` | With Promotions too: a joined Great General gives new units experience; battle experience earns Generals.  |
| `great-people-culture`    | With Culture too: a Great Artist can make a Great Work in a city, adding 6 culture a turn there for good.  |
| `ui-great-people`         | The page: the city screen's section, notices, the orders' keys and icons, the golden age's top bar, looks. |

What a great person is, each city's progress and each player's count are
[`core-great-person`](https://github.com/civ-clone/core-great-person). The great people's orders (Research, hurrying a
build, a trade mission, starting a golden age, joining a city and building a great improvement) and what a great person
is as a unit are [`base-unit-action-great-person`](https://github.com/civ-clone/base-unit-action-great-person).

A game with great people of its own can give them these orders' keys and pictures: `greatPeopleOrders` in
`ui-great-people/orders`, with the names of its actions.

## How a city earns points

Each turn, as its yields are worked out, a city earns:

- a point of its kind for each specialist, up to three in a city: an Entertainer's are a Great Artist's, a Tax Collector's
  a Great Merchant's and a Scientist's a Great Scientist's;
- two points for each of its Wonders, of the kind the Wonder is for, until it is obsolete;
- once it is size 3 or more, a point: a Great Engineer's in a city that makes more shields than trade, otherwise half a
  Great Scientist's and half a Great Merchant's.

A city in civil disorder earns nothing. A city that is captured or destroyed loses its points. No Wonder or specialist
gives a Great General's points: those come from battles (below).

## Great Generals

A player's Great Generals come from their battles, not their cities
([`base-great-general`](https://github.com/civ-clone/base-great-general)). Each battle won, attacking or defending,
against a player they have met and are at war with (no peace or ceasefire), over a unit that fights, gives the
winner's player points: 1 at even odds, more against them (the loser's strength over the winner's), up to 3. A win
over Settlers, a Caravan, a Diplomat or another great person, or any battle with the barbarians, gives none, so
farming weak units earns little. The odds are those of the strengths the battle was fought at: the single roll's under
Civilization, with the set's `BattleStrength` rules (its difficulty handicaps), the rounds' under Civilization II
(base-combat-rounds' `roundsStrengths`). The points depend on these odds alone, never on how the roll went: they are
nominal odds, without hit points or firepower. With Promotions ticked too, a share (`EXPERIENCE_SHARE`, 12%) of the
experience a unit gains in a battle that counted counts as well (`great-people-promotions`), set so that in the
harness a game's points with it are 1.25 to 1.45 times its battle points alone.

A player's first General takes 10 points, each one after 5 more, up to 50, then 10 more each, counting Generals
alone: other kinds don't make it cost more, and it doesn't make them. The points are saved with the player. A General
is born where the battle was won, if the winner is a land unit still standing there on land with no one else's city
or unit on it, otherwise in the player's city nearest it in moves, so never at sea, nor where an
aircraft won. Points that
cover several are several Generals at once; a player with no city has theirs at the start of the first turn they have
one. The notice says it rose from the army's victories.

A General never fights and is lost with its tile's units wherever the set loses the whole stack with its defender (not
in a city or a Fortress), moves 2 and isn't held up by zones of control. Each of its player's land units on land within
2 tiles of it attacks and defends 15% more, after the set's own multipliers; with several near, the best counts, never
the sum, and none comes from a General at sea. On the map it has its banner by it (found by its classes, so a set's own
kind of General has it too), and each unit its aura reaches the banner's outline. It can join a city (its units are
built veterans, or with Promotions given enough experience for their next level) or build a Citadel. The Civilopedia
says the numbers and these choices as the game has them.

A computer player's Generals each go with a stack of its player's units at war, one to a stack, those nearest a
rival's city first, and after the soldiers have moved, never stepping alone into danger; each after the first builds
a Citadel on a tile of their territory within 3 moves of a rival's city at war, away from their own Citadels; one with
no stack to reach builds a Citadel or joins a city; with no war for 5 turns, it joins their largest city it can reach.

Battles are counted at base-unit-action-attack's `BattleFought` where the sets' copy has it, and always at a
`Defeated` rule ahead of the sets' own too, so the odds are read before a veteran promotion changes them; each battle
counts once, whichever hears it first.

## How a great person is born

As in Civilization IV, a city's points of every kind go together. The first great person a player has takes 100, the
next 200, then 300 and so on, 100 more each time until 1,000, and 200 more each time after that. Once a city has enough,
one is born there, of a kind drawn at random, each kind as likely as its share of the city's points. What is left over
stays, of each kind as it was. A great person has no home city, so it costs its city nothing. The barbarians earn no points.

Each great person is named after a real person when born, Great Generals too: the next of its kind's names
(`greatPersonNames`) not yet given in the game, by every player, so no two share a name. Once a kind's names are all
given, the next is known only by its kind. The name is the unit's own (core-unit's `setName`), so it is saved, and a
player can rename it. A great person keeps its historical name when it changes hands, captured or bribed, as any
unit loses the name its owner typed; one renamed to another of its kind's names keeps that too.

A Great Scientist's Research order (Shift+G) is offered whether or not anything is being researched: with nothing, it
opens the research choice first, and finishes the advance chosen. A computer player's Great Scientist does its Research
at once while its player researches something
([`base-strategy-great-person`](https://github.com/civ-clone/base-strategy-great-person)).

## The Engineer and the Merchant

A Great Engineer in one of its player's cities can hurry what it is building (Shift+G): under both sets, 150 shields and
15 more for each of the city's size, never more than is left. Several can hurry the same build. A Great Merchant beside a
city of a rival at peace with its player (not at war, nor under a ceasefire alone) can go on a trade mission (Shift+G):
its player gets 50 gold and 4 more for each trade that city made over its last 8 turns, with no trade route and no
research, so even a new city is worth 50. Each city's trade is recorded once a turn for it, and saved.

A computer player's Great Engineer goes to the city building the most it can hurry, a Wonder first, and hurries it. Its
Great Merchant goes to the nearest rival city at peace it can reach, and goes on its mission there. Both walk out of the
way of the units they can see of barbarians and of players without a ceasefire or peace with theirs. One with nothing
to do goes towards a golden age.

## The Engineer specialist

Under both sets a citizen who works no tile can be an Engineer (`EngineerSpecialist`), offered after the set's own
specialists, so a citizen taken off a tile is still an Entertainer, and cycling a specialist reaches it last. Each makes
2 shields and a Great Engineer point. A computer player makes Engineers of the citizens on its least productive tiles
while a city builds a Wonder, as long as the city makes more shields for it, isn't short of food and isn't in disorder,
and turns them back otherwise.

The city screen draws an Engineer among the citizens, after the built-in kinds of specialist (web-renderer's
`specialistKinds`, at 40), so its number key comes after theirs, dressed in orange. In the pixel-art packs' style and
in Civilization's they're `city/people_engineer` and `city/people_engineer_f`, the size of the other citizens: a man or
a woman in an orange boiler suit and a yellow hard hat, with a spanner in hand. In Civilization II's they're painted
portraits, `engineer-male` and `engineer-female`, in each era's headgear with orange dress, and small ones in a hard
hat. The pixel-art and Civilization pictures are our own, drawn for the add-on; the Civilization II portraits are
fitted from pictures generated for it.

Each kind of great person has its own picture as a unit, `units/greatscientist`, `units/greatengineer`,
`units/greatmerchant`, `units/greatartist` and `units/greatgeneral`, in each pixel-art pack, Civilization's and
Civilization II's: a scholar with a flask, a builder with a hammer, a merchant with a purse, an artist with a lyre or
palette and a general with a banner and sword. They're our own, drawn for the add-on in the style of each pack's units.

On the 3D map each great person is one figure on foot, not a squad: the realistic models have one of their own for
each kind, and where a set has none it's drawn from the built-in figures, with a case, a sword or nothing in hand.

Great people can't be bribed and are never given a home city once the sets' copies of base-unit-action-bribe-unit and
base-unit-action-rules give `Unbribable` and `NoHomeCity`, which the add-on finds for itself; until then they can be
bribed, at no cost, and given a home city.

## Joining a city

A great person in one of its player's cities can join it for good (Shift+J). A Great Scientist, Engineer, Merchant or
Artist adds what three of its kind's specialists make, which the city's buildings multiply as they do theirs: under
Civilization 6 research, 6 shields, 6 gold or 6 luxuries; under Civilization II 9 research, 6 shields, 9 gold or 6
luxuries. It is no citizen, eats no food and earns no great person points. A Great General makes the units built there
veterans instead, or, with Promotions ticked too, gives them enough experience for their next level
(`great-people-promotions`), never on top of a Barracks' veteran or experience. Joined great people are saved with their city, pass to whoever takes it and are lost if it
is destroyed. The city screen's Great people section shows them, and what they add.

With Culture ticked too (`great-people-culture`), a Great Artist in one of its player's cities can create a Great Work
there instead (Shift+G): the city makes 6 more culture a turn for good for each (`GREAT_WORK_CULTURE`), as a plain yield,
though it adds no luxuries. Great Works are saved with their city, pass to whoever takes it and are lost if it is
destroyed, and the city screen's Great people section shows them with the joined great people. A computer player's
Artist in one of its cities makes one there at the start of its turn, or joins the city where it is in civil disorder
or its unhappy citizens outweigh the others (as the golden age meter weighs them), rather than starting a golden age.

## Great tile improvements

Each kind builds its own great improvement on its tile, at once, and is used up (Shift+I): a Great Scientist an
Academy, a Great Engineer a Manufactory, a Great Merchant a Customs House, a Great Artist a Landmark and a Great General
a Citadel ([`base-great-improvement`](https://github.com/civ-clone/base-great-improvement)). The tile must be land in
its player's territory (inside their borders with Culture ticked; otherwise a tile one of their cities can work that no
other player's city works), with no city on it. It takes the place of the tile's irrigation, farmland and mine, never
its road. Under both sets each adds 3 research, shields, trade or luxuries to the tile. The Citadel is a Fortress, and
at the start of its owner's turn it affects each unit beside it of a player its owner has met and is at war with (no
peace or ceasefire), outside a city, once, ships too but not the units they carry:
under Civilization it can't stay fortified, under Civilization II it takes a tenth of its hit points in damage, never its last. Great
improvements can be pillaged, are saved with their owners, and pass to whoever takes or is handed a city that can work
their tile; with Culture ticked, to whoever holds their tile as borders move, and one whose tile no one holds any more
stays its owner's. A great person whose improvement isn't built is kept.

A computer player's great person (not a General) that has had nothing better to do for 10 turns in a row builds its
great improvement on a free tile of the best city for its kind, or joins that city: of those it can reach, the one with
most buildings that multiply what it adds, then the largest. The add-on has it choose: it builds on a worked tile of
that city where the improvement takes away no irrigation, farmland or mine (roads stay), and joins the city when there
is none. The turns it has waited aren't saved: after a load it starts counting again.

Workers are offered no irrigation, farmland, mine or fortress on a great improvement's tile where the sets'
base-unit-action-rules has `CanImprove` (`canImproveOf` finds it, from the release that gives it). With an older one
they are still offered them, and one built there is taken off again.

## Golden ages

Golden ages are [`base-golden-age`](https://github.com/civ-clone/base-golden-age). One lasts 8 turns, and while it is
under way, each of its player's cities makes half as many shields again, and a quarter more science and tax, each rounded
to the nearest: a share of what the city makes before buildings, as a Library's is. Under Civilization, buildings that
multiply a city's whole tax or science (a Marketplace, a Bank, Copernicus' Observatory) multiply that quarter too. One
started while another is under way makes it last longer.

Great people start one with the Start golden age order (Shift+A), all on one tile: the first takes one, the next two,
then three each time. A Great Artist counts as two and is used last, and a Great General can't take part. While one is
under way, great person points come in twice as fast.

A player's cities also fill a meter, as in Civilization V: each turn, each city adds 0.2 for each content citizen and 1
for each happy one, and takes 1 away for each unhappy one, as the set's own happiness counts them. The meter is full at
500, 250 more for each golden age it has started, and 1% more for each city beyond the first. A full meter empties and
starts a golden age. It rests while a golden age is on, as Civilization V's does.

A computer player's Great Artist starts one at once (without Culture: see above), and its other great people gather in one city until there are
enough of them.

`core-great-person` also has Civilization V's way, where each kind has its own points and its own count, which a set can
choose instead (`civ5Style`).

## Trying it in web-renderer

`integration/install.js <web-renderer>` copies the packages, and the engine packages web-renderer hasn't got yet, into its
`node_modules`. `integration/run.js <web-renderer> [civ1] [civ2]` plays games there with the add-on ticked and unticked,
saves and loads them, and says when the first great person was born, how many of each kind, how many cities there
were, the golden ages by cause, the turns spent in them, the share of shields the bonus gave and the meter over time.
It starts a golden age for every player 3 turns before the save, to check one is kept by a load. It also says how many
great people joined cities and built great improvements, of each kind, the share of each city yield they gave, and what
Citadels did; it builds a Citadel for every player 10 turns before the save, and has a Great Scientist join each
player's largest city and an Academy and a Landmark built beside it just before, to check they are kept by a load.
For Great Generals it says how many were born, their points by source, the battles their aura had a part in and how
many results it changed (as the odds add up), and the Citadels computer players built and the Generals they had join a
city, and checks where battles are counted and that their points are kept by a load. The first seed is also played
with Promotions ticked (`GREAT_PEOPLE_PROMOTED_SEEDS` says how many).
`GREAT_PEOPLE_SETTLE` (`join` or `improve`) says what computer players' great people do with nothing better to do. `GREAT_PEOPLE_SEEDS`, `GREAT_PEOPLE_JOBS` and `GREAT_PEOPLE_TURNS` say how much is played.

## Building and testing

This repository installs no rule set's packages, as theirs come from GitHub, which pnpm's checks refuse below a direct
dependency. `npm test` runs the tests that need none. What needs them is built and tested in a web-renderer checkout,
which installs them: `npm run build:in-renderer -- <web-renderer>` compiles the sets' glue there and copies its output
back, and `npm run test:in-renderer -- <web-renderer>` runs every package's tests there.
