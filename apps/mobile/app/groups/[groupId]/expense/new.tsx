import { addExpense, AppError, applyKey, parseAmountField, personName } from '@hisabna/app-core';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { previewLine, useDraft } from '@/draft';
import { newId, now } from '@/env';
import { FadeIn, Pop } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { NumberPad } from '@/ui/NumberPad';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TopBar } from '@/ui/TopBar';

export default function NewExpenseScreen() {
  const { update } = useStore();
  const { groupId, group, me, draft, setDraft, check } = useDraft();
  const [saveError, setSaveError] = useState<string | null>(null);
  // One id per visit and a guard, so a double tap saves one expense.
  const [entryId] = useState(newId);
  const submitted = useRef(false);
  const currency = group.currency;

  const paidBy = draft.paidBy;
  // In multiple mode, a ticked payer with a blank or zero amount has paid nothing, so is not counted.
  const payers =
    paidBy.mode === 'one'
      ? [paidBy.personId]
      : Object.entries(paidBy.amounts)
          .filter(([, text]) => {
            const parsed = parseAmountField(text, currency);
            return parsed.ok && parsed.minor > 0n;
          })
          .map(([id]) => id);
  const [onlyPayer] = payers;
  const paidByLabel =
    payers.length === 1 && onlyPayer !== undefined
      ? `Paid by ${personName(group, onlyPayer, me)}`
      : `Paid by ${payers.length} people`;

  const errors = [check.amountError, check.payers.error, check.split.error, check.involvementError].filter(
    (e, i, all): e is string => e !== null && all.indexOf(e) === i,
  );

  const toGroup = () => router.dismissTo(`/groups/${groupId}`);

  const onSave = () => {
    if (submitted.current) return;
    submitted.current = true;
    try {
      update((s) => addExpense(s, groupId, draft, entryId, now()));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      submitted.current = false;
      setSaveError(e.message);
      return;
    }
    toGroup();
  };

  const amountShown = draft.amountText === '' ? '0' : draft.amountText;

  return (
    <Screen>
      <TopBar title="Add expense" onClose={toGroup} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.group}>{group.name}</Text>
        <View style={styles.amountRow} accessible accessibilityLabel={`Amount, ${currency} ${amountShown}`}>
          <Text style={styles.code}>{currency}</Text>
          <Pop value={amountShown}>
            <Text
              style={[styles.amount, draft.amountText === '' && styles.muted]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {amountShown}
            </Text>
          </Pop>
        </View>
        <TextField
          label="Description"
          value={draft.description}
          onChangeText={(description) => setDraft((d) => ({ ...d, description }))}
          error={draft.description.length > 0 ? check.descriptionError : null}
        />
        <View style={styles.chips}>
          <Chip label={paidByLabel} icon="user" selected={false} onPress={() => router.push(`/groups/${groupId}/expense/paid-by`)} />
          <Chip label={check.split.label} icon="pie-chart" selected={false} onPress={() => router.push(`/groups/${groupId}/expense/split`)} />
        </View>
        {check.split.preview ? (
          <FadeIn key={previewLine(group, me, check.split.preview)}>
            <Text style={styles.preview}>{previewLine(group, me, check.split.preview)}</Text>
          </FadeIn>
        ) : null}
        {errors.map((e) => (
          <Banner key={e} tone="error" text={e} />
        ))}
        {saveError ? <Banner tone="error" text={saveError} /> : null}
      </ScrollView>
      <NumberPad onKey={(key) => setDraft((d) => ({ ...d, amountText: applyKey(d.amountText, key, currency) }))} />
      <View style={styles.footer}>
        <Button label="Save expense" feedback="success" onPress={onSave} disabled={!check.canSave} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  group: { ...type['body-sm'], fontWeight: '600', color: colors['text-muted'], textAlign: 'center' },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space['space-3'] },
  code: {
    ...type.label,
    color: colors.text,
    paddingHorizontal: space['space-3'],
    paddingVertical: space['space-2'],
    borderRadius: radius['radius-pill'],
    backgroundColor: colors['surface-high'],
    overflow: 'hidden',
  },
  amount: { ...type['display-xl'], fontSize: 56, lineHeight: 64, color: colors.text, fontVariant: ['tabular-nums'] },
  muted: { color: colors['text-muted'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space['space-2'] },
  preview: { ...type['body-sm'], color: colors['text-muted'], fontVariant: ['tabular-nums'], textAlign: 'center' },
  footer: { paddingHorizontal: space['space-4'], paddingBottom: space['space-4'] },
});
