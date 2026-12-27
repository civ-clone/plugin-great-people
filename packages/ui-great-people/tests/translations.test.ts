import { expect } from 'chai';
import i18next from 'i18next';
import { kinds, points } from '@civ-clone/core-great-person/greatPeople';
import { GOLDEN_AGE_SHARES } from '@civ-clone/great-people/numbers';

describe('ui-great-people translations', (): void => {
  before(async (): Promise<void> => {
    await i18next.init({ lng: 'en', defaultNS: 'default', resources: {} });
    // As the page loads them, once i18next is set up.
    require('../translations/en');
    require('../translations/en-GB');
  });

  it('names each kind of great person, and gives each a page', (): void => {
    kinds.forEach((Kind): void => {
      expect(i18next.t(`${Kind.name}.name`, { ns: 'unit' })).to.match(
        /^Great [A-Z][a-z]+$/
      );
      expect(i18next.exists(`Civilopedia.text.${Kind.name}`)).to.equal(true);
    });
  });

  it('names the orders and the Engineer specialist, and gives each a page', (): void => {
    ['HurryBuild', 'TradeMission'].forEach((order): void => {
      expect(i18next.exists(`Action.${order}.name`, { ns: 'unit' })).to.equal(
        true
      );
      expect(i18next.exists(`Action.${order}.label`, { ns: 'unit' })).to.equal(
        true
      );
      expect(i18next.exists(`Civilopedia.text.${order}`)).to.equal(true);
    });
    expect(i18next.t('City.Specialist.EngineerSpecialist')).to.equal(
      'Engineer'
    );
    expect(
      i18next.t('City.Citizens.Specialist.EngineerSpecialist', { count: 2 })
    ).to.equal('2 Engineers');
    expect(i18next.exists('Civilopedia.text.EngineerSpecialist')).to.equal(
      true
    );
  });

  it('names joining a city, building a great improvement and each great improvement, and gives each a page', (): void => {
    ['JoinAsGreatPerson', 'BuildGreatImprovement'].forEach((order): void => {
      expect(i18next.exists(`Action.${order}.name`, { ns: 'unit' })).to.equal(
        true
      );
      expect(i18next.exists(`Action.${order}.label`, { ns: 'unit' })).to.equal(
        true
      );
      expect(i18next.exists(`Civilopedia.text.${order}`)).to.equal(true);
    });
    ['Academy', 'Manufactory', 'CustomsHouse', 'Landmark', 'Citadel'].forEach(
      (improvement): void => {
        ['unit', 'world'].forEach((ns): void =>
          expect(
            i18next.exists(`Improvement.${improvement}.name`, { ns })
          ).to.equal(true)
        );
        expect(i18next.exists(`Civilopedia.text.${improvement}`)).to.equal(
          true
        );
      }
    );
    expect(
      i18next.t('Improvement.CustomsHouse.name', { ns: 'world' })
    ).to.equal('Customs House');
  });

  it("says none of a set's numbers, which are the glue's", (): void => {
    Object.values(
      i18next.getResourceBundle('en', 'default') as { [key: string]: string }
    ).forEach((text): void => {
      expect(text).not.to.match(
        /\b(three|size 3|takes? more|150|15 more|8 turns|eight)\b/
      );
    });
  });

  it('names each kind of points, as the city screen names a yield by its class', (): void => {
    points.forEach((Points): void => {
      expect(i18next.exists(`${Points.name}.name`, { ns: 'yield' })).to.equal(
        true
      );
    });
  });

  it('says "civilisation" in en-GB wherever en says "civilization"', (): void => {
    const en = i18next.getResourceBundle('en', 'default'),
      enGB = i18next.getResourceBundle('en-GB', 'default');

    Object.entries(en as { [key: string]: string })
      .filter(([, text]) => /civilization/.test(text))
      .forEach(([key, text]): void => {
        expect(enGB[key]).to.equal(
          text.replace(/civilization/g, 'civilisation')
        );
      });
  });

  it('never calls a tile a square', (): void => {
    ['en', 'en-GB'].forEach((language): void => {
      ['addon', 'unit', 'yield', 'default', 'notification'].forEach(
        (ns): void =>
          Object.values(
            (i18next.getResourceBundle(language, ns) ?? {}) as {
              [key: string]: string;
            }
          ).forEach((text): void => {
            expect(text).not.to.match(/square/i);
          })
      );
    });
  });

  it('says each great improvement has been built with its own article, in en and en-GB', async (): Promise<void> => {
    const body = (improvement: string, lng: string): string =>
      i18next.t('GreatPeople.improvementBuilt.body', {
        improvement,
        lng,
        ns: 'notification',
      });

    ['en', 'en-GB'].forEach((lng): void => {
      expect(body('Academy', lng)).to.equal('An Academy has been built.');
      expect(body('CustomsHouse', lng)).to.equal(
        'A Customs House has been built.'
      );
      expect(body('Citadel', lng)).to.equal('A Citadel has been built.');
      expect(body('Elsewhere', lng)).to.equal(
        'A great improvement has been built.'
      );
    });
    expect(i18next.t('GreatPeople.joinedVeterans')).to.equal('Veterans');
  });

  it('says the Great General’s numbers and choices as the game has them, in en and en-GB', (): void => {
    const values = (experience: boolean) => ({
      points: experience ? 'experience' : 'battles',
      joins: experience ? 'experience' : 'veterans',
      range: 2,
      share: 15,
    });

    ['en', 'en-GB'].forEach((lng: string): void => {
      [false, true].forEach((experience: boolean): void => {
        const general = i18next.t('Civilopedia.text.GreatGeneral', {
            lng,
            ...values(experience),
          }),
          join = i18next.t('Civilopedia.text.JoinAsGreatPerson', {
            lng,
            ...values(experience),
          });

        [general, join].forEach((text: string): void => {
          expect(text).to.not.match(/\{\{|\$t\(|NaN|Civilopedia\./);
        });
        expect(general).to.include('within 2 tiles');
        expect(general).to.include('15% more');
        expect(general).to.include(
          experience
            ? 'experience its units gain'
            : 'against the odds, and when'
        );
        expect(general).to.include(
          experience ? 'enough experience for their next level' : 'veterans'
        );
        expect(join).to.include(
          experience ? 'enough experience for their next level' : 'veterans'
        );
      });
    });
  });

  it("says what a golden age adds, as the rules' numbers have it", (): void => {
    // The notices say "by half" and "by a quarter": a change to the numbers needs new wording.
    expect(GOLDEN_AGE_SHARES).to.eql({
      production: 0.5,
      research: 0.25,
      gold: 0.25,
    });
    expect(
      i18next.t('GoldenAge.started.body', {
        count: 8,
        lng: 'en',
        ns: 'notification',
      })
    ).to.equal(
      'A golden age has begun! For the next 8 turns, production is up by half, and science and gold by a quarter, in all your cities.'
    );
    expect(
      i18next.t('GoldenAge.extended.body', {
        count: 1,
        lng: 'en',
        ns: 'notification',
      })
    ).to.contain('1 turn longer, with production up by half');
  });
});
