import { useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

const PrescriptionForm = ({ doctorId, patient, onComplete }) => {
    const [medications, setMedications] = useState([{ name: '', dosage: '', duration: '' }]);
    const [instructions, setInstructions] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleMedicationChange = (idx, field, value) => {
        const updated = [...medications];
        updated[idx][field] = value;
        setMedications(updated);
    };

    const addMedication = () => {
        setMedications([...medications, { name: '', dosage: '', duration: '' }]);
    };

    const removeMedication = (idx) => {
        if (medications.length > 1) {
            setMedications(medications.filter((_, i) => i !== idx));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await axios.post(`${API_BASE}/api/prescriptions/create`, {
                patientId: patient._id,
                patientName: patient.name,
                medications,
                instructions
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            onComplete();
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
                {medications.map((med, idx) => (
                    <div key={idx} className="flex gap-4 items-start animate-in slide-in-from-left-4 duration-300">
                        <div className="flex-1 space-y-2">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest pl-1">Drug Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Paracetamol"
                                value={med.name}
                                required
                                onChange={(e) => handleMedicationChange(idx, 'name', e.target.value)}
                                className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold focus:outline-none focus:bg-white focus:border-blue-600 transition-all placeholder:text-slate-300"
                            />
                        </div>
                        <div className="w-32 space-y-2">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest pl-1">Dosage</label>
                            <input
                                type="text"
                                placeholder="1-0-1"
                                value={med.dosage}
                                required
                                onChange={(e) => handleMedicationChange(idx, 'dosage', e.target.value)}
                                className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold focus:outline-none focus:bg-white focus:border-blue-600 transition-all placeholder:text-slate-300 text-center"
                            />
                        </div>
                        <div className="w-40 space-y-2">
                            <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest pl-1">Duration</label>
                            <input
                                type="text"
                                placeholder="5 Days"
                                value={med.duration}
                                required
                                onChange={(e) => handleMedicationChange(idx, 'duration', e.target.value)}
                                className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold focus:outline-none focus:bg-white focus:border-blue-600 transition-all placeholder:text-slate-300"
                            />
                        </div>
                        {medications.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeMedication(idx)}
                                className="mt-8 p-4 text-red-400 hover:text-red-600 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        )}
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={addMedication}
                className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-black text-[10px] uppercase tracking-widest hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all"
            >
                + Append Supplemental Medication
            </button>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest pl-1">Clinical Instructions & Advisory</label>
                <textarea
                    placeholder="Provide detailed intake instructions, contraindications, or dietary restrictions..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="w-full bg-[#F8FAFC] border-2 border-transparent px-5 py-4 rounded-2xl text-[14px] font-bold focus:outline-none focus:bg-white focus:border-blue-600 transition-all placeholder:text-slate-300 min-h-[120px] resize-none"
                />
            </div>

            <div className="flex gap-4 pt-6 border-t border-slate-50">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 text-white font-black uppercase tracking-[0.2em] text-[10px] py-5 rounded-[2rem] shadow-2xl shadow-blue-200/50 hover:bg-blue-700 hover:-translate-y-1 transition-all disabled:opacity-50"
                >
                    {isSubmitting ? 'Transmitting Data...' : 'Authorize & Issue Prescription'}
                </button>
            </div>
        </form>
    );
};

export default PrescriptionForm;
