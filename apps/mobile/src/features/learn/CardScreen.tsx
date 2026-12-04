// /learn/<card id> (for links and shares): opens the card on the screen it belongs to.
import { learnCard } from '@hc/shared';
import { Redirect, useLocalSearchParams } from 'expo-router';

export function CardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = learnCard(id ?? '');
  if (!c) return <Redirect href="/learn" />;
  if (c.type === 'mf') return <Redirect href={{ pathname: '/learn/story/[id]', params: { id: c.id } }} />;
  if (c.type === 'sci') return <Redirect href={{ pathname: '/learn/science', params: { id: c.id } }} />;
  return <Redirect href={c.type === 'tip' ? '/learn/tips' : '/learn/ayurveda'} />;
}
