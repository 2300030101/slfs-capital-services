
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Lead, LeadStatus } from '../types';

interface AnalyticsChartProps {
    leads: Lead[];
}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ leads }) => {
    const chartData = useMemo(() => {
        // Get last 4 months
        const months = [...Array(4)].map((_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - (3 - i)); // -3, -2, -1, 0
            return {
                date: d,
                label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                monthKey: d.toISOString().slice(0, 7) // YYYY-MM
            };
        });

        return months.map(({ label, monthKey }) => {
            const monthLeads = leads.filter(l => l.createdAt.startsWith(monthKey));

            // Processed = effectively "completed" work from that batch
            // Logic: Leads created in this month that have reached a terminal or near-terminal state
            // OR: We could look at "updatedAt", but standard velocity often tracks cohort performance.
            // Let's stick to "Current Status of leads created in this month" for cohort velocity.
            const processedCount = monthLeads.filter(l =>
                l.status === LeadStatus.VERIFIED ||
                l.status === LeadStatus.APPROVED ||
                l.status === LeadStatus.SENT_TO_BANK ||
                l.status === LeadStatus.REJECTED
            ).length;

            return {
                name: label,
                total: monthLeads.length,
                processed: processedCount
            };
        });
    }, [leads]);

    const totalLeads = chartData.reduce((acc, curr) => acc + curr.total, 0);
    const totalProcessed = chartData.reduce((acc, curr) => acc + curr.processed, 0);

    return (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden p-8 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em] mb-1">Performance Velocity</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Throughput (Last 4 Months)</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Completion Rate</p>
                    <p className="text-xs font-black text-emerald-500 uppercase tracking-[0.2em]">
                        {totalLeads > 0 ? Math.round((totalProcessed / totalLeads) * 100) : 0}%
                    </p>
                </div>
            </div>

            <div className="flex-1 min-h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold', fontFamily: 'sans-serif' }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'sans-serif' }}
                        />
                        <Tooltip
                            cursor={{ fill: '#f8fafc' }}
                            contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px', padding: '12px 16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                            labelStyle={{ color: '#94a3b8', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}
                            itemStyle={{ fontSize: '12px', fontWeight: 600, padding: 0 }}
                        />
                        <Bar
                            dataKey="total"
                            name="New Leads (Inflow)"
                            fill="#1e293b"
                            radius={[4, 4, 0, 0]}
                            barSize={30}
                        />
                        <Bar
                            dataKey="processed"
                            name="Processed (Strict)"
                            fill="#f97316"
                            radius={[4, 4, 0, 0]}
                            barSize={30}
                        />
                        <Legend
                            wrapperStyle={{ paddingTop: '20px' }}
                            iconType="rect"
                            iconSize={10}
                            className="text-[10px] uppercase font-bold text-slate-500"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default AnalyticsChart;
