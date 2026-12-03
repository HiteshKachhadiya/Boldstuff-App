// Admin panel skeleton. shadcn/ui, Supabase auth and the settings pages come in milestone 0-1.
import { fmtMl, MAX_SIP_ML, MIN_SIP_ML } from '@hc/shared';

export function App() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 32, color: '#0B2540' }}>
      <h1>Hydration Care Admin</h1>
      <p>
        Skeleton is running. Shared package check: a sip is {MIN_SIP_ML}-{MAX_SIP_ML} ml, and {fmtMl(2870)} ml is
        today&apos;s sample goal.
      </p>
    </main>
  );
}
