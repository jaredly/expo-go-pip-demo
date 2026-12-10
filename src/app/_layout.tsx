import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Lessons' }} />
      <Stack.Screen name="video" options={{ title: 'Video lesson' }} />
      <Stack.Screen name="browse" options={{ title: 'More lessons' }} />
    </Stack>
  );
}
