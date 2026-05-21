import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { PublicGuard, AdminGuard } from './components/RouteGuards';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { Sidebar } from './components/Sidebar';
import { ThreeCanvas } from './components/ThreeCanvas';

// Pages
import { AccessRequest } from './pages/AccessRequest';
import { Register } from './pages/Register';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Articles } from './pages/Articles';
import { Courses } from './pages/Courses';
import { Methods } from './pages/Methods';
import { Library } from './pages/Library';
import { Journal } from './pages/Journal';
import { Platforms } from './pages/Platforms';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminContentCrud } from './pages/admin/AdminContentCrud';

// Layout Wrapper
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-transparent flex flex-col md:flex-row relative">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 relative pt-16 md:pt-0">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Persistent 3D canvas background with low-contrast particle field */}
        <div className="fixed inset-0 -z-10 bg-dark-pure pointer-events-none overflow-hidden">
          <ThreeCanvas />
        </div>

        {/* Global Router */}
        <Routes>
          {/* Public Authentication Onboarding Pages */}
          <Route 
            path="/request-access" 
            element={
              <PublicGuard>
                <AccessRequest />
              </PublicGuard>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicGuard>
                <Register />
              </PublicGuard>
            } 
          />
          <Route 
            path="/login" 
            element={
              <PublicGuard>
                <Login />
              </PublicGuard>
            } 
          />

          {/* Protected General User Section */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/articles" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Articles />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/courses" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Courses />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/methods" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Methods />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/library" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Library />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/journal" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Journal />
                </MainLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/platforms" 
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Platforms />
                </MainLayout>
              </ProtectedRoute>
            } 
          />

          {/* Protected Administration Section */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminGuard>
                  <MainLayout>
                    <AdminDashboard />
                  </MainLayout>
                </AdminGuard>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/content" 
            element={
              <ProtectedRoute>
                <AdminGuard>
                  <MainLayout>
                    <AdminContentCrud />
                  </MainLayout>
                </AdminGuard>
              </ProtectedRoute>
            } 
          />

          {/* Catch-all navigation fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
