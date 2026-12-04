import {
  AppError,
  checkDraft,
  type DraftCheck,
  type ExpenseDraft,
  formatMoney,
  getGroup,
  type Group,
  type Member,
  newDraft,
  personName,
} from '@hisabna/app-core';
import type { Allocation } from '@hisabna/ledger';
import type { CurrencyCode } from '@hisabna/money';
import { router } from 'expo-router';
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { today } from './env';
import { useStore } from './store';
import { colors, radius, space, TAP_MIN, type } from './theme';
import { Avatar } from './ui/Avatar';
import { Banner } from './ui/Banner';
import { Screen } from './ui/Screen';
import { TopBar } from './ui/TopBar';

export type Draft = {
  groupId: string;
  group: Group;
  me: string;
  draft: ExpenseDraft;
  setDraft(fn: (d: ExpenseDraft) => ExpenseDraft): void;
  /** Recomputed by app-core on every change. */
  check: DraftCheck;
};

const DraftContext = createContext<Draft | null>(null);

function Ready({ groupId, group, me, children }: { groupId: string; group: Group; me: string; children: ReactNode }) {
  const [draft, setState] = useState<ExpenseDraft>(() => newDraft(group, me, today()));
  const setDraft = useCallback((fn: (d: ExpenseDraft) => ExpenseDraft) => setState(fn), []);
  const check = useMemo(() => checkDraft(draft, group, me), [draft, group, me]);
  const value = useMemo(() => ({ groupId, group, me, draft, setDraft, check }), [groupId, group, me, draft, setDraft, check]);
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

/** Holds one expense draft for the Add expense, Paid by and Split screens of a group. */
export function DraftProvider({ groupId, children }: { groupId: string; children: ReactNode }) {
  const { state } = useStore();
  const me = state.profile?.id ?? null;
  let group: Group | null = null;
  let problem: string | null = null;
  try {
    group = getGroup(state, groupId);
  } catch (e) {
    if (!(e instanceof AppError)) throw e;
    problem = e.message;
  }
  if (me === null) problem = 'Set up your profile first.';
  if (group === null || me === null) {
    return (
      <Screen>
        <TopBar title="Add expense" onClose={() => router.dismissTo('/')} />
        <View style={styles.body}>
          <Banner tone="error" text={problem ?? 'This group no longer exists.'} />
        </View>
      </Screen>
    );
  }
  return (
    <Ready groupId={groupId} group={group} me={me}>
      {children}
    </Ready>
  );
}

export function useDraft(): Draft {
  const draft = useContext(DraftContext);
  if (!draft) throw new Error('useDraft must be used inside <DraftProvider>.');
  return draft;
}

/** Members in join order, the order app-core splits in. */
export function membersInOrder(group: Group): Member[] {
  return [...group.members].sort((a, b) => a.joinedAt - b.joinedAt);
}

/** "33.34": formatMoney without the currency code, for lines that already name it. */
export function bareAmount(minor: bigint, currency: CurrencyCode): string {
  return formatMoney(minor, currency).slice(currency.length + 1);
}

/** "Sara 33.33 · Omar 33.33 · You 33.34": others first, you last, nobody at zero. */
export function previewLine(group: Group, me: string, preview: Allocation[]): string {
  const shown = preview.filter((a) => a.owed > 0n);
  const ordered = [...shown.filter((a) => a.personId !== me), ...shown.filter((a) => a.personId === me)];
  return ordered.map((a) => `${personName(group, a.personId, me)} ${bareAmount(a.owed, group.currency)}`).join(' · ');
}

/** A member row that toggles: a checkbox (several may be chosen) or a radio (one only). */
export function PersonRow({
  name,
  role,
  checked,
  onPress,
  right,
}: {
  name: string;
  role: 'checkbox' | 'radio';
  checked: boolean;
  onPress: () => void;
  right?: ReactNode;
}) {
  const mark = role === 'radio' ? (checked ? '◉' : '○') : checked ? '☑' : '☐';
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole={role}
        accessibilityLabel={name}
        accessibilityState={{ checked }}
        onPress={onPress}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
      >
        <Text style={[styles.mark, checked && styles.markOn]}>{mark}</Text>
        <Avatar name={name} />
        <Text style={[styles.name, !checked && styles.muted]}>{name}</Text>
      </Pressable>
      {right}
    </View>
  );
}

/** A per-person amount: the currency code, then a decimal field. */
export function AmountInput({
  label,
  currency,
  value,
  onChangeText,
  editable = true,
}: {
  label: string;
  currency: CurrencyCode;
  value: string;
  onChangeText: (text: string) => void;
  editable?: boolean;
}) {
  return (
    <View style={styles.amount}>
      <Text style={[styles.code, !editable && styles.muted]}>{currency}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityState={{ disabled: !editable }}
        editable={editable}
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        placeholder="0.00"
        placeholderTextColor={colors['text-muted']}
        selectionColor={colors.accent}
        style={[styles.input, !editable && styles.muted]}
      />
    </View>
  );
}

/**
 * The live footer under Paid by and Split: when balanced, a tick, `okLabel` and the total;
 * otherwise app-core's "QAR 70.00 of QAR 100.00 — QAR 30.00 left".
 */
export function TotalFooter({
  error,
  footer,
  okLabel,
  total,
  currency,
}: {
  error: string | null;
  footer: string | null;
  okLabel: string;
  total: bigint | null;
  currency: CurrencyCode;
}) {
  if (error === null && total !== null) {
    return (
      <View style={styles.footer} accessible accessibilityLabel={`${okLabel}, ${formatMoney(total, currency)}`}>
        <Text style={styles.footerText}>✓</Text>
        <Text style={[styles.footerText, styles.grow]}>{okLabel}</Text>
        <Text style={styles.footerText}>{formatMoney(total, currency)}</Text>
      </View>
    );
  }
  if (footer === null) return null;
  return (
    <View style={styles.footer}>
      <Text accessibilityLiveRegion="polite" style={styles.footerText}>
        {footer}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'], minHeight: TAP_MIN + space['space-2'] },
  toggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space['space-3'], minHeight: TAP_MIN, borderRadius: radius['radius-sm'] },
  pressed: { backgroundColor: colors['surface-high'] },
  mark: { ...type.title, color: colors['text-muted'], minWidth: 24, textAlign: 'center' },
  markOn: { color: colors.accent },
  name: { ...type.body, color: colors.text },
  muted: { color: colors['text-muted'] },
  amount: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'] },
  code: { ...type['body-sm'], color: colors['text-muted'] },
  input: {
    ...type.body,
    minWidth: 96,
    minHeight: TAP_MIN,
    paddingHorizontal: space['space-3'],
    borderRadius: radius['radius-sm'],
    borderWidth: 1,
    borderColor: colors['line-strong'],
    backgroundColor: colors.surface,
    color: colors.text,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-2'],
    padding: space['space-4'],
    borderRadius: radius['radius-sm'],
    backgroundColor: colors.surface,
  },
  footerText: { ...type.body, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  grow: { flex: 1 },
});
