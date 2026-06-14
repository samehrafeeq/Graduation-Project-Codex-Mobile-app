import { Stack, Redirect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function AppLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!user) return <Redirect href="/(auth)" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="services/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="user/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="orders/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="chat/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="wallet" options={{ presentation: 'card' }} />
      <Stack.Screen name="favorites" options={{ presentation: 'card' }} />
      <Stack.Screen name="notifications" options={{ presentation: 'card' }} />
      <Stack.Screen name="support" options={{ presentation: 'card' }} />
      <Stack.Screen name="ai-chat" options={{ presentation: 'card' }} />
      <Stack.Screen name="missing-services/index" options={{ presentation: 'card' }} />
      <Stack.Screen name="missing-services/new" options={{ presentation: 'card' }} />
      <Stack.Screen name="missing-services/[id]/reply" options={{ presentation: 'card' }} />
      <Stack.Screen name="seller/services" options={{ presentation: 'card' }} />
      <Stack.Screen name="seller/services/new" options={{ presentation: 'card' }} />
      <Stack.Screen name="seller/services/[id]/edit" options={{ presentation: 'card' }} />
      <Stack.Screen name="seller/stats" options={{ presentation: 'card' }} />
      <Stack.Screen name="seller/verification" options={{ presentation: 'card' }} />
      <Stack.Screen name="edit-profile" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
