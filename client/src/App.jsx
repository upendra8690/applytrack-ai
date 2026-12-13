import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import { PageSkeleton } from './components/Skeleton.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Each page loads when it is first opened, which keeps the first download small.
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage.jsx'));
const BoardPage = lazy(() => import('./pages/BoardPage.jsx'));
const ApplicationFormPage = lazy(() => import('./pages/ApplicationFormPage.jsx'));
const InterviewsPage = lazy(() => import('./pages/InterviewsPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));

export default function App() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="board" element={<BoardPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="applications/new" element={<ApplicationFormPage />} />
            <Route path="applications/:id/edit" element={<ApplicationFormPage />} />
            <Route path="interviews" element={<InterviewsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
