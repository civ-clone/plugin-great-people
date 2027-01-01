import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How much experience `unit`, built in a city a great person of `Kind` has joined, starts with: the first answer, in
 *  the order rules run. Without one, it starts with none.
 */
export declare class JoinedGeneralExperience extends Rule<[
    unit: Unit,
    Kind: typeof GreatPerson
], number> {
}
export default JoinedGeneralExperience;
