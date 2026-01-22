
import React from 'react';

const Reports: React.FC = () => {
  const reportCategories = [
    { title: 'Operational Metrics', reports: ['Monthly Sanctions', 'Lead Conversion Ratio', 'TAT (Turnaround Time) Analysis'] },
    { title: 'Employee Performance', reports: ['Top Generators', 'Verification Accuracy', 'Regional Productivity'] },
    { title: 'Financial Summaries', reports: ['Commission Reconciliation', 'Bank-wise Lead Flow', 'NPA Early Warnings'] }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Executive Reporting</h1>
        <p className="text-sm font-medium text-slate-400 mt-0.5">Global insights and data export tools.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {reportCategories.map((cat) => (
          <div key={cat.title} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mr-2"></span>
              {cat.title}
            </h3>
            <ul className="space-y-4">
              {cat.reports.map((report) => (
                <li key={report} className="flex items-center justify-between group cursor-not-allowed">
                  <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-900">{report}</span>
                  <button disabled className="text-[10px] font-black uppercase text-blue-400 opacity-40">Coming Soon</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 text-white rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-2xl font-black mb-2 italic">Custom Data Export</h2>
          <p className="text-slate-400 text-sm max-w-md font-medium">Download raw lead data and system logs for external analysis. All exports are encrypted and logged.</p>
        </div>
        <button className="mt-6 md:mt-0 relative z-10 bg-white text-slate-900 font-black px-8 py-4 rounded-2xl hover:bg-blue-50 transition-all flex items-center">
          <span className="mr-2">📥</span> EXPORT DATA (.CSV)
        </button>
        <div className="absolute right-0 bottom-0 opacity-10 text-[120px] font-black pointer-events-none select-none italic tracking-tighter">DATA</div>
      </div>
    </div>
  );
};

export default Reports;
