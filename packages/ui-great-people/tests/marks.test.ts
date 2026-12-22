import { MarkedUnit } from '@civ-clone/ui-client/lib/unitMarks';
import { expect } from 'chai';
import { greatGeneralMark } from '../marks';

const unit = (fields: { [field: string]: unknown }): MarkedUnit =>
  ({
    _: 'Warrior',
    __: ['Warrior', 'Land', 'Unit'],
    ...fields,
  } as unknown as MarkedUnit);

describe('ui-great-people: the Great General’s mark', (): void => {
  it('marks the General with its banner, and a unit its aura reaches with the outline', (): void => {
    const general = greatGeneralMark(
        unit({ _: 'GreatGeneral', __: ['GreatGeneral', 'GreatPerson', 'Land'] })
      ),
      reached = greatGeneralMark(unit({ greatGeneralAura: 0.15 }));

    expect(general?.text).to.equal('⚑');
    expect(reached?.text).to.equal('⚐');
    expect(general?.draw).to.be.a('function');
    expect(reached?.draw).to.not.equal(general?.draw);
  });

  it('marks a kind of General by its classes, not its name', (): void => {
    // A set's own General, a kind of core-great-person's.
    expect(
      greatGeneralMark(
        unit({ _: 'Marshal', __: ['Marshal', 'GreatGeneral', 'GreatPerson'] })
      )?.text
    ).to.equal('⚑');
    // Named as one, but not one.
    expect(
      greatGeneralMark(
        unit({ _: 'GreatGeneral', __: ['GreatGeneral2', 'Land'] })
      )
    ).to.equal(null);
  });

  it("marks no unit beyond its reach, nor one whose aura it isn't sent: another player's", (): void => {
    expect(greatGeneralMark(unit({ greatGeneralAura: 0 }))).to.equal(null);
    expect(greatGeneralMark(unit({}))).to.equal(null);
    expect(greatGeneralMark(unit({ greatGeneralAura: 'yes' }))).to.equal(null);
  });

  it('gives each unit it marks the same look, so drawing it costs nothing more', (): void => {
    expect(greatGeneralMark(unit({ greatGeneralAura: 0.15 }))).to.equal(
      greatGeneralMark(unit({ greatGeneralAura: 0.3 }))
    );
  });
});
