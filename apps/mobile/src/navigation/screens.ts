// Every screen of the app, mapped from the final mockup (design/mockups/hydration-care-final.html).
// `mockup` is the screen id there (open the mockup with ?screen=<id>). `next` lists where the screen
// leads, so the placeholders can be clicked through like the mockup. When a screen is built, its
// route file stops using <ScreenStub /> but keeps its entry here.
//
// Not routes in the app, on purpose:
//   splash  native splash screen, then src/app/index.tsx decides where to go
//   web     "No app: web page" lives on tap.boldstuff.in (milestone 2)
//   wgh     home-screen widget, wgl lock-screen widget: native widgets (milestone 10)
//   wgw     smartwatch: Phase 2, after launch

import type { FeatureKey } from '@hc/shared';

export type ScreenInfo = {
  title: string;
  path: string;
  /** sample values for [id] in the path */
  params?: Record<string, string>;
  area: string;
  mockup: string;
  milestone: number;
  next?: readonly string[];
  note?: string;
  /** a Premium-switchable feature: the screen shows locked when the user can't use it */
  feature?: FeatureKey;
};

export const SCREENS = {
  // ---- tap links and first tap (milestones 2 and 3)
  bottleLink: {
    title: 'Reading your bottle',
    path: '/b/[id]',
    params: { id: 'BS-2100-0001' },
    area: 'Tap',
    mockup: 'splash',
    milestone: 2,
    note: 'A tap opens /b/<bottle id>. The server says: new, mine, someone else’s or not genuine.',
    next: ['found', 'wback', 'other', 'added', 'takeback', 'unknown'],
  },
  scan: {
    title: 'Hold phone to bottle',
    path: '/tap/scan',
    area: 'Tap',
    mockup: 'scan',
    milestone: 2,
    next: ['found'],
  },
  found: {
    title: 'Bottle found',
    path: '/tap/found',
    area: 'First tap',
    mockup: 'found',
    milestone: 3,
    next: ['phone'],
  },
  phone: { title: 'Enter mobile', path: '/sign-in', area: 'First tap', mockup: 'phone', milestone: 3, next: ['otp'] },
  otp: {
    title: 'Verify code',
    path: '/sign-in/code',
    area: 'First tap',
    mockup: 'otp',
    milestone: 3,
    next: ['claimed', 'wback', 'other'],
  },
  claimed: {
    title: 'It’s yours',
    path: '/tap/claimed',
    area: 'First tap',
    mockup: 'claimed',
    milestone: 3,
    next: ['consent'],
  },
  consent: {
    title: 'Before you start',
    path: '/consent',
    area: 'First tap',
    mockup: '(none)',
    milestone: 3,
    note: 'Not in the mockup. Required by DPDP: 18+, Terms and Privacy, optional WhatsApp tick.',
    next: ['about'],
  },
  about: {
    title: 'About you',
    path: '/setup/about',
    area: 'First time only',
    mockup: 'about',
    milestone: 3,
    next: ['day'],
  },
  day: { title: 'Your day', path: '/setup/day', area: 'First time only', mockup: 'day', milestone: 3, next: ['ready'] },
  ready: {
    title: 'How tapping works',
    path: '/setup/how-tapping-works',
    area: 'First time only',
    mockup: 'ready',
    milestone: 3,
    next: ['home'],
  },

  // ---- other tap outcomes
  unknown: {
    title: 'Not a genuine tag',
    path: '/tap/not-genuine',
    area: 'Tap outcomes',
    mockup: 'unknown',
    milestone: 2,
    next: ['phone'],
  },
  wback: {
    title: 'Welcome back',
    path: '/tap/welcome-back',
    area: 'Tap outcomes',
    mockup: 'wback',
    milestone: 3,
    next: ['home'],
  },
  other: {
    title: 'Make it yours?',
    path: '/tap/make-it-yours',
    area: 'Tap outcomes',
    mockup: 'other',
    milestone: 3,
    next: ['claimed2', 'nobottle'],
  },
  claimed2: {
    title: 'It’s yours (passed on)',
    path: '/tap/passed-on',
    area: 'Tap outcomes',
    mockup: 'claimed2',
    milestone: 3,
    next: ['consent'],
  },
  nobottle: {
    title: 'Not now: no bottle',
    path: '/tap/no-bottle',
    area: 'Tap outcomes',
    mockup: 'nobottle',
    milestone: 3,
    next: ['consent'],
  },
  added: {
    title: 'Another bottle added',
    path: '/tap/added',
    area: 'Tap outcomes',
    mockup: 'added',
    milestone: 3,
    next: ['home'],
  },
  moved: {
    title: 'Bottle moved',
    path: '/tap/moved',
    area: 'Previous owner',
    mockup: 'moved',
    milestone: 3,
    next: ['home'],
  },
  takeback: {
    title: 'Take it back?',
    path: '/tap/take-back',
    area: 'Previous owner',
    mockup: 'takeback',
    milestone: 3,
    next: ['home'],
  },

  // ---- tabs
  home: {
    title: 'Home',
    path: '/',
    area: 'Tabs',
    mockup: 'hv1',
    milestone: 4,
    next: ['me', 'rinbox', 'wallet', 'premium'],
  },
  hist: { title: 'History', path: '/history', area: 'Tabs', mockup: 'hist', milestone: 6, next: ['wsum'] },
  chal: {
    title: 'Challenges',
    path: '/challenges',
    area: 'Tabs',
    mockup: 'chal',
    milestone: 8,
    next: ['chald', 'badges', 'wallet'],
  },
  shop: { title: 'Shop', path: '/shop', area: 'Tabs', mockup: 'shop', milestone: 9, next: ['shopd'] },
  learn: {
    title: 'Learn',
    path: '/learn',
    area: 'Tabs',
    mockup: 'learn',
    milestone: 10,
    next: ['lcard', 'lsci', 'ltips', 'layu', 'lstory'],
  },

  // ---- history, challenges, points
  wsum: {
    title: 'Weekly summary',
    path: '/history/week',
    area: 'History',
    mockup: 'wsum',
    milestone: 6,
    next: ['hist', 'share'],
  },
  chald: {
    title: 'Challenge detail',
    path: '/challenges/[id]',
    params: { id: 'seven-day-streak' },
    area: 'Challenges',
    mockup: 'chald',
    milestone: 8,
  },
  badges: { title: 'Badges', path: '/challenges/badges', area: 'Challenges', mockup: 'badges', milestone: 8 },
  wallet: {
    title: 'Points wallet',
    path: '/wallet',
    area: 'Challenges',
    mockup: 'wallet',
    milestone: 8,
    next: ['shop'],
    feature: 'points',
  },

  // ---- learn and share
  lcard: {
    title: 'Learn card',
    path: '/learn/[id]',
    params: { id: 'how-much-water' },
    area: 'Learn',
    mockup: 'lcard',
    milestone: 10,
    next: ['share'],
  },
  lsci: { title: 'Science: water lab', path: '/learn/science', area: 'Learn', mockup: 'lsci', milestone: 10 },
  ltips: { title: 'Tips: habit kit', path: '/learn/tips', area: 'Learn', mockup: 'ltips', milestone: 10 },
  layu: { title: 'Ayurveda: then & now', path: '/learn/ayurveda', area: 'Learn', mockup: 'layu', milestone: 10 },
  lstory: {
    title: 'Learn story',
    path: '/learn/story/[id]',
    params: { id: 'morning-water' },
    area: 'Learn',
    mockup: 'lstory',
    milestone: 10,
    next: ['share'],
  },
  share: { title: 'Share card', path: '/share', area: 'Learn', mockup: 'share', milestone: 10 },

  // ---- family and friends
  fam: {
    title: 'Family',
    path: '/family',
    area: 'Family & friends',
    mockup: 'fam',
    milestone: 10,
    next: ['fjoin', 'fmem', 'fshare'],
    feature: 'family',
  },
  fjoin: {
    title: 'Join a family',
    path: '/family/join',
    area: 'Family & friends',
    mockup: 'fjoin',
    milestone: 10,
    feature: 'family',
  },
  fmem: {
    title: 'Family member',
    path: '/family/[id]',
    params: { id: 'member-1' },
    area: 'Family & friends',
    mockup: 'fmem',
    milestone: 10,
    feature: 'family',
  },
  fshare: {
    title: 'What I share',
    path: '/family/sharing',
    area: 'Family & friends',
    mockup: 'fshare',
    milestone: 10,
    feature: 'family',
  },
  lb: {
    title: 'Friends leaderboard',
    path: '/leaderboard',
    area: 'Family & friends',
    mockup: 'lb',
    milestone: 10,
    next: ['lbjoin', 'lbres'],
    feature: 'friendsLeaderboard',
  },
  lbjoin: {
    title: 'Join leaderboard',
    path: '/leaderboard/join',
    area: 'Family & friends',
    mockup: 'lbjoin',
    milestone: 10,
    feature: 'friendsLeaderboard',
  },
  lbres: {
    title: 'Week result',
    path: '/leaderboard/result',
    area: 'Family & friends',
    mockup: 'lbres',
    milestone: 10,
    next: ['lb', 'chal'],
    feature: 'friendsLeaderboard',
  },

  // ---- shop
  shopd: {
    title: 'Product detail',
    path: '/product/[id]',
    params: { id: 'b2100-blue' },
    area: 'Shop',
    mockup: 'shopd',
    milestone: 9,
  },

  // ---- reminders and time targets
  rinbox: {
    title: 'Reminders inbox',
    path: '/reminders',
    area: 'Reminders',
    mockup: 'rinbox',
    milestone: 5,
    next: ['rsettings'],
  },
  rsettings: {
    title: 'Reminder settings',
    path: '/reminders/settings',
    area: 'Reminders',
    mockup: 'rsettings',
    milestone: 5,
    next: ['sday', 'rperm', 'rios'],
  },
  rperm: { title: 'Stay on track', path: '/reminders/permission', area: 'Reminders', mockup: 'rperm', milestone: 5 },
  rios: {
    title: 'How reminders work (iPhone)',
    path: '/reminders/iphone',
    area: 'Reminders',
    mockup: 'rios',
    milestone: 5,
  },
  targets: {
    title: 'Time targets',
    path: '/targets',
    area: 'Reminders',
    mockup: 'targets',
    milestone: 5,
    next: ['premium'],
  },

  // ---- premium
  premium: {
    title: 'Free period ending',
    path: '/premium',
    area: 'Premium',
    mockup: 'premium',
    milestone: 7,
    next: ['splan'],
  },

  // ---- me, settings and widgets
  me: {
    title: 'Me',
    path: '/me',
    area: 'Settings & profile',
    mockup: 'me',
    milestone: 6,
    next: ['sprof', 'sgoal', 'sday', 'sbots', 'splan', 'rsettings', 'targets', 'wgadd', 'fam', 'lb', 'sdata', 'shelp'],
  },
  sprof: { title: 'Profile', path: '/me/profile', area: 'Settings & profile', mockup: 'sprof', milestone: 6 },
  sgoal: { title: 'My goal', path: '/me/goal', area: 'Settings & profile', mockup: 'sgoal', milestone: 6 },
  sday: {
    title: 'Day & sleep',
    path: '/me/day',
    area: 'Settings & profile',
    mockup: 'sday',
    milestone: 6,
    next: ['rsettings'],
  },
  sbots: {
    title: 'My bottles',
    path: '/me/bottles',
    area: 'Settings & profile',
    mockup: 'sbots',
    milestone: 6,
    next: ['scan'],
  },
  splan: { title: 'Premium & plan', path: '/me/plan', area: 'Settings & profile', mockup: 'splan', milestone: 7 },
  sdata: { title: 'Privacy & data', path: '/me/privacy', area: 'Settings & profile', mockup: 'sdata', milestone: 6 },
  shelp: { title: 'Help & support', path: '/me/help', area: 'Settings & profile', mockup: 'shelp', milestone: 6 },
  wgadd: { title: 'Add a widget', path: '/widgets', area: 'Widgets', mockup: 'wgadd', milestone: 10, next: ['sgoal'] },
} as const satisfies Record<string, ScreenInfo>;

export type ScreenId = keyof typeof SCREENS;

// Compile-time check: every `next` entry must be a screen id in this list.
type NextIds = (typeof SCREENS)[ScreenId] extends infer S
  ? S extends { next: readonly (infer N)[] }
    ? N
    : never
  : never;
type UnknownNext = Exclude<NextIds, ScreenId>;
const nextIdsAreValid: [UnknownNext] extends [never] ? true : UnknownNext = true;
void nextIdsAreValid;

export const screen = (id: ScreenId): ScreenInfo => SCREENS[id];
export const nextOf = (id: ScreenId): ScreenId[] => ((SCREENS[id] as ScreenInfo).next ?? []) as ScreenId[];
