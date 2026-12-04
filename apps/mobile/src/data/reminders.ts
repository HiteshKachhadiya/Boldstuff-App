// Sip reminders on the phone, with Notifee. The plan (which reminders, when) comes from @hc/shared
// planReminders; this file keeps your choices, asks the phone for permission, and schedules the next
// two days again after every sip, profile change or admin change. A "+1 sip" button on each sip
// reminder logs a sip without opening the app.
import notifee, {
  AlarmType,
  AndroidImportance,
  AuthorizationStatus,
  EventType,
  TriggerType,
  type Event,
} from '@notifee/react-native';
import { DEFAULT_REMINDER_PREFS, dailyGoal, isUnlocked, planReminders, sipSize, type ReminderPrefs } from '@hc/shared';
import { useSyncExternalStore } from 'react';
import { getConfig, subscribeConfig } from './config';
import { kvGet, kvSet } from './db';
import { getProfile, subscribeProfile } from './profile';
import { addSip, recentSipTimes, subscribe as subscribeSips, totalForDay } from './sipStore';

const PREFS_KEY = 'reminder_prefs';
const LOG_KEY = 'reminder_log';
const CHANNEL = 'sips';
const listeners = new Set<() => void>();
let prefs: ReminderPrefs | null = null;
let permitted: boolean | null = null;

export type ReminderLogItem = { id: string; at: string; title: string; body: string; kind: 'sip' | 'weekly' };

function load(): ReminderPrefs {
  if (!prefs) {
    try {
      prefs = { ...DEFAULT_REMINDER_PREFS, ...(kvGet<Partial<ReminderPrefs>>(PREFS_KEY) ?? {}) };
    } catch {
      prefs = DEFAULT_REMINDER_PREFS;
    }
  }
  return prefs;
}

const emit = () => listeners.forEach((fn) => fn());

export function setReminderPrefs(patch: Partial<ReminderPrefs>) {
  prefs = { ...load(), ...patch };
  kvSet(PREFS_KEY, prefs);
  emit();
  requestReschedule();
}

/** Is the phone letting us show notifications? Cached; refreshed by checkPermission. */
export async function checkPermission(): Promise<boolean> {
  const s = await notifee.getNotificationSettings();
  const ok = s.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
  if (ok !== permitted) {
    permitted = ok;
    emit();
  }
  return ok;
}

/** "Allow reminders": the phone's own prompt, then schedule. */
export async function allowReminders(): Promise<boolean> {
  const s = await notifee.requestPermission();
  permitted = s.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
  setReminderPrefs({ enabled: permitted, askedAt: new Date().toISOString() });
  return permitted;
}

/** Ask again at most once a week after "Not now". */
export function shouldAsk(now = new Date()): boolean {
  const p = load();
  if (p.enabled) return false;
  return !p.askedAt || now.getTime() - new Date(p.askedAt).getTime() > 7 * 24 * 3600_000;
}

async function channel() {
  await notifee.createChannel({ id: CHANNEL, name: 'Sip reminders', importance: AndroidImportance.DEFAULT });
}

function currentSip(): { goalMl: number; sipMl: number } {
  const p = getProfile();
  const goalMl = dailyGoal(p, getConfig().settings);
  return { goalMl, sipMl: sipSize(p, goalMl) };
}

let timer: ReturnType<typeof setTimeout> | null = null;
function requestReschedule() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void reschedule(), 400);
}

