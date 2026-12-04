import { debtLine, formatMoney, type Group, groupNets, groupTransfers, personName, statementPeople } from '@hisabna/app-core';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PersonAvatar } from '@/draft';
import { FadeIn } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { AmountStack } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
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

/** The short words under a person's amount: the verb of balanceLine with an arrow. */
function balanceWords(net: bigint, you: boolean): string {
  if (net > 0n) return you ? '↓ Get back' : '↓ Gets back';
  return you ? '↑ Owe' : '↑ Owes';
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
        <FadeIn>
          <View accessible accessibilityLabel="Simplify debts, Fewer payments, same totals, On" style={styles.card}>
            <View style={styles.grow}>
              <Text style={styles.title}>Simplify debts</Text>
              <Text style={styles.sub}>Fewer payments, same totals</Text>
            </View>
            <Text style={styles.on}>On</Text>
          </View>
        </FadeIn>

        <SectionLabel text="Payments to settle" />
        {transfers.length === 0 ? (
          <View style={styles.allSettled}>
            <Icon name="check-circle" size={20} color={colors.owed} />
            <Text style={styles.sub}>Everyone is settled.</Text>
          </View>
        ) : null}
        {transfers.map((t, i) => {
          const line = debtLine(t, group, me);
          const amount = formatMoney(t.amount, group.currency);
          const mine = t.from === me || t.to === me;
          return (
            <FadeIn key={`${t.from}-${t.to}`} index={i + 1}>
              <View accessibilityLabel={`${line}, ${amount}`} style={[styles.card, styles.transfer]}>
                <View style={styles.transferTop}>
                  <PersonAvatar group={group} id={t.from} />
                  <Text style={[styles.title, styles.grow]}>{line}</Text>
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
            </FadeIn>
          );
        })}

        <SectionLabel text="Each person's balance" />
        <View>
          {[...nets].map(([id, net], i, all) => (
            <FadeIn key={id} index={i}>
              <View
                accessible
                accessibilityLabel={balanceLine(group, id, net, me)}
                style={[styles.person, i < all.length - 1 && styles.divider]}
              >
                <PersonAvatar group={group} id={id} />
                <Text style={[styles.title, styles.grow]} numberOfLines={1}>
                  {personName(group, id, me)}
                </Text>
                {net === 0n ? (
                  <Text style={styles.sub}>Settled up</Text>
                ) : (
                  <AmountStack
                    minor={net}
                    currency={group.currency}
                    tone={net < 0n ? 'owe' : 'owed'}
                    words={balanceWords(net, id === me)}
                  />
                )}
              </View>
            </FadeIn>
          ))}
        </View>

        {statementPeople(state, group.id).length > 0 ? (
          <Button
            label="Send statements"
            variant="secondary"
            icon="send"
            onPress={() => router.push(`/groups/${group.id}/statements`)}
          />
        ) : null}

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
    borderRadius: radius['radius-lg'],
    backgroundColor: colors.surface,
  },
  transfer: { flexDirection: 'column', alignItems: 'stretch', gap: space['space-4'] },
  transferTop: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  grow: { flex: 1, gap: space['space-1'] },
  title: { ...type.body, fontWeight: '700', color: colors.text },
  sub: { ...type['body-sm'], color: colors['text-muted'] },
  amount: { ...type.title, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  on: {
    ...type.label,
    color: colors['on-accent'],
    backgroundColor: colors.accent,
    borderRadius: radius['radius-pill'],
    paddingHorizontal: space['space-3'],
    paddingVertical: space['space-1'],
    overflow: 'hidden',
  },
  allSettled: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'] },
  person: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'], paddingVertical: space['space-3'] },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  caption: { ...type.caption, color: colors['text-muted'], marginTop: space['space-2'], textAlign: 'center' },
});
