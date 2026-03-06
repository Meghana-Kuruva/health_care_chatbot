import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import socket from '../socket';
import { API_BASE } from '../config';

const DirectChat = ({ user, receiver, room }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        socket.emit('join_room', room);

        const fetchHistory = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/api/chat/history/${room}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setMessages(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchHistory();

        socket.on('receive_message', (data) => {
            setMessages((prev) => [...prev, data]);
        });

        return () => socket.off('receive_message');
    }, [room]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const messageData = {
            room,
            senderId: user._id,
            receiverId: receiver._id,
            message: input,
            timestamp: new Date().toISOString()
        };

        socket.emit('send_message', messageData);

        try {
            await axios.post(`${API_BASE}/api/chat/save-direct`, {
                receiverId: receiver._id,
                message: input,
                room
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
        } catch (err) {
            console.error('Failed to save message', err);
        }

        setInput('');
    };

    return (
        <div className="h-full flex flex-col bg-[#F8FAFC]">
            <div className="flex-1 overflow-y-auto p-10 space-y-6 scrollbar-hide">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center animate-pulse">
                            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 21a10.003 10.003 0 008.381-4.518l.054.09A10.003 10.003 0 0012 11z" /></svg>
                        </div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Establishing Secure Telemetry...</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.senderId === user._id ? 'justify-end' : 'justify-start'} animate-in fade-in duration-300`}>
                            <div className={`max-w-[80%] p-5 rounded-[2rem] shadow-sm ${msg.senderId === user._id
                                ? 'bg-slate-900 text-white rounded-tr-none'
                                : 'bg-white text-slate-900 border border-slate-100 rounded-tl-none'
                                }`}>
                                <p className="text-[13px] font-medium leading-relaxed">{msg.message}</p>
                                <span className={`text-[9px] font-black uppercase tracking-widest mt-3 block opacity-40 ${msg.senderId === user._id ? 'text-right' : 'text-left'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ENCRYPTED
                                </span>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-8 bg-white border-t border-slate-100">
                <form onSubmit={sendMessage} className="relative group">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Transmitting message..."
                        className="w-full bg-[#F8FAFC] border-2 border-transparent pr-16 pl-6 py-5 rounded-[2rem] text-[14px] font-bold placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-all"
                    />
                    <button
                        type="submit"
                        className="absolute right-2.5 top-2.5 w-12 h-12 bg-blue-600 text-white rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-90 transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l7-7-7-7M5 12h14" /></svg>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DirectChat;
