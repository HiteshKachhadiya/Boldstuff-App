import { FEATURES, SETTINGS, type FeatureKey, type SettingKey, type SettingValue } from '@hc/shared';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useChangeLog } from '@/data/useAdmin';
import { PageTitle } from '@/layout/AppShell';

function describe(what: string): string {
  if (what.startsWith('feature:')) {
    const f = FEATURES[what.slice(8) as FeatureKey];
    return f ? f.label : what;
  }
  return SETTINGS[what as SettingKey]?.label ?? what;
}

function show(what: string, v: SettingValue): string {
  if (typeof v === 'boolean') return what.startsWith('feature:') ? (v ? 'Premium' : 'Free') : v ? 'On' : 'Off';
  return String(v);
}

const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function ChangeLogPage() {
  const log = useChangeLog();
  return (
    <>
      <PageTitle title="Change log">Every change made in admin, newest first.</PageTitle>
      <Card className="py-2">
        <CardContent className="px-4">
          {log.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              No changes yet. Changes from Settings and Free / Premium show up here.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>What</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {log.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {when.format(new Date(e.at))}
                    </TableCell>
                    <TableCell className="font-semibold">{describe(e.what)}</TableCell>
                    <TableCell className="text-muted-foreground">{show(e.what, e.from)}</TableCell>
                    <TableCell className="font-semibold">{show(e.what, e.to)}</TableCell>
                    <TableCell className="text-muted-foreground">{e.by}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
