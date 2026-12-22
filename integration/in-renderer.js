// What needs a rule set's packages, run in a web-renderer checkout, which installs them, rather than here: this
//  repository installs none of them, as theirs come from GitHub, which pnpm's checks refuse below a direct dependency.
//
//   node integration/in-renderer.js build <web-renderer>   compiles the sets' glue there, and copies its output back
//   node integration/in-renderer.js test <web-renderer>    runs every package's tests there
//
// Both copy the packages in first (`install.js`), so their imports resolve from the checkout and there is one copy of
//  each engine package.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [command, given] = process.argv.slice(2),
  webRenderer = path.resolve(given ?? ''),
  repository = path.resolve(__dirname, '..'),
  installed = (name) => path.join(webRenderer, 'node_modules/@civ-clone', name),
  // The packages that need a rule set's, compiled there.
  glue = ['great-people-civ1', 'great-people-civ2'],
  bin = (name) => path.join(repository, 'node_modules/.bin', name);

if (!['build', 'test'].includes(command) || given === undefined) {
  console.error(
    'usage: node integration/in-renderer.js <build|test> <web-renderer>'
  );
  process.exit(2);
}

require('./install')(webRenderer, { tests: command === 'test' });

if (command === 'build') {
  const options = JSON.parse(
    fs.readFileSync(path.join(repository, 'tsconfig.json'), 'utf8')
  ).compilerOptions;

  glue.forEach((name) => {
    const directory = installed(name),
      sources = fs
        .readdirSync(directory)
        .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'));

    fs.writeFileSync(
      path.join(directory, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { ...options, rootDir: '.' },
        files: sources,
      })
    );
    execFileSync(bin('tsc'), ['-p', directory], { stdio: 'inherit' });

    // Its output, as the package is committed.
    fs.readdirSync(directory)
      .filter((file) => /\.(js|d\.ts|js\.map)$/.test(file))
      .forEach((file) =>
        fs.copyFileSync(
          path.join(directory, file),
          path.join(repository, 'packages', name, file)
        )
      );
  });
}

if (command === 'test') {
  const tests = fs
    .readdirSync(path.join(repository, 'packages'))
    .map((name) => path.join(installed(name), 'tests'))
    .filter((directory) => fs.existsSync(directory))
    .map((directory) => `${directory}/*.test.ts`);

  // Types were checked as the packages were compiled. Mocha and chai are this repository's: the checkout hasn't them.
  execFileSync(bin('ts-mocha'), tests, {
    cwd: webRenderer,
    stdio: 'inherit',
    env: {
      ...process.env,
      TS_NODE_TRANSPILE_ONLY: 'true',
      // The packages are under the checkout's `node_modules`, which ts-node otherwise leaves alone.
      TS_NODE_IGNORE: 'node_modules/(?!@civ-clone/)',
      TS_NODE_COMPILER_OPTIONS: JSON.stringify({
        module: 'commonjs',
        esModuleInterop: true,
      }),
      NODE_PATH: path.join(repository, 'node_modules'),
      // Node strips types itself first, which it won't under `node_modules`: ts-node compiles them instead.
      NODE_OPTIONS: '--no-experimental-strip-types',
    },
  });
}
