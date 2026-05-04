import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotesProvider } from './context/NotesContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import NoteDetail from './pages/NoteDetail';
import About from './pages/About';
import Reminders from './pages/Reminders';
import Analytics from './pages/Analytics';
import CreateNoteModal from './components/CreateNoteModal';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Separate component to handle routing logic
function AppRoutes() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { isAuthenticated, loading } = useAuth();

  const handleCreateNote = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <Routes>
        {/* Public Routes - Only accessible when not authenticated */}
        {!isAuthenticated ? (
          <>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            {/* Protected Routes - Only accessible when authenticated */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/dashboard"
              element={
                <Layout onCreateNote={handleCreateNote}>
                  <Dashboard />
                </Layout>
              }
            />
            <Route
              path="/notes/:id"
              element={
                <Layout onCreateNote={handleCreateNote}>
                  <NoteDetail />
                </Layout>
              }
            />
            <Route
              path="/reminders"
              element={
                <Layout onCreateNote={handleCreateNote}>
                  <Reminders />
                </Layout>
              }
            />
            <Route
              path="/about"
              element={
                <Layout onCreateNote={handleCreateNote}>
                  <About />
                </Layout>
              }
            />
            <Route
              path="/analytics"
              element={
                <Layout onCreateNote={handleCreateNote}>
                  <Analytics />
                </Layout>
              }
            />
            {/* Redirect any other routes to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </>
        )}
      </Routes>

      {/* Create Note Modal */}
      {isAuthenticated && (
        <CreateNoteModal
          open={showCreateModal}
          onClose={handleCloseCreateModal}
        />
      )}

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--toast-background)',
            color: 'var(--toast-foreground)',
            border: '1px solid var(--toast-border)',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <NotesProvider>
            <AppRoutes />
          </NotesProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
