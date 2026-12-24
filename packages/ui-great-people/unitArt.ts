// Great people as units: each kind's picture in each pack, drawn for the add-on in the style of the pack's own units
//  (docs/classic-sprites/draw/great-people-*.cjs in web-renderer), so the unit card, the stack window and the orders
//  show the great person rather than its initial. Nothing is taken from any game's art.

import pixelScientist from './art/units/pixelart/greatscientist.png';
import pixelEngineer from './art/units/pixelart/greatengineer.png';
import pixelMerchant from './art/units/pixelart/greatmerchant.png';
import pixelArtist from './art/units/pixelart/greatartist.png';
import pixelGeneral from './art/units/pixelart/greatgeneral.png';
import hexScientist from './art/units/hex/greatscientist.png';
import hexEngineer from './art/units/hex/greatengineer.png';
import hexMerchant from './art/units/hex/greatmerchant.png';
import hexArtist from './art/units/hex/greatartist.png';
import hexGeneral from './art/units/hex/greatgeneral.png';
import isoScientist from './art/units/iso/greatscientist.png';
import isoEngineer from './art/units/iso/greatengineer.png';
import isoMerchant from './art/units/iso/greatmerchant.png';
import isoArtist from './art/units/iso/greatartist.png';
import isoGeneral from './art/units/iso/greatgeneral.png';
import civ1Scientist from './art/units/civ1/greatscientist.png';
import civ1Engineer from './art/units/civ1/greatengineer.png';
import civ1Merchant from './art/units/civ1/greatmerchant.png';
import civ1Artist from './art/units/civ1/greatartist.png';
import civ1General from './art/units/civ1/greatgeneral.png';
import civ2Scientist from './art/units/civ2/greatscientist.png';
import civ2Engineer from './art/units/civ2/greatengineer.png';
import civ2Merchant from './art/units/civ2/greatmerchant.png';
import civ2Artist from './art/units/civ2/greatartist.png';
import civ2General from './art/units/civ2/greatgeneral.png';

/** Each pack's unit pictures, by sprite: `units/greatscientist` and so on. */
export const unitArt: { [pack: string]: { [sprite: string]: string } } = {
  'civ1-pixelart': {
    'units/greatscientist': pixelScientist,
    'units/greatengineer': pixelEngineer,
    'units/greatmerchant': pixelMerchant,
    'units/greatartist': pixelArtist,
    'units/greatgeneral': pixelGeneral,
  },
  'hex-pixelart': {
    'units/greatscientist': hexScientist,
    'units/greatengineer': hexEngineer,
    'units/greatmerchant': hexMerchant,
    'units/greatartist': hexArtist,
    'units/greatgeneral': hexGeneral,
  },
  'iso-pixelart': {
    'units/greatscientist': isoScientist,
    'units/greatengineer': isoEngineer,
    'units/greatmerchant': isoMerchant,
    'units/greatartist': isoArtist,
    'units/greatgeneral': isoGeneral,
  },
  civ1: {
    'units/greatscientist': civ1Scientist,
    'units/greatengineer': civ1Engineer,
    'units/greatmerchant': civ1Merchant,
    'units/greatartist': civ1Artist,
    'units/greatgeneral': civ1General,
  },
  civ2: {
    'units/greatscientist': civ2Scientist,
    'units/greatengineer': civ2Engineer,
    'units/greatmerchant': civ2Merchant,
    'units/greatartist': civ2Artist,
    'units/greatgeneral': civ2General,
  },
};

/** Where Civilization II's shield goes on each, clear of the figure and what it holds. */
export const civ2UnitAnchors = {
  'units/greatscientist': { shield: { x: 12, y: 12 } },
  'units/greatengineer': { shield: { x: 12, y: 12 } },
  'units/greatmerchant': { shield: { x: 12, y: 12 } },
  'units/greatartist': { shield: { x: 46, y: 20 } },
  'units/greatgeneral': { shield: { x: 46, y: 22 } },
};
