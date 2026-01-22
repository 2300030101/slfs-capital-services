
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const Login: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.EMPLOYEE);
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !password) {
      alert('Please enter Employee ID and Password');
      return;
    }
    login(role, employeeId);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-slate-900 p-12 text-center flex flex-col items-center">
          {/* Transparent logo with a subtle light tint to ensure the black "SLFS" part of the image is visible */}
          <div className="mb-6 bg-white/10 p-4 rounded-[2rem] backdrop-blur-md border border-white/5 shadow-inner">
            <img src="https://i.ibb.co/M9K40m3/slfs-logo.png" alt="SLFS Logo" className="h-28 w-auto object-contain drop-shadow-2xl" />
          </div>
          <h2 className="text-white text-3xl font-extrabold tracking-tight italic uppercase">SLFS CAPITAL</h2>
          <p className="text-slate-400 text-[10px] mt-3 uppercase tracking-[0.3em] font-black">Internal Access Point</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">User Role</label>
              <select 
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_0.75rem_center] bg-no-repeat"
              >
                <option value={UserRole.ADMIN}>Administrator</option>
                <option value={UserRole.LEAD}>Branch Lead / Manager</option>
                <option value={UserRole.EMPLOYEE}>Field Agent / Employee</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Employee ID</label>
              <input 
                type="text" 
                placeholder="SLFS-EMP-000"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Password</label>
              <input 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-[0.98] uppercase tracking-widest text-xs"
          >
            Authenticate Dashboard
          </button>

          <div className="text-center pt-2">
            <button type="button" className="text-[10px] text-blue-600 hover:underline font-black uppercase tracking-widest">Forgot credentials?</button>
          </div>
        </form>
        
        <div className="px-10 pb-10 text-center">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter leading-relaxed">Authorized access only. All activity is logged and monitored under SLFS Capital security protocols.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
