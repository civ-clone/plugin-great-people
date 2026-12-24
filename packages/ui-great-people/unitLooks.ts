import type { UnitLook } from '@civ-clone/ui-models-builtin/units';

/**
 * What each kind of great person is drawn as on the 3D map where its model set has no model of its own for it: one
 *  figure on foot, not a squad of spearmen, as the Diplomat and the Explorer are. The scholar, the merchant and the
 *  engineer carry a case, the artist nothing, and the general a lance.
 */
export const greatPersonLooks: { [kind: string]: UnitLook } = {
  GreatArtist: { shape: 'foot', era: 'renaissance', gear: 'none', squad: 1 },
  GreatEngineer: { shape: 'foot', era: 'renaissance', gear: 'case', squad: 1 },
  GreatGeneral: { shape: 'foot', era: 'renaissance', gear: 'lance', squad: 1 },
  GreatMerchant: { shape: 'foot', era: 'medieval', gear: 'case', squad: 1 },
  GreatScientist: { shape: 'foot', era: 'renaissance', gear: 'case', squad: 1 },
};

export default greatPersonLooks;
