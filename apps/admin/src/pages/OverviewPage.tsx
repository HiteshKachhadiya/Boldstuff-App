import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageTitle } from '@/layout/AppShell';
import { SECTIONS } from '@/sections';

export function OverviewPage() {
  const pages = SECTIONS.filter((s) => s.path !== '/');
  return (
    <>
      <PageTitle title="Admin overview">
        Everything the founder can change without an app update. Pages fill in milestone by milestone.
      </PageTitle>
      <div className="grid gap-4 sm:grid-cols-2">
        {pages.map((s) => (
          <Link key={s.path} to={s.path} className="group">
            <Card className="group-hover:border-ring h-full gap-3 transition-colors">
              <CardHeader className="flex items-center gap-2.5">
                <s.icon className="text-primary size-4" />
                <CardTitle className="flex-1">{s.title}</CardTitle>
                {s.ready ? (
                  <Badge variant="good">Ready</Badge>
                ) : (
                  <Badge variant="secondary">Milestone {s.milestone}</Badge>
                )}
              </CardHeader>
              <CardContent>
                <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
                  {s.covers.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
