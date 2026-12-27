// Great people's text, as en-GB has it where it differs from en.
import i18next from 'i18next';

i18next.addResources('en-GB', 'default', {
  'Civilopedia.text.GreatScientist':
    'Born in a city once its great person points reach what the next great person needs. With the Research order, a Great Scientist finishes the advance its civilisation is researching, and is gone. With other great people on its tile, it can start a golden age instead.',
  'Civilopedia.text.GreatEngineer':
    'Born in a city once its great person points reach what the next great person needs. In one of its civilisation’s cities, a Great Engineer can hurry what the city is building, and is gone. With other great people on its tile, it can start a golden age instead.',
  'Civilopedia.text.GreatMerchant':
    'Born in a city once its great person points reach what the next great person needs. Beside a city of a civilisation at peace with its own, a Great Merchant can go on a trade mission, bringing gold, and is gone. With other great people on its tile, it can start a golden age instead.',
  'Civilopedia.text.GreatGeneral':
    'Born of its civilisation’s victories, not in a city: each battle won against a civilisation at war with its own, over a unit that fights, brings it points, $t(Civilopedia.part.GreatGeneral.points_{{points}}), and when they reach what the next Great General needs, one is born where the battle was won, or in the nearest city. Each one born makes the next take more, whatever other great people are born. Battles against barbarians, and wins over units that don’t fight, count for nothing. A Great General never fights, and is lost with its tile’s units wherever they are lost with the unit that defends them, which the game’s rules spare in a city or a fortress. Each of its civilisation’s land units within {{range, number}} tiles of it attacks and defends {{share, number}}% more, though none while the General is at sea. It can join a city, $t(Civilopedia.part.GreatGeneral.joins_{{joins}}), or build a Citadel.',
  'Civilopedia.text.CompleteResearch':
    'A Great Scientist on its tile, with moves left, finishes the advance its civilisation is researching, and is gone. With nothing being researched, its civilisation chooses an advance first, and it finishes that one.',
  'Civilopedia.text.HurryBuild':
    'A Great Engineer in one of its civilisation’s cities, with moves left, adds shields to what the city is building, and is gone: how many depends on the game’s rules, but never more than are left to build. It can’t while the city builds nothing, or has nothing left to build. Several can hurry the same build.',
  'Civilopedia.text.TradeMission':
    'A Great Merchant beside a city of a civilisation at peace with its own, with moves left, brings its civilisation gold, and is gone: 50, and more the more trade that city has made over its last turns. It sets up no trade route, and gives no research. Not while the two are at war, or under a ceasefire alone.',
  'Civilopedia.text.JoinAsGreatPerson':
    'A great person in one of its civilisation’s cities, with moves left, joins it for good, and is gone. It adds what several of its kind’s specialists make, which the city’s buildings multiply as they do theirs, though it is no citizen, eats no food and works no tile; it earns no great person points. A Great General adds none of that, instead $t(Civilopedia.part.GreatGeneral.joins_{{joins}}). Joined great people stay with the city when it is taken, and are lost if it is destroyed.',
  'Civilopedia.text.CreateGreatWork':
    'With Culture, a Great Artist in one of its civilisation’s cities, with moves left, can create a Great Work there instead of joining it, and is gone. Each Great Work makes its city {{culture, number}} more culture a turn for good, though it adds no luxuries, as joining does. Great Works stay with the city when it is taken, and are lost if it is destroyed.',
  'Civilopedia.text.BuildGreatImprovement':
    'A great person, with moves left, builds its kind’s great improvement on its tile at once, and is gone: a Great Scientist an Academy, a Great Engineer a Manufactory, a Great Merchant a Customs House, a Great Artist a Landmark and a Great General a Citadel. The tile must be land in its civilisation’s territory, with no city and no great improvement on it already. It takes the place of the tile’s irrigation, farmland or mine, but not its road. It can be pillaged, as any improvement can.',
  'Civilopedia.text.Citadel':
    'Built by a Great General, at once. A fortress, and more: at the start of its owner’s turn, it harms each unit beside it of a civilisation at war with its owner, outside a city, as the game’s rules say. It takes the place of the tile’s irrigation, farmland or mine, and of a fortress.',
});
