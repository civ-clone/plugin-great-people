import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How many Great General points `unit`'s `amount` of experience from a battle that counted towards a General is worth,
 *  for its player: the first answer of 0 or more. Without one, none.
 */
export declare class GreatGeneralExperiencePoints extends Rule<[
    unit: Unit,
    amount: number
], number> {
}
export default GreatGeneralExperiencePoints;
