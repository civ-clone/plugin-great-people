import i18next from 'i18next';

i18next.addResources('en', 'addon', {
  'great-people.name': 'Great people',
  'great-people.description':
    'Cities earn great person points from their specialists, their Wonders and their size, and when a city has enough, a great person is born there: a Great Scientist, Engineer, Merchant or Artist. A Great Scientist can finish the advance being researched, a Great Engineer can hurry a city’s build, and a Great Merchant can go on a trade mission to a rival at peace. A great person can also join a city for good, or build a great improvement on a tile: an Academy, Manufactory, Customs House, Landmark or Citadel. Cities can have Engineers, specialists who make shields.',
});

// Each kind of great person, and the Research order, where units and their orders are named.
i18next.addResources('en', 'unit', {
  'GreatScientist.name': 'Great Scientist',
  'GreatEngineer.name': 'Great Engineer',
  'GreatMerchant.name': 'Great Merchant',
  'GreatArtist.name': 'Great Artist',
  'GreatGeneral.name': 'Great General',
  'Action.CompleteResearch.name': 'Research',
  'Action.CompleteResearch.label': 'Research',
  'Action.HurryBuild.name': 'Hurry',
  'Action.HurryBuild.label': 'Hurry the build',
  'Action.TradeMission.name': 'Trade mission',
  'Action.TradeMission.label': 'Go on a trade mission',
  'Action.StartGoldenAge.name': 'Golden age',
  'Action.StartGoldenAge.label': 'Start a golden age',
  'Action.JoinAsGreatPerson.name': 'Join the city',
  'Action.JoinAsGreatPerson.label': 'Join the city for good',
  'Action.BuildGreatImprovement.name': 'Great improvement',
  'Action.BuildGreatImprovement.label': 'Build a great improvement',
  'Action.CreateGreatWork.name': 'Great Work',
  'Action.CreateGreatWork.label': 'Create a Great Work',
});

// The great tile improvements, named where a tile's improvements are: the map's tooltip and the Civilopedia.
const improvementNames = {
  'Improvement.Academy.name': 'Academy',
  'Improvement.Manufactory.name': 'Manufactory',
  'Improvement.CustomsHouse.name': 'Customs House',
  'Improvement.Landmark.name': 'Landmark',
  'Improvement.Citadel.name': 'Citadel',
};

i18next.addResources('en', 'unit', improvementNames);
i18next.addResources('en', 'world', improvementNames);

// Each kind's points by its own class, where the city screen names a yield, and all of them together by their group's.
i18next.addResources('en', 'yield', {
  'GreatPersonPoints.name': 'Great person points',
  'GreatScientistPoints.name': 'Great Scientist points',
  'GreatEngineerPoints.name': 'Great Engineer points',
  'GreatMerchantPoints.name': 'Great Merchant points',
  'GreatArtistPoints.name': 'Great Artist points',
  'GreatGeneralPoints.name': 'Great General points',
});

