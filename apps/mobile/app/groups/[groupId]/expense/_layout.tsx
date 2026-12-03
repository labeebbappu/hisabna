import { Stack, useLocalSearchParams } from 'expo-router';
import { DraftProvider } from '@/draft';
import { colors } from '@/theme';

/** The Add expense flow (amount, Paid by, Split) shares one stack so its draft can live above the three screens. */
export default function ExpenseLayout() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return (
    <DraftProvider groupId={groupId}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </DraftProvider>
  );
}
