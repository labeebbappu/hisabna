import { AppError, deleteEntry, entryDetail, type EntryDetail, restoreEntry } from '@hisabna/app-core';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { now } from '@/env';
import { haptic } from '@/haptics';
import { FadeIn } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { MoneyText } from '@/ui/MoneyText';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
import { TopBar } from '@/ui/TopBar';
import { formatWhen } from '@/when';

const KEEP = 'Balances will update. You can restore it from Deleted in this group.';
const NO_MONEY = 'This only removes the record. It does not send or refund any money.';

export default function EntryDetailScreen() {
  const { groupId = '', entryId = '' } = useLocalSearchParams<{ groupId: string; entryId: string }>();
  const { state, update } = useStore();
  const group = state.groups.find((g) => g.id === groupId);
  const busy = useRef(false);
  const back = () => router.dismissTo(`/groups/${groupId}`);

  let detail: EntryDetail | null = null;
  let problem = 'This entry no longer exists.';
  try {
    // A link that pairs an entry with another group is stale or wrong: don't show it in that group.
    if (state.entries.some((e) => e.id === entryId && e.groupId === groupId)) detail = entryDetail(state, entryId);
  } catch (e) {
    if (!(e instanceof AppError)) throw e;
    problem = e.message;
  }

  if (!detail || !group) {
    return (
      <Screen>
        <TopBar title="Expense" onBack={back} />
        <View style={styles.body}>
          <Banner tone="error" text={problem} />
        </View>
      </Screen>
    );
  }

  const d = detail;
  const isPayment = d.kind === 'payment';
  const noun = isPayment ? 'payment' : 'expense';
  const timeZone = state.profile?.timeZone ?? 'UTC';

  const onDelete = () => {
    const title = isPayment ? 'Delete this payment?' : `Delete '${d.title}'?`;
    const body = isPayment ? `${KEEP} ${NO_MONEY}` : KEEP;
    Alert.alert(title, body, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (busy.current) return;
          busy.current = true;
          update((s) => deleteEntry(s, entryId, now()));
          haptic.success();
          router.dismissTo(`/groups/${groupId}?deleted=${encodeURIComponent(entryId)}`);
        },
      },
    ]);
  };

  const onRestore = () => {
    update((s) => restoreEntry(s, entryId, now()));
    haptic.success();
  };

  return (
    <Screen>
      <TopBar title={isPayment ? 'Payment' : 'Expense'} onBack={back} />
      <ScrollView contentContainerStyle={styles.body}>
        <FadeIn style={styles.card}>
          <View style={[styles.icon, isPayment && styles.iconPayment]}>
            <Icon name={isPayment ? 'check' : 'file-text'} size={24} color={isPayment ? colors.owed : colors.text} />
          </View>
          <Text style={styles.title}>{d.title}</Text>
          {isPayment ? null : <MoneyText minor={d.total} currency={group.currency} size="hero" />}
          <Text style={styles.muted}>{`${d.date} · ${group.name}`}</Text>
        </FadeIn>

        {d.deleted ? <Banner tone="info" text={`This ${noun} is deleted.`} /> : null}

        <View style={styles.section}>
          {d.splitLabel ? <SectionLabel text={d.splitLabel} /> : null}
          {d.lines.map((line) => (
            <Text key={line} style={styles.line}>
              {line}
            </Text>
          ))}
        </View>

        <View style={styles.actions}>
          {d.deleted ? (
            <Button label="Restore" icon="rotate-ccw" onPress={onRestore} />
          ) : (
            <>
              {d.canEdit ? (
                <View style={styles.grow}>
                  <Button label="Edit" icon="edit-2" variant="secondary" onPress={() => router.push(`/groups/${groupId}/expense/edit?entryId=${encodeURIComponent(entryId)}`)} />
                </View>
              ) : null}
              <View style={styles.grow}>
                <Button label="Delete" icon="trash-2" variant="outline" onPress={onDelete} />
              </View>
            </>
          )}
        </View>

        <View style={styles.section}>
          <SectionLabel text="History" />
          {d.history.map((h, i) => (
            <View key={`${h.at}-${i}`} style={styles.historyRow}>
              <View style={styles.dot} />
              <View style={styles.grow}>
                <Text style={styles.line}>{h.text}</Text>
                <Text style={styles.small}>{formatWhen(h.at, timeZone)}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'], paddingBottom: TAP_MIN * 2 },
  card: {
    padding: space['space-6'],
    gap: space['space-2'],
    borderRadius: radius['radius-lg'],
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors['surface-high'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPayment: { backgroundColor: colors.bg },
  title: { ...type.title, fontWeight: '700', color: colors.text, textAlign: 'center' },
  muted: { ...type['body-sm'], color: colors['text-muted'] },
  section: { gap: space['space-2'] },
  line: { ...type.body, color: colors.text, fontVariant: ['tabular-nums'] },
  small: { ...type['body-sm'], color: colors['text-muted'] },
  actions: { flexDirection: 'row', gap: space['space-3'] },
  grow: { flex: 1 },
  historyRow: { flexDirection: 'row', gap: space['space-3'], alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 8, backgroundColor: colors['line-strong'] },
});
