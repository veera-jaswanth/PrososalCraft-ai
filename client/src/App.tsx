import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Stage 2 Pages
import Research from './pages/Research';
import KnowledgeBase from './pages/KnowledgeBase';
import ProposalsList from './pages/ProposalsList';
import GenerateProposal from './pages/GenerateProposal';
import ProposalEditor from './pages/ProposalEditor';
import ProposalPreview from './pages/ProposalPreview';

// Stage 1 Pages
import Dashboard from './pages/Dashboard';
import Prospects from './pages/Prospects';
import AddProspect from './pages/AddProspect';
import EditProspect from './pages/EditProspect';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token && !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Only Route (for login/register)
const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (token || user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1E293B',
              color: '#FFFFFF',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
              fontWeight: 500,
              padding: '10px 16px',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#FFFFFF',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#FFFFFF',
              },
            },
          }}
        />

        <Routes>
          {/* Public Authentication Routes */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <Register />
              </PublicOnlyRoute>
            }
          />

          {/* Protected Application Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/prospects"
            element={
              <ProtectedRoute>
                <Prospects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/prospects/new"
            element={
              <ProtectedRoute>
                <AddProspect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/prospects/:id/edit"
            element={
              <ProtectedRoute>
                <EditProspect />
              </ProtectedRoute>
            }
          />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Navigate to="/register" replace />} />

          {/* Stage 2 Protected Routes */}
          <Route
            path="/proposals"
            element={
              <ProtectedRoute>
                <ProposalsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/prospects/:id/research"
            element={
              <ProtectedRoute>
                <Research />
              </ProtectedRoute>
            }
          />
          <Route
            path="/knowledge"
            element={
              <ProtectedRoute>
                <KnowledgeBase />
              </ProtectedRoute>
            }
          />
          <Route
            path="/proposals/generate"
            element={
              <ProtectedRoute>
                <GenerateProposal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/proposals/:id/edit"
            element={
              <ProtectedRoute>
                <ProposalEditor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/proposals/:id/preview"
            element={
              <ProtectedRoute>
                <ProposalPreview />
              </ProtectedRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
