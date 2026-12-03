/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./test/setup.ts'],
  // A cold transform cache (as in CI) can push a router test past the 5 s default.
  testTimeout: 20000,
  moduleNameMapper: {
    // Workspace packages ship TypeScript source and import siblings as `./x.js` (NodeNext style).
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
};
