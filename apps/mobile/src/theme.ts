import { type ColorName, color, radius as radiusTokens, spacing, type TypeStyle, typeStyle } from '@hisabna/tokens';
import type { TextStyle } from 'react-native';

/** '16px' → 16. Tokens are written for CSS; React Native wants plain numbers. */
function px(value: string): number {
  return Number.parseFloat(value);
}

function mapValues<K extends string, V, R>(obj: Readonly<Record<K, V>>, fn: (v: V) => R): Record<K, R> {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v as V)])) as Record<K, R>;
}

/** Dark theme colours (the only theme in this cycle). */
export const colors: Record<ColorName, string> = mapValues(color, (pair) => pair.dark);

export const space = mapValues(spacing, px);
export const radius = mapValues(radiusTokens, px);

export type TypeName = keyof typeof typeStyle;
export type TextType = Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing'>;

/** Text styles for React Native. `letterSpacing` in em is converted to points. */
export const type: Record<TypeName, TextType> = mapValues(typeStyle, (t: TypeStyle): TextType => {
  const fontSize = px(t.fontSize);
  return {
    fontSize,
    lineHeight: px(t.lineHeight),
    fontWeight: String(t.fontWeight) as TextStyle['fontWeight'],
    ...(t.letterSpacing === undefined ? {} : { letterSpacing: Number.parseFloat(t.letterSpacing) * fontSize }),
  };
});

/** Minimum tap target, in points. */
export const TAP_MIN = 44;
