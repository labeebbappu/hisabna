import { AppError, editChanges, editExpense, editPreview } from '@hisabna/app-core';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useDraft } from '@/draft';
import { now } from '@/env';
import { ExpenseForm } from '@/ExpenseForm';
import { FadeIn } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, type } from '@/theme';

export default function EditExpenseScreen() {
  const { state, update } = useStore();
  const { groupId, draft, check, editing } = useDraft();
  const entryId = editing?.entryId ?? '';
  // If the expense stops being editable while this screen is open, show no changes; Save then reports why.
  const safely = <T,>(fn: () => T[]): T[] => {
    if (!editing) return [];
    try {
      return fn();
    } catch (e) {
      if (e instanceof AppError) return [];
      throw e;
    }
  };
  const changes = safely(() => editChanges(state, entryId, draft));
  const preview = safely(() => editPreview(state, entryId, draft));
  const toDetail = () => router.dismissTo(`/groups/${groupId}/entries/${encodeURIComponent(entryId)}`);

  const card =
    preview.length > 0 ? (
      <FadeIn style={styles.card}>
        <Text style={styles.cardTitle}>What will change</Text>
        {preview.map((p) => (
          <View key={p.personId} style={styles.change}>
            <Text style={styles.from}>{p.from}</Text>
            <Text style={styles.to}>{p.to}</Text>
          </View>
        ))}
      </FadeIn>
    ) : null;

  return (
    <ExpenseForm
      title="Edit expense"
      saveLabel="Save changes"
      canSave={check.canSave && changes.length > 0}
      onClose={toDetail}
      onSave={() => update((s) => editExpense(s, entryId, draft, now()))}
      onSaved={toDetail}
      extra={card}
      extraHint="See what will change"
    />
  );
}

const styles = StyleSheet.create({
  card: { padding: space['space-4'], gap: space['space-3'], borderRadius: radius['radius-lg'], backgroundColor: colors.surface },
  cardTitle: { ...type['body-sm'], fontWeight: '700', color: colors['text-muted'] },
  change: { gap: space['space-1'] },
  from: { ...type['body-sm'], color: colors['text-muted'], textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  to: { ...type.body, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
});
