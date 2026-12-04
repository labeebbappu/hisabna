import { debtLine, formatMoney, type GroupCard, type GroupType, homeSummary } from '@hisabna/app-core';
import type { CurrencyCode } from '@hisabna/money';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { haptic } from '@/haptics';
import { animateNextLayout, DURATION, FadeIn, PressScale, useReducedMotion } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Button } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { AmountStack, MoneyText } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { TopBar, TopBarButton } from '@/ui/TopBar';

const TYPE_LABEL: Record<GroupType, string> = { home: 'Home', trip: 'Trip', couple: 'Couple', other: 'Other' };
const DEBTS_SHOWN = 2;

function openNewGroup() {
  router.push('/groups/new');
}

/** "Good morning" until noon, "Good afternoon" until 5 pm, then "Good evening" (Home mockup). */
function greeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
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
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={`${group.name}, ${subtitle}, ${balance}`}
      onPress={() => {
        haptic.tap();
        router.push(`/groups/${group.id}`);
      }}
      style={(pressed) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardTop}>
        <Avatar name={group.name} />
        <View style={styles.cardTitle}>
          <Text style={styles.groupName} numberOfLines={1}>
            {group.name}
          </Text>
          <Text style={styles.muted} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        {net === 0n ? (
          <View style={styles.settled}>
            <Icon name="check-circle" size={16} color={colors['text-muted']} />
            <Text style={styles.muted}>Settled up</Text>
          </View>
        ) : (
          <AmountStack
            minor={net}
            currency={group.currency}
            tone={net < 0n ? 'owe' : 'owed'}
            words={net < 0n ? '↑ You owe' : '↓ You are owed'}
          />
        )}
      </View>
      {shown.length > 0 ? (
        <View style={styles.debts}>
          {shown.map((t) => (
            <View key={`${t.from}-${t.to}`} style={styles.debtRow}>
              <Text style={styles.debtText} numberOfLines={1}>
                {debtLine(t, group, me)}
              </Text>
              <Text style={styles.debtAmount}>{formatMoney(t.amount, group.currency)}</Text>
            </View>
          ))}
          {more > 0 ? <Text style={styles.muted}>{`+${more} more`}</Text> : null}
        </View>
      ) : null}
    </PressScale>
  );
}

/** The Overall card: one hero total per currency, in the colour of its direction. */
function Overall({ lines, totals }: { lines: string[]; totals: Map<CurrencyCode, bigint> }) {
  const nonZero = [...totals].filter(([, net]) => net !== 0n);
  return (
    <View style={styles.overall} accessible accessibilityRole="summary" accessibilityLabel={lines.join('. ')}>
      <Text style={styles.overallLabel}>Overall</Text>
      {nonZero.length === 0 ? (
        <Text style={styles.overallSettled}>{lines[0]}</Text>
      ) : (
        nonZero.map(([code, net]) => (
          <View key={code} style={styles.overallItem}>
            <Text style={[styles.overallWords, net < 0n ? styles.owe : styles.owed]}>
              {net < 0n ? 'Overall, you owe' : 'Overall, you are owed'}
            </Text>
            <MoneyText minor={net} currency={code} tone={net < 0n ? 'owe' : 'owed'} size="hero" />
          </View>
        ))
      )}
    </View>
  );
}

/** "Settled groups (N)" with a chevron that turns when the list opens. */
function SettledToggle({ count, open, onPress }: { count: number; open: boolean; onPress: () => void }) {
  const reduced = useReducedMotion();
  const turn = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    const to = open ? 1 : 0;
    if (reduced) turn.setValue(to);
    else Animated.timing(turn, { toValue: to, duration: DURATION.base, useNativeDriver: true }).start();
  }, [open, reduced, turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });
  const label = `Settled groups (${count})`;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      style={(pressed) => [styles.section, pressed && styles.cardPressed]}
    >
      <Text style={styles.sectionText}>Settled groups</Text>
      <Text style={styles.badge}>{count}</Text>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Icon name="chevron-right" size={22} color={colors['text-muted']} />
      </Animated.View>
    </PressScale>
  );
}

