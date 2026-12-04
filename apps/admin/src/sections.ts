// Every admin page, in sidebar order. `ready` pages work now; the rest show which milestone builds them.
// Source: docs/planning/app-milestones.html (the "Admin:" task in each milestone).
import {
  Bell,
  BookOpen,
  CreditCard,
  Gauge,
  History,
  LayoutDashboard,
  type LucideIcon,
  Nfc,
  Settings,
  ShoppingBag,
  ToggleRight,
  Trophy,
  Users,
} from 'lucide-react';

export type Section = {
  path: string;
  title: string;
  icon: LucideIcon;
  milestone: number;
  ready?: boolean;
  /** what this page will let the founder change */
  covers: string[];
};

export const SECTIONS: Section[] = [
  {
    path: '/',
    title: 'Overview',
    icon: LayoutDashboard,
    milestone: 0,
    ready: true,
    covers: ['What each admin page does and when it arrives'],
  },
  {
    path: '/settings',
    title: 'Settings',
    icon: Settings,
    milestone: 1,
    ready: true,
    covers: ['Free months, points and coupon values, support contacts'],
  },
  {
    path: '/features',
    title: 'Free / Premium',
    icon: ToggleRight,
    milestone: 1,
    ready: true,
    covers: ['Which features need Premium'],
  },
  {
    path: '/changes',
    title: 'Change log',
    icon: History,
    milestone: 1,
    ready: true,
    covers: ['Every change: who, what, old and new value, when'],
  },
  { path: '/tags', title: 'Bottle tags', icon: Nfc, milestone: 2, covers: ['Add tag IDs in bulk'] },
  {
    path: '/users',
    title: 'Users and bottles',
    icon: Users,
    milestone: 3,
    covers: ['Find users and bottles', 'Move a bottle by hand', 'Block or delete a user (milestone 6)'],
  },
  { path: '/goals', title: 'Goals and safety', icon: Gauge, milestone: 4, covers: ['Goal rules and safety limits'] },
  {
    path: '/reminders',
    title: 'Reminders',
    icon: Bell,
    milestone: 5,
    covers: ['Reminder texts', 'Hot-day temperature'],
  },
  {
    path: '/prices',
    title: 'Prices',
    icon: CreditCard,
    milestone: 7,
    covers: ['Yearly and Lifetime prices', 'Renewal offer'],
  },
  {
    path: '/rewards',
    title: 'Challenges and points',
    icon: Trophy,
    milestone: 8,
    covers: ['Challenges and badges', 'Points per challenge and limits', 'Coupon rules'],
  },
  {
    path: '/shop',
    title: 'Shop',
    icon: ShoppingBag,
    milestone: 9,
    covers: ['App orders', 'First-order, festival and 2+ bottle offers'],
  },
  {
    path: '/content',
    title: 'Learn and push messages',
    icon: BookOpen,
    milestone: 10,
    covers: ['Learn cards in English, Hindi and Gujarati', 'Family and leaderboard reports', 'Push announcements'],
  },
];
