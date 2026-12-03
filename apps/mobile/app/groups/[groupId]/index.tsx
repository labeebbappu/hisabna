import { type Entry, entryLine, type EntryLine, formatMoney, type Group, myStatus, personName } from '@hisabna/app-core';
import type { Transfer } from '@hisabna/ledger';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { today } from '@/env';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { MoneyText } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

const EFFECT_WORDS: Record<EntryLine['effect'], string> = {
  lent: '↓ You lent',
  borrowed: '↑ You borrowed',
  'not-involved': 'Not involved',
  payment: 'Payment',
};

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

function EntryRow({ entry, group, me }: { entry: Entry; group: Group; me: string }) {
  const line = entryLine(entry, group, me);
  const showAmount = line.effect === 'lent' || line.effect === 'borrowed';
  const effect = EFFECT_WORDS[line.effect];
  const effectText = showAmount ? `${effect} ${formatMoney(line.amount, group.currency)}` : effect;
  return (
    <View accessible accessibilityLabel={`${line.title}, ${line.subtitle}, ${effectText}`} style={styles.row}>
      <View style={styles.rowMain}>
        <Text style={[styles.rowTitle, line.effect === 'not-involved' && styles.muted]}>{line.title}</Text>
        <Text style={styles.rowSub}>{line.subtitle}</Text>
      </View>
      <View style={styles.rowEnd}>
        {showAmount ? <MoneyText minor={line.amount} currency={group.currency} /> : null}
        <Text style={[styles.rowEffect, line.effect === 'borrowed' && styles.owe, line.effect === 'lent' && styles.owed]}>
          {effect}
        </Text>
      </View>
    </View>
  );
}

export default function GroupScreen() {
  const { groupId = '' } = useLocalSearchParams<{ groupId: string }>();
  const { state } = useStore();
  const group = state.groups.find((g) => g.id === groupId);
  const me = state.profile?.id ?? '';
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

  const { net, debts } = myStatus(state, group.id);
  const entries = state.entries.filter((e) => e.groupId === group.id);
  const onlyMe = group.members.length < 2;
  const t = today();
  const yesterday = dayBefore(t);
  const dayLabel = (date: string) => (date === t ? 'Today' : date === yesterday ? 'Yesterday' : date);
  const firstDebt = debts[0];
  const path = `/groups/${group.id}`;
  const status = firstDebt ? debtWords(firstDebt, group, me) : net === 0n ? 'You are all settled up' : null;

  return (
    <Screen>
      <TopBar title={group.name} onBack={back} />
      <ScrollView contentContainerStyle={styles.body}>
        {entries.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.label}>Your balance</Text>
            <MoneyText minor={net} currency={group.currency} />
            {status ? (
              <Text style={[styles.status, firstDebt?.from === me && styles.owe, firstDebt?.to === me && styles.owed]}>
                {status}
              </Text>
            ) : null}
            {debts.length > 0 ? <Button label="Settle up" onPress={() => router.push(`${path}/balances`)} /> : null}
          </View>
        ) : null}

        <View style={styles.chips}>
          <Chip label="Expenses" selected onPress={() => {}} />
          <Chip label="Balances" selected={false} onPress={() => router.push(`${path}/balances`)} />
          <Chip label="Members" selected={false} onPress={() => router.push(`${path}/members`)} />
        </View>

        {onlyMe ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>You're the only one here. Add members or share the link.</Text>
            <Chip label="Add members" selected={false} onPress={() => router.push(`${path}/members`)} />
          </View>
        ) : entries.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No expenses yet. Add the first one.</Text>
          </View>
        ) : (
          byDay(entries).map((day) => (
            <View key={day.date} style={styles.day}>
              <Text accessibilityRole="header" style={styles.label}>
                {dayLabel(day.date)}
              </Text>
              {day.entries.map((e) => (
                <EntryRow key={e.id} entry={e} group={group} me={me} />
              ))}
            </View>
          ))
        )}
      </ScrollView>
      {onlyMe ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add expense"
          onPress={() => router.push(`${path}/expense/new`)}
          style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
        >
          <Text style={styles.fabText}>+ Add expense</Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'], paddingBottom: TAP_MIN * 3 },
  card: { padding: space['space-4'], gap: space['space-2'], borderRadius: radius['radius-md'], backgroundColor: colors.surface },
  label: { ...type.label, color: colors['text-muted'] },
  status: { ...type.body, color: colors['text-muted'] },
  owe: { color: colors.owe },
  owed: { color: colors.owed },
  muted: { color: colors['text-muted'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space['space-2'] },
  empty: { gap: space['space-3'], alignItems: 'flex-start' },
  emptyText: { ...type.body, color: colors['text-muted'] },
  day: { gap: space['space-2'] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-3'],
    padding: space['space-3'],
    borderRadius: radius['radius-sm'],
    backgroundColor: colors.surface,
  },
  rowMain: { flex: 1, gap: space['space-1'] },
  rowTitle: { ...type.body, fontWeight: '600', color: colors.text },
  rowSub: { ...type['body-sm'], color: colors['text-muted'] },
  rowEnd: { alignItems: 'flex-end', gap: space['space-1'] },
  rowEffect: { ...type['body-sm'], color: colors['text-muted'] },
  fab: {
    position: 'absolute',
    right: space['space-4'],
    bottom: space['space-6'],
    minHeight: TAP_MIN + space['space-1'],
    paddingHorizontal: space['space-6'],
    borderRadius: radius['radius-pill'],
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  fabText: { ...type.body, fontWeight: '600', color: colors['on-accent'] },
});
