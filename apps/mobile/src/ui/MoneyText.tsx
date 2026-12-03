import { formatMoney } from '@hisabna/app-core';
import type { CurrencyCode } from '@hisabna/money';
import { StyleSheet, Text } from 'react-native';
import { colors, type } from '../theme';

export type Direction = 'owe' | 'owed';

const WORDS: Record<Direction, string> = { owe: '↑ You owe', owed: '↓ You are owed' };

/** An amount. With a direction it always says it in words and an arrow, never by colour alone. */
export function MoneyText({ minor, currency, direction }: { minor: bigint; currency: CurrencyCode; direction?: Direction }) {
  const amount = formatMoney(minor, currency);
  if (!direction) return <Text style={styles.amount}>{amount}</Text>;
  return (
    <Text style={[styles.amount, direction === 'owe' ? styles.owe : styles.owed]}>{`${WORDS[direction]} ${amount}`}</Text>
  );
}

const styles = StyleSheet.create({
  amount: { ...type.body, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  owe: { color: colors.owe },
  owed: { color: colors.owed },
});
