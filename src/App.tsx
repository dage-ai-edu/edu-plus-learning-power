import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PlatformProvider } from './context/PlatformContext';
import { ProtectedRoute } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { StudentHomePage } from './pages/StudentHomePage';
import { ParentCenterPage } from './pages/ParentCenterPage';
import { OrgAdminPage } from './pages/OrgAdminPage';
import { DiagnosticianWorkbenchPage } from './pages/DiagnosticianWorkbenchPage';
import { SuperAdminPage } from './pages/SuperAdminPage';

export default function App() {
  return (
    <PlatformProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentHomePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentCenterPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/org"
            element={
              <ProtectedRoute allowedRoles={['org_admin']}>
                <OrgAdminPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/diagnostician"
            element={
              <ProtectedRoute allowedRoles={['diagnostician', 'super_admin']}>
                <DiagnosticianWorkbenchPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <SuperAdminPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </PlatformProvider>
  );
}
