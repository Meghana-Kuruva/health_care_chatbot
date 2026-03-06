import { useState, useEffect } from 'react';
import axios from 'axios';
import PrescriptionForm from './PrescriptionForm';
import DirectChat from './DirectChat';
import VideoSession from './VideoSession';
import { API_BASE } from '../config';

const DoctorDashboard = ({ user }) => {
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [activeTab, setActiveTab] = useState('patients');

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/api/auth/patients`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setPatients(data);
            } catch (err) {
                console.error('Failed to fetch patients', err);
            }
        };
        fetchPatients();

        const fetchAppointments = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/api/appointments/doctor`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setAppointments(data);
            } catch (err) {
                console.error('Failed to fetch appointments', err);
            }
        };
        fetchAppointments();
    }, []);

    const updateAppointmentStatus = async (id, status) => {
        try {
            await axios.patch(`${API_BASE}/api/appointments/status/${id}`, { status }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setAppointments(appointments.map(a => a._id === id ? { ...a, status } : a));
        } catch (err) {
            console.error("Failed to update status", err);
        }
    };


    const logout = () => {
        localStorage.clear();
        window.location.href = '/';
    };

    const handlePatientAction = (patient, tab) => {
        setSelectedPatient(patient);
        setActiveTab(tab);
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex selection:bg-blue-100">
            {/* Sidebar Navigation */}
            <aside className="w-80 bg-white border-r border-slate-100 flex flex-col p-8 fixed h-full z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg">
                        <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16 4L19.5 12.5H28L21 17.5L23.5 26L16 21L8.5 26L11 17.5L4 12.5H12.5L16 4Z" fill="white" />
                        </svg>
                    </div>
                    <span className="text-xl font-black text-slate-900 tracking-tight">MediPlatform</span>
                </div>

                <div className="mb-10 p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black mb-4 shadow-xl shadow-blue-200">
                        {user.name.charAt(0)}
                    </div>
                    <h3 className="text-lg font-black text-slate-900 leading-tight">Dr. {user.name}</h3>
                    <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-1 italic">{user.specialization}</p>
                </div>

                <div className="space-y-2 flex-1">
                    {[
                        { id: 'patients', label: 'Patient Registry', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' },
                        { id: 'schedule', label: 'Clinical Schedule', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
                        { id: 'alerts', label: 'Urgent Alerts', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' }
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setSelectedPatient(null); }}
                            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === item.id ? 'bg-slate-900 text-white shadow-2xl' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                                }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} /></svg>
                            {item.label}
                        </button>
                    ))}
                </div>

                <button onClick={logout} className="mt-auto flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-red-500 hover:bg-red-50 transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1" /></svg>
                    System Logout
                </button>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 ml-80 p-12 overflow-y-auto">
                {/* Header */}
                <header className="flex justify-between items-start mb-16 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-blue-100">Practitioner Hub</span>
                            <span className="text-slate-300 font-bold">•</span>
                            <span className="text-slate-400 font-bold text-xs uppercase tracking-[0.1em]">Dept: {user.specialization}</span>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Clinical Dashboard</h1>
                        <p className="text-slate-500 font-bold text-sm uppercase tracking-widest italic pt-1">Monitoring {patients.length} active trajectories</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="bg-white border border-slate-100 p-4 rounded-2xl flex items-center gap-4 shadow-sm">
                            <div className="text-right">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Patients</p>
                                <p className="text-xl font-black text-slate-900">{patients.length}</p>
                            </div>
                            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dynamic Views */}
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                    {activeTab === 'patients' && !selectedPatient && (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {patients.map((p) => (
                                <div key={p._id} className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-blue-100/40 transition-all border-b-4 border-b-transparent hover:border-b-blue-600 group">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center p-3 text-slate-400 font-black text-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                            {p.name.charAt(0)}
                                        </div>
                                        <div className="space-y-0.5">
                                            <h3 className="text-lg font-black text-slate-900 tracking-tight">{p.name}</h3>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.email}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mb-3">
                                        <button
                                            onClick={() => handlePatientAction(p, 'chat')}
                                            className="bg-slate-50 text-slate-900 text-[11px] font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-slate-100 transition-all"
                                        >
                                            Secure Chat
                                        </button>
                                        <button
                                            onClick={() => handlePatientAction(p, 'video')}
                                            className="bg-blue-600 text-white text-[11px] font-black uppercase tracking-widest py-4 rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
                                        >
                                            Video Consult
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => handlePatientAction(p, 'prescription')}
                                        className="w-full bg-emerald-50 text-emerald-700 text-[11px] font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-emerald-100 transition-all border border-emerald-100"
                                    >
                                        Issue Prescription (Rx)
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {selectedPatient && (activeTab === 'chat' || activeTab === 'video') && (
                        <div className="w-full h-[750px] bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-blue-100/30 overflow-hidden flex flex-col ring-8 ring-slate-50">
                            <header className="px-10 py-6 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black">{selectedPatient.name.charAt(0)}</div>
                                    <div>
                                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                                            {activeTab === 'chat' ? 'Patient Telemetry: Text' : 'HD Encrypted Consultation'}
                                        </h2>
                                        <p className="text-[11px] font-bold text-slate-400 italic">Connected to: {selectedPatient.name}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedPatient(null)}
                                    className="text-[10px] font-black text-slate-400 hover:text-red-500 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full transition-colors"
                                >
                                    Disconnect Session
                                </button>
                            </header>
                            <div className="flex-1 overflow-hidden">
                                {activeTab === 'chat' ? (
                                    <DirectChat user={user} receiver={selectedPatient} room={`room-${user._id}-${selectedPatient._id}`} />
                                ) : (
                                    <VideoSession roomName={`room-${user._id}-${selectedPatient._id}`} userName={`Dr. ${user.name}`} />
                                )}
                            </div>
                        </div>
                    )}

                    {selectedPatient && activeTab === 'prescription' && (
                        <div className="max-w-3xl mx-auto animate-in zoom-in duration-500">
                            <div className="bg-white border border-slate-100 p-12 rounded-[3rem] shadow-2xl shadow-blue-100/20 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50" />
                                <header className="flex justify-between items-center mb-12 relative z-10">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Prescription Ledger</h2>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic pt-1">Patient: {selectedPatient.name}</p>
                                    </div>
                                    <button
                                        onClick={() => setSelectedPatient(null)}
                                        className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-all"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </header>
                                <PrescriptionForm doctorId={user._id} patient={selectedPatient} onComplete={() => setSelectedPatient(null)} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'schedule' && (
                        <div className="space-y-8">
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Clinical Trajectory List</h3>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time Appointment Queue</p>
                                </div>
                                <div className="bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-4">Queue Depth:</span>
                                    <span className="text-lg font-black text-blue-600">{appointments.filter(a => a.status === 'scheduled').length} Pending</span>
                                </div>
                            </div>

                            <div className="grid gap-6">
                                {appointments.length === 0 ? (
                                    <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                                        <p className="text-slate-400 font-black uppercase tracking-[0.2em]">No clinical sessions scheduled in the registry</p>
                                    </div>
                                ) : (
                                    appointments.map((appt) => (
                                        <div key={appt._id} className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-8 group hover:shadow-2xl hover:shadow-blue-100/30 transition-all border-l-8 border-l-blue-600">
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2.5 h-2.5 rounded-full ${appt.status === 'scheduled' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                                                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">{appt.status}</span>
                                                    <span className="text-slate-200">|</span>
                                                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">{appt.type === 'video' ? 'HD VIDEO LINK' : 'SECURE TEXT CHANNEL'}</span>
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-slate-400 text-2xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                                        {appt.patient?.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-xl font-black text-slate-900">{appt.patient?.name}</h4>
                                                        <p className="text-xs font-bold text-slate-400 italic">Chief Complaint: {appt.reason || "General Consultation"}</p>
                                                    </div>
                                                </div>

                                                <div className="flex gap-8 pt-2">
                                                    <div className="space-y-1">
                                                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none">Arrival Time</p>
                                                        <p className="text-xs font-black text-slate-900">{new Date(appt.date).toLocaleDateString()} • {appt.timeSlot}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                                                <select
                                                    value={appt.status}
                                                    onChange={(e) => updateAppointmentStatus(appt._id, e.target.value)}
                                                    className="bg-slate-50 text-[10px] font-black uppercase tracking-widest px-6 py-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                                                >
                                                    <option value="pending">Shift to Pending</option>
                                                    <option value="scheduled">Verified Scheduled</option>
                                                    <option value="completed">Mark Completed</option>
                                                    <option value="cancelled">Abort Session</option>
                                                </select>

                                                <button
                                                    onClick={() => { setSelectedPatient(appt.patient); setActiveTab(appt.type === 'video' ? 'video' : 'chat'); }}
                                                    className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] px-10 py-4 rounded-xl shadow-xl hover:bg-blue-600 transition-all active:scale-95"
                                                >
                                                    Initiate Lobby
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
};

export default DoctorDashboard;
