// Placeholder for a screen not built yet: its title, where it is in the mockup, when it gets built,
// and buttons to every screen it leads to, so the app can be clicked through like the mockup.
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import type { ReactNode } from 'react';
import { AppText, Button, Card, ListGroup, ListItem, Locked, Note, Pill, Screen, SectionLabel } from '../components';
import { nextOf, screen, type ScreenId, type ScreenInfo } from './screens';

export function hrefFor(id: ScreenId): Href {
  const s = screen(id);
  return (s.params ? { pathname: s.path, params: s.params } : s.path) as Href;
}

export function ScreenStub({ id }: { id: ScreenId }) {
  const s = screen(id);
  const params = useLocalSearchParams();
  const next = nextOf(id);
  const shownParams = Object.entries(params).filter(([, v]) => typeof v === 'string');

  return (
    <Screen title={s.title}>
      <View style={styles.pills}>
        <Pill label={s.area} tone="accent" />
        <Pill label={`Milestone ${s.milestone}`} tone="neutral" />
      </View>

      <Gate feature={s.feature}>
        <Card style={styles.card}>
          <AppText variant="small" color="ink2">
            Placeholder. Design: mockup screen “{s.mockup}”, built in milestone {s.milestone}.
          </AppText>
          <AppText variant="small" color="ink3" style={styles.path}>
            {s.path}
            {shownParams.length ? `  ·  ${shownParams.map(([k, v]) => `${k}=${String(v)}`).join(', ')}` : ''}
          </AppText>
        </Card>

        {s.note ? (
          <View style={styles.note}>
            <Note>{s.note}</Note>
          </View>
        ) : null}

        {next.length ? (
          <>
            <SectionLabel>Leads to</SectionLabel>
            <ListGroup>
              {next.map((n) => (
                <ListItem
                  key={n}
                  title={screen(n).title}
                  subtitle={screen(n).path}
                  onPress={() => router.push(hrefFor(n))}
                />
              ))}
            </ListGroup>
          </>
        ) : null}
      </Gate>

      <View style={styles.back}>
        <Button
          title={router.canGoBack() ? 'Back' : 'Go to Home'}
          variant="secondary"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      </View>
    </Screen>
  );
}

function Gate({ feature, children }: { feature?: ScreenInfo['feature']; children: ReactNode }) {
  return feature ? <Locked feature={feature}>{children}</Locked> : <>{children}</>;
}

const styles = StyleSheet.create({
  pills: { flexDirection: 'row', gap: 8, marginTop: -6 },
  card: { marginTop: 14 },
  path: { marginTop: 6 },
  note: { marginTop: 12 },
  back: { marginTop: 24 },
});
