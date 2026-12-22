// Copies `packages/*` into a web-renderer checkout's `node_modules/@civ-clone`, as real directories, so that their
//  imports resolve from the checkout and the game has one copy of each engine package. The engine packages it brings
//  that the checkout hasn't got yet are copied from this repository's own `node_modules`, without theirs. With
//  `tests`, the packages' tests come too, for `in-renderer.js`.
const fs = require('fs');
const path = require('path');

const versionOf = (directory) =>
    JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'))
      .version,
  // Whether release `version` came before `other`.
  isOlder = (version, other) =>
    version.localeCompare(other, 'en', { numeric: true }) < 0,
  // Puts `source` at `name`. A link is a release the checkout installed: the link alone is taken out, never what it
  //  points at.
  put = (webRenderer, name, source, leaveOut = []) => {
    const target = path.join(webRenderer, 'node_modules/@civ-clone', name);

    if (fs.lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) {
      fs.unlinkSync(target);
    }

    fs.cpSync(source, target, {
      recursive: true,
      filter: (file) =>
        !['node_modules', '.git', ...leaveOut].includes(path.basename(file)),
    });
  };

module.exports = (webRenderer, { tests = false } = {}) => {
  // The engine packages a web-renderer hasn't got yet, or has an older release of, as this repository installed them.
  [
    'core-great-person',
    'base-golden-age',
    'base-great-improvement',
    'base-unit-action-great-person',
    'base-strategy-great-person',
    'base-great-general',
    ...(process.env.GREAT_PEOPLE_ENGINE ?? '').split(',').filter(Boolean),
  ].forEach((name) => {
    const source = fs.realpathSync(
        path.resolve(__dirname, '../node_modules/@civ-clone', name)
      ),
      target = path.join(webRenderer, 'node_modules/@civ-clone', name);

    if (
      !fs.existsSync(target) ||
      !fs.lstatSync(target).isSymbolicLink() ||
      isOlder(versionOf(target), versionOf(source))
    ) {
      put(webRenderer, name, source, ['tests']);
    }
  });

  const packages = path.resolve(__dirname, '../packages');

  fs.readdirSync(packages).forEach((name) =>
    put(webRenderer, name, path.join(packages, name), tests ? [] : ['tests'])
  );
};

if (require.main === module) {
  module.exports(path.resolve(process.argv[2]));
}
