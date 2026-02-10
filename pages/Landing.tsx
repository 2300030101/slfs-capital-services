
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const services = [
    { title: 'Personal Loan', icon: '👤', desc: 'Instant personal loans with minimal paperwork.', benefit: 'Low Interest' },
    { title: 'Home Loan', icon: '🏠', desc: 'Affordable housing finance with fast approvals.', benefit: '95% Success' },
    { title: 'Business Loan', icon: '💼', desc: 'Flexible funding to grow your business.', benefit: 'Fast Approval' },
    { title: 'Vehicle Loan', icon: '🚗', desc: 'Easy financing for new and used vehicles.', benefit: 'Minimal Docs' },
  ];



  const trustMetrics = [
    { icon: "🛡️", label: "RBI Registered Partners", value: "100% Secure" },
    { icon: "👥", label: "Happy Customers", value: "50,000+" },
    { icon: "🏦", label: "Banking Partners", value: "20+ Banks" },
    { icon: "⏱", label: "Average Approval Time", value: "48 Hours" }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white animate-in fade-in duration-700">
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${isScrolled
          ? "bg-white/80 backdrop-blur-md border-slate-200/50 shadow-sm py-3 px-8"
          : "bg-transparent border-transparent py-5 px-8"
          }`}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-600 blur-lg opacity-20 group-hover:opacity-40 transition-opacity rounded-full"></div>
              <img src="/logo.png" alt="SLFS Logo" className="h-10 w-auto object-contain relative z-10" />
            </div>
            <div className="flex flex-col border-l border-slate-300 pl-3">
              <span className="font-black text-base text-slate-900 tracking-tighter leading-none uppercase">SLFS CAPITAL</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Smarrt India Associates</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {['Home', 'About Us', 'Services', 'Contact Us'].map((item) => (
              <Link
                key={item}
                to={item === 'Home' ? '/' : item === 'About Us' ? '/about-us' : '#'}
                onClick={item === 'Services' ? () => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' }) : undefined}
                className="relative text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors uppercase tracking-tight group py-2"
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 ease-out group-hover:w-full"></span>
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <Link
              to={isAuthenticated ? "/dashboard" : "/login"}
              className="relative group bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-2.5 px-6 rounded-full transition-all shadow-lg hover:shadow-blue-500/30 active:scale-95 flex items-center gap-2 overflow-hidden"
            >
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="opacity-80">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              {isAuthenticated ? "Dashboard" : "Login"}
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        {/* HERO SECTION */}
        <section className="relative bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-24 lg:pt-32">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              {/* Left Side - Content */}
              <div className="flex flex-col items-start z-10">
                <div className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600 mb-8 animate-fade-in-up">
                  <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
                  Next Gen Lending Platform
                </div>

                <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 leading-[1.1] mb-6 animate-fade-in-up delay-100">
                  Connecting Customers <br />
                  to <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Smarter Loan Decisions</span>
                </h1>

                <p className="text-lg md:text-xl text-slate-500 leading-relaxed mb-10 max-w-lg animate-fade-in-up delay-200">
                  Experience lightning-fast approvals powered by intelligent algorithms. Partnered with India's most trusted banking institutions for secure and reliable financial growth.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto animate-fade-in-up delay-300">
                  <Link
                    to={isAuthenticated ? "/dashboard" : "/login"}
                    className="group relative flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-full shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:-translate-y-1"
                  >
                    Get Loan Eligibility
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </Link>

                  <button
                    onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
                    className="group flex items-center justify-center px-8 py-4 text-slate-700 font-bold rounded-full border border-slate-200 hover:border-blue-200 hover:bg-blue-50/50 backdrop-blur-sm transition-all duration-300 relative overflow-hidden"
                  >
                    <span className="relative z-10">Explore Products</span>
                    <div className="absolute inset-0 bg-white/40 blur-xl group-hover:opacity-100 opacity-0 transition-opacity"></div>
                  </button>
                </div>

                <div className="mt-12 flex items-center gap-6 text-sm font-medium text-slate-500 animate-fade-in-up delay-500">
                  <div className="flex -space-x-4">
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64" alt="User" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=64&h=64" alt="User" />
                    <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&h=64" alt="User" />
                  </div>
                  <p>Trusted by <span className="text-slate-900 font-bold">10,000+</span> customers</p>
                </div>
              </div>

              {/* Right Side - Visual */}
              <div className="relative h-[500px] lg:h-[600px] w-full animate-fade-in-up delay-300 hidden lg:block">
                {/* Background Blobs */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-100 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                <div className="absolute top-1/4 right-0 w-[300px] h-[300px] bg-purple-100 rounded-full blur-3xl opacity-50"></div>

                {/* Main Visual Container */}
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Floating Cards */}

                  {/* Card 1: Loan Approved */}
                  <div className="absolute top-[20%] right-[10%] bg-white p-4 rounded-2xl shadow-xl border border-slate-100 animate-float z-20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                        ✓
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Status</p>
                        <p className="text-sm font-bold text-slate-900">Loan Approved</p>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Interest Rate */}
                  <div className="absolute bottom-[25%] left-[5%] bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white animate-float-delayed z-20">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500 font-medium mb-1">Interest Rate</span>
                      <div className="flex items-end gap-2">
                        <span className="text-2xl font-black text-slate-900">8.5%</span>
                        <span className="text-xs text-green-600 font-bold mb-1">↓ p.a.</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Dashboard Preview (Abstract) */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[450px] bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 transform -rotate-6 transition-transform hover:rotate-0 duration-500">
                    <div className="h-40 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10"></div>
                      <div className="flex justify-between items-start">
                        <div className="w-8 h-8 rounded-full bg-white/20"></div>
                        <div className="w-16 h-6 rounded-full bg-white/20"></div>
                      </div>
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Total Balance</p>
                        <p className="text-white text-3xl font-bold">₹ 25,00,000</p>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="flex gap-4">
                        <div className="h-20 w-1/2 bg-slate-50 rounded-2xl border border-slate-100"></div>
                        <div className="h-20 w-1/2 bg-slate-50 rounded-2xl border border-slate-100"></div>
                      </div>
                      <div className="space-y-3">
                        <div className="h-10 w-full bg-slate-50 rounded-xl"></div>
                        <div className="h-10 w-full bg-slate-50 rounded-xl"></div>
                        <div className="h-10 w-full bg-slate-50 rounded-xl"></div>
                      </div>
                    </div>
                  </div>

                  {/* Decorative Elements */}
                  <div className="absolute bottom-[10%] right-[20%] w-24 h-24 bg-gradient-to-tr from-blue-500 to-cyan-400 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* Trust & Credibility Section */}
        <section className="bg-slate-50 border-b border-slate-100 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {trustMetrics.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-50 text-2xl flex items-center justify-center rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium mb-0.5">{item.label}</p>
                    <p className="text-lg font-black text-slate-800 tracking-tight">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Financial Solutions Section */}
        <section id="products-section" className="py-24 px-6 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Our Financial Solutions</h2>
            <div className="w-20 h-1.5 bg-blue-600 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-500 max-w-xl mx-auto font-medium text-lg">Comprehensive loan products designed to meet diverse financial needs with transparency and ease.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((s) => (
              <div
                key={s.title}
                className="group relative bg-white p-8 rounded-2xl border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl overflow-hidden hover:border-blue-200"
              >
                {/* Gradient Border Effect */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

                <div className="mb-6 relative">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-4xl group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 group-hover:bg-blue-50">
                    {s.icon}
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-3 text-slate-900 tracking-tight">{s.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium mb-8 text-sm h-10">{s.desc}</p>

                <div className="flex items-center text-blue-600 font-bold text-sm mt-auto group/link cursor-pointer">
                  Learn more <span className="ml-2 group-hover/link:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            ))}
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
