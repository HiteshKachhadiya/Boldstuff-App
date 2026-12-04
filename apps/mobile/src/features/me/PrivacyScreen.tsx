// Privacy & data (mockup "sdata", DPDP Act 2023, SET-05): kept short. Delete account, and links to the
// Privacy policy and Terms. A copy of your data comes with the server work at sign-in.
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, ListGroup, ListItem, Note, Screen, SectionLabel, Tile } from '../../components';
import { DeleteAccountSheet } from './DeleteAccountSheet';
import { BackBar } from './parts';

const PRIVACY_URL = 'https://boldstuff.in/policies/privacy-policy';
const TERMS_URL = 'https://boldstuff.in/pages/terms-conditions';

export function PrivacyScreen() {
  const [deleting, setDeleting] = useState(false);
  return (
    <View style={styles.flex}>
      <Screen>
        <BackBar title="Privacy & data" />
        <Note icon="lock">
          Your sips, goal and profile are used only to run the app for you. We never sell your data.
        </Note>

        <SectionLabel>Your data</SectionLabel>
        <ListGroup>
          <ListItem
            left={<Tile icon="close" tone="bad" />}
            title="Delete account"
            subtitle="30 days to change your mind"
            onPress={() => setDeleting(true)}
          />
        </ListGroup>

        <View style={styles.links}>
          <Pressable onPress={() => void Linking.openURL(PRIVACY_URL)} accessibilityRole="link">
            <AppText variant="small" weight={800} color="accentDeep">
              Privacy policy
            </AppText>
          </Pressable>
          <AppText variant="small" color="ink3">
            ·
          </AppText>
          <Pressable onPress={() => void Linking.openURL(TERMS_URL)} accessibilityRole="link">
            <AppText variant="small" weight={800} color="accentDeep">
              Terms
            </AppText>
          </Pressable>
        </View>
      </Screen>
      <DeleteAccountSheet open={deleting} onClose={() => setDeleting(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 },
});
