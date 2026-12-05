// The 5 main tabs from the final mockup: Home, History, Challenges, Shop, Learn.
import { Redirect, Tabs } from 'expo-router';
import { useUnistyles } from 'react-native-unistyles';
import { Icon, type IconName } from '../../components/Icon';
import { useAuth } from '../../data/auth';
import { font } from '../../theme/fonts';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'history', title: 'History', icon: 'history' },
  { name: 'challenges', title: 'Challenges', icon: 'challenges' },
  { name: 'shop', title: 'Shop', icon: 'shop' },
  { name: 'learn', title: 'Learn', icon: 'learn' },
];

export default function TabsLayout() {
  const { theme } = useUnistyles();
  const auth = useAuth();
  // first run: welcome, sign in, consent and setup before Home
  if (!auth.onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accentDeep,
        tabBarInactiveTintColor: '#7A8CA0',
        tabBarLabelStyle: { fontSize: 10.5, ...font(700) },
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.line },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color }) => <Icon name={t.icon} size={22} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
