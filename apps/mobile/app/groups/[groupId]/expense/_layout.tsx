import { Stack, useGlobalSearchParams, useLocalSearchParams } from 'expo-router';
import { DraftProvider } from '@/draft';
import { colors } from '@/theme';

/** The Add and Edit expense flows (amount, Paid by, Split) share one stack so its draft can live above the three screens. */
export default function ExpenseLayout() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  // Edit expense passes the saved expense's id; it is read once, when the flow opens.
  const { entryId } = useGlobalSearchParams<{ entryId?: string }>();
  return (
    <DraftProvider groupId={groupId} entryId={typeof entryId === 'string' ? entryId : undefined}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </DraftProvider>
  );
}