function EmptyHome() {
  const icon: IconName = 'users';
  return (
    <FadeIn style={styles.empty}>
      <View style={styles.mark}>
        <Icon name={icon} size={40} color={colors.accent} />
      </View>
      <Text accessibilityRole="header" style={styles.emptyHeading}>
        No groups yet
      </Text>
      <Text style={styles.emptyBody}>
        Create a group for your flat, a trip or a couple, then add your first expense. It takes about 10 seconds.
      </Text>
      <Button label="Create a group" icon="plus" onPress={openNewGroup} />
    </FadeIn>
  );
}

export default function HomeScreen() {
  const { state } = useStore();
  const [showSettled, setShowSettled] = useState(false);
  const me = state.profile?.id ?? '';
  const summary = homeSummary(state);
  const totals = new Map<CurrencyCode, bigint>();
  for (const card of [...summary.active, ...summary.settled]) {
    totals.set(card.group.currency, (totals.get(card.group.currency) ?? 0n) + card.net);
  }

  return (
    <Screen>
      <TopBar
        above={greeting(new Date().getHours())}
        title="Your groups"
        right={<TopBarButton icon="plus" label="Create group" onPress={openNewGroup} />}
      />
      {state.groups.length === 0 ? (
        <EmptyHome />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          <FadeIn>
            <Overall lines={summary.overall} totals={totals} />
          </FadeIn>
          {summary.active.map((card, i) => (
            <FadeIn key={card.group.id} index={i + 1}>
              <Card card={card} me={me} />
            </FadeIn>
          ))}
          {summary.settled.length > 0 ? (
            <>
              <SettledToggle
                count={summary.settled.length}
                open={showSettled}
                onPress={() => {
                  haptic.select();
                  animateNextLayout();
                  setShowSettled((v) => !v);
                }}
              />
              {showSettled
                ? summary.settled.map((card, i) => (
                    <FadeIn key={card.group.id} index={i}>
                      <Card card={card} me={me} />
                    </FadeIn>
                  ))
                : null}
            </>
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: space['space-4'], gap: space['space-3'] },
  overall: { padding: space['space-6'], borderRadius: radius['radius-lg'], backgroundColor: colors.surface, gap: space['space-2'] },
  overallLabel: { ...type['body-sm'], fontWeight: '600', color: colors['text-muted'] },
  overallItem: { gap: space['space-1'] },
  overallWords: { ...type.title, fontWeight: '700' },
  overallSettled: { ...type.title, fontWeight: '700', color: colors.text },
  owe: { color: colors.owe },
  owed: { color: colors.owed },
  card: {
    minHeight: TAP_MIN,
    padding: space['space-4'],
    borderRadius: radius['radius-lg'],
    backgroundColor: colors.surface,
    gap: space['space-3'],
  },
  cardPressed: { backgroundColor: colors['surface-high'] },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  cardTitle: { flex: 1, gap: space['space-1'] },
  groupName: { ...type.body, fontWeight: '700', color: colors.text },
  muted: { ...type['body-sm'], color: colors['text-muted'] },
  settled: { flexDirection: 'row', alignItems: 'center', gap: space['space-1'] },
  debts: { gap: space['space-1'] },
  debtRow: { flexDirection: 'row', justifyContent: 'space-between', gap: space['space-2'] },
  debtText: { ...type['body-sm'], color: colors['text-muted'], flex: 1 },
  debtAmount: { ...type['body-sm'], fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  section: {
    minHeight: TAP_MIN + space['space-4'],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-3'],
    paddingHorizontal: space['space-4'],
    borderRadius: radius['radius-lg'],
    backgroundColor: colors.surface,
  },
  sectionText: { ...type.body, fontWeight: '700', color: colors.text, flex: 1 },
  badge: {
    ...type.label,
    color: colors.text,
    minWidth: 28,
    textAlign: 'center',
    paddingVertical: space['space-1'],
    paddingHorizontal: space['space-2'],
    borderRadius: radius['radius-pill'],
    backgroundColor: colors['surface-high'],
    overflow: 'hidden',
  },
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
  emptyHeading: { ...type.title, fontWeight: '700', color: colors.text, textAlign: 'center' },
  emptyBody: { ...type.body, color: colors['text-muted'], textAlign: 'center' },
});
