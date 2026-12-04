import { FEATURES, type FeatureKey } from '@hc/shared';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { adminStore } from '@/data/adminStore';
import { useFeatures } from '@/data/useAdmin';
import { PageTitle } from '@/layout/AppShell';

export function FeaturesPage() {
  const tiers = useFeatures();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<FeatureKey | null>(null);

  async function change(k: FeatureKey, premium: boolean) {
    setError(null);
    setBusy(k);
    try {
      await adminStore.setFeature(k, premium);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }
  const keys = Object.keys(FEATURES) as FeatureKey[];
  const premiumCount = keys.filter((k) => tiers[k]).length;

  return (
    <>
      <PageTitle title="Free / Premium">
        Turn a switch on to make that feature Premium only. Each change is saved at once and logged.
      </PageTitle>
      {error ? (
        <p role="alert" className="text-destructive mb-4 text-sm font-semibold">
          Not saved: {error}
        </p>
      ) : null}
      <Card className="py-2">
        <CardContent className="divide-y px-0">
          {keys.map((k) => {
            const id = `f-${k}`;
            return (
              <div key={k} className="flex items-center gap-4 px-6 py-3.5">
                <label htmlFor={id} className="flex-1 text-sm font-semibold">
                  {FEATURES[k].label}
                </label>
                <Badge variant={tiers[k] ? 'prem' : 'good'} className="w-20">
                  {tiers[k] ? 'Premium' : 'Free'}
                </Badge>
                <Switch
                  id={id}
                  checked={tiers[k]}
                  disabled={busy !== null}
                  onCheckedChange={(v) => void change(k, v)}
                  aria-label={`${FEATURES[k].label}: Premium only`}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
      <p className="text-muted-foreground mt-3 text-xs">
        {premiumCount} of {keys.length} features are Premium only.
      </p>
    </>
  );
}
