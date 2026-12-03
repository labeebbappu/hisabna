import { color, fontFamily, radius, spacing, typeStyle, type Theme } from './tokens.ts';

/** The theme used when nothing else applies. */
const DEFAULT_THEME: Theme = 'dark';
/** The alternate theme: used for data-theme="light" or a light OS setting. */
const ALT_THEME: Theme = 'light';

function colorVars(theme: Theme, indent = '  '): string {
  return Object.entries(color)
    .map(([name, pair]) => `${indent}--${name}: ${pair[theme]};`)
    .join('\n');
}

/** Builds tokens.css: dark is the default, light applies for data-theme="light" or a light OS setting. */
export function generateCss(): string {
  const shared = [
    ...Object.entries(spacing).map(([n, v]) => `  --${n}: ${v};`),
    ...Object.entries(radius).map(([n, v]) => `  --${n}: ${v};`),
    ...Object.entries(fontFamily).map(([n, v]) => `  --font-${n}: ${v};`),
  ].join('\n');

  const altBlocks = [
    `@media (prefers-color-scheme: ${ALT_THEME}) {`,
    `  :root:not([data-theme="${DEFAULT_THEME}"]) {`,
    colorVars(ALT_THEME, '    '),
    `    color-scheme: ${ALT_THEME};`,
    '  }',
    '}',
    `[data-theme="${ALT_THEME}"] {`,
    colorVars(ALT_THEME),
    `  color-scheme: ${ALT_THEME};`,
    '}',
  ].join('\n');

  // Prefixed so they cannot clash with app class names such as .title or .label.
  const classes = Object.entries(typeStyle)
    .map(([name, s]) => {
      const ls = 'letterSpacing' in s ? ` letter-spacing: ${s.letterSpacing};` : '';
      return `.type-${name} { font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight};${ls} }`;
    })
    .join('\n');

  return `/* Hisabna design tokens. Generated from src/tokens.ts: run \`pnpm --filter @hisabna/tokens build\`. */
:root, [data-theme="${DEFAULT_THEME}"] {
${colorVars(DEFAULT_THEME)}
  color-scheme: ${DEFAULT_THEME};
}
${altBlocks}
:root {
${shared}
}
${classes}
`;
}
