import { type Entry, entryLine, type EntryLine, formatMoney, type Group, myStatus, personName } from '@hisabna/app-core';
import type { Transfer } from '@hisabna/ledger';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { today } from '@/env';
import { haptic } from '@/haptics';
import { FadeIn, Pop, PressScale } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Icon } from '@/ui/Icon';
import { type Direction, MoneyText } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
import { SettledMark } from '@/ui/SettledMark';
import { TopBar } from '@/ui/TopBar';

const EFFECT_WORDS: Record<EntryLine['effect'], string> = {
  lent: '↓ You lent',
  borrowed: '↑ You borrowed',
  'not-involved': 'Not involved',
  payment: 'Payment',
};

const AVATARS_SHOWN = 4;

/** The day before `date` (YYYY-MM-DD), for the "Yesterday" heading. */
function dayBefore(date: string): string {
  const [y = 0, m = 1, d = 1] = date.split('-').map(Number);
  const prev = new Date(y, m - 1, d - 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${prev.getFullYear()}-${pad(prev.getMonth() + 1)}-${pad(prev.getDate())}`;
}

/** Entries newest first, grouped by their date. */
function byDay(entries: Entry[]): { date: string; entries: Entry[] }[] {
  const sorted = [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
  const days: { date: string; entries: Entry[] }[] = [];
  for (const e of sorted) {
    const last = days[days.length - 1];
    if (last && last.date === e.date) last.entries.push(e);
    else days.push({ date: e.date, entries: [e] });
  }
  return days;
}

/** "↑ You owe Sara" or "↓ Sara owes you", from my first simplified debt. */
function debtWords(debt: Transfer, group: Group, me: string): string {
  if (debt.from === me) return `↑ You owe ${personName(group, debt.to, me)}`;
  return `↓ ${personName(group, debt.from, me)} owes you`;
}

function toneOf(net: bigint): Direction | undefined {
  if (net < 0n) return 'owe';
  if (net > 0n) return 'owed';
  return undefined;
}

function AvatarStack({ group, me, myName }: { group: Group; me: string; myName: string }) {
  const members = [...group.members].sort((a, b) => a.joinedAt - b.joinedAt);
  const shown = members.slice(0, AVATARS_SHOWN);
  const more = members.length - shown.length;
  return (
    <View style={styles.stack} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {shown.map((m, i) => (
        <View key={m.id} style={i > 0 && styles.stacked}>
          <Avatar name={m.id === me ? myName : m.name} me={m.id === me} size="sm" ring />
        </View>
      ))}
      {more > 0 ? <Text style={styles.stackMore}>{`+${more}`}</Text> : null}
    </View>
  );
}

function EntryRow({ entry, group, me, last }: { entry: Entry; group: Group; me: string; last: boolean }) {
  const line = entryLine(entry, group, me);
  const showAmount = line.effect === 'lent' || line.effect === 'borrowed';
  const effect = EFFECT_WORDS[line.effect];
  const tone: Direction | undefined = line.effect === 'borrowed' ? 'owe' : line.effect === 'lent' ? 'owed' : undefined;
  const effectText = showAmount ? `${effect} ${formatMoney(line.amount, group.currency)}` : effect;
  const isPayment = line.effect === 'payment';
  return (
    <View accessible accessibilityLabel={`${line.title}, ${line.subtitle}, ${effectText}`} style={[styles.row, !last && styles.divider]}>
      <View style={[styles.rowIcon, isPayment && styles.rowIconPayment]}>
        <Icon name={isPayment ? 'check' : 'file-text'} size={20} color={isPayment ? colors.owed : colors.text} />
      </View>
      <View style={styles.rowMain}>
        <Text style={[styles.rowTitle, line.effect === 'not-involved' && styles.muted]} numberOfLines={1}>
          {line.title}
        </Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {line.subtitle}
        </Text>
      </View>
      <View style={styles.rowEnd}>
        {showAmount ? <MoneyText minor={line.amount} currency={group.currency} tone={tone} /> : null}
        <Text style={[styles.rowEffect, tone === 'owe' && styles.owe, tone === 'owed' && styles.owed]}>{effect}</Text>
      </View>
    </View>
  );
}

/** True once, on the render where my balance in the group goes from owing or owed to zero. */
function useJustSettled(net: bigint, hasEntries: boolean): boolean {
  const prev = useRef<bigint | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    if (hasEntries && net === 0n && prev.current !== null && prev.current !== 0n) setCelebrate(true);
    if (net !== 0n) setCelebrate(false);
    prev.current = net;
  }, [net, hasEntries]);
  return celebrate;
}

export default function GroupScreen() {
  const { groupId = '' } = useLocalSearchParams<{ groupId: string }>();
  const { state } = useStore();
  const group = state.groups.find((g) => g.id === groupId);
  const me = state.profile?.id ?? '';
  const status = group ? myStatus(state, group.id) : { net: 0n, debts: [] as Transfer[] };
  const entries = group ? state.entries.filter((e) => e.groupId === group.id) : [];
  const celebrate = useJustSettled(status.net, entries.length > 0);
  const back = () => router.dismissTo('/');

  if (!group) {
    return (
      <Screen>
        <TopBar title="Group" onBack={back} />
        <View style={styles.body}>
          <Banner tone="error" text="This group no longer exists." />
        </View>
      </Screen>
    );
  }

  const { net, debts } = status;
  const onlyMe = group.members.length < 2;
  const t = today();
  const yesterday = dayBefore(t);
  const dayLabel = (date: string) => (date === t ? 'Today' : date === yesterday ? 'Yesterday' : date);
  const firstDebt = debts[0];
  const path = `/groups/${group.id}`;
  const statusText = firstDebt ? debtWords(firstDebt, group, me) : net === 0n ? 'You are all settled up' : null;
  const settled = net === 0n && debts.length === 0;

  return (
    <Screen>
      <TopBar title={group.name} onBack={back} />
      <ScrollView contentContainerStyle={styles.body}>
        {entries.length > 0 ? (
          <FadeIn style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.grow}>
                <Text style={styles.label}>Your balance</Text>
                <Pop value={net} style={styles.popStart}>
                  <MoneyText minor={net} currency={group.currency} tone={toneOf(net)} size="hero" />
                </Pop>
              </View>
              {settled ? <SettledMark celebrate={celebrate} /> : <AvatarStack group={group} me={me} myName={state.profile?.name ?? 'You'} />}
            </View>
            {statusText ? (
              <Text style={[styles.status, firstDebt?.from === me && styles.owe, firstDebt?.to === me && styles.owed]}>
                {statusText}
              </Text>
            ) : null}
            {debts.length > 0 ? <Button label="Settle up" onPress={() => router.push(`${path}/balances`)} /> : null}
          </FadeIn>
        ) : null}

        <View style={styles.chips}>
          <Chip label="Expenses" selected onPress={() => {}} />
          <Chip label="Balances" selected={false} onPress={() => router.push(`${path}/balances`)} />
          <Chip label="Members" selected={false} onPress={() => router.push(`${path}/members`)} />
        </View>

        {onlyMe ? (
          <View style={styles.empty}>
            <Icon name="user-plus" size={32} color={colors['text-muted']} />
            <Text style={styles.emptyText}>You're the only one here. Add members or share the link.</Text>
            <Chip label="Add members" icon="user-plus" selected={false} onPress={() => router.push(`${path}/members`)} />
          </View>
        ) : entries.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="file-text" size={32} color={colors['text-muted']} />
            <Text style={styles.emptyText}>No expenses yet. Add the first one.</Text>
          </View>
        ) : (
          byDay(entries).map((day) => (
            <View key={day.date} style={styles.day}>
              <SectionLabel text={dayLabel(day.date)} />
              {day.entries.map((e, i) => (
                <FadeIn key={e.id} index={i}>
                  <EntryRow entry={e} group={group} me={me} last={i === day.entries.length - 1} />
                </FadeIn>
              ))}
            </View>
          ))
        )}
      </ScrollView>
      {onlyMe ? null : (
        <PressScale
          accessibilityRole="button"
          accessibilityLabel="Add expense"
          scaleTo={0.94}
          onPress={() => {
            haptic.tap();
            router.push(`${path}/expense/new`);
          }}
          containerStyle={styles.fabBox}
          style={(pressed) => [styles.fab, pressed && styles.fabPressed]}
        >
          <Icon name="plus" size={22} color={colors['on-accent']} />
          <Text style={styles.fabText}>Add expense</Text>
        </PressScale>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'], paddingBottom: TAP_MIN * 3 },
  card: { padding: space['space-6'], gap: space['space-3'], borderRadius: radius['radius-lg'], backgroundColor: colors.surface },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  grow: { flex: 1, gap: space['space-1'] },
  popStart: { alignSelf: 'flex-start' },
  label: { ...type['body-sm'], fontWeight: '600', color: colors['text-muted'] },
  status: { ...type.body, fontWeight: '600', color: colors['text-muted'] },
  owe: { color: colors.owe },
  owed: { color: colors.owed },
  muted: { color: colors['text-muted'] },
  stack: { flexDirection: 'row', alignItems: 'center' },
  stacked: { marginLeft: -space['space-2'] },
  stackMore: { ...type.label, color: colors['text-muted'], marginLeft: space['space-1'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space['space-2'] },
  empty: { gap: space['space-3'], alignItems: 'center', paddingVertical: space['space-8'] },
  emptyText: { ...type.body, color: colors['text-muted'], textAlign: 'center' },
  day: { gap: space['space-1'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'], paddingVertical: space['space-3'] },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors['surface-high'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconPayment: { backgroundColor: colors.surface },
  rowMain: { flex: 1, gap: space['space-1'] },
  rowTitle: { ...type.body, fontWeight: '700', color: colors.text },
  rowSub: { ...type['body-sm'], color: colors['text-muted'] },
  rowEnd: { alignItems: 'flex-end', gap: space['space-1'] },
  rowEffect: { ...type['body-sm'], fontWeight: '600', color: colors['text-muted'] },
  fabBox: { position: 'absolute', right: space['space-4'], bottom: space['space-6'] },
  fab: {
    flexDirection: 'row',
    gap: space['space-2'],
    minHeight: TAP_MIN + space['space-3'],
    paddingHorizontal: space['space-6'],
    borderRadius: radius['radius-pill'],
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: { opacity: 0.9 },
  fabText: { ...type.body, fontWeight: '700', color: colors['on-accent'] },
});
