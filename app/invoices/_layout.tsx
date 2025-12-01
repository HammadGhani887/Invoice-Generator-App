import { Stack } from 'expo-router';

export default function InvoicesLayout() {
  return (
    <Stack>
      <Stack.Screen name="create" options={{ title: 'Create Invoice' }} />
      <Stack.Screen name="[id]" options={{ title: 'Invoice Details' }} />
    </Stack>
  );
}

