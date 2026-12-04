// Open a Learn card on the screen it belongs to.
import type { LearnCard } from '@hc/shared';
import { router } from 'expo-router';

export function openCard(c: LearnCard) {
  if (c.type === 'mf') router.push({ pathname: '/learn/story/[id]', params: { id: c.id } });
  else if (c.type === 'sci') router.push({ pathname: '/learn/science', params: { id: c.id } });
  else if (c.type === 'tip') router.push('/learn/tips');
  else router.push('/learn/ayurveda');
}
