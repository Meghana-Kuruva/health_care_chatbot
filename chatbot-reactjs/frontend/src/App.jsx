import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './components/Auth';
import DoctorDashboard from './components/DoctorDashboard';
import PatientDashboard from './components/PatientDashboard';
import LandingPage from './components/LandingPage';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

  return (
    <Router>
      <div className="min-h-screen bg-[#F8FAFC]">
        <Routes>
          <Route path="/" element={token ? (user.role === 'doctor' ? <Navigate to="/doctor/dashboard" /> : <Navigate to="/patient/dashboard" />) : <LandingPage />} />

          <Route path="/auth" element={token ? <Navigate to="/" /> : <Auth setToken={setToken} setUser={setUser} />} />

          <Route path="/doctor/dashboard" element={token && user.role === 'doctor' ? <DoctorDashboard user={user} /> : <Navigate to="/auth" />} />

          <Route path="/patient/dashboard" element={token && user.role === 'patient' ? <PatientDashboard user={user} /> : <Navigate to="/auth" />} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
