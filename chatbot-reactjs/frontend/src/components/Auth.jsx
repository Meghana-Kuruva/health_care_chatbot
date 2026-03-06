import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { API_BASE } from '../config';

const Auth = ({ setToken, setUser }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'patient',
        specialization: '',
    });
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        if (name === 'password') {
            let strength = 0;
            if (value.length > 6) strength++;
            if (/[A-Z]/.test(value)) strength++;
            if (/[0-9]/.test(value)) strength++;
            if (/[^a-zA-Z0-9]/.test(value)) strength++;
            setPasswordStrength(strength);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!isLogin && passwordStrength < 2) {
            setError('Please choose a stronger password.');
            return;
        }

        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

        try {
            const { data } = await axios.post(`${API_BASE}${endpoint}`, formData);
            setToken(data.token);
            setUser(data.user);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            setSuccess(`Welcome, ${data.user.name}!`);
            setTimeout(() => {
                navigate(data.user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard');
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed. Please verify your credentials.');
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 selection:bg-blue-100">
            <Link to="/" className="mb-12 flex items-center gap-3 transition-transform hover:scale-105">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-200">
                    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 4L19.5 12.5H28L21 17.5L23.5 26L16 21L8.5 26L11 17.5L4 12.5H12.5L16 4Z" fill="white" />
                    </svg>
                </div>
                <span className="text-2xl font-black text-slate-900 tracking-tight">MediPlatform</span>
            </Link>

            <div className="w-full max-w-[480px] bg-white border border-slate-100 p-10 md:p-14 rounded-[2.5rem] shadow-2xl shadow-blue-100/30 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="mb-10 text-center space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                        {isLogin ? 'Professional Portal' : 'Create Account'}
                    </h2>
                    <p className="text-slate-500 font-semibold text-sm uppercase tracking-widest leading-none">
                        {isLogin ? 'Clinical Access System' : 'Join the medical network'}
                    </p>
                </div>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold animate-in zoom-in duration-300 flex items-center gap-3">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-8 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-600 text-xs font-bold animate-in zoom-in duration-300 flex items-center gap-3">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {!isLogin && (
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">Clinical Identification</label>
                            <input
                                type="text"
                                name="name"
                                required
                                onChange={handleInputChange}
                                placeholder="Full Professional Name"
                                className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-all"
                            />
                        </div>
                    )}
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">Professional Email</label>
                        <input
                            type="email"
                            name="email"
                            required
                            onChange={handleInputChange}
                            placeholder="name@example.com"
                            className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-all"
                        />
                    </div>
                    <div className="space-y-2 group">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">Secured Password</label>
                            {isLogin && <button type="button" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Forgot?</button>}
                        </div>
                        <input
                            type="password"
                            name="password"
                            required
                            onChange={handleInputChange}
                            placeholder="••••••••"
                            className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-all"
                        />
                        {!isLogin && (
                            <div className="px-1 pt-2 space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Strength Matrix</span>
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${passwordStrength < 2 ? 'text-red-500' : passwordStrength < 4 ? 'text-amber-500' : 'text-emerald-500'
                                        }`}>
                                        {passwordStrength < 2 ? 'Insecure' : passwordStrength < 4 ? 'Moderate' : 'Advanced'}
                                    </span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-500 ${passwordStrength < 2 ? 'bg-red-500' : passwordStrength < 4 ? 'bg-amber-500' : 'bg-emerald-500'
                                            }`}
                                        style={{ width: `${(passwordStrength / 4) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {!isLogin && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">Access Role</label>
                                <select
                                    name="role"
                                    onChange={handleInputChange}
                                    className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold focus:outline-none focus:bg-white focus:border-blue-600 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="patient">Patient</option>
                                    <option value="doctor">Practitioner</option>
                                </select>
                            </div>
                            {formData.role === 'doctor' && (
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">Clinical Dept</label>
                                    <input
                                        type="text"
                                        name="specialization"
                                        required
                                        onChange={handleInputChange}
                                        placeholder="e.g. Surgery"
                                        className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-all shadow-blue-50/50 shadow-lg border-blue-50"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-black uppercase tracking-[0.2em] text-xs py-5 rounded-[2rem] shadow-2xl shadow-blue-200/50 hover:bg-blue-700 hover:-translate-y-1 active:translate-y-0.5 transition-all"
                    >
                        {isLogin ? 'Initialize Session' : 'Finalize Registration'}
                    </button>
                </form>

                <div className="mt-10 pt-8 border-t border-slate-50 text-center">
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
                        {isLogin ? "Institutional Guest?" : "Existing Practitioner?"}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="ml-2 text-blue-600 underline font-black hover:text-blue-700 transition-colors uppercase tracking-widest"
                        >
                            {isLogin ? 'Request Access' : 'Secure Login'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Auth;
