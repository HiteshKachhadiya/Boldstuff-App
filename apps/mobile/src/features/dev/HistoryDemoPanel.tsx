// Dev panel: fill 3 weeks of sample history on this phone (never uploaded), or clear it.
import { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Card } from '../../components';
import { devAddDemoHistory, devClearDemoHistory, devDemoCount, getRevision, subscribe } from '../../data/sipStore';

export function HistoryDemoPanel() {
  useSyncExternalStore(subscribe, getRevision);
  const n = devDemoCount();
  return (
    <Card>
      <AppText variant="body" color="ink2">
        {n ? `${n} sample sips on this phone (never uploaded).` : 'No sample history.'}
      </AppText>
      <View style={styles.buttons}>
        <Button
          title="Add 3 weeks of sample history"
          size="small"
          disabled={n > 0}
          onPress={() => devAddDemoHistory()}
        />
        <Button
          title="Clear sample history"
          size="small"
          variant="secondary"
          disabled={!n}
          onPress={devClearDemoHistory}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({ buttons: { marginTop: 12, gap: 8 } });
