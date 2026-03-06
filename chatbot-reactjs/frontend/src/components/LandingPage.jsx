import { Link } from 'react-router-dom';
import AIChatbot from './AIChatbot';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-medical-bg selection:bg-blue-100 selection:text-blue-900">
            {/* Header */}
            <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M16 4L19.5 12.5H28L21 17.5L23.5 26L16 21L8.5 26L11 17.5L4 12.5H12.5L16 4Z" fill="white" />
                            </svg>
                        </div>
                        <span className="text-xl font-black text-slate-900 tracking-tight">MediPlatform</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link to="/auth" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">Sign In</Link>
                        <Link to="/auth" className="bg-blue-600 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 transition-all">
                            Join Platform
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="pt-32 pb-20 px-6">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
                            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Trusted by 10k+ Global Patients</span>
                        </div>
                        <h1 className="text-6xl md:text-7xl font-black text-slate-900 leading-[1.05] tracking-tight">
                            Healthcare, <br />
                            <span className="text-blue-600">Redefined</span> for the <br />
                            Digital Age.
                        </h1>
                        <p className="text-xl text-slate-500 leading-relaxed max-w-lg font-medium">
                            Professional medical consultation meets immediate AI health intelligence.
                            Secure, encrypted, and available 24/7.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <Link to="/auth" className="bg-slate-900 text-white px-8 py-5 rounded-2xl font-bold flex items-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 group">
                                Explore Platform
                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 5l7 7-7 7M5 12h14" /></svg>
                            </Link>
                            <button className="bg-white border-2 border-slate-100 text-slate-900 px-8 py-5 rounded-2xl font-bold hover:border-blue-200 hover:bg-blue-50/30 transition-all">
                                How it Works
                            </button>
                        </div>
                    </div>

                    <div className="relative animate-in fade-in slide-in-from-right-8 duration-700">
                        <div className="absolute -inset-4 bg-blue-600/5 blur-3xl rounded-[3rem]" />
                        <div className="relative bg-white border border-slate-100 p-4 rounded-[2.5rem] shadow-2xl">
                            <div className="bg-slate-50 rounded-[2rem] h-[450px] flex flex-col items-center justify-center p-8 text-center border border-slate-200/50">
                                <div className="w-20 h-20 bg-blue-600 rounded-full mb-8 relative">
                                    <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-25" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                    </div>
                                </div>
                                <h3 className="text-2xl font-extrabold text-slate-900 mb-2">HD Virtual Consultations</h3>
                                <p className="text-slate-500 font-medium max-w-xs">Secure video calls with end-to-end encryption for your privacy.</p>
                                <div className="mt-8 flex gap-2">
                                    <div className="w-2 h-2 rounded-full bg-blue-600" />
                                    <div className="w-2 h-2 rounded-full bg-blue-200" />
                                    <div className="w-2 h-2 rounded-full bg-blue-200" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* AI Preview Section */}
            <section className="bg-white py-24 px-6 border-y border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/50 rounded-full blur-3xl -mr-48 -mt-48" />
                <div className="max-w-7xl mx-auto flex flex-col items-center">
                    <div className="max-w-2xl text-center mb-16 space-y-4">
                        <span className="text-blue-600 font-black uppercase tracking-[0.2em] text-xs">AI-Core Engine</span>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Instant Intelligence. <br /> No Waiting.</h2>
                        <p className="text-lg text-slate-500 font-medium">Try our highly-specialized AI Health Assistant below. No account required for general symptom queries.</p>
                    </div>

                    <div className="w-full max-w-4xl h-[700px] border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-blue-100/50 overflow-hidden bg-white ring-8 ring-slate-50">
                        <AIChatbot isEmbedded={true} />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 px-6 bg-[#F8FAFC]">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <svg width="18" height="18" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M16 4L19.5 12.5H28L21 17.5L23.5 26L16 21L8.5 26L11 17.5L4 12.5H12.5L16 4Z" fill="white" />
                            </svg>
                        </div>
                        <span className="text-lg font-black text-slate-900 tracking-tight">MediPlatform</span>
                    </div>
                    <p className="text-sm font-bold text-slate-400">© 2026 MediPlatform. Built for the future of digital health care.</p>
                    <div className="flex gap-8">
                        {['Privacy', 'Security', 'Compliance'].map(link => (
                            <button key={link} className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">{link}</button>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
