import { Navigate } from 'react-router';
import type { RouteObject } from 'react-router';

import { AuthGuard } from '../core/auth/AuthGuard';
import { ShellRoutePlaceholder } from '../features/placeholders/ShellRoutePlaceholder';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AppShell } from './AppShell';

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <Navigate to="/about" replace />
      },
      {
        path: 'about',
        handle: { titleKey: 'anms.menu.about' },
        element: (
          <ShellRoutePlaceholder
            titleKey="anms.title.long"
            showChangeThemeAction
          />
        )
      },
      {
        path: 'feature-list',
        handle: { titleKey: 'anms.menu.features' },
        element: <ShellRoutePlaceholder titleKey="anms.features.title" />
      },
      {
        path: 'settings',
        handle: { titleKey: 'anms.menu.settings' },
        element: <SettingsPage />
      },
      {
        path: 'examples',
        handle: { titleKey: 'anms.examples.title' },
        children: [
          {
            index: true,
            element: <ShellRoutePlaceholder titleKey="anms.examples.title" />
          },
          {
            path: 'authenticated',
            handle: { titleKey: 'anms.examples.menu.auth' },
            element: (
              <AuthGuard>
                <ShellRoutePlaceholder titleKey="anms.examples.auth.title" />
              </AuthGuard>
            )
          }
        ]
      },
      {
        path: '*',
        element: <Navigate to="/about" replace />
      }
    ]
  }
];
