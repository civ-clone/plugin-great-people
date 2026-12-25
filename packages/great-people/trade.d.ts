import Game from '@civ-clone/core-game/Game';
import GreatPersonTradeMission from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTradeMission';
/**
 * What a Great Merchant's trade mission brings (§6): `base` gold, and `multiplier` times what the rival city made of
 *  the yield its history records (its trade) over its recorded turns (`tradeMissionHistory`), by default 50 and 4
 *  times its trade over its last 8 turns (`TRADE_MISSION`).
 */
export declare const tradeMissionGold: (
  game: Pick<Game, 'extension'>,
  {
    prefix,
    base,
    multiplier,
  }?: {
    prefix?: string | undefined;
    base?: number | undefined;
    multiplier?: number | undefined;
  }
) => GreatPersonTradeMission[];