/** Cancel the scheduled reminders and schedule the next two days again. */
export async function reschedule(): Promise<number> {
  const p = load();
  await notifee.cancelTriggerNotifications();
  if (!p.enabled || !(await checkPermission())) return 0;
  await channel();
  const c = getConfig();
  const { goalMl, sipMl } = currentSip();
  const plan = planReminders({
    profile: getProfile(),
    prefs: p,
    premium: isUnlocked('extraReminders', c.features, c.entitlement),
    goalMl,
    sipMl,
    now: new Date(),
    loggedMl: totalForDay(),
    lastSipAt: recentSipTimes(1)[0] ?? null,
  });
  const log: ReminderLogItem[] = kvGet<ReminderLogItem[]>(LOG_KEY) ?? [];
  const now = Date.now();
  const kept = log.filter((x) => new Date(x.at).getTime() <= now); // sent ones stay; future ones are replanned
  for (const r of plan) {
    const id = `${r.kind}-${r.at.getTime()}`;
    await notifee.createTriggerNotification(
      {
        id,
        title: r.title,
        body: r.body,
        data: { kind: r.kind, ml: String(sipMl) },
        android: {
          channelId: CHANNEL,
          pressAction: { id: 'default' },
          actions: r.kind === 'sip' ? [{ title: `+1 sip · ${sipMl} ml`, pressAction: { id: 'sip' } }] : undefined,
        },
        ios: { categoryId: r.kind === 'sip' ? 'sip' : undefined },
      },
      // inexact but allowed in battery saver; exact alarms need an extra permission we don't ask for
      {
        type: TriggerType.TIMESTAMP,
        timestamp: r.at.getTime(),
        alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE },
      },
    );
    kept.push({ id, at: r.at.toISOString(), title: r.title, body: r.body, kind: r.kind });
  }
  kvSet(LOG_KEY, kept.slice(-60));
  emit();
  return plan.length;
}

/** Reminders already shown (newest first), for the Reminders inbox. */
export function sentReminders(now = Date.now()): ReminderLogItem[] {
  return (kvGet<ReminderLogItem[]>(LOG_KEY) ?? []).filter((x) => new Date(x.at).getTime() <= now).reverse();
}

export function nextReminder(now = Date.now()): ReminderLogItem | null {
  return (kvGet<ReminderLogItem[]>(LOG_KEY) ?? []).find((x) => new Date(x.at).getTime() > now) ?? null;
}

/** A reminder right now, to check they work on this phone. */
export async function sendTestReminder() {
  await channel();
  const { sipMl } = currentSip();
  await notifee.displayNotification({
    id: 'test',
    title: 'Sip time!',
    body: `${sipMl} ml keeps you on track.`,
    data: { kind: 'sip', ml: String(sipMl) },
    android: {
      channelId: CHANNEL,
      pressAction: { id: 'default' },
      actions: [{ title: `+1 sip · ${sipMl} ml`, pressAction: { id: 'sip' } }],
    },
  });
}

/** "+1 sip" pressed (app open or closed): log the sip and clear the reminder. */
export async function handleReminderEvent({ type, detail }: Event) {
  if (type !== EventType.ACTION_PRESS || detail.pressAction?.id !== 'sip') return;
  const ml = Number(detail.notification?.data?.ml) || currentSip().sipMl;
  addSip(ml, 'manual');
  if (detail.notification?.id) await notifee.cancelNotification(detail.notification.id);
}

/** Start: plan now, and again after sips, profile and admin changes. */
export function startReminders(): () => void {
  void notifee.setNotificationCategories([{ id: 'sip', actions: [{ id: 'sip', title: '+1 sip' }] }]);
  requestReschedule();
  const offs = [
    subscribeSips(requestReschedule),
    subscribeProfile(requestReschedule),
    subscribeConfig(requestReschedule),
  ];
  const offFg = notifee.onForegroundEvent((e) => void handleReminderEvent(e));
  return () => {
    offs.forEach((off) => off());
    offFg();
  };
}

const sub = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
let snap: { prefs: ReminderPrefs; permitted: boolean | null } = { prefs: load(), permitted };
const getSnap = () => {
  const p = load();
  if (snap.prefs !== p || snap.permitted !== permitted) snap = { prefs: p, permitted };
  return snap;
};
export const useReminders = () => useSyncExternalStore(sub, getSnap);
