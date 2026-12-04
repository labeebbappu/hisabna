import { AppError, setProfile } from '@hisabna/app-core';
import type { CurrencyCode } from '@hisabna/money';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { deviceDefaults, newId, PROFILE_CURRENCIES } from '@/env';
import { FadeIn, Pop } from '@/motion';
import { haptic } from '@/haptics';
import { useStore } from '@/store';
import { colors, space, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
import { TextField } from '@/ui/TextField';

const NAME_MAX = 40;

/** Code points, so an emoji counts as one character (as app-core counts). */
function length(text: string): number {
  return [...text.trim()].length;
}

export default function ProfileScreen() {
  const { state, update } = useStore();
  const [defaults] = useState(deviceDefaults);
  const [name, setName] = useState(state.profile?.name ?? '');
  const [currency, setCurrency] = useState<CurrencyCode>(state.profile?.defaultCurrency ?? defaults.currency);
  const [error, setError] = useState<string | null>(null);
  const timeZone = state.profile?.timeZone ?? defaults.timeZone;

  const tooLong = length(name) > NAME_MAX;
  const canContinue = length(name) > 0 && !tooLong;

  function onContinue() {
    try {
      update((s) => setProfile(s, { id: newId(), name, defaultCurrency: currency, timeZone }));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      setError(e.message);
      return;
    }
    haptic.success();
    router.replace('/');
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <FadeIn>
          <Text accessibilityRole="header" style={styles.heading}>
            What should we call you?
          </Text>
          <Text style={styles.sub}>Friends in your groups see this name.</Text>
        </FadeIn>
        <View style={styles.avatar}>
          <Pop value={[...name.trim()][0] ?? ''}>
            <Avatar name={name} me size="lg" />
          </Pop>
        </View>
        <TextField
          label="Name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            setError(null);
          }}
          error={tooLong ? `Use ${NAME_MAX} characters or fewer.` : null}
        />
        <SectionLabel text="Currency for new groups" header={false} />
        <View style={styles.chips}>
          {PROFILE_CURRENCIES.map((code) => (
            <Chip key={code} label={code} selected={code === currency} onPress={() => setCurrency(code)} />
          ))}
        </View>
        <Text style={styles.caption}>{`Timezone: ${timeZone}. You can change both later.`}</Text>
        {error ? <Banner tone="error" text={error} /> : null}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Continue" onPress={onContinue} disabled={!canContinue} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  heading: { ...type['display-l'], color: colors.text, marginTop: space['space-6'], marginBottom: space['space-2'] },
  sub: { ...type.body, color: colors['text-muted'] },
  avatar: { alignItems: 'center', paddingVertical: space['space-2'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space['space-2'] },
  caption: { ...type['body-sm'], color: colors['text-muted'] },
  footer: { padding: space['space-4'] },
});
