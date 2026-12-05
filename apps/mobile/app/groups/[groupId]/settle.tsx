import {
  AppError,
  applyKey,
  checkPayment,
  debtLine,
  formatMoney,
  groupTransfers,
  type PaymentInput,
  type PaymentMethod,
  recordPayment,
} from '@hisabna/app-core';
import { formatMinor } from '@hisabna/money';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { newId, now, today } from '@/env';
import { haptic } from '@/haptics';
import { useStore } from '@/store';
import { Pop } from '@/motion';
import { colors, radius, space, type } from '@/theme';
import { AmountCursor } from '@/ui/AmountCursor';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { type Key, NumberPad } from '@/ui/NumberPad';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
import { TopBar } from '@/ui/TopBar';

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'fawran', label: 'Fawran' },
  { value: 'bank', label: 'Bank transfer' },
  { value: 'cash', label: 'Cash' },
  { value: 'other', label: 'Other' },
];

export default function SettleScreen() {
  const { groupId = '', from = '', to = '' } = useLocalSearchParams<{ groupId: string; from: string; to: string }>();
  const { state, update } = useStore();
  const group = state.groups.find((g) => g.id === groupId);
  const me = state.profile?.id ?? '';
  const back = () => (router.canGoBack() ? router.back() : router.replace(`/groups/${groupId}/balances`));

  // Prefill with what `from` owes `to` when the screen opens; the amount stays editable.
  const [amountText, setAmountText] = useState(() => {
    if (!group) return '';
    const owed = groupTransfers(state, group.id).find((t) => t.from === from && t.to === to)?.amount ?? 0n;
    return owed > 0n ? formatMinor(owed, group.currency) : '';
  });
  const [method, setMethod] = useState<PaymentMethod>('fawran');
  const [saveError, setSaveError] = useState<string | null>(null);
  // One id per visit and a guard, so a double tap records one payment.
  const [entryId] = useState(newId);
  const submitted = useRef(false);

  if (!group) {
    return (
      <Screen>
        <TopBar title="Record a payment" onBack={back} />
        <View style={styles.body}>
          <Banner tone="error" text="This group no longer exists." />
        </View>
      </Screen>
    );
  }

  const currency = group.currency;
  const input: PaymentInput = { groupId: group.id, from, to, amountText, method };
  const check = checkPayment(state, input);
  // The other person in the payment: who the user pays, or who pays the user.
  const otherId = from === me ? to : from;
  const other = group.members.find((m) => m.id === otherId);
  const heading = debtLine({ from, to, amount: check.owed }, group, me);
  const recordLabel = check.amount === null ? 'Record payment' : `Record payment of ${formatMoney(check.amount, currency)}`;

  const onKey = (key: Key) => {
    setSaveError(null);
    setAmountText((text) => applyKey(text, key, currency));
  };

  const onRecord = () => {
    if (submitted.current) return;
    submitted.current = true;
    try {
      update((s) => recordPayment(s, input, entryId, now(), today()));
    } catch (e) {
      if (e instanceof AppError) {
        submitted.current = false;
        setSaveError(e.message);
        return;
      }
      throw e;
    }
    haptic.success();
    router.dismissTo(`/groups/${group.id}/balances`);
  };

  return (
    <Screen>
      <TopBar title="Record a payment" onBack={back} />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.header}>
          {other ? <Avatar name={other.name} size="lg" /> : null}
          <Text style={styles.heading}>{heading}</Text>
          <View accessible accessibilityLabel={`Amount, ${currency} ${amountText || '0'}`} style={styles.amountRow}>
            <Text style={styles.currency}>{currency}</Text>
            <Pop value={amountText}>
              <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
                {amountText || '0'}
              </Text>
            </Pop>
            <AmountCursor height={60} />
          </View>
        </View>

        <SectionLabel text={from === me ? 'How did you pay?' : 'How was it paid?'} header={false} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
          {METHODS.map((m) => (
            <Chip key={m.value} label={m.label} selected={method === m.value} onPress={() => setMethod(m.value)} />
          ))}
        </ScrollView>

        <Banner tone="info" text="Hisabna doesn't move money. Pay in your bank app, then record it here." />
        {check.error ? <Banner tone="error" text={check.error} /> : null}
        {check.overpayWarning ? <Banner tone="error" text={check.overpayWarning} /> : null}
        {saveError ? <Banner tone="error" text={saveError} /> : null}
      </ScrollView>
      <NumberPad onKey={onKey} />
      <View style={styles.footer}>
        <Button label={recordLabel} disabled={!check.canRecord} onPress={onRecord} />
        <Button label="Not yet" variant="outline" onPress={back} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-3'] },
  header: { alignItems: 'center', gap: space['space-2'], paddingVertical: space['space-2'] },
  heading: { ...type.body, fontWeight: '600', color: colors['text-muted'] },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  currency: {
    ...type.label,
    color: colors.text,
    paddingHorizontal: space['space-3'],
    paddingVertical: space['space-2'],
    borderRadius: radius['radius-pill'],
    backgroundColor: colors['surface-high'],
    overflow: 'hidden',
  },
  amount: { ...type['display-xl'], fontSize: 52, lineHeight: 60, color: colors.text, fontVariant: ['tabular-nums'] },
  // The method row scrolls edge to edge, lined up with the page padding.
  bleed: { marginHorizontal: -space['space-4'], flexGrow: 0 },
  chips: { flexDirection: 'row', gap: space['space-2'], paddingHorizontal: space['space-4'] },
  footer: { gap: space['space-2'], paddingHorizontal: space['space-4'], paddingBottom: space['space-4'] },
});
