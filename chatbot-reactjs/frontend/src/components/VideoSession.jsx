import { useEffect, useRef, useState } from 'react';
import Peer from 'simple-peer';
import socket from '../socket';

const VideoSession = ({ roomName, userName }) => {
    const [stream, setStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [callAccepted, setCallAccepted] = useState(false);
    const [callEnded, setCallEnded] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    const myVideo = useRef();
    const userVideo = useRef();
    const connectionRef = useRef();
    const streamRef = useRef(null); // ref to always have current stream

    useEffect(() => {
        // Guard: getUserMedia requires a secure context (HTTPS or localhost)
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.error("getUserMedia is not available. Ensure the page is served over HTTPS or localhost.");
            return;
        }

        // 1. Get User Media FIRST, then join room & set up signaling
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then((currentStream) => {
                streamRef.current = currentStream;
                setStream(currentStream);
                if (myVideo.current) {
                    myVideo.current.srcObject = currentStream;
                }

                // 2. Join Video Room only AFTER we have the stream
                socket.emit('join_video', roomName);

                // 3. Socket Listeners — stream is guaranteed ready
                socket.on('user_joined_video', (id) => {
                    console.log("Another user joined:", id);
                    initiateCall(id, currentStream);
                });

                socket.on('signal', (data) => {
                    if (data.signal.type === 'offer') {
                        answerCall(data.signal, currentStream);
                    } else if (data.signal.type === 'answer') {
                        connectionRef.current?.signal(data.signal);
                    } else if (data.signal.candidate) {
                        connectionRef.current?.signal(data.signal);
                    }
                });
            })
            .catch(err => console.error("Media Error:", err));

        return () => {
            socket.off('user_joined_video');
            socket.off('signal');
            streamRef.current?.getTracks().forEach(track => track.stop());
            connectionRef.current?.destroy();
        };
    }, [roomName]);

    // Used by the first person in room when second person joins
    const initiateCall = (id, currentStream) => {
        const peer = new Peer({
            initiator: true,
            trickle: false,
            stream: currentStream,
        });

        peer.on('signal', (data) => {
            socket.emit('signal', { room: roomName, signal: data });
        });

        peer.on('stream', (remoteStream) => {
            setRemoteStream(remoteStream);
            if (userVideo.current) {
                userVideo.current.srcObject = remoteStream;
            }
        });

        connectionRef.current = peer;
    };

    const answerCall = (incomingSignal, currentStream) => {
        setCallAccepted(true);
        const peer = new Peer({
            initiator: false,
            trickle: false,
            stream: currentStream,
        });

        peer.on('signal', (data) => {
            socket.emit('signal', { room: roomName, signal: data });
        });

        peer.on('stream', (remoteStream) => {
            setRemoteStream(remoteStream);
            if (userVideo.current) {
                userVideo.current.srcObject = remoteStream;
            }
        });

        peer.signal(incomingSignal);
        connectionRef.current = peer;
    };

    const toggleMute = () => {
        if (stream) {
            stream.getAudioTracks()[0].enabled = isMuted;
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (stream) {
            stream.getVideoTracks()[0].enabled = isVideoOff;
            setIsVideoOff(!isVideoOff);
        }
    };

    return (
        <div className="w-full h-full bg-slate-950 flex flex-col relative overflow-hidden font-inter">
            {/* Main Video Stage */}
            <div className="flex-1 relative flex items-center justify-center p-4">
                {/* Remote Video (Primary) */}
                <div className="w-full h-full rounded-[2rem] overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl relative">
                    {!remoteStream && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-6">
                            <div className="w-24 h-24 bg-blue-600/10 rounded-full flex items-center justify-center relative">
                                <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-20" />
                                <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-xl font-black text-white uppercase tracking-widest">Waiting for Peer...</h2>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Secure End-to-End Tunnel Pending</p>
                            </div>
                        </div>
                    )}
                    <video playsInline ref={userVideo} autoPlay className="w-full h-full object-cover" />

                    {/* Peer Label */}
                    {remoteStream && (
                        <div className="absolute top-8 left-8">
                            <span className="px-4 py-2 bg-black/40 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/10">
                                Remote Patient / Practitioner
                            </span>
                        </div>
                    )}
                </div>

                {/* Local Video (PIP) */}
                <div className="absolute bottom-8 right-8 w-48 md:w-64 aspect-video bg-slate-800 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 ring-4 ring-black/20 group">
                    <video playsInline muted ref={myVideo} autoPlay className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[9px] font-black text-white uppercase tracking-widest bg-blue-600 px-3 py-1.5 rounded-full shadow-lg">You ({userName})</span>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="h-24 bg-slate-900/80 backdrop-blur-2xl border-t border-white/5 flex items-center justify-center px-12 gap-6 z-20">
                <button
                    onClick={toggleMute}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                >
                    {isMuted ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                    )}
                </button>

                <button
                    onClick={toggleVideo}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                >
                    {isVideoOff ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2zM3 3l18 18" /></svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    )}
                </button>

                <div className="h-10 w-px bg-white/10 mx-2" />

                <div className="flex flex-col items-center">
                    <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        P2P Encryption Active
                    </span>
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Zero-Trust Architecture</span>
                </div>
            </div>

            {/* Background Texture */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] contrast-150 grayscale invert" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')" }} />
        </div>
    );
};

export default VideoSession;
