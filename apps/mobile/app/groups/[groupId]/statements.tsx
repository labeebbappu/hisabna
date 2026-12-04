import { formatPhone, personStatement, statementPeople } from '@hisabna/app-core';
import type { PersonId } from '@hisabna/ledger';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { haptic } from '@/haptics';
import { FadeIn } from '@/motion';
import { shareStatement } from '@/statement/share';
import { useStore } from '@/store';
import { colors, space, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { AmountStack } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { TopBar } from '@/ui/TopBar';

export default function StatementsScreen() {
  const { groupId = '' } = useLocalSearchParams<{ groupId: string }>();
  const { state } = useStore();
  const group = state.groups.find((g) => g.id === groupId);
  // The person whose PDF is being made. While set, every Send waits, so one share menu opens at a time.
  const [busy, setBusy] = useState<PersonId | null>(null);
  const busyRef = useRef(false);
  const [shared, setShared] = useState<ReadonlySet<PersonId>>(new Set());
  const [error, setError] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace(`/groups/${groupId}/balances`));

  if (!group) {
    return (
      <Screen>
        <TopBar title="Send statements" onBack={back} />
        <View style={styles.body}>
          <Banner tone="error" text="This group no longer exists." />
        </View>
      </Screen>
    );
  }

  const people = statementPeople(state, group.id);

  async function onSend(id: PersonId) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(id);
    setError(false);
    let result: 'shared' | 'failed' = 'failed';
    try {
      result = await shareStatement(personStatement(state, groupId, id));
    } catch {
      // Building the statement itself failed (the group changed under the screen): same message, Send stays usable.
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
    if (result === 'shared') {
      haptic.success();
      setShared((s) => new Set(s).add(id));
    } else {
      setError(true);
    }
  }

  return (
    <Screen>
      <TopBar title="Send statements" onBack={back} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.intro}>
          Each person gets their own PDF: what they owe or get back, and every expense they were part of. Pick them in
          WhatsApp after you tap Send.
        </Text>
        {error ? <Banner tone="error" text="Couldn't make the statement. Try again." /> : null}
        {people.length === 0 ? (
          <Text style={styles.empty}>Everyone is settled. There are no statements to send.</Text>
        ) : null}
        {people.map((p, i) => (
          <FadeIn key={p.id} index={i}>
            <View testID={`statement-${p.id}`} style={[styles.row, i < people.length - 1 && styles.divider]}>
              <Avatar name={p.name} />
              <View style={styles.who}>
                <Text style={styles.name} numberOfLines={1}>
                  {p.name}
                </Text>
                {p.phone ? <Text style={styles.phone}>{formatPhone(p.phone)}</Text> : null}
                {shared.has(p.id) ? (
                  <View style={styles.sharedRow}>
                    <Icon name="check" size={14} color={colors.owed} />
                    <Text style={styles.shared}>Shared</Text>
                  </View>
                ) : null}
              </View>
              <AmountStack
                minor={p.net}
                currency={group.currency}
                tone={p.net < 0n ? 'owe' : 'owed'}
                words={p.net < 0n ? '↑ Owes' : '↓ Gets back'}
              />
              <View style={styles.send}>
                <Button
                  label={busy === p.id ? 'Preparing…' : 'Send'}
                  variant="secondary"
                  disabled={busy !== null}
                  onPress={() => void onSend(p.id)}
                />
              </View>
            </View>
          </FadeIn>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-3'] },
  intro: { ...type['body-sm'], color: colors['text-muted'] },
  empty: { ...type.body, color: colors['text-muted'], textAlign: 'center', paddingVertical: space['space-8'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'], paddingVertical: space['space-3'] },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  who: { flex: 1, gap: space['space-1'] },
  name: { ...type.body, fontWeight: '700', color: colors.text },
  phone: { ...type['body-sm'], color: colors['text-muted'], fontVariant: ['tabular-nums'] },
  sharedRow: { flexDirection: 'row', alignItems: 'center', gap: space['space-1'] },
  shared: { ...type['body-sm'], fontWeight: '600', color: colors.owed },
  send: { minWidth: 96 },
});
