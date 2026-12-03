// Learn more https://docs.expo.dev/guides/customizing-metro
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const packagesDir = path.resolve(__dirname, '../../packages') + path.sep;

// The workspace packages (@hisabna/*) ship TypeScript source and import siblings as `./x.js`,
// the NodeNext convention. Metro does not map `.js` to `.ts`, so try the TypeScript file first.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (context.originModulePath.startsWith(packagesDir) && moduleName.startsWith('.') && moduleName.endsWith('.js')) {
    try {
      return context.resolveRequest(context, moduleName.slice(0, -'.js'.length), platform);
    } catch {
      // Fall through to the normal resolution of the `.js` path.
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
