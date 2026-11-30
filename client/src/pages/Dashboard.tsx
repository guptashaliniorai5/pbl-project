import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Building2, LogOut, GraduationCap, ShieldCheck, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import StudentDashboard from '../components/dashboards/StudentDashboard';
import WardenDashboard from '../components/dashboards/WardenDashboard';
import StaffDashboard from '../components/dashboards/StaffDashboard';

export default function Dashboard() {
  const { user, loading, demoLogin, logout } = useAuth();
  const { showToast } = useToast();
  const [switching, setSwitching] = useState(false);

  if (loading) {
    return (
      <main className="min-h-screen bg-nb-yellow nb-dots flex items-center justify-center p-6">
        <div className="bg-white border-2 border-black rounded-2xl p-6 nb-shadow-md font-heading text-xl font-extrabold">
          Loading HostelOS Session...
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleRoleSwitch = async (role: 'student' | 'warden' | 'staff') => {
    setSwitching(true);
    try {
      const updated = await demoLogin(role);
      showToast(`Switched to ${updated.name} (${updated.role.toUpperCase()})`);
    } catch {
      showToast('Failed to switch role. Check server connection.', 'error');
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="min-h-screen bg-nb-muted text-black">
      {/* Top Neo-Brutalist Command Bar */}
      <header className="sticky top-0 z-40 bg-nb-yellow border-b-2 border-black px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5" data-cursor="HOME">
              <div className="w-9 h-9 bg-black border-2 border-black rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-nb-yellow" />
              </div>
              <span className="font-heading text-xl font-extrabold tracking-tighter text-black">
                HostelOS
              </span>
            </Link>
            <span className="hidden sm:inline-block bg-white border-2 border-black rounded-lg px-2.5 py-0.5 font-heading text-xs font-extrabold uppercase">
              {user.role} Console
            </span>
          </div>

          {/* 1-Click Role Switcher Pill */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="hidden md:inline font-body text-xs font-bold text-black/75 mr-1">
              Quick Switch:
            </span>
            <button
              type="button"
              disabled={switching}
              onClick={() => handleRoleSwitch('student')}
              className={`px-3 py-1.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                user.role === 'student' ? 'bg-black text-nb-yellow' : 'bg-white text-black hover:bg-nb-sage'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Student
            </button>
            <button
              type="button"
              disabled={switching}
              onClick={() => handleRoleSwitch('warden')}
              className={`px-3 py-1.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                user.role === 'warden' || user.role === 'admin'
                  ? 'bg-black text-nb-yellow'
                  : 'bg-white text-black hover:bg-nb-sage'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Warden
            </button>
            <button
              type="button"
              disabled={switching}
              onClick={() => handleRoleSwitch('staff')}
              className={`px-3 py-1.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                user.role === 'staff' ? 'bg-black text-nb-yellow' : 'bg-white text-black hover:bg-nb-sage'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" /> Staff
            </button>

            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="ml-1 bg-white text-black px-3 py-1.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center gap-1 hover:bg-nb-charcoal hover:text-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Exit
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {user.role === 'student' && <StudentDashboard />}
        {(user.role === 'warden' || user.role === 'admin') && <WardenDashboard />}
        {user.role === 'staff' && <StaffDashboard />}
      </main>
    </div>
  );
}
