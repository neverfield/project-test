import { Navigate } from 'react-router';
import type { RouteObject } from 'react-router';

import { AuthGuard } from '../core/auth/AuthGuard';
import { AboutPage } from '../features/about/AboutPage';
import { ExamplesLayout } from '../features/examples/ExamplesLayout';
import { AuthenticatedPage } from '../features/examples/authenticated/AuthenticatedPage';
import { CrudPage } from '../features/examples/crud/CrudPage';
import { ElementsPage } from '../features/examples/elements/ElementsPage';
import { FormPage } from '../features/examples/form/FormPage';
import { NotificationsPage } from '../features/examples/notifications/NotificationsPage';
import { SimpleStateManagementPage } from '../features/examples/simple-state-management/SimpleStateManagementPage';
import { StockMarketPage } from '../features/examples/stock-market/StockMarketPage';
import { ThemingPage } from '../features/examples/theming/ThemingPage';
import { TodosPage } from '../features/examples/todos/TodosPage';
import { FeatureListPage } from '../features/feature-list/FeatureListPage';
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
            element: <StockMarketPage />
          },
          {
            path: 'theming',
            handle: { titleKey: 'anms.examples.menu.theming' },
            element: <ThemingPage />
          },
          {
            path: 'crud',
            handle: { titleKey: 'anms.examples.menu.crud' },
            element: <CrudPage />
          },
          {
            path: 'crud/:id',
            handle: { titleKey: 'anms.examples.menu.crud' },
            element: <CrudPage />
          },
          {
            path: 'simple-state-management',
            handle: { titleKey: 'anms.examples.menu.simple-state-management' },
            element: <SimpleStateManagementPage />
          },
          {
            path: 'form',
            handle: { titleKey: 'anms.examples.menu.form' },
            element: <FormPage />
          },
          {
            path: 'notifications',
            handle: { titleKey: 'anms.examples.menu.notifications' },
            element: <NotificationsPage />
          },
          {
            path: 'elements',
            handle: { titleKey: 'anms.examples.menu.elements' },
            element: <ElementsPage />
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
