import base from "@hisabna/config-eslint";

export default [
  { ignores: ["node_modules/**", ".expo/**", "dist/**", "ios/**", "android/**", "*.config.js", "*.config.mjs"] },
  ...base,
];
