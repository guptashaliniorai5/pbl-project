import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, GraduationCap, ShieldCheck, Wrench, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, register, demoLogin } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erpId, setErpId] = useState('');
  const [hostelBlock, setHostelBlock] = useState('Block B');
  const [roomNumber, setRoomNumber] = useState('204');
  const [loading, setLoading] = useState(false);

  const handleDemo = async (role: 'student' | 'warden' | 'staff') => {
    setLoading(true);
    try {
      const u = await demoLogin(role);
      showToast(`Signed in as ${u.name} (${u.role.toUpperCase()})`);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Demo login failed. Ensure server & MongoDB are running.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        showToast(`Welcome back, ${u.name}!`);
      } else {
        const u = await register({
          name,
          email,
          password,
          erpId,
          hostelBlock,
          roomNumber,
          role: 'student',
        });
        showToast(`Account created for ${u.name}!`);
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Authentication failed.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-nb-yellow nb-dots py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="max-w-3xl w-full space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-white border-2 border-black rounded-xl px-4 py-2 font-heading font-bold text-sm nb-shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Landing
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-black border-2 border-black rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-nb-yellow" />
            </div>
            <span className="font-heading text-2xl font-extrabold tracking-tighter">HostelOS</span>
          </div>
        </div>

        {/* Quick Role Demo Bar */}
        <div className="bg-nb-charcoal text-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000]">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <div>
              <span className="bg-nb-yellow text-black font-heading text-xs font-extrabold uppercase px-2.5 py-1 rounded-lg">
                1-Click PBL Demo Switcher
              </span>
              <h2 className="font-heading text-2xl font-extrabold tracking-tighter mt-2">
                Instant Role Login (Zero Typing)
              </h2>
            </div>
            <span className="font-body text-xs text-nb-sage">
              Password for all demo accounts: <strong>demo123</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('student')}
              data-cursor="STUDENT"
              className="bg-nb-sage text-black border-2 border-black rounded-xl p-4 text-left shadow-[4px_4px_0px_0px_#000000] hover:bg-nb-yellow transition-colors"
            >
              <GraduationCap className="w-6 h-6 mb-2" />
              <div className="font-heading text-base font-extrabold">Student View</div>
              <div className="font-body text-xs text-black/80">Aryan · Block B 204</div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('warden')}
              data-cursor="WARDEN"
              className="bg-nb-yellow text-black border-2 border-black rounded-xl p-4 text-left shadow-[4px_4px_0px_0px_#000000] hover:bg-white transition-colors"
            >
              <ShieldCheck className="w-6 h-6 mb-2" />
              <div className="font-heading text-base font-extrabold">Warden / Admin</div>
              <div className="font-body text-xs text-black/80">Dr. Verma · Command Desk</div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('staff')}
              data-cursor="STAFF"
              className="bg-white text-black border-2 border-black rounded-xl p-4 text-left shadow-[4px_4px_0px_0px_#000000] hover:bg-nb-yellow transition-colors"
            >
              <Wrench className="w-6 h-6 mb-2" />
              <div className="font-heading text-base font-extrabold">Maintenance Staff</div>
              <div className="font-body text-xs text-black/80">Ramesh · Electrician</div>
            </button>
          </div>
        </div>

        {/* Standard Email/Password Auth Card */}
        <div className="bg-white border-2 border-black rounded-2xl p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000000]">
          <div className="flex items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`px-5 py-2 border-2 border-black rounded-xl font-heading font-extrabold text-sm ${
                mode === 'login' ? 'bg-black text-white' : 'bg-nb-muted text-black'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`px-5 py-2 border-2 border-black rounded-xl font-heading font-extrabold text-sm ${
                mode === 'register' ? 'bg-black text-white' : 'bg-nb-muted text-black'
              }`}
            >
              Register Student
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-heading text-xs font-extrabold uppercase mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aryan Sharma"
                    className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
                  />
                </div>
                <div>
                  <label className="block font-heading text-xs font-extrabold uppercase mb-1">
                    NIET ERP ID
                  </label>
                  <input
                    type="text"
                    value={erpId}
                    onChange={(e) => setErpId(e.target.value)}
                    placeholder="0261CSDS317"
                    className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
                  />
                </div>
                <div>
                  <label className="block font-heading text-xs font-extrabold uppercase mb-1">
                    Hostel Block
                  </label>
                  <select
                    value={hostelBlock}
                    onChange={(e) => setHostelBlock(e.target.value)}
                    className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm font-bold"
                  >
                    <option value="Block A">Block A</option>
                    <option value="Block B">Block B</option>
                    <option value="Block C">Block C</option>
                  </select>
                </div>
                <div>
                  <label className="block font-heading text-xs font-extrabold uppercase mb-1">
                    Room Number
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-heading text-xs font-extrabold uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@hostelos.in"
                  className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
                />
              </div>
              <div>
                <label className="block font-heading text-xs font-extrabold uppercase mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="nb-btn w-full sm:w-auto font-heading font-extrabold text-sm"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Sign In to HostelOS'
                  : 'Create Student Account'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
