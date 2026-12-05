import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './layouts/DashboardLayout';
import { MainLayout } from './layouts/MainLayout';
import { ThemeProvider } from './lib/theme';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CheckStatusPage } from './pages/CheckStatusPage';
import { EmergencyInfoPage } from './pages/EmergencyInfoPage';
import { FindHelpPage } from './pages/FindHelpPage';
import { HomePage } from './pages/HomePage';
import { NeedHelpPage } from './pages/NeedHelpPage';
import { OrgDashboardPage } from './pages/OrgDashboardPage';
import { OrganizationApplyPage } from './pages/OrganizationApplyPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { StaffLoginPage } from './pages/StaffLoginPage';
import { StoriesPage } from './pages/StoriesPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/find-help" element={<FindHelpPage />} />
              <Route path="/need-help" element={<NeedHelpPage />} />
              <Route path="/check-status" element={<CheckStatusPage />} />
              <Route path="/stories" element={<StoriesPage />} />
              <Route path="/questions" element={<QuestionsPage />} />
              <Route path="/organizations/apply" element={<OrganizationApplyPage />} />
              <Route path="/emergency" element={<EmergencyInfoPage />} />
              <Route path="/staff/login" element={<StaffLoginPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin', 'org_admin', 'volunteer']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/org" element={<OrgDashboardPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
