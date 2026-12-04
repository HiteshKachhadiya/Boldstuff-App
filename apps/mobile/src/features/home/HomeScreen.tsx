import { correctionSips, goalAdjFor, localDay, type RefillCheck, type SipSource } from '@hc/shared';
import { useCallback, useEffect, useState } from 'react';
import { Toast, useGate, type ToastMessage } from '../../components';
import { useConfig } from '../../data/config';
import { recordDayGoal } from '../../data/history';
import { setProfile, useProfile } from '../../data/profile';
import { addSip as storeSip, removeSip, sipsForDay, type StoredSip } from '../../data/sipStore';
import { GoalSheet } from './GoalSheet';
import { Home } from './Home';
import { RefillCheckSheet } from './RefillCheckSheet';
import { RefillSheet } from './RefillSheet';
import { SipSheet } from './SipSheet';
import { useHydration } from './useHydration';

let toastId = 0;

/**
 * Correct today's total after a refill check: add the missed water as sips of 50 to 250 ml, or take
 * off today's latest bottle taps until the gap is covered (never more than the gap).
 */
function applyCorrection(gapMl: number) {
  if (gapMl > 0) {
    for (const ml of correctionSips(gapMl)) storeSip(ml, 'manual');
    return;
  }
  let left = -gapMl;
  for (const s of sipsForDay(localDay())) {
    if (s.source !== 'tap' || s.ml > left) continue;
    removeSip(s.id);
    left -= s.ml;
  }
}

export function HomeScreen() {
  const h = useHydration();
  const profile = useProfile();
  const { settings } = useConfig();
  const [sheet, setSheet] = useState<'sip' | 'refill' | 'goal' | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [check, setCheck] = useState<RefillCheck | null>(null);
  const [waitUntil, setWaitUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const close = useCallback(() => setSheet(null), []);
  const hideToast = useCallback(() => setToast(null), []);
  const tap = useGate('tapToLog'); // Premium by default; the switch is in admin

  // History judges each day against the goal it had: remember today's
  useEffect(() => recordDayGoal(h.goalMl), [h.goalMl]);

  // live counter for the 45-second rule
  useEffect(() => {
    if (!waitUntil) return;
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= waitUntil) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [waitUntil]);
  const waitSec = Math.max(0, Math.ceil((waitUntil - now) / 1000));

  const log = useCallback(
    (ml: number, source: SipSource) => {
      const r = h.addSip(ml, source);
      if (!r.ok) {
        setNow(Date.now());
        setWaitUntil(Date.now() + r.waitMs);
        return;
      }
      setWaitUntil(0);
      setToast({
        id: ++toastId,
        title: `${r.sip.ml} ml logged`,
        body: r.safety.noPoints ? 'Saved. No points for this one: slow and steady wins.' : undefined,
        icon: 'drop',
        onUndo: () => h.undoAdd(r.sip),
      });
    },
    [h],
  );

  const remove = useCallback(
    (sip: StoredSip) => {
      h.remove(sip);
      setToast({
        id: ++toastId,
        title: 'Sip removed',
        body: `${sip.ml} ml taken off today`,
        icon: 'undo',
        onUndo: () => h.undoRemove(sip),
      });
    },
    [h],
  );

  return (
    <>
      {/* "Tap your bottle" stands in for an NFC tap until milestone 2: logs one sip of the bottle's sip size */}
      <Home
        h={h}
        name={profile.name.split(' ')[0] ?? ''}
        onLog={() => setSheet('sip')}
        onTap={() => tap.run(() => log(h.sipMl, 'tap'))}
        tapLocked={!tap.unlocked}
        onGoal={() => setSheet('goal')}
        onRefill={() => setSheet('refill')}
        onRemove={remove}
        waitSec={waitSec}
      />
      <SipSheet open={sheet === 'sip'} onClose={close} onAdd={(ml) => log(ml, 'manual')} />
      <RefillSheet
        open={sheet === 'refill'}
        leftMl={h.bottleLeftMl}
        onClose={close}
        onRefill={(fill, before) => {
          const c = h.refill(fill, before);
          close();
          if (c) setCheck(c);
          else
            setToast({ id: ++toastId, title: fill === 'full' ? 'Bottle refilled' : 'Bottle half full', icon: 'drop' });
        }}
      />
      <RefillCheckSheet
        check={check}
        sipMl={h.sipMl}
        onClose={() => setCheck(null)}
        onApply={(fixTotal, fixSip) => {
          if (check && fixTotal) applyCorrection(check.gapMl);
          if (check && fixSip) setProfile({ sipMl: check.realSipMl });
          setCheck(null);
          setToast({ id: ++toastId, title: 'Updated', body: 'Thanks, your numbers are closer now', icon: 'check' });
        }}
      />
      <GoalSheet
        open={sheet === 'goal'}
        goalMl={h.goalMl}
        suggestedMl={h.suggestedMl}
        minMl={Number(settings['goal.minMl'])}
        maxMl={Number(settings['goal.maxMl'])}
        healthNote={profile.conditions.length > 0}
        onClose={close}
        onSave={(ml) => {
          setProfile({ goalAdjMl: goalAdjFor(profile, settings, ml) });
          close();
          setToast({ id: ++toastId, title: 'Daily goal updated', icon: 'check' });
        }}
      />
      <Toast toast={toast} onHide={hideToast} />
    </>
  );
}
