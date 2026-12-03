/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./test/setup.ts'],
  moduleNameMapper: {
    // Workspace packages ship TypeScript source and import siblings as `./x.js` (NodeNext style).
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
};
