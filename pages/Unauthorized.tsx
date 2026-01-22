
import React from 'react';
import { useNavigate } from 'react-router-dom';

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
      <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center max-w-lg shadow-2xl">
        <div className="text-6xl mb-6">🚫</div>
        <h1 className="text-2xl font-black text-slate-800 mb-4 uppercase tracking-tighter">Unauthorized Access</h1>
        <p className="text-slate-500 mb-8 font-medium">Your current credentials do not grant access to this restricted sector. This incident has been logged for security audit.</p>
        <div className="flex space-x-4">
          <button onClick={() => navigate(-1)} className="flex-1 border-2 border-slate-200 text-slate-500 font-bold py-3 rounded-xl hover:bg-slate-50">Go Back</button>
          <button onClick={() => navigate('/dashboard')} className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg">Return to Home</button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
