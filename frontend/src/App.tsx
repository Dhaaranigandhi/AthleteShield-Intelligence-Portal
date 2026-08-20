import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { AthleteDirectoryPage } from './pages/AthleteDirectoryPage';
import { AthleteDossierPage } from './pages/AthleteDossierPage';
import { RiskAnomaliesPage } from './pages/RiskAnomaliesPage';
import { NetworkAnalysisPage } from './pages/NetworkAnalysisPage';
import { InvestigationsPage } from './pages/InvestigationsPage';
import { InvestigationWorkspacePage } from './pages/InvestigationWorkspacePage';
import { InvestigationBriefReportPage } from './pages/InvestigationBriefReportPage';
import { ReportsPage } from './pages/ReportsPage';
import { ReportViewerPage } from './pages/ReportViewerPage';
import { DataManagementPage } from './pages/DataManagementPage';
import { DatasetDetailPage } from './pages/DatasetDetailPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedApp: React.FC = () => {
  const { user, token, isLoading, logout, login } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background-deep flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 font-mono text-xs text-brand-mint">
          <div className="w-8 h-8 border-2 border-brand-bright border-t-transparent rounded-full animate-spin" />
          <span>INITIALIZING ATHLETESHIELD PORTAL...</span>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return (
      <LoginPage
        onLoginSuccess={async (u) => {
          const pass = u.role === 'administrator' ? 'admin123' : u.role === 'investigator' ? 'investigator123' : 'analyst123';
          const username = u.role === 'administrator' ? 'admin' : u.role === 'investigator' ? 'investigator' : 'analyst';
          await login(username, pass);
        }}
      />
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AppLayout userRole={user.role} username={user.username} onLogout={logout} />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="athletes" element={<AthleteDirectoryPage />} />
        <Route path="athletes/:id" element={<AthleteDossierPage />} />
        <Route path="anomalies" element={<RiskAnomaliesPage />} />
        <Route path="investigations" element={<InvestigationsPage />} />
        <Route path="investigations/:id" element={<InvestigationWorkspacePage />} />
        <Route path="reports/investigation/:id" element={<InvestigationBriefReportPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="reports/:id" element={<ReportViewerPage />} />
        <Route path="datasets" element={<DataManagementPage />} />
        <Route path="datasets/:id" element={<DatasetDetailPage />} />
        <Route path="network" element={<NetworkAnalysisPage />} />
        <Route path="audit" element={<AuditLogsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ProtectedApp />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
