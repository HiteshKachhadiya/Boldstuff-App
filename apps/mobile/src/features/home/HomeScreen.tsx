import { useCallback, useState } from 'react';
import { Home } from './Home';
import { SIP_ML } from './model';
import { SipSheet } from './SipSheet';
import { useHydration } from './useHydration';

export function HomeScreen() {
  const h = useHydration();
  const [sheet, setSheet] = useState(false);
  const close = useCallback(() => setSheet(false), []);

  return (
    <>
      {/* "Tap your bottle" stands in for an NFC tap until milestone 2: logs one sip of the bottle's sip size */}
      <Home h={h} onLog={() => setSheet(true)} onTap={() => h.addSip(SIP_ML, 'tap')} />
      <SipSheet open={sheet} onClose={close} onAdd={h.addSip} />
    </>
  );
}
