import * as Kinds from '@civ-clone/core-great-person/Kinds';
import { existsSync, readFileSync } from 'fs';
import { expect } from 'chai';
import { join } from 'path';

// `unitArt.ts` imports pictures, which only the page's bundler can load, so this reads it as text: every kind of great
//  person has a picture as a unit in every pack, and each picture it names is there.
const source = readFileSync(join(__dirname, '..', 'unitArt.ts'), 'utf8'),
  packs = ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1', 'civ2'],
  kinds = Object.entries(Kinds)
    .filter(([, Kind]) => typeof Kind === 'function')
    .map(([name]) => name.toLowerCase());

describe('ui-great-people: the units’ pictures', (): void => {
  it('knows the five kinds of great person', (): void => {
    expect(kinds).to.have.members([
      'greatartist',
      'greatengineer',
      'greatgeneral',
      'greatmerchant',
      'greatscientist',
    ]);
  });

  it('gives every kind a picture in every pack', (): void => {
    const blocks = Object.fromEntries(
      packs.map((pack) => [
        pack,
        source.match(new RegExp(`'?${pack}'?: \\{([^}]*)\\}`))?.[1] ?? '',
      ])
    );

    packs.forEach((pack) =>
      kinds.forEach((kind) =>
        expect(blocks[pack], `${pack} ${kind}`).to.include(`'units/${kind}'`)
      )
    );
  });

  it('has each picture it imports', (): void => {
    const imported = [
      ...source.matchAll(/from '\.\/(art\/units\/[^']+)'/g),
    ].map(([, path]) => path);

    expect(imported).to.have.length(packs.length * kinds.length);
    imported.forEach((path) =>
      expect(existsSync(join(__dirname, '..', path)), path).to.equal(true)
    );
  });
});
