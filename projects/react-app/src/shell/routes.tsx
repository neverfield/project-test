import { Navigate } from 'react-router';
import type { RouteObject } from 'react-router';

import { AuthGuard } from '../core/auth/AuthGuard';
import { AboutPage } from '../features/about/AboutPage';
import { ExamplesLayout } from '../features/examples/ExamplesLayout';
import { AuthenticatedPage } from '../features/examples/authenticated/AuthenticatedPage';
import { NotificationsPage } from '../features/examples/notifications/NotificationsPage';
import { TodosPage } from '../features/examples/todos/TodosPage';
import { FeatureListPage } from '../features/feature-list/FeatureListPage';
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
        element: <AboutPage />
      },
      {
        path: 'feature-list',
        handle: { titleKey: 'anms.menu.features' },
        element: <FeatureListPage />
      },
      {
        path: 'settings',
        handle: { titleKey: 'anms.menu.settings' },
        element: <SettingsPage />
      },
      {
        path: 'examples',
        handle: { titleKey: 'anms.examples.title' },
        element: <ExamplesLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="/examples/todos" replace />
          },
          {
            path: 'todos',
            handle: { titleKey: 'anms.examples.menu.todos' },
            element: <TodosPage />
          },
          {
            path: 'stock-market',
            handle: { titleKey: 'anms.examples.menu.stocks' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.stocks.title" />
            )
          },
          {
            path: 'theming',
            handle: { titleKey: 'anms.examples.menu.theming' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.theming.parent.title" />
            )
          },
          {
            path: 'crud',
            handle: { titleKey: 'anms.examples.menu.crud' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.crud.title" />
            )
          },
          {
            path: 'crud/:id',
            handle: { titleKey: 'anms.examples.menu.crud' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.crud.title" />
            )
          },
          {
            path: 'simple-state-management',
            handle: { titleKey: 'anms.examples.menu.simple-state-management' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.simple-state-management.title" />
            )
          },
          {
            path: 'form',
            handle: { titleKey: 'anms.examples.menu.form' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.form.title" />
            )
          },
          {
            path: 'notifications',
            handle: { titleKey: 'anms.examples.menu.notifications' },
            element: <NotificationsPage />
          },
          {
            path: 'elements',
            handle: { titleKey: 'anms.examples.menu.elements' },
            element: (
              <ShellRoutePlaceholder titleKey="anms.examples.elements.title" />
            )
          },
          {
            path: 'authenticated',
            handle: { titleKey: 'anms.examples.menu.auth' },
            element: (
              <AuthGuard>
                <AuthenticatedPage />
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
