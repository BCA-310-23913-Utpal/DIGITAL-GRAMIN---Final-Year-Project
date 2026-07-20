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
import VillageTracker from './pages/VillageTracker';
import Announcements from './pages/Announcements';
import Feedback from './pages/Feedback';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import MapPage from './pages/Map';
import Schemes from './pages/Schemes';
import Transparency from './pages/Transparency';

// Protected Route Logic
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
      <div className="flex flex-col min-h-screen bg-slate-50 font-sans selection:bg-gov-blue/20 selection:text-gov-blue">
        
        {/* Navigation Layer */}
        <Routes>
          <Route path="/admin/login" element={null} />
          <Route path="/" element={!selectedRegion ? null : <Navbar />} />
          <Route path="/*" element={<Navbar />} />
        </Routes>

        <main className="flex-grow">
          <Routes>
            {/* 1. Public Citizen Flow */}
            <Route 
              path="/" 
              element={!selectedRegion ? <Landing /> : <UserDashboard />} 
            />
            <Route path="/complaint" element={<ComplaintSystem />} />
            
            {/* 2. Security Flow */}
            <Route path="/admin/login" element={<Login />} />

            {/* 3. Administrative Control (Protected) */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            {/* 4. Regional Field Operations (Protected) */}
            <Route 
              path="/employee/dashboard" 
              element={
                <ProtectedRoute role="EMPLOYEE">
                  <EmployeeDashboard />
                </ProtectedRoute>
              } 
            />
              <Route path="/village-tracker" element={<VillageTracker />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/transparency" element={<Transparency />} />

            {/* 5. System Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        {/* Global Footer (State of Bihar Branding) */}
        <footer className="bg-white border-t border-slate-200 py-12">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center font-black text-slate-400 border border-slate-200">
                  BR
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">Bihar Governance Portal</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Official State Infrastructure Registry</p>
                </div>
              </div>
              
              <div className="flex items-center gap-10">
                 <FooterLink label="Privacy Policy" />
                 <FooterLink label="Audit Log" />
                 <FooterLink label="State RTPS" />
                 <FooterLink label="NIC Bihar" />
              </div>

              <div className="text-center md:text-right">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                  © 2026 Government of Bihar · Digital India Mission<br/>Designed & Maintained by the State IT Department.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

const FooterLink = ({ label }) => (
  <a href="#" className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-gov-blue transition-colors">
    {label}
  </a>
);

export default App;
