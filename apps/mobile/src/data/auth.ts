// Sign-in state: phone number, consent and whether first-run setup is finished.
//
// The SMS code is bypassed for now (no Message Central account yet): in test builds the code
// 123456 signs in, and the phone keeps its existing Supabase user, so sips and the profile stay.
// When Message Central is ready, only sendCode / verifyCode change (Supabase signInWithOtp and
// verifyOtp, linking the anonymous user); the screens stay as they are.
import { useSyncExternalStore } from 'react';
import { kvGet, kvSet } from './db';
import { supabase, ensureUser } from './supabase';

export type Auth = {
  /** 10-digit Indian mobile number, digits only */
  phone: string;
  signedIn: boolean;
  /** when the person accepted the Terms and Privacy policy (ISO time) */
  consentAt: string | null;
  whatsappOffers: boolean;
  /** a bottle claimed on this phone (stand-in until NFC tags are read) */
  bottle: { model: string; claimedAt: string } | null;
  /** setup finished: Home opens straight away from now on */
  onboarded: boolean;
};

const KEY = 'auth';
const EMPTY: Auth = {
  phone: '',
  signedIn: false,
  consentAt: null,
  whatsappOffers: false,
  bottle: null,
  onboarded: false,
};

/** Test sign-in: on only in test builds, until real SMS codes exist. */
export const TEST_SIGN_IN = process.env.EXPO_PUBLIC_DEV_TOOLS === '1';
export const TEST_CODE = '123456';

let state: Auth = { ...EMPTY, ...(kvGet<Auth>(KEY) ?? {}) };
const listeners = new Set<() => void>();

function save(patch: Partial<Auth>) {
  state = { ...state, ...patch };
  kvSet(KEY, state);
  listeners.forEach((l) => l());
}

export const getAuth = () => state;
export const useAuth = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
  );

/** "98250 11210" from any input; keeps only the last 10 digits. */
export const formatPhone = (digits: string) => {
  const d = digits.replace(/\D/g, '').slice(-10);
  return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
};
export const validPhone = (digits: string) => /^[6-9]\d{9}$/.test(digits);

export type Result = { ok: true } | { ok: false; error: string };

/** Ask for a code by SMS. Bypassed for now: nothing is sent. */
export async function sendCode(phone: string): Promise<Result> {
  if (!validPhone(phone)) return { ok: false, error: 'Enter a 10-digit mobile number' };
  if (!TEST_SIGN_IN) return { ok: false, error: 'Sign-in by SMS is not ready yet' };
  return { ok: true };
}

/** Check the code and sign in. Bypassed for now: only the test code works, in test builds. */
export async function verifyCode(phone: string, code: string): Promise<Result> {
  if (!TEST_SIGN_IN) return { ok: false, error: 'Sign-in by SMS is not ready yet' };
  if (code !== TEST_CODE) return { ok: false, error: 'That code is not right. Try again.' };
  // keep (or create) this phone's Supabase user, so sips upload as before; offline is fine too
  if (supabase) await ensureUser().catch(() => undefined);
  save({ phone, signedIn: true });
  return { ok: true };
}

export function claimBottle(model: string) {
  save({ bottle: { model, claimedAt: new Date().toISOString() } });
}

export function acceptConsent(whatsappOffers: boolean) {
  save({ consentAt: new Date().toISOString(), whatsappOffers });
}

export function finishSetup() {
  save({ onboarded: true });
}

/** Dev panel: go through first-run setup again. Sips and the profile are kept. */
export function resetSignIn() {
  save({ ...EMPTY });
}
