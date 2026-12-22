import { VETERAN_SPRITE } from './icons';
import { t } from 'i18next';

/**
 * What great people who have joined a city add, for the city screen's table: each yield with its icon, as "+6", then,
 *  for those who make the units built there veterans (Great Generals), "Veterans" with a veteran's chevrons.
 */
export const yieldsCell = (
  yields: { yield: string; value: number }[],
  veterans: boolean
): {
  text: string;
  picture: { yield: string } | { sprite: string; initial: string };
}[] => [
  ...yields.map(({ yield: name, value }) => ({
    text: t('GreatPeople.adds', { value }),
    picture: { yield: name },
  })),
  ...(veterans
    ? [
        {
          text: t('GreatPeople.joinedVeterans'),
          picture: { sprite: VETERAN_SPRITE, initial: '^' },
        },
      ]
    : []),
];
