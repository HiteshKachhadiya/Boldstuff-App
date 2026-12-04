import './src/theme/unistyles'; // themes must be registered before any StyleSheet.create
import notifee from '@notifee/react-native';
import { handleReminderEvent } from './src/data/reminders';
import 'expo-router/entry';

// "+1 sip" on a reminder while the app is closed
notifee.onBackgroundEvent(handleReminderEvent);
