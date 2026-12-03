import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from '@/store';
import { colors } from '@/theme';

/**
 * Until a profile exists only /profile can be shown: Stack.Protected sends every other route there.
 * Nothing renders until the saved state has loaded, so the guard never flickers.
 */
function RootStack() {
  const { state, ready } = useStore();
  if (!ready) return null;
  const hasProfile = state.profile !== null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Protected guard={hasProfile}>
        <Stack.Screen name="index" />
        <Stack.Screen name="groups/new" />
        <Stack.Screen name="groups/[groupId]/index" />
        <Stack.Screen name="groups/[groupId]/members" />
        <Stack.Screen name="groups/[groupId]/balances" />
        <Stack.Screen name="groups/[groupId]/settle" />
        <Stack.Screen name="groups/[groupId]/expense" />
      </Stack.Protected>
      <Stack.Screen name="profile" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <RootStack />
    </StoreProvider>
  );
}
