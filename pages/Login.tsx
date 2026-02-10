
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const Login: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.EMPLOYEE);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);
  const [diagnosticStatus, setDiagnosticStatus] = useState<string | null>(null);

  const { login, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect immediately if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      console.log('[Login] Session verified. Redirecting to dashboard...');
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const runDiagnostic = async () => {
    setDiagnosticStatus('Pinging SLFS cluster...');
    const url = import.meta.env.VITE_SUPABASE_URL;
    try {
      const start = Date.now();
      const res = await fetch(`${url}/auth/v1/health`, { method: 'GET' });
      const duration = Date.now() - start;
      if (res.ok) {
        setDiagnosticStatus(`✅ CLUSTER ONLINE: ping ${duration}ms. redundant circuits active.`);
      } else {
        setDiagnosticStatus(`⚠️ CLUSTER DEGRADED: status ${res.status}. protocol interference.`);
      }
    } catch (err: any) {
      setDiagnosticStatus(`❌ CLUSTER UNREACHABLE: ${err.message}. verify local network proxy.`);
    }
  };

  const forceClearSession = async () => {
    setDiagnosticStatus('Attempting emergency session purge...');
    try {
      await logout();
      localStorage.clear();
      sessionStorage.clear();
      setDiagnosticStatus('✅ SESSION PURGED: All local caches cleared. Please refresh (Ctrl+F5) and try again.');
    } catch (err: any) {
      setDiagnosticStatus(`❌ PURGE FAILED: ${err.message}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes('your-project-url')) {
      setError('SYSTEM ALERT: Supabase endpoint invalid. verify .env configuration.');
      return;
    }

    if (!email || !password) {
      setError('SECURITY ALERT: Missing identity credentials.');
      return;
    }

    setIsSubmitting(true);

    // Safety timeout: 10 seconds
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('HANDSHAKE TIMEOUT: The network uplink is too slow.')), 10000);
    });

    try {
      console.log('[Login] Initiating handshake for:', email);

      const loginPromise = login(email, password);
      const result = await Promise.race([loginPromise, timeoutPromise]) as { error: any };

      if (result && result.error) {
        console.error('[Login] Rejection:', result.error);
        setError(result.error.message || 'AUTHORIZATION FAILED: verify key string.');
      } else {
        console.log('[Login] Handshake complete. Access granted.');
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error('[Login] Critical failure:', err);
      setError(err.message || 'SYSTEM FAILURE: an unexpected logic fault occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const loginTypes = [
    { id: UserRole.ADMIN, label: 'Administrator', icon: '🛡️', desc: 'Full System Control' },
    { id: UserRole.LEAD, label: 'Branch Manager', icon: '🏢', desc: 'Inland Branch Operations' },
    { id: UserRole.EMPLOYEE, label: 'Field Agent', icon: '💼', desc: 'Direct Customer Interface' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 font-sans">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100/50 rounded-full blur-[120px] -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-200/50 rounded-full blur-[120px] -ml-48 -mb-48"></div>
      </div>

      <div className="max-w-xl w-full flex flex-col gap-6 relative z-10 transition-all duration-300">
        <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200 overflow-hidden border border-white">
          <div className="grid md:grid-cols-5 h-full">
            {/* Left Side - Identity */}
            <div className="md:col-span-2 bg-slate-900 p-8 flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-white/10 p-4 rounded-3xl backdrop-blur-xl border border-white/10 shadow-2xl">
                <img src="/logo.png" alt="SLFS Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h2 className="text-white text-2xl font-black tracking-tighter uppercase italic">SLFS Capital</h2>
                <p className="text-blue-500 text-[9px] font-black uppercase tracking-[0.2em] mt-2">Internal Operations Portal</p>
              </div>
              <div className="pt-8 border-t border-white/5 w-full">
                <p className="text-slate-500 text-[10px] font-bold leading-relaxed">Secure Access Protocol Enabled v4.2.5</p>
              </div>
            </div>

            {/* Right Side - Form */}
            <div className="md:col-span-3 p-10">
              <div className="mb-8 text-center md:text-left">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">System Authentication</h3>
                <p className="text-sm text-slate-400 font-medium mt-1">Select your role to continue</p>
              </div>

              {/* Role Switcher */}
              <div className="grid grid-cols-3 gap-2 mb-8 p-1.5 bg-slate-100 rounded-2xl">
                {loginTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setRole(type.id)}
                    className={`flex flex-col items-center py-3 px-2 rounded-xl transition-all duration-300 ${role === type.id
                      ? 'bg-white shadow-md scale-105'
                      : 'text-slate-400 hover:text-slate-600'
                      }`}
                  >
                    <span className="text-xl mb-1">{type.icon}</span>
                    <span className={`text-[9px] font-black uppercase tracking-tight ${role === type.id ? 'text-blue-600' : ''}`}>{type.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex flex-col gap-2 transition-all animate-shake">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <p className="text-xs font-bold text-red-600 leading-tight uppercase tracking-tight">{error}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Network Identity (Email)</label>
                    <input
                      type="email"
                      placeholder="email@slfs-capital.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Security Key</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full relative group bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-[0.98] overflow-hidden flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-80 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span className="uppercase tracking-[0.15em] text-xs">Communicating...</span>
                    </div>
                  ) : (
                    <>
                      <span className="uppercase tracking-[0.15em] text-xs">Authorize {role.split(' ')[0]} Access</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Diagnostic Utility - Aggressive Cache Busting Help */}
        <div className="bg-slate-900/5 backdrop-blur-sm border border-slate-200 rounded-3xl p-6 transition-all">
          <button
            onClick={() => setDiagnosticOpen(!diagnosticOpen)}
            className="w-full flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-800 transition-colors"
          >
            <span>Connectivity & Recovery Terminal</span>
            <span className="text-lg">{diagnosticOpen ? '−' : '+'}</span>
          </button>

          {diagnosticOpen && (
            <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="p-3 bg-red-600 text-white rounded-xl text-[9px] font-black uppercase tracking-tight">
                ⚠️ Critical: If you see "v4.2.1" in the left panel, your browser is using OLD cached code. Please press Ctrl+F5 now.
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={runDiagnostic}
                  className="px-4 py-2 bg-slate-900 text-white text-[9px] font-black uppercase rounded-lg hover:bg-slate-800 transition-all active:scale-95"
                >
                  Test Connection
                </button>
                <button
                  onClick={forceClearSession}
                  className="px-4 py-2 bg-red-100 text-red-600 text-[9px] font-black uppercase rounded-lg hover:bg-red-200 transition-all active:scale-95"
                >
                  Force Clear Session
                </button>
              </div>

              {diagnosticStatus && (
                <div className="p-3 bg-white/80 rounded-xl border border-slate-100 font-mono text-[9px] text-slate-600 break-words">
                  {diagnosticStatus}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;

