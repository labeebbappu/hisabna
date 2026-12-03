import { formatMoney, personName, switchSplitMethod } from '@hisabna/app-core';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AmountInput, bareAmount, membersInOrder, PersonRow, TotalFooter, useDraft } from '@/draft';
import { colors, space, TAP_MIN, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

export default function SplitScreen() {
  const { group, me, draft, setDraft, check } = useDraft();
  const currency = group.currency;
  const members = membersInOrder(group);
  const split = draft.split;
  const total = check.total;

  const toggle = (id: string) =>
    setDraft((d) => {
      if (d.split.method !== 'equal') return d;
      const included = d.split.included.includes(id)
        ? d.split.included.filter((x) => x !== id)
        : [...d.split.included, id];
      return { ...d, split: { method: 'equal', included } };
    });

  const setAmount = (id: string, text: string) =>
    setDraft((d) =>
      d.split.method === 'exact' ? { ...d, split: { method: 'exact', amounts: { ...d.split.amounts, [id]: text } } } : d,
    );

  let body: ReactNode;
  if (split.method === 'equal') {
    const owed = new Map((check.split.preview ?? []).map((a) => [a.personId, a.owed]));
    const count = members.filter((m) => split.included.includes(m.id)).length;
    // The leftover is only described here; app-core's split decides who gets it.
    const leftover = total !== null && count > 0 ? total % BigInt(count) : 0n;
    body = (
      <>
        <Text accessibilityRole="header" style={styles.section}>
          Split between
        </Text>
        <View>
          {members.map((m) => {
            const amount = owed.get(m.id);
            return (
              <PersonRow
                key={m.id}
                role="checkbox"
                name={personName(group, m.id, me)}
                checked={split.included.includes(m.id)}
                onPress={() => toggle(m.id)}
                right={amount === undefined ? null : <Text style={styles.amount}>{formatMoney(amount, currency)}</Text>}
              />
            );
          })}
        </View>
        {total !== null && leftover !== 0n ? (
          <Banner
            tone="info"
            text={`${bareAmount(total, currency)} doesn't divide evenly by ${count}. The extra ${bareAmount(leftover, currency)} goes to the person who paid.`}
          />
        ) : null}
      </>
    );
  } else {
    const help =
      total === null
        ? 'Type what each person owes. The amounts must add up to the total.'
        : `Type what each person owes. The amounts must add up to ${formatMoney(total, currency)}.`;
    body = (
      <>
        <Banner tone="info" text={help} />
        <Text accessibilityRole="header" style={styles.section}>
          Amount per person
        </Text>
        <View>
          {members.map((m) => {
            const name = personName(group, m.id, me);
            return (
              <View key={m.id} style={styles.row}>
                <Text style={styles.name}>{name}</Text>
                <AmountInput
                  label={m.id === me ? 'You owe' : `${name} owes`}
                  currency={currency}
                  value={split.amounts[m.id] ?? ''}
                  onChangeText={(text) => setAmount(m.id, text)}
                />
              </View>
            );
          })}
        </View>
      </>
    );
  }

  return (
    <Screen>
      <TopBar title="Split options" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.chips} accessibilityRole="tablist">
          <Chip label="Equal" selected={split.method === 'equal'} onPress={() => setDraft((d) => switchSplitMethod(d, 'equal'))} />
          <Chip label="Exact" selected={split.method === 'exact'} onPress={() => setDraft((d) => switchSplitMethod(d, 'exact'))} />
        </View>
        {body}
        {check.split.error ? <Banner tone="error" text={check.split.error} /> : null}
        <TotalFooter
          error={check.split.error}
          footer={check.split.footer}
          okLabel="Shares add up to the total"
          total={total}
          currency={currency}
        />
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Done" onPress={() => router.back()} disabled={check.split.error !== null} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  chips: { flexDirection: 'row', gap: space['space-2'] },
  section: { ...type.label, color: colors['text-muted'] },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: TAP_MIN + space['space-2'] },
  name: { ...type.body, color: colors.text },
  amount: { ...type.body, color: colors.text, fontVariant: ['tabular-nums'] },
  footer: { paddingHorizontal: space['space-4'], paddingBottom: space['space-4'] },
});
