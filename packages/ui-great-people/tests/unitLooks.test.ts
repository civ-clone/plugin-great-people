import * as Kinds from '@civ-clone/core-great-person/Kinds';
import { expect } from 'chai';
import { greatPersonLooks } from '../unitLooks';

describe('ui-great-people: the units’ looks on the 3D map', (): void => {
  it('gives every kind of great person one figure on foot', (): void => {
    const kinds = Object.entries(Kinds)
      .filter(([, Kind]) => typeof Kind === 'function')
      .map(([name]) => name);

    expect(Object.keys(greatPersonLooks)).to.have.members(kinds);

    kinds.forEach((kind) => {
      expect(greatPersonLooks[kind].shape, kind).to.equal('foot');
      expect(greatPersonLooks[kind].squad, kind).to.equal(1);
    });
  });
});
