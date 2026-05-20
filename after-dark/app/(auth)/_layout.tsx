import { Redirect, Stack } from 'expo-router';
import { useStore } from '../../store/useStore';
import { Colors } from '../../constants/theme';

export default function AuthLayout() {
  const session = useStore((s) => s.session);
  const profile = useStore((s) => s.profile);

  // Already authenticated — redirect to appropriate screen
  if (session && profile) {
    if (!profile.couple_id) {
      return <Redirect href="/pair" />;
    }
    return <Redirect href="/(app)/" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'slide_from_right',
      }}
    />
  );
}
