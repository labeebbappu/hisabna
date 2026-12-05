import { formatMoney, type PaidBy, parseAmountField, personName, toMultiplePayers } from '@hisabna/app-core';
import { useEffect, useRef } from 'react';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AmountInput, membersInOrder, PersonRow, TotalFooter, useDraft } from '@/draft';
import { space } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

export default function PaidByScreen() {
  const { group, me, draft, setDraft, check } = useDraft();
  const currency = group.currency;
  const members = membersInOrder(group);
  const paidBy = draft.paidBy;

  const setPaidBy = (fn: (p: PaidBy) => PaidBy) => setDraft((d) => ({ ...d, paidBy: fn(d.paidBy) }));

  // The form's Multiple button switches the draft first; a page opened another way switches on arrival.
  // Only on arrival: Done may switch back to one payer just before the page closes.
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    if (paidBy.mode === 'one') setDraft(toMultiplePayers);
  }, [paidBy.mode, setDraft]);

  // One real payer is just "paid by that person": the form then shows You or their name, not Multiple.
  const done = () => {
    if (paidBy.mode === 'multiple') {
      const real = Object.entries(paidBy.amounts).filter(([, text]) => {
        const parsed = parseAmountField(text, currency);
        return parsed.ok && parsed.minor > 0n;
      });
      const [only] = real;
      if (real.length === 1 && only) setPaidBy(() => ({ mode: 'one', personId: only[0] }));
    }
    router.back();
  };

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
      <TopBar title="Who paid?" onBack={done} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {paidBy.mode === 'multiple' ? (
          <>
            <Banner tone="info" text={help} />
            <View>
              {members.map((m) => {
                const name = personName(group, m.id, me);
                const ticked = Object.hasOwn(paidBy.amounts, m.id);
                return (
                  <PersonRow
                    key={m.id}
                    group={group}
                    id={m.id}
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
            {check.split.roundingNote ? <Banner tone="info" text={check.split.roundingNote} /> : null}
            {check.payers.error ? <Banner tone="error" text={check.payers.error} /> : null}
            <TotalFooter
              error={check.payers.error}
              footer={check.payers.footer}
              okLabel="Payments add up to the total"
              total={check.total}
              currency={currency}
            />
          </>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Done" onPress={done} disabled={check.payers.error !== null} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  footer: { paddingHorizontal: space['space-4'], paddingBottom: space['space-4'] },
});
