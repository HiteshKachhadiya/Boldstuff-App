import {
  SETTING_GROUPS,
  SETTING_KEYS,
  SETTINGS,
  settingProblem,
  type SettingDef,
  type SettingGroup,
  type SettingKey,
  type SettingValue,
} from '@hc/shared';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { adminStore } from '@/data/adminStore';
import { useSettings } from '@/data/useAdmin';
import { PageTitle } from '@/layout/AppShell';

type Draft = Partial<Record<SettingKey, string>>;

const isNumber = (d: SettingDef) => d.type === 'int' || d.type === 'rupees';

function parse(key: SettingKey, raw: string): SettingValue {
  const def: SettingDef = SETTINGS[key];
  if (isNumber(def)) return raw.trim() === '' ? NaN : Number(raw);
  return raw.trim();
}

export function SettingsPage() {
  const saved = useSettings();
  const [draft, setDraft] = useState<Draft>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const value = (k: SettingKey) => draft[k] ?? String(saved[k]);
  const problems = Object.fromEntries(
    (Object.keys(draft) as SettingKey[]).map((k) => [k, settingProblem(k, parse(k, value(k)))]),
  ) as Partial<Record<SettingKey, string | null>>;
  const changed = (Object.keys(draft) as SettingKey[]).filter((k) => parse(k, value(k)) !== saved[k]);
  const blocked = changed.some((k) => problems[k]);

  async function save() {
    const changes = Object.fromEntries(changed.map((k) => [k, parse(k, value(k))]));
    setSaving(true);
    setMessage(null);
    try {
      const n = await adminStore.saveSettings(changes);
      setDraft({});
      setMessage(`Saved ${n} ${n === 1 ? 'change' : 'changes'}. The app picks them up on next open.`);
    } catch (e) {
      setMessage(`Not saved: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setSaving(false);
    }
  }

  const groups = Object.keys(SETTING_GROUPS) as SettingGroup[];

  return (
    <>
      <PageTitle title="Settings">
        Values the app reads from the server. Defaults: the founder&apos;s answers (3 Dec 2026), the business rules and
        the water research report. Goal and safety numbers await the nutritionist&apos;s sign-off.
      </PageTitle>

      <div className="space-y-6">
        {groups.map((g) => (
          <Card key={g}>
            <CardHeader>
              <CardTitle>{SETTING_GROUPS[g]}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              {SETTING_KEYS.filter((k) => SETTINGS[k].group === g).map((k) => {
                const def: SettingDef = SETTINGS[k];
                const problem = problems[k];
                const id = `s-${k}`;
                return (
                  <div key={k} className="space-y-2">
                    <Label htmlFor={id}>{def.label}</Label>
                    <div className="flex items-center gap-2">
                      {def.type === 'rupees' && (
                        <span className="text-muted-foreground text-sm font-semibold">Rs.</span>
                      )}
                      <Input
                        id={id}
                        inputMode={isNumber(def) || def.type === 'phone' ? 'numeric' : undefined}
                        type={def.type === 'email' ? 'email' : 'text'}
                        value={value(k)}
                        aria-invalid={problem ? true : undefined}
                        aria-describedby={`${id}-help`}
                        onChange={(e) => {
                          setMessage(null);
                          setDraft((d) => ({ ...d, [k]: e.target.value }));
                        }}
                      />
                      {def.unit && <span className="text-muted-foreground text-sm font-semibold">{def.unit}</span>}
                    </div>
                    <p
                      id={`${id}-help`}
                      className={problem ? 'text-destructive text-xs font-semibold' : 'text-muted-foreground text-xs'}
                    >
                      {problem ?? def.help ?? `Default: ${String(def.default)}`}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-background/90 sticky bottom-0 mt-6 flex items-center gap-3 border-t py-4 backdrop-blur">
        <Button onClick={() => void save()} disabled={!changed.length || blocked || saving}>
          {saving
            ? 'Saving…'
            : `Save ${changed.length ? `${changed.length} ${changed.length === 1 ? 'change' : 'changes'}` : ''}`}
        </Button>
        <Button variant="ghost" onClick={() => setDraft({})} disabled={!Object.keys(draft).length}>
          Discard
        </Button>
        {message && (
          <Badge variant={message.startsWith('Not saved') ? 'warn' : 'good'} role="status">
            {message}
          </Badge>
        )}
      </div>
    </>
  );
}
