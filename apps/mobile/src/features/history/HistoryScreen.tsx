// History tab (mockup "hist"): Day, Week and Month, from the sips saved on this phone.
import { fmtL, localDay, weekStart } from '@hc/shared';
import { useCallback, useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Icon, Screen, Segmented, Toast, TopBar, type ToastMessage } from '../../components';
import { addSip, removeSip, type StoredSip } from '../../data/sipStore';
import { DayView } from './DayView';
import { MonthView } from './MonthView';
import { useHistory } from './useHistory';
import { WeekView } from './WeekView';

type Tab = 'day' | 'week' | 'month';
let toastId = 0;

export function HistoryScreen() {
  const data = useHistory();
  const today = localDay();
  const [tab, setTab] = useState<Tab>('day');
  const [day, setDay] = useState(today);
  const [week, setWeek] = useState(() => weekStart(today));
  const [month, setMonth] = useState(() => `${today.slice(0, 7)}-01`);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  const openDay = (d: string) => {
    setDay(d);
    setTab('day');
  };

  const remove = (sip: StoredSip) => {
    removeSip(sip.id);
    setToast({
      id: ++toastId,
      title: 'Sip deleted',
      body: `${sip.ml} ml taken off`,
      icon: 'undo',
      // put it back at the same time (the old one may already be a deletion on its way up)
      onUndo: () => addSip(sip.ml, sip.source, sip.bottleId, new Date(sip.at)),
    });
  };

  const share = () => {
    const ml = data.totals(today, today)[today] ?? 0;
    void Share.share({
      message: `Today I drank ${fmtL(ml)} of my ${fmtL(data.goalFor(today))} goal with Hydration Care by Boldstuff.`,
    });
  };

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar
          title="History"
          back={false}
          right={
            <Pressable
              onPress={share}
              style={styles.shr}
              accessibilityRole="button"
              accessibilityLabel={`Share this ${tab}`}
            >
              <Icon name="share" size={15} color="#0A86B3" />
              <AppText style={styles.shrText}>Share</AppText>
            </Pressable>
          }
        />
        <Segmented
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'day' ? (
          <DayView data={data} day={day} setDay={setDay} onRemove={remove} />
        ) : tab === 'week' ? (
          <WeekView data={data} week={week} setWeek={setWeek} openDay={openDay} />
        ) : (
          <MonthView data={data} month={month} setMonth={setMonth} openDay={openDay} />
        )}
      </Screen>
      <Toast toast={toast} onHide={hideToast} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  shr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 6px 14px -8px rgba(11,37,64,0.45)',
  },
  shrText: { color: '#0A86B3', fontSize: 12.5, ...theme.font(800) },
}));
