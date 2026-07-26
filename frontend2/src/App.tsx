import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/shared/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

// Layout
import AppLayout from './components/layout/AppLayout';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AboutPage from './pages/AboutPage';
import ProjectsPage from './pages/ProjectsPage';
import DiscussionsPage from './pages/DiscussionsPage';
import WebinarsPage from './pages/WebinarsPage';
import BlogsPage from './pages/BlogsPage';
import ProfessorsPage from './pages/ProfessorsPage';
import StudentsPage from './pages/StudentsPage';
import BusinessesPage from './pages/BusinessesPage';
import ContactPage from './pages/ContactPage';
import FAQPage from './pages/FAQPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import CookiePolicyPage from './pages/CookiePolicyPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfessorProfile from './pages/ProfessorProfile';
import StudentProfile from './pages/StudentProfile';
import BusinessProfile from './pages/BusinessProfile';
import ProfilePage from './pages/ProfilePage';
import DashboardPage from './pages/DashboardPage';
import ModernDashboardPage from './pages/ModernDashboardPage';
import V2DashboardPage from './pages/V2DashboardPage';
import V3DashboardPage from './pages/V3DashboardPage';
import V4DashboardPage from './pages/V4DashboardPage';
import ConnectionsPage from './pages/ConnectionsPage';
import SuggestionsPage from './pages/SuggestionsPage';
import SearchPage from './pages/SearchPage';
import NotificationsPage from './pages/NotificationsPage';
import CreateProjectPage from './pages/CreateProjectPage';
import EditProjectPage from './pages/EditProjectPage';
import ProjectManagementPage from './pages/ProjectManagementPage';

// Global Styles
import '@/index.css';

function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          
          {/* Information Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route path="/cookie-policy" element={<CookiePolicyPage />} />
          
          {/* Content Pages */}
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/create" element={<CreateProjectPage />} />
          <Route path="/projects/edit/:projectId" element={<EditProjectPage />} />
          <Route path="/projects/manage/:projectId" element={<ProjectManagementPage />} />
          <Route path="/discussions" element={<DiscussionsPage />} />
          <Route path="/webinars" element={<WebinarsPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          
          {/* User Directory Pages */}
          <Route path="/professors" element={<ProfessorsPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/businesses" element={<BusinessesPage />} />
          
          {/* Protected Routes — require login, start inactivity timer */}
          <Route element={<ProtectedRoute />}>
            {/* Dashboard Pages */}
            <Route path="/dashboard" element={<ModernDashboardPage />} />
            <Route path="/dashboard/original" element={<DashboardPage />} />
            <Route path="/dashboard-v2" element={<V2DashboardPage />} />
            <Route path="/dashboard-v3" element={<V3DashboardPage />} />
            <Route path="/dashboard-v4" element={<V4DashboardPage />} />

            {/* Connections Page */}
            <Route path="/connections" element={<ConnectionsPage />} />

            {/* Suggestions Page */}
            <Route path="/connections/suggestions" element={<SuggestionsPage />} />

            {/* Search Page */}
            <Route path="/search" element={<SearchPage />} />

            {/* Notifications Page */}
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* Unified Profile Page */}
            <Route path="/profile" element={<ProfilePage />} />

            {/* Profile Pages */}
            <Route path="/professor-profile/:id" element={<ProfessorProfile />} />
            <Route path="/student-profile/:id" element={<StudentProfile />} />
            <Route path="/business-profile/:id" element={<BusinessProfile />} />
          </Route>
          
          {/* 404 Page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        
        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#2563eb',
              color: '#fff',
            },
            success: {
              style: {
                background: '#10b981',
              },
            },
            error: {
              style: {
                background: '#ef4444',
              },
            },
          }}
        />
      </AppLayout>
    </Router>
  );
}

export default App;