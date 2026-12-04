import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import './index.css';
import { AppShell } from './layout/AppShell';
import { ChangeLogPage } from './pages/ChangeLogPage';
import { ComingPage } from './pages/ComingPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { SECTIONS } from './sections';

const ready: Record<string, React.ReactNode> = {
  '/': <OverviewPage />,
  '/settings': <SettingsPage />,
  '/features': <FeaturesPage />,
  '/changes': <ChangeLogPage />,
};

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      ...SECTIONS.map((s) => ({ path: s.path, element: ready[s.path] ?? <ComingPage section={s} /> })),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
