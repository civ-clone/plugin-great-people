// The Research order's window and where the Engineer specialist comes, kept free of DOM imports so they can be
//  tested in Node.
import type { UnitActionPromptContext } from '@civ-clone/ui-client/lib/unitActionPrompts';

/** Where the Engineer specialist comes among the city's specialists: after the built-in ones (10, 20 and 30). */
export const ENGINEER_SPECIALIST_ORDER = 40;

/**
 * The Research order's window: with nothing being researched, the research choice opens first (it is offered only
 *  then), and the order is sent once an advance has been chosen, so it finishes that one; otherwise it is sent at once.
 */
export const researchPrompt = ({
  action,
  openPlayerAction,
  perform,
}: Pick<
  UnitActionPromptContext,
  'action' | 'openPlayerAction' | 'perform'
>): void => {
  const send = (): void => {
    void perform(action);
  };

  if (!openPlayerAction('ChooseResearch', send)) {
    send();
  }
};
