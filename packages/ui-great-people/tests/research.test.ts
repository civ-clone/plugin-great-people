import { ENGINEER_SPECIALIST_ORDER, researchPrompt } from '../research';
import { expect } from 'chai';

describe('ui-great-people: the Research order', (): void => {
  const run = (offered: boolean) => {
    const sent: unknown[] = [],
      opened: string[] = [],
      action = { _: 'CompleteResearch' } as never;
    let complete: (() => void) | undefined;

    researchPrompt({
      action,
      openPlayerAction: (name: string, done?: () => void): boolean => {
        opened.push(name);
        complete = done;

        return offered;
      },
      perform: (each) => {
        sent.push(each);

        return Promise.resolve([]);
      },
    });

    return { action, complete: () => complete?.(), opened, sent };
  };

  it('opens the research choice where nothing is being researched, and sends the order once one is chosen', (): void => {
    const { action, complete, opened, sent } = run(true);

    expect(opened).to.eql(['ChooseResearch']);
    expect(sent).to.eql([]);

    complete();
    expect(sent).to.have.length(1);
    expect(sent[0]).to.equal(action);
  });

  it('sends the order at once where an advance is being researched', (): void => {
    const { action, sent } = run(false);

    expect(sent).to.have.length(1);
    expect(sent[0]).to.equal(action);
  });

  it('puts the Engineer specialist after the built-in kinds', (): void => {
    expect(ENGINEER_SPECIALIST_ORDER).to.be.above(30);
  });
});
