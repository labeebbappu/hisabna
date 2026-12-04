import {
  addMember,
  AppError,
  type AppState,
  formatPhone,
  getGroup,
  type Group,
  normalizePhone,
  removeMember,
} from '@hisabna/app-core';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { type PickedContact, pickContact } from '@/contacts';
import { deviceRegion, newId, now } from '@/env';
import { haptic } from '@/haptics';
import { animateNextLayout, PressScale } from '@/motion';
import { useStore } from '@/store';
import { colors, radius, space, TAP_MIN, type } from '@/theme';
import { Avatar } from '@/ui/Avatar';
import { Banner } from '@/ui/Banner';
import { Button } from '@/ui/Button';
import { ChoiceSheet } from '@/ui/ChoiceSheet';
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
  // The number picked from contacts for the name being added (E.164), if any.
  const [phone, setPhone] = useState<string | null>(null);
  // A picked contact's numbers while the user chooses one of several.
  const [choices, setChoices] = useState<PickedContact['phones'] | null>(null);
  const [denied, setDenied] = useState(false);
  // The name the picked contact came with, so retyping a different person drops their number.
  const [pickedName, setPickedName] = useState('');
  // Why a picked number was not kept. Shown where the number would be, not as a name error.
  const [phoneError, setPhoneError] = useState<string | null>(null);
  // Set from an Add press until the name changes, so a double tap adds the name once.
  const adding = useRef(false);
  // Set while the contact picker is open, so a double tap opens it once.
  const picking = useRef(false);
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
      update((s) => addMember(s, groupId, name, newId(), now(), phone ?? undefined));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      adding.current = false;
      setAddError(e.message);
      return;
    }
    haptic.success();
    setName('');
    setPhone(null);
    setPhoneError(null);
    setAddError(null);
    setRemoveError(null);
  }

  /** Keep a contact's number, or explain why it can't be read. */
  function takeNumber(raw: string) {
    animateNextLayout();
    try {
      setPhone(normalizePhone(raw, deviceRegion()));
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      setPhone(null);
      setPhoneError(e.message);
    }
  }

  /** The picked number belongs to the picked person: keep it only while the name still looks like them. */
  function stillPicked(typed: string): boolean {
    const a = typed.trim().toLowerCase();
    const b = pickedName.trim().toLowerCase();
    return a.length > 0 && (b === '' || b.startsWith(a) || a.startsWith(b));
  }

  /** A contact's numbers, each written once (the same number stored in two formats is one choice). */
  function distinct(phones: PickedContact['phones']): PickedContact['phones'] {
    const seen = new Set<string>();
    return phones.filter((p) => {
      let key = p.number;
      try {
        key = normalizePhone(p.number, deviceRegion());
      } catch {
        // An unreadable number stays as written, so the user still sees it and gets the reason.
      }
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  async function onChooseContact() {
    if (picking.current) return;
    picking.current = true;
    const result = await pickContact();
    picking.current = false;
    if (result.kind === 'cancelled') return;
    if (result.kind === 'denied') {
      setDenied(true);
      return;
    }
    const { name: contactName } = result.contact;
    const phones = distinct(result.contact.phones);
    setDenied(false);
    setAddError(null);
    setPhoneError(null);
    setPickedName(contactName);
    adding.current = false;
    // A pick replaces the whole draft, name and number together, so nothing of an earlier pick can stay
    // paired with this person (a contact without a name leaves the name empty for the user to type).
    setName(contactName);
    setPhone(null);
    const [only] = phones;
    if (phones.length > 1) setChoices(phones);
    else if (only) takeNumber(only.number);
  }

  function readable(raw: string): string {
    try {
      return formatPhone(normalizePhone(raw, deviceRegion()));
    } catch {
      return raw;
    }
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
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View style={styles.addRow}>
          <View style={styles.field}>
            <TextField
              label="Name"
              value={name}
              onChangeText={(t) => {
                adding.current = false;
                setName(t);
                setAddError(null);
                if (phone && !stillPicked(t)) {
                  animateNextLayout();
                  setPhone(null);
                }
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
        {phone ? (
          <View style={styles.phoneRow}>
            <Icon name="phone" size={16} color={colors['text-muted']} />
            <Text style={styles.phoneText}>{`${formatPhone(phone)} · from contacts`}</Text>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel="Remove number"
              scaleTo={0.85}
              onPress={() => {
                haptic.tap();
                animateNextLayout();
                setPhone(null);
                setAddError(null);
              }}
              style={(pressed) => [styles.remove, pressed && styles.pressed]}
            >
              <Icon name="x" size={18} color={colors['text-muted']} />
            </PressScale>
          </View>
        ) : null}
        {phoneError ? (
          <View style={styles.phoneRow}>
            <Icon name="alert-triangle" size={16} color={colors.owe} />
            <Text accessibilityLiveRegion="polite" style={styles.phoneError}>
              {phoneError}
            </Text>
          </View>
        ) : null}
        <Button label="Choose from contacts" variant="secondary" icon="book-open" onPress={onChooseContact} />
        {denied ? (
          <Banner tone="info" text="Hisabna can't open your contacts. Allow contacts in Settings, or type the name." />
        ) : null}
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
                {m.isPlaceholder ? (
                  <Text style={styles.muted}>
                    {m.phone ? `Hasn't joined yet · ${formatPhone(m.phone)}` : "Hasn't joined yet"}
                  </Text>
                ) : null}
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
      <ChoiceSheet
        visible={choices !== null}
        title="Which number?"
        options={(choices ?? []).map((p, i) => ({ key: String(i), label: readable(p.number), detail: p.label }))}
        onChoose={(key) => {
          const chosen = choices?.[Number(key)];
          setChoices(null);
          if (chosen) takeNumber(chosen.number);
        }}
        onCancel={() => setChoices(null)}
      />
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
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'], marginTop: -space['space-2'] },
  phoneText: { ...type['body-sm'], color: colors.text, flex: 1, fontVariant: ['tabular-nums'] },
  phoneError: { ...type['body-sm'], color: colors.owe, flex: 1 },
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
