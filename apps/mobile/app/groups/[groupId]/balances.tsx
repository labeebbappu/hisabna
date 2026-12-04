import { debtLine, formatMoney, type Group, groupNets, groupTransfers, personName } from '@hisabna/app-core';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useStore } from '@/store';
import { colors, radius, space, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

/** "Sara gets back QAR 96.67 in total" / "You owe QAR 43.34 in total" / "Omar is settled up" (copy.md, Balances card). */
function balanceLine(group: Group, id: string, net: bigint, me: string): string {
  const name = personName(group, id, me);
  const you = id === me;
  const amount = formatMoney(net, group.currency);
  if (net > 0n) return `${name} ${you ? 'get' : 'gets'} back ${amount} in total`;
  if (net < 0n) return `${name} ${you ? 'owe' : 'owes'} ${amount} in total`;
  return `${name} ${you ? 'are' : 'is'} settled up`;
}

export default function BalancesScreen() {
  const { groupId = '' } = useLocalSearchParams<{ groupId: string }>();
  const { state } = useStore();
  const group = state.groups.find((g) => g.id === groupId);
  const me = state.profile?.id ?? '';
  const back = () => (router.canGoBack() ? router.back() : router.replace(`/groups/${groupId}`));

  if (!group) {
    return (
      <Screen>
        <TopBar title="Balances" onBack={back} />
        <View style={styles.body}>
          <Banner tone="error" text="This group no longer exists." />
        </View>
      </Screen>
    );
  }

  const transfers = groupTransfers(state, group.id);
  const nets = groupNets(state, group.id);

  return (
    <Screen>
      <TopBar title="Balances" onBack={back} />
      <ScrollView contentContainerStyle={styles.body}>
        <View accessible accessibilityLabel="Simplify debts, Fewer payments, same totals, On" style={styles.card}>
          <View style={styles.grow}>
            <Text style={styles.title}>Simplify debts</Text>
            <Text style={styles.sub}>Fewer payments, same totals</Text>
          </View>
          <Text style={styles.on}>On</Text>
        </View>

        <Text accessibilityRole="header" style={styles.section}>
          Payments to settle
        </Text>
        {transfers.length === 0 ? <Text style={styles.sub}>Everyone is settled.</Text> : null}
        {transfers.map((t) => {
          const line = debtLine(t, group, me);
          const amount = formatMoney(t.amount, group.currency);
          const mine = t.from === me || t.to === me;
          return (
            <View key={`${t.from}-${t.to}`} accessibilityLabel={`${line}, ${amount}`} style={styles.card}>
              <View style={styles.grow}>
                <Text style={styles.title}>{line}</Text>
                <Text style={styles.amount}>{amount}</Text>
              </View>
              {mine ? (
                <Button
                  label="Settle up"
                  onPress={() =>
                    router.push({ pathname: '/groups/[groupId]/settle', params: { groupId: group.id, from: t.from, to: t.to } })
                  }
                />
              ) : null}
            </View>
          );
        })}

        <Text accessibilityRole="header" style={styles.section}>
          Each person's balance
        </Text>
        {[...nets].map(([id, net]) => (
          <View key={id} style={styles.card}>
            <Text style={[styles.title, styles.grow]}>{balanceLine(group, id, net, me)}</Text>
          </View>
        ))}

        <Text style={styles.caption}>Hisabna records payments. Money moves in your bank app or Fawran.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-3'] },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-3'],
    padding: space['space-4'],
    borderRadius: radius['radius-md'],
    backgroundColor: colors.surface,
  },
  grow: { flex: 1, gap: space['space-1'] },
  title: { ...type.body, fontWeight: '600', color: colors.text },
  sub: { ...type['body-sm'], color: colors['text-muted'] },
  amount: { ...type.body, color: colors.text, fontVariant: ['tabular-nums'] },
  on: { ...type.label, color: colors.text },
  section: { ...type.label, color: colors['text-muted'], marginTop: space['space-2'] },
  caption: { ...type.caption, color: colors['text-muted'], marginTop: space['space-2'] },
});
