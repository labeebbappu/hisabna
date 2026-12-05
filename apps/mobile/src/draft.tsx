import {
  AppError,
  checkDraft,
  type DraftCheck,
  entryDraft,
  everyoneSplit,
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
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TextInput, View } from 'react-native';
import { today } from './env';
import { haptic } from './haptics';
import { PressScale, useReducedMotion } from './motion';
import { useStore } from './store';
import { colors, radius, space, TAP_MIN, type } from './theme';
import { Avatar } from './ui/Avatar';
import { Icon } from './ui/Icon';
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
  /** Set when the draft edits a saved expense rather than adding one. */
  editing: { entryId: string } | null;
};

const DraftContext = createContext<Draft | null>(null);

function Ready({
  groupId,
  group,
  me,
  initial,
  editing,
  children,
}: {
  groupId: string;
  group: Group;
  me: string;
  initial: ExpenseDraft;
  editing: { entryId: string } | null;
  children: ReactNode;
}) {
  const [draft, setState] = useState<ExpenseDraft>(initial);
  const setDraft = useCallback((fn: (d: ExpenseDraft) => ExpenseDraft) => setState(fn), []);
  const check = useMemo(() => checkDraft(draft, group, me), [draft, group, me]);
  const value = useMemo(
    () => ({ groupId, group, me, draft, setDraft, check, editing }),
    [groupId, group, me, draft, setDraft, check, editing],
  );
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

/**
 * Holds one expense draft for the Add expense (or Edit expense) and Paid by screens of a group.
 * With `entryId`, the draft starts as that saved expense, read once when the flow opens.
 */
export function DraftProvider({ groupId, entryId, children }: { groupId: string; entryId?: string; children: ReactNode }) {
  const { state } = useStore();
  const me = state.profile?.id ?? null;
  // Read the starting draft once: later store changes (this flow's own save) must not reset it.
  const [start] = useState<{ draft: ExpenseDraft | null; problem: string | null }>(() => {
    if (entryId === undefined || me === null) return { draft: null, problem: null };
    if (!state.entries.some((e) => e.id === entryId && e.groupId === groupId)) {
      return { draft: null, problem: 'This entry no longer exists.' };
    }
    try {
      return { draft: entryDraft(state, entryId), problem: null };
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      return { draft: null, problem: e.message };
    }
  });
  const editing = useMemo(() => (entryId === undefined ? null : { entryId }), [entryId]);
  let group: Group | null = null;
  let problem: string | null = start.problem;
  try {
    group = getGroup(state, groupId);
  } catch (e) {
    if (!(e instanceof AppError)) throw e;
    problem = e.message;
  }
  if (me === null) problem = 'Set up your profile first.';
  if (group === null || me === null || problem !== null) {
    return (
      <Screen>
        <TopBar title={entryId === undefined ? 'Add expense' : 'Edit expense'} onClose={() => router.dismissTo(group ? `/groups/${groupId}` : '/')} />
        <View style={styles.body}>
          <Banner tone="error" text={problem ?? 'This group no longer exists.'} />
        </View>
      </Screen>
    );
  }
  return (
    <Ready
      groupId={groupId}
      group={group}
      me={me}
      // Every expense is split equally between everyone in the group, edits included.
      initial={everyoneSplit(start.draft ?? newDraft(group, me, today()), group)}
      editing={editing}
    >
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

/** A member's avatar, the same on every screen: their real initial, and accent for the user. */
export function PersonAvatar({ group, id }: { group: Group; id: string }) {
  const { state } = useStore();
  const me = state.profile?.id ?? '';
  const member = group.members.find((m) => m.id === id);
  const name = id === me ? (state.profile?.name ?? 'You') : (member?.name ?? '?');
  return <Avatar name={name} me={id === me} />;
}

/** A drawn radio or checkbox whose mark springs in when it turns on. */
function Mark({ role, checked }: { role: 'checkbox' | 'radio'; checked: boolean }) {
  const reduced = useReducedMotion();
  const on = useRef(new Animated.Value(checked ? 1 : 0)).current;
  useEffect(() => {
    const to = checked ? 1 : 0;
    if (reduced) on.setValue(to);
    else Animated.spring(on, { toValue: to, useNativeDriver: true, speed: 30, bounciness: 10 }).start();
  }, [checked, reduced, on]);
  const radio = role === 'radio';
  return (
    <View style={[styles.mark, radio ? styles.markRadio : styles.markBox, checked && styles.markOn]}>
      <Animated.View style={{ opacity: on, transform: [{ scale: on }] }}>
        {radio ? <View style={styles.dot} /> : <Icon name="check" size={16} color={colors['on-accent']} />}
      </Animated.View>
    </View>
  );
}

export function PersonRow({
  group,
  id,
  name,
  role,
  checked,
  onPress,
  right,
}: {
  group: Group;
  id: string;
  name: string;
  role: 'checkbox' | 'radio';
  checked: boolean;
  onPress: () => void;
  right?: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <PressScale
        accessibilityRole={role}
        accessibilityLabel={name}
        accessibilityState={{ checked }}
        scaleTo={0.98}
        onPress={() => {
          haptic.select();
          onPress();
        }}
        containerStyle={styles.grow}
        style={(pressed) => [styles.toggle, pressed && styles.pressed]}
      >
        <Mark role={role} checked={checked} />
        <PersonAvatar group={group} id={id} />
        <Text style={[styles.name, !checked && styles.muted]} numberOfLines={1}>
          {name}
        </Text>
      </PressScale>
      {right}
    </View>
  );
}

/** A per-person amount: one rounded field with the currency code inside it, then the decimal value. */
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
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.amount, focused && styles.amountFocused, !editable && styles.amountOff]}>
      <Text style={[styles.code, !editable && styles.muted]}>{currency}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityState={{ disabled: !editable }}
        editable={editable}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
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
 * The live footer under Paid by and Split: when balanced, a check, `okLabel` and the total;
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
        <Icon name="check-circle" size={20} color={colors.owed} />
        <Text style={[styles.footerText, styles.grow]}>{okLabel}</Text>
        <Text style={styles.footerText}>{formatMoney(total, currency)}</Text>
      </View>
    );
  }
  if (footer === null) return null;
  return (
    <View style={styles.footer}>
      <Icon name="pie-chart" size={20} color={colors['text-muted']} />
      <Text accessibilityLiveRegion="polite" style={[styles.footerText, styles.grow]}>
        {footer}
      </Text>
    </View>
  );
}

