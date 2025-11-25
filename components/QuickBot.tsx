import React, { useState, useRef, useEffect } from 'react';
import { generateFastResponse } from '../services/geminiService';
import { ChatMessage } from '../types';

export const QuickBot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { 
      id: Date.now().toString(),
      role: 'user', 
      content: input,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await generateFastResponse(input);
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(),
        role: 'model', 
        content: response,
        timestamp: Date.now()
      }]);
    } catch (e) {
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(),
        role: 'model', 
        content: "Error fetching response.",
        timestamp: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="fixed bottom-4 right-4 w-80 h-96 bg-math-800 rounded-xl shadow-2xl border border-math-700 flex flex-col z-50 overflow-hidden">
      <div className="bg-math-700 p-3 flex justify-between items-center">
        <span className="font-bold text-sm text-white flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          Flash Lite Assistant
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`text-xs p-2 rounded-lg max-w-[85%] ${m.role === 'user' ? 'bg-math-accent text-white ml-auto' : 'bg-math-900 text-gray-300'}`}>
            {m.content}
          </div>
        ))}
        {loading && <div className="text-xs text-gray-500 italic p-2">Flash is typing...</div>}
        <div ref={endRef} />
      </div>

      <div className="p-3 bg-math-900 border-t border-math-700 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Quick formula lookup..."
          className="flex-1 bg-math-800 rounded px-2 py-1 text-xs text-white border border-math-700 focus:outline-none focus:border-math-accent"
        />
        <button onClick={() => sendMessage()} disabled={loading} className="text-math-accent hover:text-white">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
             <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
           </svg>
        </button>
      </div>
    </div>
  );
};