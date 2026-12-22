import { MarkedUnit, UnitMarkLook } from '@civ-clone/ui-client/lib/unitMarks';
import { drawMapBanner } from './icons';

// Made once, as the same look is given to every unit it marks.
const generalLook: UnitMarkLook = { text: '⚑', draw: drawMapBanner(true) },
  auraLook: UnitMarkLook = { text: '⚐', draw: drawMapBanner(false) };

/** Whether `unit` is a Great General, of any kind that is one: its classes (`__`, as the page has a unit's `instanceof`). */
export const isGreatGeneral = (unit: MarkedUnit): boolean =>
  Array.isArray(unit.__) && unit.__.includes(GREAT_GENERAL);

// core-great-person's `GreatGeneral`, by its class's name, as the page is sent it.
const GREAT_GENERAL = 'GreatGeneral';

/**
 * A Great General's mark on the map: its banner on the General itself (`isGreatGeneral`), and its outline on each of
 *  its player's units its aura reaches (`greatGeneralAura`, which only the unit's player is sent). Nothing on other
 *  units.
 */
export const greatGeneralMark = (unit: MarkedUnit): UnitMarkLook | null =>
  isGreatGeneral(unit)
    ? generalLook
    : typeof unit.greatGeneralAura === 'number' && unit.greatGeneralAura > 0
    ? auraLook
    : null;
