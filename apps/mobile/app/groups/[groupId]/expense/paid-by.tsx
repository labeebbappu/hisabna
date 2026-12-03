import { formatMoney, type PaidBy, personName } from '@hisabna/app-core';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AmountInput, membersInOrder, PersonRow, TotalFooter, useDraft } from '@/draft';
import { colors, space, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

const ROUNDING_NOTE = 'With an uneven split, the extra unit goes to the person who paid the most.';

export default function PaidByScreen() {
  const { group, me, draft, setDraft, check } = useDraft();
  const currency = group.currency;
  const members = membersInOrder(group);
  const paidBy = draft.paidBy;

  const setPaidBy = (fn: (p: PaidBy) => PaidBy) => setDraft((d) => ({ ...d, paidBy: fn(d.paidBy) }));

  const toOne = () =>
    setPaidBy((p) => {
      if (p.mode === 'one') return p;
      const first = members.find((m) => Object.hasOwn(p.amounts, m.id));
      return { mode: 'one', personId: first?.id ?? me };
    });

  // The current payer starts with the whole amount, so a second payer only needs their share moved over.
  const toMultiple = () =>
    setDraft((d) =>
      d.paidBy.mode === 'multiple'
        ? d
        : { ...d, paidBy: { mode: 'multiple', amounts: { [d.paidBy.personId]: d.amountText } } },
    );

  const toggle = (id: string) =>
    setPaidBy((p) => {
      if (p.mode !== 'multiple') return p;
      const amounts = { ...p.amounts };
      if (Object.hasOwn(amounts, id)) delete amounts[id];
      else amounts[id] = '';
      return { mode: 'multiple', amounts };
    });

  const setAmount = (id: string, text: string) =>
    setPaidBy((p) => (p.mode === 'multiple' ? { mode: 'multiple', amounts: { ...p.amounts, [id]: text } } : p));

  const help =
    check.total === null
      ? 'Enter what each person paid. The amounts must add up to the total.'
      : `Enter what each person paid. The amounts must add up to ${formatMoney(check.total, currency)}.`;

  return (
    <Screen>
      <TopBar title="Paid by" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.chips}>
          <Chip label="One person" selected={paidBy.mode === 'one'} onPress={toOne} />
          <Chip label="Multiple people" selected={paidBy.mode === 'multiple'} onPress={toMultiple} />
        </View>
        {paidBy.mode === 'one' ? (
          <View accessibilityRole="radiogroup">
            {members.map((m) => (
              <PersonRow
                key={m.id}
                role="radio"
                name={personName(group, m.id, me)}
                checked={paidBy.personId === m.id}
                onPress={() => setPaidBy(() => ({ mode: 'one', personId: m.id }))}
              />
            ))}
          </View>
        ) : (
          <>
            <Banner tone="info" text={help} />
            <Text accessibilityRole="header" style={styles.section}>
              Who paid
            </Text>
            <View>
              {members.map((m) => {
                const name = personName(group, m.id, me);
                const ticked = Object.hasOwn(paidBy.amounts, m.id);
                return (
                  <PersonRow
                    key={m.id}
                    role="checkbox"
                    name={name}
                    checked={ticked}
                    onPress={() => toggle(m.id)}
                    right={
                      <AmountInput
                        label={`${name} paid`}
                        currency={currency}
                        value={paidBy.amounts[m.id] ?? ''}
                        editable={ticked}
                        onChangeText={(text) => setAmount(m.id, text)}
                      />
                    }
                  />
                );
              })}
            </View>
            <Banner tone="info" text={ROUNDING_NOTE} />
            {check.payers.error ? <Banner tone="error" text={check.payers.error} /> : null}
            <TotalFooter
              error={check.payers.error}
              footer={check.payers.footer}
              okLabel="Payments add up to the total"
              total={check.total}
              currency={currency}
            />
          </>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Done" onPress={() => router.back()} disabled={check.payers.error !== null} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space['space-2'] },
  section: { ...type.label, color: colors['text-muted'] },
  footer: { paddingHorizontal: space['space-4'], paddingBottom: space['space-4'] },
});
