import { formatMoney } from '@hisabna/app-core';
import type { CurrencyCode } from '@hisabna/money';
import { StyleSheet, Text, type TextStyle, View } from 'react-native';
import { Pop } from '../motion';
import { colors, space, type } from '../theme';

export type Direction = 'owe' | 'owed';
export type MoneySize = 'body' | 'large' | 'hero';

const WORDS: Record<Direction, string> = { owe: '↑ You owe', owed: '↓ You are owed' };

const SIZE: Record<MoneySize, TextStyle> = {
  body: { ...type.body, fontWeight: '600' },
  large: { ...type.title, fontWeight: '700' },
  hero: { ...type['display-l'] },
};

function toneStyle(tone: Direction | undefined): TextStyle | null {
  if (tone === 'owe') return styles.owe;
  if (tone === 'owed') return styles.owed;
  return null;
}

/**
 * An amount. With a `direction` it always says it in words and an arrow, never by colour alone.
 * `tone` only colours the number, for places where the words are shown next to it.
 */
export function MoneyText({
  minor,
  currency,
  direction,
  tone,
  size = 'body',
}: {
  minor: bigint;
  currency: CurrencyCode;
  direction?: Direction;
  tone?: Direction;
  size?: MoneySize;
}) {
  const amount = formatMoney(minor, currency);
  const text = direction ? `${WORDS[direction]} ${amount}` : amount;
  return <Text style={[styles.amount, SIZE[size], toneStyle(direction ?? tone)]}>{text}</Text>;
}

/**
 * The mockups' amount block: the amount on top, coloured by direction, and the direction words with an arrow below.
 * It pops when the amount changes.
 */
export function AmountStack({
  minor,
  currency,
  tone,
  words,
  size = 'large',
  align = 'right',
}: {
  minor: bigint;
  currency: CurrencyCode;
  tone?: Direction;
  /** "↑ You owe", "↓ Is owed"… Shown in the tone's colour under the amount. */
  words: string;
  size?: MoneySize;
  align?: 'left' | 'right';
}) {
  const end = align === 'right';
  return (
    <View style={[styles.stack, end ? styles.end : styles.start]}>
      <Pop value={minor}>
        <MoneyText minor={minor} currency={currency} tone={tone} size={size} />
      </Pop>
      <Text style={[styles.words, toneStyle(tone), end && styles.wordsEnd]}>{words}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  amount: { color: colors.text, fontVariant: ['tabular-nums'] },
  owe: { color: colors.owe },
  owed: { color: colors.owed },
  stack: { gap: space['space-1'], flexShrink: 0 },
  end: { alignItems: 'flex-end' },
  start: { alignItems: 'flex-start' },
  words: { ...type['body-sm'], fontWeight: '600', color: colors['text-muted'] },
  wordsEnd: { textAlign: 'right' },
});