// The city screen's Great people section, and the Civilopedia's pages.
i18next.addResources('en', 'default', {
  'GreatPeople.title': 'Great people',
  'GreatPeople.progress': 'Next great person',
  'GreatPeople.kinds': 'Points of each kind of great person',
  'GreatPeople.kind': 'Kind',
  'GreatPeople.kindPoints': 'Points',
  'GreatPeople.perTurn': 'A turn',
  'Civilopedia.section.greatPerson': 'Great people',
  'Civilopedia.kind.greatPerson': 'Great person',
  'Civilopedia.text.GreatScientist':
    'Born in a city once its great person points reach what the next great person needs. With the Research order, a Great Scientist finishes the advance its civilization is researching, and is gone. With other great people on its tile, it can start a golden age instead.',
  'Civilopedia.text.GreatEngineer':
    'Born in a city once its great person points reach what the next great person needs. In one of its civilization’s cities, a Great Engineer can hurry what the city is building, and is gone. With other great people on its tile, it can start a golden age instead.',
  'Civilopedia.text.GreatMerchant':
    'Born in a city once its great person points reach what the next great person needs. Beside a city of a civilization at peace with its own, a Great Merchant can go on a trade mission, bringing gold, and is gone. With other great people on its tile, it can start a golden age instead.',
  'Civilopedia.text.GreatArtist':
    'Born in a city once its great person points reach what the next great person needs. A Great Artist counts as two great people towards starting a golden age.',
  'Civilopedia.text.GreatGeneral':
    'Born of its civilization’s victories, not in a city: each battle won against a civilization at war with its own, over a unit that fights, brings it points, $t(Civilopedia.part.GreatGeneral.points_{{points}}), and when they reach what the next Great General needs, one is born where the battle was won, or in the nearest city. Each one born makes the next take more, whatever other great people are born. Battles against barbarians, and wins over units that don’t fight, count for nothing. A Great General never fights, and is lost with its tile’s units wherever they are lost with the unit that defends them, which the game’s rules spare in a city or a fortress. Each of its civilization’s land units within {{range, number}} tiles of it attacks and defends {{share, number}}% more, though none while the General is at sea. It can join a city, $t(Civilopedia.part.GreatGeneral.joins_{{joins}}), or build a Citadel.',
  'Civilopedia.part.GreatGeneral.points_battles':
    'more for a win against the odds',
  'Civilopedia.part.GreatGeneral.points_experience':
    'more for a win against the odds, and more again from the experience its units gain in it',
  'Civilopedia.part.GreatGeneral.joins_veterans':
    'making the units built there veterans',
  'Civilopedia.part.GreatGeneral.joins_experience':
    'giving the units built there enough experience for their next level',
  'Civilopedia.name.CompleteResearch': 'Research',
  'Civilopedia.text.CompleteResearch':
    'A Great Scientist on its tile, with moves left, finishes the advance its civilization is researching, and is gone. With nothing being researched, its civilization chooses an advance first, and it finishes that one.',
  'Civilopedia.name.HurryBuild': 'Hurry',
  'Civilopedia.text.HurryBuild':
    'A Great Engineer in one of its civilization’s cities, with moves left, adds shields to what the city is building, and is gone: how many depends on the game’s rules, but never more than are left to build. It can’t while the city builds nothing, or has nothing left to build. Several can hurry the same build.',
  'Civilopedia.name.TradeMission': 'Trade mission',
  'Civilopedia.text.TradeMission':
    'A Great Merchant beside a city of a civilization at peace with its own, with moves left, brings its civilization gold, and is gone: 50, and more the more trade that city has made over its last turns. It sets up no trade route, and gives no research. Not while the two are at war, or under a ceasefire alone.',
  'Civilopedia.name.EngineerSpecialist': 'Engineer',
  'Civilopedia.text.EngineerSpecialist':
    'A citizen who works no tile can be an Engineer, making shields for the city, and great person points towards a Great Engineer. It comes after the other specialists as you change one, so a citizen taken off a tile is still an Entertainer.',
  'City.Specialist.EngineerSpecialist': 'Engineer',
  'City.Citizens.Specialist.EngineerSpecialist_one':
    '{{count, number}} Engineer',
  'City.Citizens.Specialist.EngineerSpecialist_other':
    '{{count, number}} Engineers',
  'Civilopedia.name.StartGoldenAge': 'Golden age',
  'Civilopedia.text.StartGoldenAge':
    'Great people on one tile, with moves left, start a golden age together, and are gone: a Great Artist counts as two, and only as many as it takes are used, Great Artists last. A Great General can’t take part. A golden age adds half to a city’s production, and a quarter to its science and gold, while it lasts, and one started while another is on makes it last longer. Happy citizens fill a meter too, unhappy ones empty it, and a full meter starts a golden age of its own. The meter rests while a golden age is on.',
  'GoldenAge.title': 'Golden age',
  'GoldenAge.on': 'Golden age under way',
  'GoldenAge.left': 'Turns left',
  'GoldenAge.turnsLeft_one': '{{count, number}} turn',
  'GoldenAge.turnsLeft_other': '{{count, number}} turns',
  'GoldenAge.meter': 'Towards the next golden age',
  'GoldenAge.meterOf': '{{points, number}} / {{threshold, number}}',
  'GoldenAge.resting': '{{meter}}, resting until this golden age ends',
  'GoldenAge.percent':
    '{{value, number(style: percent; maximumFractionDigits: 0)}}',
  'GoldenAge.number': '{{value, number}}',
  'GoldenAge.fromGreatPeople': 'Started by great people',
  'GoldenAge.fromMeter': 'Started by happiness',
  'GreatPeople.joined': 'Great people who have joined the city',
  'GreatPeople.joinedKind': 'Kind',
  'GreatPeople.joinedCount': 'Joined',
  'GreatPeople.joinedAdds': 'Adds',
  'GreatPeople.joinedVeterans': 'Veterans',
  'GreatPeople.adds': '+{{value, number}}',
  'Civilopedia.name.JoinAsGreatPerson': 'Join the city',
  'Civilopedia.text.JoinAsGreatPerson':
    'A great person in one of its civilization’s cities, with moves left, joins it for good, and is gone. It adds what several of its kind’s specialists make, which the city’s buildings multiply as they do theirs, though it is no citizen, eats no food and works no tile; it earns no great person points. A Great General adds none of that, instead $t(Civilopedia.part.GreatGeneral.joins_{{joins}}). Joined great people stay with the city when it is taken, and are lost if it is destroyed.',
  'Civilopedia.name.CreateGreatWork': 'Great Work',
  'Civilopedia.text.CreateGreatWork':
    'With Culture, a Great Artist in one of its civilization’s cities, with moves left, can create a Great Work there instead of joining it, and is gone. Each Great Work makes its city {{culture, number}} more culture a turn for good, though it adds no luxuries, as joining does. Great Works stay with the city when it is taken, and are lost if it is destroyed.',
  'GreatPeople.greatWorks': 'Great Works',
  'Civilopedia.name.BuildGreatImprovement': 'Great improvement',
  'Civilopedia.text.BuildGreatImprovement':
    'A great person, with moves left, builds its kind’s great improvement on its tile at once, and is gone: a Great Scientist an Academy, a Great Engineer a Manufactory, a Great Merchant a Customs House, a Great Artist a Landmark and a Great General a Citadel. The tile must be land in its civilization’s territory, with no city and no great improvement on it already. It takes the place of the tile’s irrigation, farmland or mine, but not its road. It can be pillaged, as any improvement can.',
  'Civilopedia.text.Academy':
    'Built by a Great Scientist, at once. The city that works the tile gets research from it. It takes the place of the tile’s irrigation, farmland or mine.',
  'Civilopedia.text.Manufactory':
    'Built by a Great Engineer, at once. The city that works the tile gets shields from it. It takes the place of the tile’s irrigation, farmland or mine.',
  'Civilopedia.text.CustomsHouse':
    'Built by a Great Merchant, at once. The city that works the tile gets trade from it. It takes the place of the tile’s irrigation, farmland or mine.',
  'Civilopedia.text.Landmark':
    'Built by a Great Artist, at once. The city that works the tile gets luxuries from it. It takes the place of the tile’s irrigation, farmland or mine.',
  'Civilopedia.text.Citadel':
    'Built by a Great General, at once. A fortress, and more: at the start of its owner’s turn, it harms each unit beside it of a civilization at war with its owner, outside a city, as the game’s rules say. It takes the place of the tile’s irrigation, farmland or mine, and of a fortress.',
  'Civilopedia.text.GreatPersonPoints':
    'A city earns great person points each turn, from what the game’s rules say earns them: its specialists, its Wonders and its size, say. A city in civil disorder earns none. When its points reach what the next great person needs, one is born there.',
});

