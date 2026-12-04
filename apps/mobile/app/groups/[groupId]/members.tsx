import { addMember, AppError, type AppState, getGroup, type Group, removeMember } from '@hisabna/app-core';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { newId, now } from '@/env';
import { haptic } from '@/haptics';
import { animateNextLayout, PressScale } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Screen } from '@/ui/Screen';
import { SectionLabel } from '@/ui/SectionLabel';
import { TextField } from '@/ui/TextField';
import { TopBar } from '@/ui/TopBar';

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** The group, or the user-facing reason it can't be shown. */
function lookup(state: AppState, groupId: string): { group: Group } | { error: string } {
  try {
    return { group: getGroup(state, groupId) };
  } catch (e) {
    if (!(e instanceof AppError)) throw e;
    return { error: e.message };
  }
}

export default function MembersScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  // Set from an Add press until the name changes, so a double tap adds the name once.
  const adding = useRef(false);
  const found = lookup(state, groupId);
  const me = state.profile?.id ?? '';

  if ('error' in found) {
    return (
      <Screen>
        <TopBar title="Add members" onBack={back} />
        <View style={styles.body}>
          <Banner tone="error" text={found.error} />
        </View>
      </Screen>
    );
  }

  function onAdd() {
    if (adding.current || name.trim().length === 0) return;
    adding.current = true;
    animateNextLayout();
    try {
      update((s) => addMember(s, groupId, name, newId(), now()));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      adding.current = false;
      setAddError(e.message);
      return;
    }
    haptic.success();
    setName('');
    setAddError(null);
    setRemoveError(null);
  }

  function onRemove(memberId: string) {
    animateNextLayout();
    try {
      update((s) => removeMember(s, groupId, memberId));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      setRemoveError(e.message);
      return;
    }
    setRemoveError(null);
  }

  const members = [...found.group.members].sort((a, b) => a.joinedAt - b.joinedAt);

  return (
    <Screen>
      <TopBar title="Add members" onBack={back} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.addRow}>
          <View style={styles.field}>
            <TextField
              label="Name"
              value={name}
              onChangeText={(t) => {
                adding.current = false;
                setName(t);
                setAddError(null);
              }}
              error={addError}
              onSubmitEditing={onAdd}
              returnKeyType="done"
            />
          </View>
          <View style={styles.addButton}>
            <Button label="Add" variant="secondary" onPress={onAdd} disabled={name.trim().length === 0} />
          </View>
        </View>
        <Text style={styles.helper}>They can claim this name later. You can split costs with them before they join.</Text>
        {removeError ? <Banner tone="error" text={removeError} /> : null}
        <SectionLabel text="In this group" />
        {members.map((m) => {
          const isMe = m.id === me;
          return (
            <View key={m.id} style={styles.member}>
              <Avatar name={isMe ? (state.profile?.name ?? m.name) : m.name} me={isMe} />
              <View style={styles.memberText}>
                <Text style={styles.memberName} numberOfLines={1}>
                  {isMe ? 'You' : m.name}
                </Text>
                {m.isPlaceholder ? <Text style={styles.muted}>Hasn&apos;t joined yet</Text> : null}
              </View>
              {m.isOwner ? <Text style={styles.pill}>Owner</Text> : null}
              {m.isPlaceholder ? (
                <PressScale
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${m.name}`}
                  scaleTo={0.85}
                  onPress={() => {
                    haptic.tap();
                    onRemove(m.id);
                  }}
                  style={(pressed) => [styles.remove, pressed && styles.pressed]}
                >
                  <Icon name="x" size={20} color={colors['text-muted']} />
                </PressScale>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Done" onPress={() => router.dismissTo(`/groups/${groupId}`)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space['space-4'], gap: space['space-4'] },
  addRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space['space-2'] },
  field: { flex: 1 },
  // Lines the button up with the input, below the field label.
  addButton: { marginTop: (type.label.lineHeight ?? 0) + space['space-2'] },
  helper: { ...type['body-sm'], color: colors['text-muted'] },
  member: { minHeight: TAP_MIN, flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  memberText: { flex: 1 },
  memberName: { ...type.body, fontWeight: '600', color: colors.text },
  muted: { ...type['body-sm'], color: colors['text-muted'] },
  pill: {
    ...type.label,
    color: colors.text,
    backgroundColor: colors['surface-high'],
    borderRadius: radius['radius-pill'],
    paddingHorizontal: space['space-3'],
    paddingVertical: space['space-1'],
    overflow: 'hidden',
  },
  remove: { minWidth: TAP_MIN, minHeight: TAP_MIN, alignItems: 'center', justifyContent: 'center', borderRadius: TAP_MIN / 2 },
  pressed: { backgroundColor: colors['surface-high'] },
  footer: { padding: space['space-4'] },
});
