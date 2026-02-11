
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import HeroCard from '../components/HeroCard';
import AnalyticsChart from '../components/AnalyticsChart';
import EmployeeLeaderboard from '../components/EmployeeLeaderboard';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { useUsers } from '../context/UserContext';
import { LeadStatus, UserRole } from '../types';

const Dashboard: React.FC = () => {
  const { leads } = useLeads();
  const { user } = useAuth();
  const { users } = useUsers();
  const navigate = useNavigate();

  // Branch visibility logic for stats
  const visibleLeads = useMemo(() => {
    if (user?.role === UserRole.ADMIN) return leads;
    if (user?.role === UserRole.LEAD) return leads.filter(l => l.branch === user?.branch);
    return leads.filter(l => l.createdBy === user?.id);
  }, [leads, user]);

  const handleStatClick = (statusFilter?: string) => {
    navigate(statusFilter ? `/leads?status=${statusFilter}` : '/leads');
  };

  const stats = [
    { label: 'Total Volume', value: visibleLeads.length, icon: '📊', color: 'indigo' as const, subtext: 'Application Count', onClick: () => handleStatClick() },
    { label: 'New Entries', value: visibleLeads.filter(l => l.status === LeadStatus.NEW).length, icon: '✨', color: 'blue' as const, subtext: 'Awaiting Action', onClick: () => handleStatClick(LeadStatus.NEW) },
    { label: 'In Verification', value: visibleLeads.filter(l => l.status === LeadStatus.UNDER_VERIFICATION).length, icon: '⏳', color: 'yellow' as const, subtext: 'Branch Vetting', onClick: () => handleStatClick(LeadStatus.UNDER_VERIFICATION) },
    { label: 'Verified', value: visibleLeads.filter(l => l.status === LeadStatus.VERIFIED).length, icon: '✅', color: 'green' as const, subtext: 'Ready for Bank', onClick: () => handleStatClick(LeadStatus.VERIFIED) },
    { label: 'Disbursal Process', value: visibleLeads.filter(l => l.status === LeadStatus.SENT_TO_BANK).length, icon: '🏦', color: 'indigo' as const, subtext: 'Bank Partners', onClick: () => handleStatClick(LeadStatus.SENT_TO_BANK) },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight italic">Operations Hub</h1>
          <p className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-[0.2em] flex items-center">
            <span className="w-3 h-3 bg-blue-600 rounded-full mr-3"></span>
            SLFS Capital Services • Internal Portal
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Access Jurisdiction</p>
          <div className="inline-flex items-center px-4 py-2 bg-white border-2 border-slate-100 rounded-2xl">
            <span className="text-lg mr-2">📍</span>
            <span className="text-sm font-black text-blue-600 uppercase tracking-widest">{user?.branch || 'Global'}</span>
          </div>
        </div>
      </div>

      <HeroCard />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AnalyticsChart leads={visibleLeads} />
        </div>
        <div className="lg:col-span-1">
          {/* Placeholder for future specific insights or notifications */}
          <EmployeeLeaderboard leads={visibleLeads} users={users} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col h-full">
          <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em]">Live Application Stream</h3>
            <button onClick={() => navigate('/leads')} className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Full Log →</button>
          </div>
          <div className="p-4 space-y-2">
            {visibleLeads.length > 0 ? visibleLeads.slice(0, 10).map((lead) => (
              <div
                key={lead.id}
                onClick={() => navigate(`/leads/${lead.id}`)}
                className="flex items-center justify-between p-5 hover:bg-slate-50 rounded-[1.5rem] cursor-pointer transition-all group"
              >
                <div className="flex items-center space-x-5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all text-sm">{lead.applicantName[0]}</div>
                  <div>
                    <p className="text-sm font-black text-slate-800 tracking-tight group-hover:text-blue-600 transition-colors">{lead.applicantName}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{lead.loanType}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest bg-blue-50 text-blue-600`}>{lead.status}</span>
                  <p className="text-[10px] text-slate-300 mt-2 font-black italic">₹{(lead.requestedAmount / 100000).toFixed(1)}L</p>
                </div>
              </div>
            )) : (
              <div className="p-20 text-center">
                <p className="text-sm font-bold text-slate-400 italic">No activity recorded for this branch.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
