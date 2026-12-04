import { addMember, AppError, type AppState, getGroup, type Group, removeMember } from '@hisabna/app-core';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { newId, now } from '@/env';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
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
    if (adding.current) return;
    adding.current = true;
    try {
      update((s) => addMember(s, groupId, name, newId(), now()));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      adding.current = false;
      setAddError(e.message);
      return;
    }
    setName('');
    setAddError(null);
    setRemoveError(null);
  }

  function onRemove(memberId: string) {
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
            />
          </View>
          <View style={styles.addButton}>
            <Button label="Add" variant="secondary" onPress={onAdd} disabled={name.trim().length === 0} />
          </View>
        </View>
        <Text style={styles.helper}>They can claim this name later. You can split costs with them before they join.</Text>
        {removeError ? <Banner tone="error" text={removeError} /> : null}
        <Text accessibilityRole="header" style={styles.section}>
          In this group
        </Text>
        {members.map((m) => {
          const isMe = m.id === me;
          return (
            <View key={m.id} style={styles.member}>
              <Avatar name={isMe ? (state.profile?.name ?? m.name) : m.name} />
              <View style={styles.memberText}>
                <Text style={styles.memberName} numberOfLines={1}>
                  {isMe ? 'You' : m.name}
                </Text>
                {m.isPlaceholder ? <Text style={styles.muted}>Hasn&apos;t joined yet</Text> : null}
              </View>
              {m.isOwner ? <Text style={styles.pill}>Owner</Text> : null}
              {m.isPlaceholder ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${m.name}`}
                  onPress={() => onRemove(m.id)}
                  style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
                >
                  <Text style={styles.removeGlyph}>×</Text>
                </Pressable>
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
  section: { ...type.label, color: colors['text-muted'], marginTop: space['space-2'] },
  member: { minHeight: TAP_MIN, flexDirection: 'row', alignItems: 'center', gap: space['space-3'] },
  memberText: { flex: 1 },
  memberName: { ...type.body, color: colors.text },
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
  removeGlyph: { ...type.title, color: colors.text },
  footer: { padding: space['space-4'] },
});
