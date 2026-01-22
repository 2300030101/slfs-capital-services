
import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { LeadStatus, UserRole } from '../types';

const LeadList: React.FC = () => {
  const { leads } = useLeads();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  useEffect(() => {
    const status = searchParams.get('status');
    if (status) {
      setStatusFilter(status);
    }
  }, [searchParams]);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      // 1. Branch visibility logic
      if (user?.role !== UserRole.ADMIN) {
        if (lead.branch !== user?.branch) return false;
      }
      
      // 2. Employee visibility (Only see own leads)
      if (user?.role === UserRole.EMPLOYEE) {
        if (lead.createdBy !== user.id) return false;
      }

      // 3. Search logic
      const matchesSearch = 
        lead.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        lead.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.mobile1.includes(searchTerm);

      // 4. Status logic
      const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [leads, searchTerm, statusFilter, user]);

  const getStatusStyle = (status: LeadStatus) => {
    switch (status) {
      case LeadStatus.NEW: return 'bg-blue-100 text-blue-700';
      case LeadStatus.UNDER_VERIFICATION: return 'bg-slate-100 text-slate-600';
      case LeadStatus.CORRECTION: return 'bg-orange-100 text-orange-700';
      case LeadStatus.VERIFIED: return 'bg-yellow-100 text-yellow-700';
      case LeadStatus.APPROVED: return 'bg-green-100 text-green-700';
      case LeadStatus.REJECTED: return 'bg-red-100 text-red-700';
      case LeadStatus.SENT_TO_BANK: return 'bg-indigo-600 text-white';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight italic">Application Pool</h1>
          <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest">
            {user?.role === UserRole.ADMIN ? 'Global Operational Visibility' : `Internal Branch Access: ${user?.branch}`}
          </p>
        </div>
        {user?.role === UserRole.EMPLOYEE && (
          <Link to="/create-lead" className="bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-8 rounded-xl shadow-lg shadow-blue-100 flex items-center transition-all active:scale-95">
            <span className="mr-2">➕</span> Create Lead
          </Link>
        )}
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-5 items-center">
        <div className="flex-grow relative w-full">
          <span className="absolute left-4 top-3 text-slate-400">🔍</span>
          <input 
            type="text" 
            placeholder="Search Applicant, Lead ID or Mobile..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium transition-all"
          />
        </div>
        <div className="w-full md:w-56">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none font-bold text-xs uppercase tracking-widest text-slate-500 focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Statuses</option>
            {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                <th className="px-8 py-5">Lead Identity</th>
                <th className="px-8 py-5">Applicant Details</th>
                <th className="px-8 py-5">Product Info</th>
                <th className="px-8 py-5">Amount (₹)</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length > 0 ? filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <p className="font-mono text-[10px] font-black text-blue-600 mb-1">{lead.id}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{lead.branch}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-black text-slate-800 text-sm tracking-tight">{lead.applicantName}</p>
                    <p className="text-[10px] font-bold text-slate-400">{lead.mobile1}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs text-slate-700 font-bold">{lead.loanType}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase italic">{lead.subLoanType}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm text-slate-900 font-black">₹{lead.requestedAmount.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`text-[9px] uppercase font-black px-3 py-1.5 rounded-full tracking-wider ${getStatusStyle(lead.status)}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <Link to={`/leads/${lead.id}`} className="inline-block bg-white border border-slate-200 text-slate-800 hover:bg-slate-900 hover:text-white font-black text-[10px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-xl transition-all shadow-sm">
                      Details
                    </Link>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-8 py-24 text-center">
                    <div className="max-w-xs mx-auto space-y-3">
                      <div className="text-4xl">📁</div>
                      <p className="text-sm font-bold text-slate-400 italic leading-relaxed">No application records found matching your branch or filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeadList;
