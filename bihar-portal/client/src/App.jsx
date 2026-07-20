import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';

// Components & Pages
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import UserDashboard from './pages/UserDashboard';
import ComplaintSystem from './pages/ComplaintSystem';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, role }) => {
  const { user } = useStore();
  if (!user) return <Navigate to="/admin/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  const selectedRegion = useStore((state) => state.selectedRegion);

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-50">
        {/* Navbar is only hidden on Landing and Login for clean UI */}
        <Routes>
          <Route path="/admin/login" element={null} />
          <Route path="/" element={!selectedRegion ? null : <Navbar />} />
          <Route path="/*" element={<Navbar />} />
        </Routes>

        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={!selectedRegion ? <Landing /> : <UserDashboard />} />
            <Route path="/complaint" element={<ComplaintSystem />} />
            <Route path="/admin/login" element={<Login />} />

            {/* Admin Protected Routes */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Employee Protected Routes */}
            <Route 
              path="/employee/dashboard" 
              element={
                <ProtectedRoute role="EMPLOYEE">
                  <EmployeeDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="bg-white border-t border-slate-200 py-8">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center text-[10px] font-black text-slate-500">BR</div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Bihar State Governance Portal</p>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">© 2026 Government of Bihar. Designed & Developed by State IT Centre.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
