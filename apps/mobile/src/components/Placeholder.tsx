// Empty screen used until each feature is built.
import { AppText } from './AppText';
import { Screen } from './Screen';

export function Placeholder({ title, note }: { title: string; note?: string }) {
  return (
    <Screen title={title} scroll={false}>
      <AppText variant="lead">{note ?? 'Coming soon'}</AppText>
    </Screen>
  );
}
