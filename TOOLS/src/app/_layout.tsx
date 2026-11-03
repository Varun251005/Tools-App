import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useAppTheme } from '../context/ThemeContext';

const queryClient = new QueryClient();

export default function RootLayout() {
function AppContent() {
  const { isDark } = useAppTheme();
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="auto" />
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(tools)" />
      </Stack>
    </QueryClientProvider>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
