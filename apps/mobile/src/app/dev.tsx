// Component gallery: every base component on one screen, to compare with the mockup.
// Opens with the link hydrationcare://dev, only in builds made with EXPO_PUBLIC_DEV_TOOLS=1.
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  AppText,
  Button,
  Card,
  Input,
  ListGroup,
  ListItem,
  Note,
  Pill,
  Screen,
  SectionLabel,
  Segmented,
  Sheet,
  Switch,
  Tile,
} from '../components';
import { resetSignIn } from '../data/auth';
import { ConfigPanel } from '../features/dev/ConfigPanel';
import { SyncPanel } from '../features/dev/SyncPanel';
import { HistoryDemoPanel } from '../features/dev/HistoryDemoPanel';
import { hrefFor } from '../navigation/ScreenStub';
import { SCREENS, type ScreenId } from '../navigation/screens';

const DEV_TOOLS = process.env.EXPO_PUBLIC_DEV_TOOLS === '1';

export default function DevGallery() {
  const [reminders, setReminders] = useState(true);
  const [units, setUnits] = useState<'ml' | 'oz'>('ml');
  const [activity, setActivity] = useState(1);
  const [phone, setPhone] = useState('');
  const [sheet, setSheet] = useState(false);
  if (!DEV_TOOLS) return <Redirect href="/" />;

  return (
    <Screen title="Components" subtitle="Base components from the final mockup.">
      <SectionLabel>Sign-in check</SectionLabel>
      <Button
        title="Start setup again"
        variant="secondary"
        onPress={() => {
          resetSignIn(); // sips and the profile stay
          router.replace('/welcome');
        }}
      />

      <SectionLabel>Admin settings check</SectionLabel>
      <ConfigPanel />

      <SectionLabel>Offline sync check</SectionLabel>
      <SyncPanel />

      <SectionLabel>History test data</SectionLabel>
      <HistoryDemoPanel />

      <SectionLabel>{`All screens (${Object.keys(SCREENS).length})`}</SectionLabel>
      <ListGroup>
        {(Object.keys(SCREENS) as ScreenId[]).map((id) => (
          <ListItem
            key={id}
            title={SCREENS[id].title}
            subtitle={`${SCREENS[id].area} · M${SCREENS[id].milestone} · ${SCREENS[id].path}`}
            onPress={() => router.push(hrefFor(id))}
          />
        ))}
      </ListGroup>

      <SectionLabel>Type</SectionLabel>
      <Card>
        <AppText variant="hero">1,260</AppText>
        <AppText variant="h1">Heading 1</AppText>
        <AppText variant="h2">Heading 2</AppText>
        <AppText variant="h3">Heading 3</AppText>
        <AppText variant="lead">Lead text explains a screen in one or two lines.</AppText>
        <AppText variant="body">Body text for lists and cards.</AppText>
        <AppText variant="small">Small text for hints</AppText>
        <AppText variant="label">Section label</AppText>
      </Card>

      <SectionLabel>Buttons</SectionLabel>
      <View style={styles.stack}>
        <Button title="Continue" onPress={() => setSheet(true)} />
        <Button title="Log water" icon="drop" />
        <Button title="Maybe later" variant="secondary" />
        <Button title="Skip for now" variant="ghost" />
        <Button title="Delete account" variant="danger" />
        <Button title="Sending" loading />
        <Button title="Disabled" disabled />
      </View>

      <SectionLabel>Pills and tiles</SectionLabel>
      <View style={styles.wrap}>
        <Pill label="On track" tone="good" icon="check" />
        <Pill label="Hot day" tone="warn" />
        <Pill label="Premium" tone="prem" icon="star" />
        <Pill label="1,240 pts" tone="points" />
        <Pill label="New" tone="accent" />
        <Pill label="Off" tone="neutral" />
      </View>
      <View style={[styles.wrap, styles.mt12]}>
        <Tile icon="drop" />
        <Tile icon="check" tone="good" />
        <Tile icon="bell" tone="warn" />
        <Tile icon="close" tone="bad" />
        <Tile icon="star" tone="prem" />
        <Tile icon="star" tone="points" />
      </View>

      <SectionLabel>List</SectionLabel>
      <ListGroup>
        <ListItem
          title="Reminders"
          subtitle="Every 90 minutes, 8 am to 10 pm"
          left={<Tile icon="bell" />}
          right={<Switch value={reminders} onChange={setReminders} accessibilityLabel="Reminders" />}
        />
        <ListItem title="Daily goal" subtitle="2,870 ml" left={<Tile icon="drop" />} onPress={() => setSheet(true)} />
        <ListItem title="Premium" left={<Tile icon="star" tone="prem" />} right={<Pill label="Active" tone="good" />} />
      </ListGroup>

      <SectionLabel>Choices</SectionLabel>
      <Card>
        <Segmented
          options={[
            { value: 'ml', label: 'ml' },
            { value: 'oz', label: 'oz' },
          ]}
          value={units}
          onChange={setUnits}
        />
        <View style={styles.mt12} />
        <Segmented
          options={[
            { value: 0, label: 'Light', hint: '+0 ml' },
            { value: 1, label: 'Active', hint: '+350 ml' },
            { value: 2, label: 'Very', hint: '+700 ml' },
          ]}
          value={activity}
          onChange={setActivity}
        />
      </Card>

      <SectionLabel>Input</SectionLabel>
      <Input
        label="Mobile number"
        prefix="+91"
        placeholder="98765 43210"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        maxLength={10}
        error={phone.length > 0 && phone.length < 10 ? 'Enter all 10 digits' : undefined}
      />

      <SectionLabel>Notes</SectionLabel>
      <View style={styles.stack}>
        <Note>Your sips are saved on this phone and sync when you are online.</Note>
        <Note tone="warn" icon="bell">
          It is a hot day. Your goal went up by 500 ml.
        </Note>
      </View>

      <Sheet open={sheet} onClose={() => setSheet(false)}>
        <AppText variant="h2" align="center">
          Sheet
        </AppText>
        <AppText variant="lead" align="center" style={styles.mt8}>
          Drag the handle down or tap outside to close.
        </AppText>
        <View style={styles.mt20}>
          <Button title="Close" onPress={() => setSheet(false)} />
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
  mt20: { marginTop: 20 },
});
