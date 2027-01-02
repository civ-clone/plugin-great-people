import {
  OrderMark,
  orderMarks,
  unitActionIcons,
} from '@civ-clone/ui-assets/lib/unitActionIcon';
import {
  drawGoldenAgeMark,
  drawGreatWorkMark,
  drawHurryMark,
  drawImproveMark,
  drawJoinMark,
  drawResearchMark,
  drawTradeMark,
  goldenAgeMark,
  greatWorkMark,
  hurryMark,
  improveMark,
  joinMark,
  researchMark,
  tradeMark,
} from './icons';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import { neighbourOrders } from '@civ-clone/ui-client/lib/unitActions';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';

type Order = {
  /** With Shift. */
  key: string;
  mark: string;
  picture: Omit<OrderMark, 'drawn'>;
  draw: (context: CanvasRenderingContext2D) => void;
  /** At a tile beside it too, which it doesn't move into. */
  isBeside?: true;
};

/** What great people are ordered to do, by the name of the action. G is each kind's own. */
export const greatPeopleOrderTable = {
  CompleteResearch: {
    key: 'G',
    mark: 'great-people-research',
    picture: researchMark,
    draw: drawResearchMark,
  },
  HurryBuild: {
    key: 'G',
    mark: 'great-people-hurry',
    picture: hurryMark,
    draw: drawHurryMark,
  },
  TradeMission: {
    key: 'G',
    mark: 'great-people-trade',
    picture: tradeMark,
    draw: drawTradeMark,
    isBeside: true,
  },
  StartGoldenAge: {
    key: 'A',
    mark: 'great-people-golden-age',
    picture: goldenAgeMark,
    draw: drawGoldenAgeMark,
  },
  JoinAsGreatPerson: {
    key: 'J',
    mark: 'great-people-join',
    picture: joinMark,
    draw: drawJoinMark,
  },
  // The Artist's, with Culture.
  CreateGreatWork: {
    key: 'G',
    mark: 'great-people-great-work',
    picture: greatWorkMark,
    draw: drawGreatWorkMark,
  },
  BuildGreatImprovement: {
    key: 'I',
    mark: 'great-people-improve',
    picture: improveMark,
    draw: drawImproveMark,
  },
} satisfies { [action: string]: Order };

export type GreatPeopleOrder = keyof typeof greatPeopleOrderTable;

/**
 * The keys and the pictures of great people's orders. A game with great people of its own, which can't have the add-on
 *  too, names those of its actions that do much the same in `named`, and has the rest by the add-on's names.
 *  Each name can be given once, and not one the page has a key or a picture for already. What's asked before one is given
 *  (`researchPrompt`) is the game's own to add.
 */
const greatPeopleOrders = (
  scope: GameScope,
  named: { [order in GreatPeopleOrder]?: string } = {}
): void =>
  (
    Object.entries(greatPeopleOrderTable) as [GreatPeopleOrder, Order][]
  ).forEach(([order, { draw, isBeside, key, mark, picture }]): void => {
    const name = named[order] ?? order;

    scope.register(unitActionKeys, name, { key });
    scope.register(orderMarks, mark, {
      ...picture,
      drawn: { version: 'great-people-1', draw },
    });
    scope.register(unitActionIcons, name, ({ unit }) => [
      { type: 'unit', unit, fortified: false, status: '' },
      { type: 'mark', mark },
    ]);

    if (isBeside) {
      scope.register(neighbourOrders, name, true);
    }
  });

export default greatPeopleOrders;
