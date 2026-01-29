
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AboutUs: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col bg-white animate-in fade-in duration-700">
            {/* NAVBAR */}
            <nav className="bg-white border-b py-4 px-8 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <Link to="/" className="flex items-center space-x-2">
                    <img src="/logo.png" alt="SLFS Logo" className="h-12 w-auto object-contain" />
                    <div className="flex flex-col border-l border-slate-200 pl-3 ml-1">
                        <span className="font-black text-base text-slate-800 tracking-tighter leading-none uppercase">SLFS CAPITAL</span>
                    </div>
                </Link>

                <div className="hidden md:flex items-center space-x-8">
                    <Link to="/" className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight">Home</Link>
                    <Link to="/about-us" className="text-sm font-black text-blue-600 uppercase tracking-tight">About Us</Link>
                    <Link to="/" className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight">Services</Link>
                    <a href="#" className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight">Contact Us</a>
                </div>

                <div className="flex items-center space-x-4">
                    <Link
                        to={isAuthenticated ? "/dashboard" : "/login"}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-xl transition-all shadow-md active:scale-95 text-sm"
                    >
                        {isAuthenticated ? "Dashboard" : "Login"}
                    </Link>
                </div>
            </nav>

            <main className="flex-grow">
                {/* HERO / HEADER SECTION */}
                <section className="bg-slate-900 py-20 px-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10">
                        <div className="absolute top-10 left-10 w-64 h-64 bg-blue-500 rounded-full blur-[120px]"></div>
                        <div className="absolute bottom-10 right-10 w-64 h-64 bg-blue-500 rounded-full blur-[120px]"></div>
                    </div>
                    <div className="relative z-10">
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight uppercase">About Our Company</h1>
                        <div className="w-20 h-1.5 bg-blue-600 mx-auto rounded-full mb-6"></div>
                        <p className="text-slate-400 max-w-2xl mx-auto font-medium text-lg leading-relaxed">
                            Empowering individuals and businesses with smart financial solutions since 2010.
                        </p>
                    </div>
                </section>

                {/* CONTENT SECTION */}
                <section className="py-24 px-8 bg-white">
                    <div className="max-w-7xl mx-auto">
                        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col md:flex-row items-stretch">
                            <div className="w-full md:w-1/2 p-10 flex items-center justify-center bg-slate-50 border-b md:border-b-0 md:border-r border-slate-100">
                                <div className="relative group p-10">
                                    <div className="absolute -inset-4 bg-blue-100 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                                    <img
                                        src="/about_us_house.png"
                                        alt="Smart India Associates Illustration"
                                        className="relative w-full h-auto max-w-sm object-contain transform group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>
                            </div>

                            <div className="w-full md:w-1/2 p-10 md:p-20 flex flex-col justify-center">
                                <div className="mb-12">
                                    <span className="text-blue-600 font-black text-xs uppercase tracking-[0.3em] mb-4 block">Our Identity</span>
                                    <h3 className="text-3xl font-black text-slate-900 mb-8 uppercase tracking-wide">
                                        Smart India Associates
                                    </h3>
                                    <div className="space-y-6">
                                        <p className="text-slate-600 font-medium leading-relaxed text-base">
                                            Home mortgage loans, home purchase loans, home construction loans, commercial property mortgage loans, commercial property purchase loans, commercial property construction loans, open plot mortgage loans, open plot purchase loans, plot purchase and construction loans, school and college property mortgage loans.
                                        </p>
                                        <p className="text-slate-600 font-medium leading-relaxed text-base">
                                            Hospital loans, doctors loans, factory loans, industrial loans, agriculture crop loans, educational loans, personal loans, business loans, OB for on salary OD on business, OD on agriculture.
                                        </p>
                                        <p className="text-slate-600 font-medium leading-relaxed text-base">
                                            Bank transfer, mills, function halls, shopping complex, factory property mortgage loans.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-10 border-t border-slate-100">
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                                            <span className="text-sm">🛡️</span>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Trust</p>
                                            <p className="text-sm font-bold text-slate-800">Reliable Partner</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                                            <span className="text-sm">⚡</span>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Speed</p>
                                            <p className="text-sm font-bold text-slate-800">Fast Approvals</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* FOOTER */}
            <footer className="bg-slate-900 text-slate-400 py-12 px-8 border-t border-slate-800">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center space-x-4">
                        <img src="/logo.png" alt="SLFS Logo" className="h-10 w-auto object-contain bg-white/10 p-1 rounded-lg" />
                        <span className="text-white font-black text-lg tracking-tight uppercase">SLFS Capital</span>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest">© 2026 SLFS CAPITAL SERVICES PVT. LTD.</p>
                    <div className="flex space-x-6">
                        <Link to="/" className="hover:text-white transition-colors text-xs font-black uppercase tracking-widest">Home</Link>
                        <Link to="/about-us" className="text-white text-xs font-black uppercase tracking-widest">About Us</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default AboutUs;
