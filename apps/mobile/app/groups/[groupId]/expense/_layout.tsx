import { Stack } from 'expo-router';

/** The Add expense flow (amount, Paid by, Split) shares one stack so its draft can live above the three screens. */
export default function ExpenseLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
