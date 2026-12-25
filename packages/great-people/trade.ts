import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatPersonTradeMission from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTradeMission';
import { TRADE_MISSION } from './numbers';
import Unit from '@civ-clone/core-unit/Unit';
import { tradeMissionHistory } from '@civ-clone/base-unit-action-great-person/trade';

/**
 * What a Great Merchant's trade mission brings (§6): `base` gold, and `multiplier` times what the rival city made of
 *  the yield its history records (its trade) over its recorded turns (`tradeMissionHistory`), by default 50 and 4
 *  times its trade over its last 8 turns (`TRADE_MISSION`).
 */
export const tradeMissionGold = (
  game: Pick<Game, 'extension'>,
  {
    prefix = 'great-people',
    base = TRADE_MISSION.base,
    multiplier = TRADE_MISSION.multiplier,
  } = {}
): GreatPersonTradeMission[] => [
  new GreatPersonTradeMission(
    `${prefix}:great-person/trade-mission/gold`,
    new Effect(
      (unit: Unit, city: City): number =>
        base + multiplier * tradeMissionHistory(city, game)
    )
  ),
];
