
import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
      <div className="text-center max-w-md">
        <div className="text-9xl font-black text-slate-200 mb-8 italic">404</div>
        <h1 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Location Lost</h1>
        <p className="text-slate-500 mb-10 font-medium">The page you are looking for doesn't exist or has been moved within the SLFS network.</p>
        <Link to="/" className="inline-block bg-blue-600 text-white font-black px-10 py-4 rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">
          Back to Safety
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
