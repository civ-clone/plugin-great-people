import type { UnitLook } from '@civ-clone/ui-models-builtin/units';

/**
 * What each kind of great person is drawn as on the 3D map where its model set has no model of its own for it, and
 *  how many figures it is either way: one on foot, not a squad of spearmen, as the Diplomat and the Explorer are, in a
 *  set's model too. Where it's the built-in figures, the scholar, the engineer and the merchant carry a case, the
 *  artist nothing, and the general a sword, as in the add-on's pictures.
 */
export const greatPersonLooks: { [kind: string]: UnitLook } = {
  GreatArtist: { shape: 'foot', era: 'renaissance', gear: 'none', squad: 1 },
  GreatEngineer: { shape: 'foot', era: 'renaissance', gear: 'case', squad: 1 },
  GreatGeneral: { shape: 'foot', era: 'renaissance', gear: 'sword', squad: 1 },
  GreatMerchant: { shape: 'foot', era: 'renaissance', gear: 'case', squad: 1 },
  GreatScientist: { shape: 'foot', era: 'renaissance', gear: 'case', squad: 1 },
};

export default greatPersonLooks;
