import React from 'react';

const HeroCard: React.FC = () => {
    return (
        <div className="relative group animate-in fade-in slide-in-from-bottom-5 duration-1000">
            {/* Main Premium Card */}
            <div className="bg-white rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-50 overflow-hidden relative transition-all duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-float">

                {/* Blue Gradient Header Segment */}
                <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 px-8 py-10 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-400/20 rounded-full -ml-10 -mb-10 blur-2xl"></div>

                    <div className="relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-100/80 mb-2">Portfolio Overview</p>
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-1">₹25,00,000</h2>
                        <p className="text-sm font-bold text-blue-100/90 flex items-center">
                            Estimated EMI: <span className="ml-2 px-2 py-0.5 bg-white/10 rounded text-xs">₹52,340 / month</span>
                        </p>
                    </div>
                </div>

                {/* Structured Loan Details */}
                <div className="px-8 py-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Loan Type</p>
                            <p className="text-sm font-black text-slate-800">Home Loan</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tenure</p>
                            <p className="text-sm font-black text-slate-800">60 Months</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Monthly EMI</p>
                            <p className="text-sm font-black text-slate-800">₹52,340</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Borrower</p>
                            <p className="text-sm font-black text-slate-800">Raj Kumar</p>
                        </div>
                    </div>

                    {/* Progress Bar Section */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-end">
                            <p className="text-[10px] font-black text-slate-800 uppercase tracking-[0.15em]">Loan Paid – <span className="text-blue-600">35%</span></p>
                            <p className="text-[9px] font-bold text-slate-400 italic">Next Payment: 05 Mar 2026</p>
                        </div>
                        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden p-[2px]">
                            <div
                                className="h-full bg-blue-600 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.4)] transition-all duration-1000 ease-out"
                                style={{ width: '35%' }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Status Card */}
            <div className="absolute -top-6 -right-4 md:-right-6 bg-white p-5 rounded-2xl shadow-[0_15px_30px_rgba(0,0,0,0.12)] border border-slate-50 flex items-center space-x-4 animate-float-delayed z-20 backdrop-blur-sm bg-white/95">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 shadow-inner">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
                <div>
                    <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                    </div>
                    <p className="text-xs font-black text-slate-900 mt-0.5">Approved</p>
                    <p className="text-[9px] font-bold text-green-600 uppercase tracking-tighter mt-0.5">Disbursement: In Progress</p>
                </div>
            </div>
        </div>
    );
};

export default HeroCard;
