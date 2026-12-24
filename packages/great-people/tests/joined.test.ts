import { GreatMerchant } from '@civ-clone/core-great-person/Kinds';
import Effect from '@civ-clone/core-rule/Effect';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import GreatPersonJoinedYield from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoinedYield';
import { addJoined } from '@civ-clone/core-great-person/greatPeople';
import { cityJoinedGreatPeople } from '../registerAdditionalData';
import { expect } from 'chai';
import { register } from '../registerRules';
import setUp from './lib/setUp';

describe('registerAdditionalData: the great people who have joined a city', (): void => {
  it('names what they add by the name the page knows the yield by, not the name it is saved under', async (): Promise<void> => {
    const { city, game } = await setUp(register);

    game.rules.register(
      new GreatPersonJoinedYield(
        new Effect((): Gold => new Gold(6, 'joined:GreatMerchant'))
      )
    );
    addJoined(city, GreatMerchant, game);

    expect(cityJoinedGreatPeople(city, game)).to.eql([
      {
        kind: 'GreatMerchant',
        count: 1,
        yields: [{ yield: 'Gold', value: 6 }],
        veterans: false,
      },
    ]);
  });
});