i18next.addResources('en', 'notification', {
  'GreatPeople.born.title':
    '$t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" })',
  'GreatPeople.born.body':
    'A $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" }) has been born in {{- city, cityName}}.',
  'GreatPeople.generalBorn.title':
    '$t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" })',
  'GreatPeople.generalBorn.body':
    'A $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" }) has risen from our army’s victories, near {{- city, cityName}}.',
  'GreatPeople.bornNamed.title': '{{name}}',
  'GreatPeople.bornNamed.body':
    '{{name}}, a $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" }), has been born in {{- city, cityName}}.',
  'GreatPeople.generalBornNamed.title': '{{name}}',
  'GreatPeople.generalBornNamed.body':
    '{{name}}, a $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" }), has risen from our army’s victories, near {{- city, cityName}}.',
  'GreatPeople.hurried.title': '{{- city, cityName}}',
  'GreatPeople.hurried.body_one':
    'A Great Engineer has added {{count, number}} shield to what {{- city, cityName}} is building.',
  'GreatPeople.hurried.body_other':
    'A Great Engineer has added {{count, number}} shields to what {{- city, cityName}} is building.',
  'GreatPeople.traded.title': '{{- city, cityName}}',
  'GreatPeople.traded.body_one':
    'A Great Merchant’s trade mission to {{- city, cityName}} has brought {{count, number}} gold.',
  'GreatPeople.traded.body_other':
    'A Great Merchant’s trade mission to {{- city, cityName}} has brought {{count, number}} gold.',
  'GreatPeople.joined.title': '{{- city, cityName}}',
  'GreatPeople.joined.body':
    'A $t({{kind}}.name, { "defaultValue": "{{kind}}", "ns": "unit" }) has joined {{- city, cityName}} for good.',
  'GreatPeople.greatWork.title': '{{- city, cityName}}',
  'GreatPeople.greatWork.body':
    'A Great Work has been created in {{- city, cityName}}, adding {{culture, number}} culture a turn for good.',
  'GreatPeople.improvementBuilt.title':
    '$t(Improvement.{{improvement}}.name, { "defaultValue": "{{improvement}}", "ns": "unit" })',
  'GreatPeople.improvementBuilt.body':
    '$t(GreatPeople.built.{{improvement}}, { "defaultValue": "A great improvement has been built." })',
  // Each its own, for its article.
  'GreatPeople.built.Academy': 'An Academy has been built.',
  'GreatPeople.built.Manufactory': 'A Manufactory has been built.',
  'GreatPeople.built.CustomsHouse': 'A Customs House has been built.',
  'GreatPeople.built.Landmark': 'A Landmark has been built.',
  'GreatPeople.built.Citadel': 'A Citadel has been built.',
  'GoldenAge.started.title': 'A golden age',
  'GoldenAge.started.body_one':
    'A golden age has begun! For the next turn, production is up by half, and science and gold by a quarter, in all your cities.',
  'GoldenAge.started.body_other':
    'A golden age has begun! For the next {{count, number}} turns, production is up by half, and science and gold by a quarter, in all your cities.',
  'GoldenAge.extended.title': 'A golden age',
  'GoldenAge.extended.body_one':
    'The golden age lasts {{count, number}} turn longer, with production up by half, and science and gold by a quarter, in all your cities.',
  'GoldenAge.extended.body_other':
    'The golden age lasts {{count, number}} turns longer, with production up by half, and science and gold by a quarter, in all your cities.',
  'GoldenAge.ended.title': 'A golden age',
  'GoldenAge.ended.body':
    'The golden age is over: production, science and gold are back to normal.',
});
