import { useState, useEffect } from 'react';
import axios from 'axios';
import DirectChat from './DirectChat';
import VideoSession from './VideoSession';
import AIChatbot from './AIChatbot';
import { API_BASE } from '../config';

const PatientDashboard = ({ user }) => {
    const [doctors, setDoctors] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [activeTab, setActiveTab] = useState('doctors');
    const [bookingDoctor, setBookingDoctor] = useState(null);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/api/appointments/doctors`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setDoctors(data);
            } catch (err) {
                console.error('Failed to fetch doctors', err);
            }
        };
        fetchDoctors();

        const fetchPrescriptions = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/api/prescriptions/history`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setPrescriptions(data);
            } catch (err) {
                console.error('Failed to fetch prescriptions', err);
            }
        };
        fetchPrescriptions();

        const fetchAppointments = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/api/appointments/patient`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setAppointments(data);
            } catch (err) {
                console.error('Failed to fetch appointments', err);
            }
        };
        fetchAppointments();
    }, []);


    const bookAppointment = async (apptData) => {
        try {
            const { data } = await axios.post(`${API_BASE}/api/appointments/book`, apptData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setAppointments([...appointments, data]);
            setBookingDoctor(null);
            alert("Appointment scheduled successfully!");
        } catch (err) {
            console.error("Booking error:", err);
            alert("Failed to schedule appointment.");
        }
    };

    const logout = () => {
        localStorage.clear();
        window.location.href = '/';
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex selection:bg-blue-100">
            {/* Sidebar Navigation */}
            <aside className="w-80 bg-white border-r border-slate-100 flex flex-col p-8 fixed h-full z-20">
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                        <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16 4L19.5 12.5H28L21 17.5L23.5 26L16 21L8.5 26L11 17.5L4 12.5H12.5L16 4Z" fill="white" />
                        </svg>
                    </div>
                    <span className="text-xl font-black text-slate-900 tracking-tight">MediPlatform</span>
                </div>

                <div className="space-y-2 flex-1">
                    {[
                        { id: 'doctors', label: 'Consult Specialists', icon: 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' },
                        { id: 'appointments', label: 'My Appointments', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
                        { id: 'prescriptions', label: 'Medical History', icon: 'M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z' },
                        { id: 'ai_assistant', label: 'AI Health Core', icon: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' }
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setSelectedDoctor(null); }}
                            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                                }`}
                        >
                            <svg className="w-5 h-5 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} /></svg>
                            {item.label}
                        </button>
                    ))}
                </div>

                <button onClick={logout} className="mt-auto flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-red-400 hover:text-red-600 hover:bg-red-50 transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1" /></svg>
                    Terminate Session
                </button>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 ml-80 p-12">
                {/* Global Header */}
                <header className="flex justify-between items-start mb-16 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-emerald-100">Live Status: Stable</span>
                            <span className="text-slate-300 font-bold">•</span>
                            <span className="text-slate-400 font-bold text-xs">Clinical ID: {user._id.slice(-8).toUpperCase()}</span>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Welcome, {user.name}</h1>
                        <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-1 italic">Patient Overview Dashboard</p>
                    </div>
                </header>

                {/* Grid Layouts */}
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                    {activeTab === 'doctors' && !selectedDoctor && (
                        <div className="space-y-10">
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {doctors.map((d) => (
                                    <div key={d._id} className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-blue-100/50 transition-all group border-b-4 border-b-transparent hover:border-b-blue-600">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center p-3">
                                                <svg className="w-full h-full text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900 leading-tight">Dr. {d.name}</h3>
                                                <span className="text-[11px] font-black text-blue-600 uppercase tracking-widest">{d.specialization}</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 pt-4 border-t border-slate-50">
                                            <button
                                                onClick={() => setBookingDoctor(d)}
                                                className="w-full bg-blue-600 text-white text-[11px] font-black uppercase tracking-widest py-4 rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                Schedule Clinical Slot
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {bookingDoctor && (
                        <div className="max-w-xl mx-auto animate-in zoom-in duration-500 bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 relative">
                            <button onClick={() => setBookingDoctor(null)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg></button>
                            <h2 className="text-2xl font-black text-slate-900 mb-2">Initialize Consultation</h2>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-8">Booking with Dr. {bookingDoctor.name}</p>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                const fd = new FormData(e.target);
                                bookAppointment({
                                    doctorId: bookingDoctor._id,
                                    date: fd.get('date'),
                                    timeSlot: fd.get('time'),
                                    type: fd.get('type'),
                                    reason: fd.get('reason')
                                });
                            }} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</label>
                                        <input type="date" name="date" required className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl px-4 py-3 outline-none font-bold text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preferred Time</label>
                                        <input type="time" name="time" required className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl px-4 py-3 outline-none font-bold text-sm" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Consultation Matrix</label>
                                    <select name="type" className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl px-4 py-3 outline-none font-bold text-sm">
                                        <option value="chat">Direct Telemetry (Chat)</option>
                                        <option value="video">Secure Video Link</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinical Reason</label>
                                    <textarea name="reason" placeholder="Briefly describe your symptoms..." className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl px-4 py-3 outline-none font-bold text-sm h-24 resize-none" />
                                </div>

                                <button type="submit" className="w-full bg-slate-900 text-white font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl shadow-2xl hover:bg-black transition-all">
                                    Confirm Scheduling
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'appointments' && (
                        <div className="grid lg:grid-cols-2 gap-8">
                            {appointments.length === 0 ? (
                                <div className="col-span-2 text-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-200">
                                    <p className="text-slate-400 font-bold uppercase tracking-widest">No active consultations scheduled</p>
                                </div>
                            ) : (
                                appointments.map((appt) => (
                                    <div key={appt._id} className="medical-card border-l-4 border-l-emerald-400 p-8 flex justify-between items-center group">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${appt.status === 'scheduled' ? 'bg-emerald-400 pulse' : 'bg-slate-300'}`} />
                                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{appt.status}</span>
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-black text-slate-900">Dr. {appt.doctor?.name}</h4>
                                                <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest">{appt.doctor?.specialization}</p>
                                            </div>
                                            <div className="flex gap-6">
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase">Deployment Date</p>
                                                    <p className="text-xs font-bold text-slate-900">{new Date(appt.date).toLocaleDateString()}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase">Time Slot</p>
                                                    <p className="text-xs font-bold text-slate-900">{appt.timeSlot}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase">Logic Type</p>
                                                    <p className="text-xs font-bold text-slate-900 uppercase">{appt.type}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => { setSelectedDoctor(appt.doctor); setActiveTab(appt.type === 'video' ? 'video' : 'chat'); }}
                                            className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-8 py-4 rounded-xl shadow-xl hover:bg-black transition-all"
                                        >
                                            Enter Lobby
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    )}


                    {selectedDoctor && (activeTab === 'chat' || activeTab === 'video') && (
                        <div className="w-full h-[750px] bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-blue-100/30 overflow-hidden flex flex-col ring-8 ring-slate-50">
                            <header className="px-10 py-6 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-black">D</div>
                                    <div>
                                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                                            {activeTab === 'chat' ? 'Secure Text Channel' : 'Encrypted Video Link'}
                                        </h2>
                                        <p className="text-[11px] font-bold text-slate-400 italic">Consultation with Dr. {selectedDoctor.name}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedDoctor(null)}
                                    className="text-[10px] font-black text-slate-400 hover:text-red-500 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full transition-colors"
                                >
                                    End Session
                                </button>
                            </header>
                            <div className="flex-1 overflow-hidden">
                                {activeTab === 'chat' ? (
                                    <DirectChat user={user} receiver={selectedDoctor} room={`room-${selectedDoctor._id}-${user._id}`} />
                                ) : (
                                    <VideoSession roomName={`room-${selectedDoctor._id}-${user._id}`} userName={user.name} />
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'ai_assistant' && (
                        <div className="max-w-4xl mx-auto h-[750px] bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-blue-100/30 overflow-hidden flex flex-col ring-8 ring-slate-50">
                            <AIChatbot isEmbedded={true} />
                        </div>
                    )}

                    {activeTab === 'prescriptions' && (
                        <div className="grid lg:grid-cols-2 gap-8">
                            {prescriptions.map((pr) => (
                                <div key={pr._id} className="medical-card border-l-8 border-l-blue-600 group">
                                    <div className="p-8 space-y-8">
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-1">
                                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Official Prescription</h4>
                                                <p className="text-xs font-bold text-slate-400 italic">Issued by Department of {pr.doctor?.specialization}</p>
                                            </div>
                                            <div className="px-4 py-2 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full">
                                                {new Date(pr.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {pr.medications.map((m, idx) => (
                                                <div key={idx} className="flex justify-between items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-50">
                                                    <div>
                                                        <div className="text-sm font-black text-slate-900 tracking-tight">{m.name}</div>
                                                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{m.duration} Path</div>
                                                    </div>
                                                    <div className="text-[13px] font-black text-blue-600 bg-white px-3 py-1.5 rounded-xl border border-blue-50 shadow-sm">{m.dosage}</div>
                                                </div>
                                            ))}
                                        </div>

                                        {pr.instructions && (
                                            <div className="p-5 bg-blue-50/30 border border-blue-100 rounded-2xl flex gap-4 items-start">
                                                <svg className="w-5 h-5 text-blue-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                <p className="text-xs font-bold text-blue-800 leading-relaxed italic line-clamp-2">"{pr.instructions}"</p>
                                            </div>
                                        )}

                                        <div className="pt-4 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-900 p-1.5 overflow-hidden">
                                                <svg className="w-full h-full text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            </div>
                                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest tracking-tight">Verified by Dr. {pr.doctor?.name}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default PatientDashboard;
