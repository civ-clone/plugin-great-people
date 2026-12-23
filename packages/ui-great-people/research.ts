// The Research order's window, and where the Engineer specialist comes and what it's drawn with, kept free of DOM
//  imports so they can be tested in Node.
import type { UnitActionPromptContext } from '@civ-clone/ui-client/lib/unitActionPrompts';

/** Where the Engineer specialist comes among the city's specialists: after the built-in ones (10, 20 and 30). */
export const ENGINEER_SPECIALIST_ORDER = 40;

/** The Engineer specialist's sprites among the citizens, a man's and a woman's, as the built-in kinds' are named. */
export const ENGINEER_SPECIALIST_SPRITE = 'city/people_engineer',
  ENGINEER_SPECIALIST_WOMAN_SPRITE = 'city/people_engineer_f';

/** The Engineer specialist's faces in a pack with its own citizens (Civilization II's people), a man's and a woman's. */
export const ENGINEER_SPECIALIST_FACE = {
  male: 'engineer-male',
  female: 'engineer-female',
};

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
