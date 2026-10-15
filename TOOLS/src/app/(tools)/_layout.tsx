import { Stack } from 'expo-router';

export default function ToolsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, headerTitleAlign: 'center' }}>
      <Stack.Screen name="weather" options={{ title: 'Weather' }} />
    </Stack>
  );
}
