import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PERSISTENCE_ERROR, StoreProvider, useStore } from '@/store';
import { colors, space } from '@/theme';
import { Banner } from '@/ui/Banner';

/** Screens that start something new (New group, Add expense) slide up like a sheet and swipe down to close. */
const SHEET = { animation: 'slide_from_bottom', gestureDirection: 'vertical' } as const;

/**
 * Until a profile exists only /profile can be shown: Stack.Protected sends every other route there.
 * Nothing renders until the saved state has loaded, so the guard never flickers.
 */
function RootStack() {
  const { state, ready, persistence } = useStore();
  if (!ready) return null;
  const hasProfile = state.profile !== null;
  return (
    <View style={styles.root}>
      {persistence === 'ok' ? null : (
        <SafeAreaView edges={['top']} style={styles.banner}>
          <Banner tone="error" text={PERSISTENCE_ERROR} />
        </SafeAreaView>
      )}
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }}
      >
        <Stack.Protected guard={hasProfile}>
          <Stack.Screen name="index" />
          <Stack.Screen name="groups/new" options={SHEET} />
          <Stack.Screen name="groups/[groupId]/index" />
          <Stack.Screen name="groups/[groupId]/members" />
          <Stack.Screen name="groups/[groupId]/balances" />
          <Stack.Screen name="groups/[groupId]/settle" />
          <Stack.Screen name="groups/[groupId]/statements" />
          <Stack.Screen name="groups/[groupId]/entries/[entryId]" />
          <Stack.Screen name="groups/[groupId]/expense" options={SHEET} />
        </Stack.Protected>
        <Stack.Screen name="profile" />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  banner: { paddingHorizontal: space['space-4'], paddingBottom: space['space-2'], backgroundColor: colors.bg },
});

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <RootStack />
    </StoreProvider>
  );
}
