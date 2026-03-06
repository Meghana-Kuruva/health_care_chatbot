import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ChatbotIcon from './chatbotIcon';
import { LLM_BASE } from '../config';

const AIChatbot = ({ isEmbedded = false }) => {
    const [messages, setMessages] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [inputMessage, setInputMessage] = useState('');
    const [connectionStatus, setConnectionStatus] = useState('checking'); // 'checking', 'online', 'offline'
    const messagesEndRef = useRef(null);

    const checkConnection = async () => {
        setConnectionStatus('checking');
        try {
            const res = await axios.get(`${LLM_BASE}/api/recommendations`, { timeout: 3000 });
            setRecommendations(res.data.recommendations || []);
            setConnectionStatus('online');
        } catch (err) {
            console.error('LLM Server Connection Failed:', err);
            setConnectionStatus('offline');
        }
    };

    useEffect(() => {
        checkConnection();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const submitMessage = async (text) => {
        if (!text.trim()) return;

        setMessages(prev => [...prev, { userMessage: text, botResponse: null }]);
        setIsLoading(true);

        try {
            const response = await axios.post(`${LLM_BASE}/query`, {
                question: text,
                context: ''
            });

            const botResponse = response.data.answer;

            setMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1].botResponse = botResponse;
                return newMsgs;
            });

            await axios.post(`${LLM_BASE}/save-chat`, {
                userMessage: text,
                botResponse: botResponse
            });

        } catch (error) {
            console.error('AI Error:', error);
            setMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1].botResponse = "Error connecting to AI. Please ensure: 1. Your LLM server (python app.py) is running on port 5001. 2. Ollama is running 'mistral' model on port 11434.";
                return newMsgs;
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isLoading || connectionStatus === 'offline') return;
        submitMessage(inputMessage);
        setInputMessage('');
    };

    return (
        <div className={`flex flex-col bg-white overflow-hidden ${isEmbedded ? 'h-full' : 'h-[600px] border border-gray-100 rounded-2xl shadow-xl'}`}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className={`w-3 h-3 rounded-full absolute -top-1 -right-1 border-2 border-white ${connectionStatus === 'online' ? 'bg-emerald-500 animate-pulse' :
                            connectionStatus === 'checking' ? 'bg-amber-400' : 'bg-red-500'
                            }`} />
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center p-1.5 overflow-hidden">
                            <ChatbotIcon />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-900 tracking-tight">Health Assistant</h2>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none">
                            {connectionStatus === 'online' ? 'Mistral AI • Online' : connectionStatus === 'checking' ? 'Connecting Intelligence...' : 'Service Offline'}
                        </span>
                    </div>
                </div>
                {connectionStatus === 'offline' && (
                    <button
                        onClick={checkConnection}
                        className="text-[11px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
                    >
                        RETRY
                    </button>
                )}
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-[#F8FAFC]">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center p-3 mb-6 shadow-blue-100/50 shadow-2xl">
                            <ChatbotIcon />
                        </div>
                        <h3 className="text-xl font-extrabold text-slate-900 mb-2">How can I help you today?</h3>
                        <p className="text-sm text-slate-500 mb-8 leading-relaxed">Describe your symptoms or ask a medical question for immediate AI-powered insights.</p>

                        {connectionStatus === 'offline' && (
                            <div className="w-full bg-red-50 border border-red-100 p-4 rounded-xl mb-6 flex items-start gap-3">
                                <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                <div className="text-left">
                                    <p className="text-xs font-bold text-red-800">Connection Error</p>
                                    <p className="text-[11px] text-red-600 mt-0.5">Please ensure your local LLM server and Ollama are running.</p>
                                </div>
                            </div>
                        )}

                        <div className="w-full space-y-2">
                            {recommendations.slice(0, 4).map((q, idx) => (
                                <button
                                    key={idx}
                                    className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-left text-[13px] font-medium text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 transition-all shadow-sm flex items-center justify-between group"
                                    onClick={() => submitMessage(q)}
                                >
                                    <span>{q}</span>
                                    <svg className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((msg, index) => (
                    <div key={index} className="space-y-4 animate-in fade-in duration-300">
                        {/* User Message */}
                        <div className="flex justify-end">
                            <div className="bg-slate-900 text-white p-4 rounded-2xl rounded-tr-none max-w-[85%] shadow-lg shadow-slate-200">
                                <p className="text-[13px] leading-relaxed font-medium">{msg.userMessage}</p>
                            </div>
                        </div>

                        {/* Bot Message */}
                        <div className="flex justify-start items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 p-1 flex-shrink-0 shadow-sm">
                                <ChatbotIcon />
                            </div>
                            <div className={`p-4 rounded-2xl rounded-tl-none max-w-[85%] border shadow-sm ${msg.botResponse ? 'bg-white border-slate-100 text-slate-700' : 'bg-white/50 border-blue-50'
                                }`}>
                                {msg.botResponse ? (
                                    <div className="text-[13px] leading-relaxed whitespace-pre-line">{msg.botResponse}</div>
                                ) : (
                                    <div className="flex gap-1 py-1">
                                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Wrapper */}
            <div className="p-5 bg-white border-t border-gray-100">
                <form onSubmit={handleSubmit} className="relative group">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder={connectionStatus === 'offline' ? "Switching to expert mode..." : "Explain symptoms or ask a question..."}
                        disabled={isLoading || connectionStatus === 'offline'}
                        className="w-full bg-[#F8FAFC] border-2 border-transparent pr-12 pl-5 py-4 rounded-2xl text-[14px] font-medium placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !inputMessage.trim() || connectionStatus === 'offline'}
                        className="absolute right-2 top-2 w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center transition-all hover:bg-blue-700 disabled:bg-slate-200 disabled:cursor-not-allowed active:scale-90"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l7-7-7-7M5 12h14" />
                        </svg>
                    </button>
                </form>
                <div className="mt-3 flex items-center justify-center gap-2">
                    <svg className="w-3 h-3 text-slate-300" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-11h2v2h-2zm0 4h2v5h-2z" /></svg>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider italic">AI advice is not a clinical diagnosis</span>
                </div>
            </div>
        </div>
    );
};

export default AIChatbot;
