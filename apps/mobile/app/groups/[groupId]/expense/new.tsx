import { addExpense } from '@hisabna/app-core';
import { router } from 'expo-router';
import { useState } from 'react';
import { useDraft } from '@/draft';
import { newId, now } from '@/env';
import { ExpenseForm } from '@/ExpenseForm';
import { useStore } from '@/store';

export default function NewExpenseScreen() {
  const { update } = useStore();
  const { groupId, draft, check } = useDraft();
  // One id per visit, so a repeated save adds one expense.
  const [entryId] = useState(newId);
  const toGroup = () => router.dismissTo(`/groups/${groupId}`);
  return (
    <ExpenseForm
      title="Add expense"
      saveLabel="Save expense"
      canSave={check.canSave}
      onClose={toGroup}
      onSave={() => update((s) => addExpense(s, groupId, draft, entryId, now()))}
      onSaved={toGroup}
    />
  );
}
