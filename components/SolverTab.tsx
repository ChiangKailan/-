import React, { useState, useEffect, useRef } from 'react';
import { generateThinkingResponse, generateFastResponse } from '../services/geminiService';
import { MathRenderer } from './MathRenderer';
import { ChatSession, ChatMessage, ModelType } from '../types';

export const SolverTab: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.THINKING_PRO);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showHistory, setShowHistory] = useState(true); 
  
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load History
  useEffect(() => {
    const saved = localStorage.getItem('math_chat_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSessions(parsed);
        if (parsed.length > 0) {
          loadSession(parsed[0]);
        } else {
          createNewSession();
        }
      } catch (e) {
        createNewSession();
      }
    } else {
      createNewSession();
    }
    
    if (window.innerWidth < 1024) {
      setShowHistory(false);
    }
  }, []);

  // Scroll to bottom
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const saveSessions = (updatedSessions: ChatSession[]) => {
    setSessions(updatedSessions);
    localStorage.setItem('math_chat_history', JSON.stringify(updatedSessions));
  };

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Equation',
      messages: [],
      lastModified: Date.now()
    };
    saveSessions([newSession, ...sessions]);
    setCurrentSessionId(newSession.id);
    setMessages([]);
    if (window.innerWidth < 1024) setShowHistory(false);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    saveSessions(updated);
    if (currentSessionId === id) {
      if (updated.length > 0) loadSession(updated[0]);
      else createNewSession();
    }
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    if (window.innerWidth < 1024) setShowHistory(false);
  };

  const updateCurrentSession = (newMessages: ChatMessage[]) => {
    setMessages(newMessages);
    if (!currentSessionId) return;

    const updatedSessions = sessions.map(s => {
      if (s.id === currentSessionId) {
        let title = s.title;
        // Update title intelligently
        if ((s.title === 'New Equation' || s.title === 'New Chat') && newMessages.length > 0) {
          const firstUserMsg = newMessages.find(m => m.role === 'user');
          if (firstUserMsg) {
            title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '');
          }
        }
        return { ...s, messages: newMessages, lastModified: Date.now(), title };
      }
      return s;
    });
    updatedSessions.sort((a, b) => b.lastModified - a.lastModified);
    saveSessions(updatedSessions);
  };

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now()
    };

    const newMessages = [...messages, userMsg];
    updateCurrentSession(newMessages);
    setInput('');
    setLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    try {
      let responseText = "";
      if (selectedModel === ModelType.THINKING_PRO) {
        responseText = await generateThinkingResponse(textToSend);
      } else {
        responseText = await generateFastResponse(textToSend);
      }

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        modelUsed: selectedModel,
        timestamp: Date.now()
      };
      updateCurrentSession([...newMessages, modelMsg]);

    } catch (e) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "Analysis interrupted. Please retry.",
        timestamp: Date.now()
      };
      updateCurrentSession([...newMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleEditStart = (msg: ChatMessage) => {
    setEditingId(msg.id);
    setEditContent(msg.content);
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleEditSave = (msgIndex: number) => {
    const truncatedMessages = messages.slice(0, msgIndex);
    setMessages(truncatedMessages);
    setEditingId(null);
    handleSend(editContent);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getCurrentSessionTitle = () => {
    return sessions.find(s => s.id === currentSessionId)?.title || 'Workspace';
  };

  const parseContent = (text: string) => {
    const thoughtMatch = text.match(/<thought>([\s\S]*?)<\/thought>/);
    if (thoughtMatch) {
        return {
            thought: thoughtMatch[1],
            main: text.replace(/<thought>[\s\S]*?<\/thought>/, '').trim()
        };
    }
    return { thought: null, main: text };
  };

  return (
    <div className="flex h-full w-full bg-transparent font-sans overflow-hidden relative">
      
      {/* Sidebar History (Collapsible Glass Panel) */}
      <div 
        className={`${showHistory ? 'w-72 translate-x-0' : 'w-0 -translate-x-full opacity-0'} transition-all duration-300 bg-black/40 backdrop-blur-xl border-r border-white/5 flex flex-col shrink-0 overflow-hidden absolute md:relative z-20 h-full shadow-2xl md:shadow-none`}
      >
        <div className="p-4 flex-shrink-0">
          <button 
            onClick={createNewSession} 
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 group border border-white/10"
          >
             <span className="material-symbols-outlined text-lg group-hover:rotate-90 transition-transform">add</span>
             <span>New Calculation</span>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 pb-2">
            <h3 className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Recent</h3>
            <div className="space-y-1">
            {sessions.map((session) => (
                <div 
                key={session.id}
                onClick={() => loadSession(session)}
                className={`group px-4 py-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 relative overflow-hidden ${
                    currentSessionId === session.id 
                    ? 'bg-white/10 text-white border border-white/5 shadow-sm' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent'
                }`}
                >
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate leading-tight">{session.title}</p>
                    <p className="text-[10px] text-gray-500 truncate mt-1">
                        {new Date(session.lastModified).toLocaleDateString()}
                    </p>
                </div>
                
                <button 
                    onClick={(e) => deleteSession(e, session.id)}
                    className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 z-10"
                    title="Delete Chat"
                >
                    <span className="material-symbols-outlined text-sm">delete</span>
                </button>
                </div>
            ))}
            </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative min-w-0 bg-transparent h-full">
        
        {/* Minimal Header */}
        <div className="flex-shrink-0 h-16 flex items-center px-6 z-10 justify-between">
            <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowHistory(!showHistory)}
                  className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                >
                    <span className="material-symbols-outlined">dock_to_right</span>
                </button>
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-200 text-sm tracking-wide">{getCurrentSessionTitle()}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">
                      {selectedModel === ModelType.THINKING_PRO ? 'Gemini 3 Pro • Reasoning' : 'Gemini Flash • Fast'}
                  </span>
                </div>
            </div>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto scroll-smooth p-0 custom-scrollbar">
          <div className="max-w-4xl mx-auto py-8 px-6 md:px-12 space-y-8">
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center select-none animate-fadeIn">
                    <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-full flex items-center justify-center mb-6 ring-1 ring-white/10 shadow-[0_0_50px_rgba(99,102,241,0.2)] animate-float">
                        <span className="material-symbols-outlined text-5xl text-indigo-400">functions</span>
                    </div>
                    <h2 className="text-2xl font-semibold text-white mb-2">Mathematical Intelligence</h2>
                    <p className="text-gray-500 max-w-md">Solves complex proofs, visualizes geometry, and reasons through calculus with deep thinking capability.</p>
                </div>
            )}
            
            {messages.map((msg, idx) => {
                const { thought, main } = msg.role === 'model' ? parseContent(msg.content) : { thought: null, main: msg.content };
                
                return (
                <div key={msg.id} className="w-full animate-fadeIn group">
                    <div className={`relative rounded-3xl p-6 md:p-8 transition-all duration-300 border ${
                        msg.role === 'user' 
                        ? 'bg-white/5 border-white/5 backdrop-blur-sm' 
                        : 'bg-transparent border-transparent'
                    }`}>
                        
                        {/* Actions Overlay */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 z-10">
                            {msg.role === 'user' ? (
                                <button onClick={() => handleEditStart(msg)} className="p-2 text-gray-400 hover:text-white bg-black/40 rounded-lg hover:bg-black/60 backdrop-blur transition-all border border-white/5" title="Edit">
                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                </button>
                            ) : (
                                <button onClick={() => copyToClipboard(msg.content)} className="p-2 text-gray-400 hover:text-white bg-black/40 rounded-lg hover:bg-black/60 backdrop-blur transition-all border border-white/5" title="Copy">
                                    <span className="material-symbols-outlined text-[16px]">content_copy</span>
                                </button>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            {editingId === msg.id ? (
                                <div className="bg-black/40 rounded-2xl border border-indigo-500/50 p-4 shadow-2xl backdrop-blur-xl">
                                    <textarea 
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        className="w-full bg-transparent text-white p-2 focus:outline-none resize-none text-base font-mono leading-relaxed"
                                        rows={5}
                                    />
                                    <div className="flex justify-end gap-3 mt-4">
                                        <button onClick={handleEditCancel} className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">Cancel</button>
                                        <button onClick={() => handleEditSave(idx)} className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20">Update</button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    {thought && (
                                        <details className="mb-6 group/thought">
                                            <summary className="list-none flex items-center gap-2 text-xs font-bold text-indigo-400 cursor-pointer select-none hover:text-indigo-300 transition-colors uppercase tracking-widest bg-indigo-500/10 inline-flex px-3 py-1.5 rounded-lg border border-indigo-500/20">
                                                <span className="material-symbols-outlined text-sm transition-transform group-open/thought:rotate-90">chevron_right</span>
                                                <span className="flex items-center gap-2">
                                                    <span className="material-symbols-outlined text-sm">psychology</span>
                                                    Thinking Process
                                                </span>
                                            </summary>
                                            <div className="mt-3 pl-4 border-l-2 border-indigo-500/30 text-gray-400 text-sm leading-relaxed font-mono bg-black/20 p-4 rounded-r-lg">
                                                {thought}
                                            </div>
                                        </details>
                                    )}
                                    <div className={`prose prose-invert max-w-none ${msg.role === 'user' ? 'text-gray-300' : 'text-gray-100'}`}>
                                        <MathRenderer content={main} />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}}

            {loading && (
               <div className="px-8 py-4 animate-pulse flex items-center gap-3 opacity-60">
                  <span className={`w-2 h-2 rounded-full ${selectedModel === ModelType.THINKING_PRO ? 'bg-indigo-400' : 'bg-emerald-400'} animate-bounce`}></span>
                  <span className={`w-2 h-2 rounded-full ${selectedModel === ModelType.THINKING_PRO ? 'bg-indigo-400' : 'bg-emerald-400'} animate-bounce delay-100`}></span>
                  <span className={`w-2 h-2 rounded-full ${selectedModel === ModelType.THINKING_PRO ? 'bg-indigo-400' : 'bg-emerald-400'} animate-bounce delay-200`}></span>
                  <span className="text-xs font-mono text-gray-500 ml-2">
                      {selectedModel === ModelType.THINKING_PRO ? 'Reasoning...' : 'Calculating...'}
                  </span>
               </div>
            )}
            <div ref={endRef} className="h-4" />
          </div>
        </div>

        {/* Input Area (Floating Glass) */}
        <div className="p-6 bg-gradient-to-t from-[#020617] via-[#020617] to-transparent z-20">
           <div className="max-w-4xl mx-auto relative">
              
              <div className="relative bg-[#0f172a]/80 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden focus-within:ring-1 focus-within:ring-indigo-500/50 focus-within:border-indigo-500/50 transition-all duration-300 flex flex-col group">
                  
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                    }
                    }}
                    placeholder="Enter a mathematical problem..."
                    className="w-full bg-transparent border-none py-4 px-5 text-white placeholder-gray-500 focus:outline-none focus:ring-0 resize-none max-h-60 custom-scrollbar font-medium text-[15px] leading-relaxed"
                    style={{ minHeight: '60px' }}
                    rows={1}
                />
                
                {/* Input Footer */}
                <div className="flex items-center justify-between px-3 pb-3 pt-1">
                    {/* Implicit Model Selector */}
                    <div className="flex items-center pl-2">
                        <button
                            onClick={() => setSelectedModel(selectedModel === ModelType.THINKING_PRO ? ModelType.FAST_LITE : ModelType.THINKING_PRO)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 border ${
                                selectedModel === ModelType.THINKING_PRO 
                                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20' 
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                            }`}
                        >
                             <span className="material-symbols-outlined text-[16px]">
                                 {selectedModel === ModelType.THINKING_PRO ? 'psychology' : 'bolt'}
                             </span>
                             <span className="opacity-0 w-0 overflow-hidden group-hover:w-auto group-hover:opacity-100 transition-all duration-300 whitespace-nowrap">
                                {selectedModel === ModelType.THINKING_PRO ? 'Deep Think' : 'Fast'}
                             </span>
                        </button>
                    </div>

                    <button 
                        onClick={() => handleSend()}
                        disabled={loading || !input.trim()}
                        className={`p-2.5 rounded-xl transition-all flex items-center justify-center duration-300 ${
                            input.trim() 
                            ? 'bg-white text-black hover:bg-gray-200 shadow-lg hover:shadow-white/20 hover:-translate-y-0.5' 
                            : 'bg-white/5 text-gray-600 cursor-not-allowed'
                        }`}
                    >
                        <span className="material-symbols-outlined text-xl">arrow_upward</span>
                    </button>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};