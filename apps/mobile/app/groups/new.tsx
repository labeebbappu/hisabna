import { AppError, createGroup, type GroupType } from '@hisabna/app-core';
import type { CurrencyCode } from '@hisabna/money';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { newId, now, PROFILE_CURRENCIES } from '@/env';
import { haptic } from '@/haptics';
import { useStore } from '@/store';
import { colors, radius, space, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import type { IconName } from '@/ui/Icon';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
import { TextField } from '@/ui/TextField';
import { TopBar } from '@/ui/TopBar';

const NAME_MAX = 50;
const TYPES: { value: GroupType; label: string; icon: IconName }[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'trip', label: 'Trip', icon: 'map' },
  { value: 'couple', label: 'Couple', icon: 'heart' },
  { value: 'other', label: 'Other', icon: 'grid' },
];

/** Code points, so an emoji counts as one character (as app-core counts). */
function length(text: string): number {
  return [...text.trim()].length;
}

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function NewGroupScreen() {
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [groupType, setGroupType] = useState<GroupType>('home');
  const [currency, setCurrency] = useState<CurrencyCode>(state.profile?.defaultCurrency ?? 'QAR');
  const [error, setError] = useState<string | null>(null);
  // One id per visit and a guard, so a double tap creates one group.
  const [id] = useState(newId);
  const submitted = useRef(false);

  const tooLong = length(name) > NAME_MAX;
  const canCreate = length(name) > 0 && !tooLong;

  function onCreate() {
    if (submitted.current) return;
    submitted.current = true;
    try {
      update((s) => createGroup(s, { name, type: groupType, currency }, id, now()));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      submitted.current = false;
      setError(e.message);
      return;
    }
    haptic.success();
    router.replace(`/groups/${id}/members`);
  }

  return (
    <Screen>
      <TopBar title="New group" onClose={close} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <TextField
          label="Group name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            setError(null);
          }}
          error={tooLong ? `Use ${NAME_MAX} characters or fewer.` : null}
        />
        <SectionLabel text="Type" header={false} />
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <Chip
              key={t.value}
              label={t.label}
              icon={t.icon}
              selected={t.value === groupType}
              onPress={() => setGroupType(t.value)}
            />
          ))}
        </View>
        <SectionLabel text="Currency" header={false} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.row}
          style={styles.bleed}
        >
          {PROFILE_CURRENCIES.map((code) => (
            <Chip key={code} label={code} selected={code === currency} onPress={() => setCurrency(code)} />
          ))}
        </ScrollView>
        <SectionLabel text="Members" header={false} />
        <View style={styles.member}>
          <Avatar name={state.profile?.name ?? 'You'} me />
          <Text style={styles.memberName}>You</Text>
          <Text style={styles.pill}>Owner</Text>
        </View>
        {error ? <Banner tone="error" text={error} /> : null}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Create group" onPress={onCreate} disabled={!canCreate} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space['space-2'] },
  // The currency row scrolls edge to edge, so it lines up with the page padding but is not clipped by it.
  bleed: { marginHorizontal: -space['space-4'] },
  row: { flexDirection: 'row', gap: space['space-2'], paddingHorizontal: space['space-4'] },
  member: { flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  memberName: { ...type.body, color: colors.text, flex: 1 },
  pill: {
    ...type.label,
    color: colors.text,
    backgroundColor: colors['surface-high'],
    borderRadius: radius['radius-pill'],
    paddingHorizontal: space['space-3'],
    paddingVertical: space['space-1'],
    overflow: 'hidden',
  },
  footer: { padding: space['space-4'] },
});
