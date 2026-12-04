import { debtLine, formatMoney, type GroupCard, type GroupType, homeSummary } from '@hisabna/app-core';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Button } from '@/ui/Button';
import { MoneyText } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

const TYPE_LABEL: Record<GroupType, string> = { home: 'Home', trip: 'Trip', couple: 'Couple', other: 'Other' };
const DEBTS_SHOWN = 2;

function openNewGroup() {
  router.push('/groups/new');
}

/** The top bar's create icon (TopBar's own icon button is not exported, so it is composed here). */
function CreateIcon() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Create group"
      onPress={openNewGroup}
      hitSlop={4}
      style={({ pressed }) => [styles.icon, pressed && styles.pressed]}
    >
      <Text style={styles.iconGlyph}>＋</Text>
    </Pressable>
  );
}

function membersLabel(count: number): string {
  return `${count} ${count === 1 ? 'member' : 'members'}`;
}

function Card({ card, me }: { card: GroupCard; me: string }) {
  const { group, net, debts } = card;
  const subtitle = `${TYPE_LABEL[group.type]} · ${membersLabel(group.members.length)}`;
  const shown = debts.slice(0, DEBTS_SHOWN);
  const more = debts.length - shown.length;
  const balance =
    net === 0n ? 'Settled up' : `${net < 0n ? 'You owe' : 'You are owed'} ${formatMoney(net, group.currency)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${group.name}, ${subtitle}, ${balance}`}
      onPress={() => router.push(`/groups/${group.id}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardTop}>
        <Avatar name={group.name} />
        <View style={styles.cardTitle}>
          <Text style={styles.groupName} numberOfLines={1}>
            {group.name}
          </Text>
          <Text style={styles.muted}>{subtitle}</Text>
        </View>
        {net === 0n ? (
          <Text style={styles.muted}>Settled up</Text>
        ) : (
          <MoneyText minor={net} currency={group.currency} direction={net < 0n ? 'owe' : 'owed'} />
        )}
      </View>
      {shown.length > 0 ? (
        <View style={styles.debts}>
          {shown.map((t) => (
            <View key={`${t.from}-${t.to}`} style={styles.debtRow}>
              <Text style={styles.debtText}>{debtLine(t, group, me)}</Text>
              <Text style={styles.debtAmount}>{formatMoney(t.amount, group.currency)}</Text>
            </View>
          ))}
          {more > 0 ? <Text style={styles.muted}>{`+${more} more`}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

function EmptyHome() {
  return (
    <View style={styles.empty}>
      <View style={styles.mark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.markGlyph}>＋</Text>
      </View>
      <Text accessibilityRole="header" style={styles.emptyHeading}>
        No groups yet
      </Text>
      <Text style={styles.emptyBody}>
        Create a group for your flat, a trip or a couple, then add your first expense. It takes about 10 seconds.
      </Text>
      <Button label="Create a group" onPress={openNewGroup} />
    </View>
  );
}

export default function HomeScreen() {
  const { state } = useStore();
  const [showSettled, setShowSettled] = useState(false);
  const me = state.profile?.id ?? '';
  const summary = homeSummary(state);
  const settledLabel = `Settled groups (${summary.settled.length})`;

  return (
    <Screen>
      <TopBar title="Your groups" right={<CreateIcon />} />
      {state.groups.length === 0 ? (
        <EmptyHome />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          <View style={styles.overall} accessibilityRole="summary">
            <Text style={styles.overallLabel}>Overall</Text>
            {summary.overall.map((line) => (
              <Text key={line} style={styles.overallLine}>
                {line}
              </Text>
            ))}
          </View>
          {summary.active.map((card) => (
            <Card key={card.group.id} card={card} me={me} />
          ))}
          {summary.settled.length > 0 ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={settledLabel}
                accessibilityState={{ expanded: showSettled }}
                onPress={() => setShowSettled((v) => !v)}
                style={({ pressed }) => [styles.section, pressed && styles.pressed]}
              >
                <Text style={styles.sectionText}>{settledLabel}</Text>
                <Text style={styles.sectionText}>{showSettled ? '▴' : '▾'}</Text>
              </Pressable>
              {showSettled ? summary.settled.map((card) => <Card key={card.group.id} card={card} me={me} />) : null}
            </>
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: { minWidth: TAP_MIN, minHeight: TAP_MIN, alignItems: 'center', justifyContent: 'center', borderRadius: TAP_MIN / 2 },
  iconGlyph: { ...type.title, color: colors.text },
  pressed: { opacity: 0.8 },
  list: { padding: space['space-4'], gap: space['space-3'] },
  overall: { padding: space['space-4'], borderRadius: radius['radius-md'], backgroundColor: colors.surface, gap: space['space-1'] },
  overallLabel: { ...type.label, color: colors['text-muted'] },
  overallLine: { ...type.body, fontWeight: '600', color: colors.text },
  card: {
    minHeight: TAP_MIN,
    padding: space['space-4'],
    borderRadius: radius['radius-md'],
    backgroundColor: colors.surface,
    gap: space['space-3'],
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  cardTitle: { flex: 1 },
  groupName: { ...type.body, fontWeight: '600', color: colors.text },
  muted: { ...type['body-sm'], color: colors['text-muted'] },
  debts: { gap: space['space-1'] },
  debtRow: { flexDirection: 'row', justifyContent: 'space-between', gap: space['space-2'] },
  debtText: { ...type['body-sm'], color: colors.text, flex: 1 },
  debtAmount: { ...type['body-sm'], color: colors.text, fontVariant: ['tabular-nums'] },
  section: {
    minHeight: TAP_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space['space-2'],
  },
  sectionText: { ...type.body, fontWeight: '600', color: colors['text-muted'] },
  empty: { flex: 1, padding: space['space-6'], gap: space['space-4'], justifyContent: 'center' },
  mark: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors['surface-high'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  markGlyph: { ...type['display-l'], color: colors.accent },
  emptyHeading: { ...type.title, color: colors.text, textAlign: 'center' },
  emptyBody: { ...type.body, color: colors['text-muted'], textAlign: 'center' },
});
