import { AppError, applyKey, parseAmountField, payerChoice, personName, toMultiplePayers } from '@hisabna/app-core';
import { router } from 'expo-router';
import { type ReactNode, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { membersInOrder, previewLine, useDraft } from './draft';
import { haptic } from './haptics';
import { FadeIn, Pop } from './motion';
import { colors, radius, space, type } from './theme';
import { AmountCursor } from './ui/AmountCursor';
import { Banner } from './ui/Banner';
import { Button } from './ui/Button';
import { ChoiceSheet } from './ui/ChoiceSheet';
import { Chip } from './ui/Chip';
import { NumberPad } from './ui/NumberPad';
import { Screen } from './ui/Screen';
import { TextField } from './ui/TextField';
import { TopBar } from './ui/TopBar';

/**
 * The expense form shared by Add expense and Edit expense: amount pad, description, the You / Other / Multiple payer buttons and the everyone split line.
 * `onSave` writes the draft; an AppError it throws is shown and the button can be pressed again.
 * After a successful save it plays the success haptic, then calls `onSaved` (which navigates).
 */
export function ExpenseForm({
  title,
  saveLabel,
  canSave,
  onSave,
  onSaved,
  onClose,
  extra,
}: {
  title: string;
  saveLabel: string;
  canSave: boolean;
  onSave: () => void;
  onSaved: () => void;
  onClose: () => void;
  extra?: ReactNode;
}) {
  const { groupId, group, me, draft, setDraft, check } = useDraft();
  const [saveError, setSaveError] = useState<string | null>(null);
  // A guard so a double tap saves once.
  const submitted = useRef(false);
  const currency = group.currency;

  const paidBy = draft.paidBy;
  const [pickingOther, setPickingOther] = useState(false);
  const others = membersInOrder(group).filter((m) => m.id !== me);
  // In multiple mode, a ticked payer with a blank or zero amount has paid nothing, so is not counted.
  const realPayers =
    paidBy.mode === 'one'
      ? [paidBy.personId]
      : Object.entries(paidBy.amounts)
          .filter(([, text]) => {
            const parsed = parseAmountField(text, currency);
            return parsed.ok && parsed.minor > 0n;
          })
          .map(([id]) => id);
  // Several ticked but one real payer who covers the whole bill reads as that one person, however the page was left.
  const [solePayer] = realPayers;
  const shownPayer =
    paidBy.mode === 'one'
      ? paidBy.personId
      : realPayers.length === 1 && check.payers.error === null && check.total !== null
        ? solePayer
        : undefined;
  const choice = shownPayer === undefined ? 'multiple' : payerChoice({ mode: 'one', personId: shownPayer }, me);
  const otherLabel = choice === 'other' && shownPayer !== undefined ? personName(group, shownPayer, me) : 'Other';
  const multipleLabel = choice === 'multiple' && realPayers.length >= 2 ? `${realPayers.length} people` : 'Multiple';
  const everyone = group.members.length;
  const splitLine = `Split equally between everyone · ${everyone} ${everyone === 1 ? 'person' : 'people'}`;

  const errors = [check.amountError, check.payers.error, check.split.error, check.involvementError].filter(
    (e, i, all): e is string => e !== null && all.indexOf(e) === i,
  );

  const save = () => {
    if (submitted.current) return;
    submitted.current = true;
    try {
      onSave();
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      submitted.current = false;
      setSaveError(e.message);
      return;
    }
    haptic.success();
    onSaved();
  };

  const amountShown = draft.amountText === '' ? '0' : draft.amountText;

  return (
    <Screen>
      <TopBar title={title} onClose={onClose} />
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
          <AmountCursor height={64} />
        </View>
        <TextField
          label="Description"
          value={draft.description}
          onChangeText={(description) => setDraft((d) => ({ ...d, description }))}
          error={draft.description.length > 0 ? check.descriptionError : null}
        />
        <Text style={styles.label}>Paid by</Text>
        <View style={styles.chips}>
          <Chip
            label="You"
            icon="user"
            selected={choice === 'you'}
            onPress={() => setDraft((d) => ({ ...d, paidBy: { mode: 'one', personId: me } }))}
          />
          <Chip
            label={otherLabel}
            icon="user"
            selected={choice === 'other'}
            disabled={others.length === 0}
            onPress={() => setPickingOther(true)}
          />
          <Chip
            label={multipleLabel}
            icon="users"
            selected={choice === 'multiple'}
            disabled={others.length === 0}
            onPress={() => {
              setDraft(toMultiplePayers);
              router.push(`/groups/${groupId}/expense/paid-by`);
            }}
          />
        </View>
        <Text style={styles.split}>{splitLine}</Text>
        {check.split.preview ? (
          <FadeIn>
            <Text style={styles.preview}>{previewLine(group, me, check.split.preview)}</Text>
          </FadeIn>
        ) : null}
        {extra}
        {errors.map((e) => (
          <Banner key={e} tone="error" text={e} />
        ))}
        {saveError ? <Banner tone="error" text={saveError} /> : null}
      </ScrollView>
      <ChoiceSheet
        visible={pickingOther}
        title="Who paid?"
        options={others.map((m) => ({ key: m.id, label: m.name }))}
        onChoose={(personId) => {
          setPickingOther(false);
          setDraft((d) => ({ ...d, paidBy: { mode: 'one', personId } }));
        }}
        onCancel={() => setPickingOther(false)}
      />
      <NumberPad onKey={(key) => setDraft((d) => ({ ...d, amountText: applyKey(d.amountText, key, currency) }))} />
      <View style={styles.footer}>
        <Button label={saveLabel} onPress={save} disabled={!canSave} />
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
  label: { ...type.label, color: colors['text-muted'], marginBottom: -space['space-2'] },
  split: { ...type['body-sm'], fontWeight: '600', color: colors.text, textAlign: 'center' },
  preview: { ...type['body-sm'], color: colors['text-muted'], fontVariant: ['tabular-nums'], textAlign: 'center' },
  footer: { paddingHorizontal: space['space-4'], paddingBottom: space['space-4'] },
});
