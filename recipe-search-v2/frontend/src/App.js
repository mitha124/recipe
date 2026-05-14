import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

import Navbar                  from './components/Layout/Navbar';
import Footer                  from './components/Layout/Footer';
import HomePage                from './pages/HomePage';
import RecipesPage             from './pages/RecipesPage';
import RecipeDetailPage        from './pages/RecipeDetailPage';
import IngredientSearch        from './pages/IngredientSearchPage';
import CreateRecipePage        from './pages/CreateRecipePage';
import EditRecipePage          from './pages/EditRecipePage';
import LoginPage               from './pages/LoginPage';
import RegisterPage            from './pages/RegisterPage';
import ProfilePage             from './pages/ProfilePage';
import EditProfilePage         from './pages/EditProfilePage';
import NotificationPage        from './pages/NotificationPage';
import NotificationSettingsPage from './pages/NotificationSettingsPage';
import DietRecipePage          from './pages/DietRecipePage';
import NotFoundPage            from './pages/NotFoundPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/"                         element={<HomePage />} />
            <Route path="/recipes"                  element={<RecipesPage />} />
            <Route path="/ingredient-search"        element={<IngredientSearch />} />
            <Route path="/diet-recipe"              element={<DietRecipePage />} />
            <Route path="/recipes/create"           element={<ProtectedRoute><CreateRecipePage /></ProtectedRoute>} />
            <Route path="/recipes/:id/edit"         element={<ProtectedRoute><EditRecipePage /></ProtectedRoute>} />
            <Route path="/recipes/:id"              element={<RecipeDetailPage />} />
            <Route path="/login"                    element={<LoginPage />} />
            <Route path="/register"                 element={<RegisterPage />} />
            <Route path="/profile/edit"             element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
            <Route path="/profile/:id"              element={<ProfilePage />} />
            <Route path="/notifications"            element={<ProtectedRoute><NotificationPage /></ProtectedRoute>} />
            <Route path="/profile/notification-settings" element={<ProtectedRoute><NotificationSettingsPage /></ProtectedRoute>} />
            <Route path="*"                         element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-right" toastOptions={{
          duration: 3500,
          style: { background:'#2c1010', color:'#fff', borderRadius:'12px', fontFamily:'Nunito, sans-serif', fontWeight:600 }
        }} />
      </div>
    </Router>
  );
}
export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
