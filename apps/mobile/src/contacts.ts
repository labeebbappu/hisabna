// The legacy picker, on purpose: it hands back the picked contact's name and numbers with no permission on iOS.
// The new class API (Contact.presentPicker) makes iOS ask for access to all contacts before it can read them.
import * as Contacts from 'expo-contacts/legacy';
import { Platform } from 'react-native';

export type PickedContact = { name: string; phones: { label: string; number: string }[] };
export type PickResult = { kind: 'cancelled' } | { kind: 'denied' } | { kind: 'picked'; contact: PickedContact };

/**
 * Open the phone's own contact picker for one person.
 * iOS needs no permission for it; Android asks for contacts permission first and reports a refusal as `denied`.
 * Anything that goes wrong in the picker counts as a cancel: the user can still type the name.
 */
export async function pickContact(): Promise<PickResult> {
  try {
    if (Platform.OS === 'android') {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') return { kind: 'denied' };
    }
    const contact = await Contacts.presentContactPickerAsync();
    if (!contact) return { kind: 'cancelled' };
    const name = contact.name?.trim() || [contact.firstName, contact.lastName].filter(Boolean).join(' ').trim();
    const phones = (contact.phoneNumbers ?? [])
      .map((p) => ({ label: p.label || 'phone', number: (p.number || p.digits || '').trim() }))
      .filter((p) => p.number.length > 0);
    return { kind: 'picked', contact: { name, phones } };
  } catch {
    return { kind: 'cancelled' };
  }
}
