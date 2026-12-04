import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageTitle } from '@/layout/AppShell';
import type { Section } from '@/sections';

export function ComingPage({ section }: { section: Section }) {
  return (
    <>
      <PageTitle title={section.title} />
      <Card>
        <CardContent className="space-y-3">
          <Badge variant="secondary">Built in milestone {section.milestone}</Badge>
          <p className="text-sm font-semibold">This page will let you:</p>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {section.covers.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
