import { useRef, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import FeedbackCategory from "./components/FeedbackCategory";
import HowItWorks from "./components/HowItWorks";
import LostAndFound from "./components/LostAndFound";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ComplaintForm from "./components/ComplaintForm";
import UserDashboard from "./components/UserDashboard";
import AdminLayout from "./components/AdminLayout";
import Dashboard from "./components/admin/pages/Dashboard";
import Users from "./components/admin/pages/Users";
import Messages from "./components/admin/pages/Message";
import AdminLostAndFound from "./components/admin/pages/LostAndFound";
import Unauthorized from "./components/Unauthorized";
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/unauthorized" state={{ from: location }} replace />;
  }
  
  return children;
};

const AppContent = () => {
  const howItWorksRef = useRef(null);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const hash = location.hash;
    if (hash === '#how-it-works' && howItWorksRef.current) {
      setTimeout(() => {
        howItWorksRef.current.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [location]);

  return (
    <div className="app">
      {!isAdminRoute && <Navbar />}
      <main>
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/" 
            element={
              <>
                <HeroSection />
                <div id="feedback-section">
                  <FeedbackCategory />
                  <HowItWorks refProp={howItWorksRef} />
                  <LostAndFound />
                </div>
              </>
            } 
          />
          <Route path="/how-it-works" element={<HowItWorks refProp={howItWorksRef} />} />
          <Route path="/feedback-categories" element={<FeedbackCategory />} />
          <Route path="/lost-and-found" element={<LostAndFound />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<Navigate to="/#how-it-works" replace />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected User Routes */}
          <Route 
            path="/submit-complaint" 
            element={
              <ProtectedRoute>
                <ComplaintForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes - Nested under a single AdminRoute */}
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="messages" element={<Messages />} />
            <Route path="lost-and-found" element={<AdminLostAndFound />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
};

function App() {
  return <AppContent />;
}

export default App;