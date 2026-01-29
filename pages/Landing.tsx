
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const services = [
    { title: 'Personal Loan', icon: '👤', desc: 'Flexible loans for personal milestones.', benefit: 'Low Interest' },
    { title: 'Home Loan', icon: '🏠', desc: 'Own your dream house easily.', benefit: '95% Success' },
    { title: 'Business Loan', icon: '💼', desc: 'Scale with easy credit lines.', benefit: 'Fast Approval' },
    { title: 'Vehicle Loan', icon: '🚗', desc: 'Drive home your dream car.', benefit: 'Minimal Docs' },
    { title: 'Gold Loan', icon: '💍', desc: 'Instant liquidity against gold.', benefit: 'Instant Cash' },
    { title: 'Property Loan', icon: '🏢', desc: 'Unlock value from real estate.', benefit: 'High Value' },
  ];

  const partners = [
    'SBI Home Loans', 'Axis Bank', 'Yes Bank', 'Union Bank', 'FedBank',
    'Aditya Birla Capital', 'Kotak Mahindra', 'ICICI Bank', 'HDFC Bank', 'Piramal Finance',
    'Vistaar Finance', 'Hinduja Housing', 'Muthoot Fincorp', 'Chola Finance', 'AU Small Finance',
    'Tata Capital', 'PNB', 'Bajaj Finserv', 'DCB Bank', 'Aadhar Housing',
    'Truhome Finance', 'HomeFirst', 'JM Financial', 'IIFL Home Loan', 'UGRO Capital',
    'Equitas Small Finance', 'Tyger Home Finance', 'Motilal Oswal', 'Sammaan Capital', 'Finnable',
    'InCred Finance', 'Unity Small Finance', 'WeRize', 'HDFC Credila', 'Manappuram Finance',
    'Repco Home Finance', 'Altum Credo', 'Hero Fincorp', 'Protium Finance', 'Indostar Capital',
    'Edelweiss', 'Optima Finance', 'Avanse', 'Flexi Loans', 'HDB Financial',
    'Hindustan Finance', 'Mahindra Finance', 'Northern Arc', 'Lendingkart', 'TVS Credit'
  ];

  const trustIndicators = [
    { label: 'RBI Registered Partners', icon: '🏦' },
    { label: 'Secure Data Processing', icon: '🛡️' },
    { label: '24-Hour Lead Turnaround', icon: '⚡' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white animate-in fade-in duration-700">
      <nav className="bg-white border-b py-2 px-8 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <Link to="/" className="flex items-center space-x-2">
          <img src="/logo.png" alt="SLFS Logo" className="h-16 w-auto object-contain" />
          <div className="flex flex-col border-l border-slate-200 pl-3 ml-1">
            <span className="font-black text-lg text-slate-800 tracking-tighter leading-none uppercase">SLFS CAPITAL SERVICES</span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Smarrt India Associates</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight">Home</Link>
          <Link
            to="/about-us"
            className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight"
          >
            About Us
          </Link>
          <button
            onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight"
          >
            Services
          </button>
          <a href="#" className="text-sm font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-tight">Contact Us</a>
        </div>

        <div className="flex items-center space-x-4">
          <Link
            to={isAuthenticated ? "/dashboard" : "/login"}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-md active:scale-95"
          >
            {isAuthenticated ? "Go to Dashboard" : "Employee Login"}
          </Link>
        </div>
      </nav>

      <main className="flex-grow">
        {/* HERO SECTION */}
        <section className="relative bg-white overflow-hidden">
          <div className="absolute top-0 left-0 w-24 h-full bg-slate-900/5 hidden lg:block"></div>

          <div className="w-full flex flex-col lg:flex-row items-stretch min-h-[600px]">
            <div className="w-full lg:w-1/2 p-8 md:p-16 flex flex-col justify-center relative z-10 bg-white">
              <div className="flex items-center space-x-4 mb-6">
                <div className="h-0.5 w-12 bg-blue-600"></div>
                <span className="text-blue-600 font-black text-xs uppercase tracking-[0.3em]">
                  To your golden future
                </span>
              </div>

              <span className="bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full border border-slate-200 mb-6 inline-block w-fit">
                Fintech Excellence Since 2010
              </span>

              <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight tracking-tight text-slate-900">
                Connecting <span className="text-blue-600 italic">Customers</span> <br />
                with the Right Banks.
              </h1>

              <p className="text-lg text-slate-500 font-medium mb-10 max-w-lg leading-relaxed">
                Faster, smarter loan approvals through our dedicated internal processing network. Make your dream home a reality with SLFS Capital.
              </p>

              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  to={isAuthenticated ? "/dashboard" : "/login"}
                  className="bg-slate-900 text-white font-black py-4 px-10 rounded-2xl text-base shadow-xl transition-all hover:bg-black hover:-translate-y-1 active:scale-95 text-center"
                >
                  {isAuthenticated ? "Enter Dashboard Portal" : "Internal Portal Access"}
                </Link>
                <button
                  onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-white border-2 border-slate-100 text-slate-600 font-bold py-4 px-10 rounded-2xl text-base hover:bg-slate-50 hover:border-slate-200 transition-all flex items-center justify-center"
                >
                  Explore Loan Products ↓
                </button>
              </div>

              <div className="mt-12 p-6 bg-slate-900 rounded-2xl lg:rounded-l-none lg:-ml-16 shadow-2xl relative">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
                <p className="text-white text-sm font-medium leading-relaxed italic opacity-90">
                  "Don't keep the dream of your own home as a dream, make your dream come true with SLFS Capital Services."
                </p>
              </div>
            </div>

            <div className="w-full lg:w-1/2 relative bg-slate-50 overflow-hidden min-h-[400px] lg:min-h-full">
              <div className="absolute inset-0">
                <img
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1973&auto=format&fit=crop"
                  alt="Modern House"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-white via-white/10 to-transparent lg:block hidden"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent lg:hidden"></div>
              </div>

              <div className="absolute bottom-8 right-8 lg:bottom-16 lg:right-16 bg-white/95 backdrop-blur-sm p-4 rounded-[2rem] shadow-2xl border border-white max-w-[280px]">
                <div className="flex items-center space-x-4">
                  <div className="flex -space-x-3">
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=100&auto=format&fit=crop" alt="Customer" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop" alt="Customer" />
                    <div className="w-10 h-10 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white uppercase tracking-tighter">+5k</div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none">Trust Factor</p>
                    <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Happy Homeowners</p>
                  </div>
                </div>
              </div>

              <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-blue-600 rounded-tr-3xl"></div>
            </div>
          </div>
        </section>


        {/* Trust Bar */}
        <section className="bg-slate-50 border-y border-slate-100 py-10">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex flex-wrap justify-center md:justify-between gap-8">
              {trustIndicators.map(indicator => (
                <div key={indicator.label} className="flex items-center space-x-4 bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                  <span className="text-2xl">{indicator.icon}</span>
                  <span className="text-xs font-black text-slate-600 uppercase tracking-widest">{indicator.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Financial Solutions Section */}
        <section id="products-section" className="py-24 px-8 max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Our Financial Solutions</h2>
            <div className="w-20 h-1.5 bg-blue-600 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-500 max-w-xl mx-auto font-medium">Comprehensive loan products designed to meet diverse financial needs with transparency and ease.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((s) => (
              <div key={s.title} className="p-10 border border-slate-100 rounded-3xl bg-white hover:border-blue-400 transition-all hover:shadow-2xl hover:-translate-y-2 group relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-green-50 text-green-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
                  {s.benefit}
                </div>
                <div className="text-4xl mb-8 bg-slate-50 w-20 h-20 flex items-center justify-center rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 group-hover:rotate-6 shadow-sm">{s.icon}</div>
                <h3 className="text-2xl font-black mb-4 text-slate-800 tracking-tight">{s.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium mb-6">{s.desc}</p>
                <div className="flex items-center text-blue-600 font-bold text-sm">
                  Learn more <span className="ml-2 group-hover:ml-4 transition-all">→</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BANKING PARTNERS SECTION */}
        <section className="bg-slate-900 py-24 px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div className="text-left">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="h-0.5 w-12 bg-blue-500"></div>
                  <span className="text-blue-500 font-black text-xs uppercase tracking-[0.3em]">Our Extensive Network</span>
                </div>
                <h2 className="text-4xl font-black text-white tracking-tight">Banking & NBFC Partners</h2>
                <p className="text-slate-400 mt-4 max-w-xl font-medium">We work with India's leading financial institutions to provide you with the most competitive rates and flexible terms.</p>
              </div>
              <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-2xl">
                <p className="text-blue-400 text-xs font-black uppercase tracking-widest mb-1">Total Network Strength</p>
                <p className="text-white text-3xl font-black">50+ <span className="text-sm font-medium opacity-50">Lending Partners</span></p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {partners.map((partner) => (
                <div
                  key={partner}
                  className="bg-white/5 border border-white/10 hover:border-blue-500/50 hover:bg-white/10 p-6 rounded-2xl flex items-center justify-center transition-all group cursor-default"
                >
                  <span className="text-white/40 group-hover:text-white text-[11px] font-black uppercase tracking-wider text-center transition-colors">
                    {partner}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-16 text-center">
              <div className="inline-flex items-center space-x-2 bg-slate-800 px-6 py-3 rounded-full border border-slate-700">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Live Integration with all Partner APIs</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-16 px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16">
          <div>
            <div className="flex items-center space-x-4 mb-8">
              <img src="/logo.png" alt="SLFS Logo" className="h-12 w-auto object-contain bg-white/10 p-1 rounded-lg" />
              <span className="text-white font-black text-xl tracking-tight uppercase">SLFS Capital</span>
            </div>
            <p className="text-sm leading-relaxed mb-6 font-medium">
              Providing financial excellence since 2010. Specialized in retail and corporate loan processing across India.
            </p>
          </div>
          <div>
            <h4 className="text-white font-black uppercase tracking-widest text-xs mb-8">Head Office</h4>
            <ul className="text-sm space-y-4 font-medium">
              <li className="flex items-center space-x-3">
                <span className="text-slate-500">📍</span>
                <span>Corporate Park, Sector 44, Gurgaon, HR</span>
              </li>
              <li className="flex items-center space-x-3">
                <span className="text-slate-500">📞</span>
                <span>+91 124 4567 8900</span>
              </li>
              <li className="flex items-center space-x-3">
                <span className="text-slate-500">📧</span>
                <span>support@slfs-capital.com</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col justify-end items-center md:items-end">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 w-full">
              <p className="text-white text-xs font-black uppercase tracking-[0.2em] mb-2">Portal Status</p>
              <div className="flex items-center text-[10px] text-green-400 font-bold">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                SYSTEMS OPERATIONAL • v2.4.1
              </div>
            </div>
            <p className="text-[10px] mt-8 text-slate-600 font-bold">© 2024 SLFS CAPITAL SERVICES PVT. LTD.</p>
          </div>
        </div>
      </footer>
    </div >
  );
};

export default Landing;
