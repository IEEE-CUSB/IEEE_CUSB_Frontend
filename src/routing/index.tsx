import { createBrowserRouter, RouteObject } from 'react-router-dom';
import { Layout } from '../shared/components/hoc/Layout';
import { PublicRoute } from '../shared/components/hoc/PublicRoute';
import {
  NotFoundPage,
  LoginPage,
  RegisterPage,
  UnderConstructionPage,
  EventDetailsPage,
  AboutUsPage,
  HomePage,
  CommitteesPage,
  AwardsPage,
  MembershipPage,
  VacancyDetailsPage,
} from './pages';
import EventsPage from './pages/EventsPage';
import { WorkshopsPage } from './pages/WorkshopsPage';
import { WorkshopDetailsPage } from './pages/WorkshopDetailsPage';
import { ProfilePage } from './pages/ProfilePage';
import SharedApplicationsPage from './pages/SharedApplicationsPage';
import SharedRegistrationsPage from './pages/SharedRegistrationsPage';
/**
 * Application Routes Configuration
 * Using React Router v6 Data APIs (createBrowserRouter)
 */

const routes: RouteObject[] = [
  // Auth Routes (no layout)
  {
    element: <PublicRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <HomePage />, // Home - Under Construction
      },
      {
        path: 'about',
        element: <AboutUsPage />, // About Us - Now Working!
      },
      {
        path: 'committees',
        element: <CommitteesPage />,
      },
      {
        path: 'events',
        element: <EventsPage />, // Events - Working
      },
      {
        path: 'events/:id',
        element: <EventDetailsPage />, // Event Details - Working
      },
      {
        path: 'workshops',
        element: <WorkshopsPage />, // Workshops - Working
      },
      {
        path: 'workshops/:id',
        element: <WorkshopDetailsPage />, // Workshop Details - Working
      },
      {
        path: 'join',
        element: <MembershipPage />,
      },
      {
        path: 'v/:id',
        element: <VacancyDetailsPage />,
      },
      {
        path: 'shared/applications/:token',
        element: <SharedApplicationsPage />,
      },
      {
        path: 'shared/registrations/:token',
        element: <SharedRegistrationsPage />,
      },
      // TODO: Legacy recruitment/vacancies/:id route kept for backward compatibility (users with old copied URLs). Remove this route later.
      {
        path: 'recruitment/vacancies/:id',
        element: <VacancyDetailsPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />, // Profile - working
      },
      {
        path: 'settings',
        element: <UnderConstructionPage />, // Settings - Under Construction
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
      {
        path: 'awards',
        element: <AwardsPage />, // Awards
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
