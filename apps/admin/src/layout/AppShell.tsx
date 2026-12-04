import { Droplet } from 'lucide-react';
import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { adminStore } from '@/data/adminStore';
import { signOut, supabase, useAuth } from '@/data/supabase';
import { useStoreStatus } from '@/data/useAdmin';
import { LoginPage, NotAdminPage } from '@/pages/LoginPage';
import { cn } from '@/lib/utils';
import { SECTIONS } from '@/sections';

/** With Supabase: sign in first, and only admins get the panel. Without it: the browser stand-in. */
export function AppShell() {
  const auth = useAuth();
  if (supabase) {
    if (auth.loading) return <p className="text-muted-foreground p-8 text-sm">Loading…</p>;
    if (!auth.session || auth.session.user.is_anonymous) return <LoginPage />;
    if (!auth.isAdmin) return <NotAdminPage email={auth.session.user.email ?? 'This account'} />;
  }
  return <Panel email={auth.session?.user.email ?? 'admin (dev)'} />;
}

function Panel({ email }: { email: string }) {
  const status = useStoreStatus();
  useEffect(() => {
    void adminStore.reload();
  }, []);

  return (
    <div className="flex min-h-screen">
      <aside className="bg-card sticky top-0 flex h-screen w-72 shrink-0 flex-col border-r">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-lg">
            <Droplet className="size-4.5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-extrabold">Hydration Care</div>
            <div className="text-muted-foreground text-xs font-semibold">Admin</div>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="Admin pages">
          {SECTIONS.map((s) => (
            <NavLink
              key={s.path}
              to={s.path}
              end={s.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold transition-colors',
                  isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted',
                  !s.ready && !isActive && 'opacity-60',
                )
              }
            >
              <s.icon className="size-4 shrink-0" />
              <span className="flex-1 truncate">{s.title}</span>
              {!s.ready && <span className="text-[10px] font-bold">M{s.milestone}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-card/80 sticky top-0 z-10 flex h-14 items-center justify-end gap-3 border-b px-8 backdrop-blur">
          {adminStore.where === 'supabase' ? (
            <Badge variant="good">Supabase: dev project</Badge>
          ) : (
            <Badge variant="warn">Dev: saved in this browser only</Badge>
          )}
          <span className="text-muted-foreground text-sm font-semibold">{email}</span>
          {supabase ? (
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          ) : null}
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-8 py-8">
          {status.error ? (
            <p role="alert" className="text-destructive mb-4 text-sm font-semibold">
              Could not load from Supabase: {status.error}
            </p>
          ) : null}
          {status.ready ? <Outlet /> : <p className="text-muted-foreground text-sm">Loading…</p>}
        </main>
      </div>
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {children ? <p className="text-muted-foreground mt-1 text-sm">{children}</p> : null}
    </div>
  );
}
