import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';
import StoreList from './pages/StoreList';
import StoreDetails from './pages/StoreDetails';
import UserManagement from './pages/UserManagement';
import StoreManagement from './pages/StoreManagement';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Components
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        
        {/* Protected routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" />} />
          
          {/* Normal user routes */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="stores" element={<StoreList />} />
          <Route path="stores/:id" element={<StoreDetails />} />
          <Route path="profile" element={<Profile />} />
          
          {/* Admin routes */}
          <Route path="admin" element={
            <RoleRoute roles={['system_admin']}>
              <AdminDashboard />
            </RoleRoute>
          } />
          <Route path="admin/users" element={
            <RoleRoute roles={['system_admin']}>
              <UserManagement />
            </RoleRoute>
          } />
          <Route path="admin/stores" element={
            <RoleRoute roles={['system_admin']}>
              <StoreManagement />
            </RoleRoute>
          } />
          
          {/* Store owner routes */}
          <Route path="store-owner" element={
            <RoleRoute roles={['store_owner']}>
              <StoreOwnerDashboard />
            </RoleRoute>
          } />
          <Route path="store-owner/stores/:storeId" element={
            <RoleRoute roles={['store_owner']}>
              <StoreDetails />
            </RoleRoute>
          } />
        </Route>
        
        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </AuthProvider>
  );
}

export default App;
