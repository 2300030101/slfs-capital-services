
import React, { useMemo } from 'react';
import { Lead, User, LeadStatus } from '../types';

interface EmployeeLeaderboardProps {
    leads: Lead[];
    users: User[];
}

const EmployeeLeaderboard: React.FC<EmployeeLeaderboardProps> = ({ leads, users }) => {
    const topPerformers = useMemo(() => {
        const stats: Record<string, { total: number; approved: number }> = {};

        leads.forEach(lead => {
            if (!stats[lead.createdBy]) {
                stats[lead.createdBy] = { total: 0, approved: 0 };
            }
            stats[lead.createdBy].total += 1;

            // Check for success
            if ([LeadStatus.APPROVED, LeadStatus.VERIFIED, LeadStatus.SENT_TO_BANK].includes(lead.status)) {
                stats[lead.createdBy].approved += 1;
            }
        });

        return Object.entries(stats)
            .map(([userId, data]) => {
                const user = users.find(u => u.id === userId);
                return {
                    userId,
                    name: user?.name || 'Unknown Agent',
                    branch: user?.branch || 'N/A',
                    count: data.total,
                    rate: data.total > 0 ? Math.round((data.approved / data.total) * 100) : 0
                };
            })
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }, [leads, users]);

    return (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden p-8 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em] mb-1">Top Agents</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Volume & Quality</p>
                </div>
                <div className="bg-slate-50 text-[10px] font-black text-slate-400 px-3 py-1 rounded-lg uppercase tracking-widest">
                    This Month
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                            <th className="pb-4 pl-2">Agent</th>
                            <th className="pb-4 text-right">Vol</th>
                            <th className="pb-4 text-right pr-2">Pass Rate</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {topPerformers.length > 0 ? (
                            topPerformers.map((performer, index) => (
                                <tr key={performer.userId} className="group hover:bg-slate-50 transition-colors">
                                    <td className="py-4 pl-2">
                                        <div className="flex items-center space-x-3">
                                            <span className={`text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full ${index < 3 ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                                                {index + 1}
                                            </span>
                                            <div>
                                                <p className="text-xs font-bold text-slate-700">{performer.name}</p>
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-tight">{performer.branch.split(' ')[0]}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 text-right text-xs font-black text-slate-800">
                                        {performer.count}
                                    </td>
                                    <td className="py-4 pr-2 text-right">
                                        <span className={`
                                            text-[9px] font-black px-2 py-1 rounded-full
                                            ${performer.rate >= 70 ? 'bg-green-50 text-green-600' : ''}
                                            ${performer.rate >= 40 && performer.rate < 70 ? 'bg-yellow-50 text-yellow-600' : ''}
                                            ${performer.rate < 40 ? 'bg-slate-100 text-slate-500' : ''}
                                        `}>
                                            {performer.rate}%
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={3} className="py-8 text-center text-xs font-medium text-slate-400 italic">
                                    No data available
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EmployeeLeaderboard;
