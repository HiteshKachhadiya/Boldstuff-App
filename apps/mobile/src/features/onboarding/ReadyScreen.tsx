// How tapping works (mockup "ready"): one tap = one sip, the sip size for your goal, and three
// short promises. "Go to my day" finishes setup and opens Home.
import { router } from 'expo-router';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, ListGroup, ListItem, Screen, Tile } from '../../components';
import { finishSetup, useAuth } from '../../data/auth';
import { useGoal } from '../../data/profile';
import { BOTTLES, TEST_BOTTLE, type BottleModel } from './bottles';

export function ReadyScreen() {
  const insets = useSafeAreaInsets();
  const auth = useAuth();
  const { goalMl, sipMl } = useGoal();
  const model = (auth.bottle?.model as BottleModel | undefined) ?? TEST_BOTTLE;
  const b = BOTTLES[model] ?? BOTTLES[TEST_BOTTLE];
  const litres = `${+(goalMl / 1000).toFixed(2)} L`;

  return (
    <Screen>
      <View style={{ height: insets.top + 40 }} />
      <View style={styles.stage}>
        <View style={styles.ring} />
        <Image source={b.image} style={{ height: 250, width: 250 * b.aspect }} resizeMode="contain" />
      </View>
      <AppText variant="h1" align="center" style={styles.mt16}>
        One tap = one sip
      </AppText>
      <AppText variant="lead" align="center" style={styles.mt12}>
        {'Drink, then tap your bottle. We add '}
        <AppText variant="lead" weight={800} color="ink">{`${sipMl} ml`}</AppText>
        {`, a sip size that fits your ${litres} day.`}
      </AppText>
      <View style={styles.mt8}>
        <Button title="Change sip size" variant="ghost" icon="edit" onPress={() => router.push('/me/goal')} />
      </View>
      <View style={styles.mt12}>
        <ListGroup>
          <ListItem
            left={<Tile icon="bell" />}
            title="Gentle nudges"
            subtitle="A friendly reminder when it's time to sip"
          />
          <ListItem
            left={<Tile icon="star" />}
            title="Every sip earns points"
            subtitle="Turn them into Boldstuff store coupons"
          />
          <ListItem left={<Tile icon="plus" />} title="No phone nearby?" subtitle="Add a sip by hand any time" />
        </ListGroup>
      </View>
      <View style={styles.mt24}>
        <Button
          title="Go to my day"
          onPress={() => {
            finishSetup();
            router.dismissAll();
            router.replace('/');
          }}
        />
      </View>
      <View style={{ height: insets.bottom + 16 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'flex-end' },
  ring: {
    position: 'absolute',
    bottom: -6,
    width: 190,
    height: 30,
    borderRadius: 95,
    backgroundColor: 'rgba(10,156,199,0.14)',
  },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  mt24: { marginTop: 24 },
});
