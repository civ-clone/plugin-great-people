import { VETERAN_SPRITE } from '../icons';
import { expect } from 'chai';
import i18next from 'i18next';
import { yieldsCell } from '../joinedCells';

describe('ui-great-people: what joined great people add', (): void => {
  before(async (): Promise<void> => {
    // The two strings alone: the translations' own test loads the files, once.
    if (!i18next.isInitialized) {
      await i18next.init({ lng: 'en', defaultNS: 'default', resources: {} });
    }

    i18next.addResources('en', 'default', {
      'GreatPeople.adds': '+{{value, number}}',
      'GreatPeople.joinedVeterans': 'Veterans',
    });
  });

  it('shows each yield with its icon, and veterans with the veteran mark for a Great General', (): void => {
    expect(yieldsCell([{ yield: 'Research', value: 6 }], false)).to.eql([
      { text: '+6', picture: { yield: 'Research' } },
    ]);
    expect(yieldsCell([], true)).to.eql([
      {
        text: 'Veterans',
        picture: { sprite: VETERAN_SPRITE, initial: '^' },
      },
    ]);
    expect(yieldsCell([], false)).to.eql([]);
  });
});