const MARK = 24;

const styles = StyleSheet.create({
  body: { padding: space['space-4'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'], minHeight: TAP_MIN + space['space-3'] },
  grow: { flex: 1 },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-3'],
    minHeight: TAP_MIN + space['space-1'],
    paddingHorizontal: space['space-2'],
    borderRadius: radius['radius-md'],
  },
  pressed: { backgroundColor: colors['surface-high'] },
  mark: {
    width: MARK,
    height: MARK,
    borderWidth: 2,
    borderColor: colors['line-strong'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  markRadio: { borderRadius: MARK / 2 },
  markBox: { borderRadius: radius['radius-sm'] - 2 },
  markOn: { borderColor: colors.accent, backgroundColor: colors.accent },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors['on-accent'] },
  name: { ...type.body, fontWeight: '600', color: colors.text, flexShrink: 1 },
  muted: { color: colors['text-muted'] },
  amount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-2'],
    minHeight: TAP_MIN + space['space-1'],
    paddingLeft: space['space-3'],
    borderRadius: radius['radius-pill'],
    borderWidth: 1,
    borderColor: colors['line-strong'],
    backgroundColor: colors.surface,
  },
  amountFocused: { borderColor: colors.accent },
  amountOff: { borderColor: colors.line },
  code: { ...type.label, color: colors['text-muted'] },
  input: {
    ...type.body,
    fontWeight: '600',
    minWidth: 88,
    minHeight: TAP_MIN,
    paddingRight: space['space-4'],
    color: colors.text,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-3'],
    padding: space['space-4'],
    borderRadius: radius['radius-md'],
    backgroundColor: colors.surface,
  },
  footerText: { ...type.body, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
});
