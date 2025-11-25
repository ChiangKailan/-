import React, { useState } from 'react';
import { generateVideoVeo } from '../services/geminiService';

export const AnimatorTab: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const checkVeoAuth = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio && await aistudio.hasSelectedApiKey()) {
      return true;
    }
    if (aistudio) {
      await aistudio.openSelectKey();
      return true;
    }
    return false;
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    const authed = await checkVeoAuth();
    if (!authed) return;

    setLoading(true);
    setVideoUrl(null);
    try {
      const url = await generateVideoVeo(prompt, imageBase64 || undefined);
      setVideoUrl(url);
    } catch (e) {
      console.error(e);
      alert("Video generation failed. Check API key selection.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImageBase64(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 md:p-12 animate-fadeIn max-w-7xl mx-auto">
      
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 h-full">
         
         {/* Input Side */}
         <div className="flex flex-col justify-center space-y-8">
            <div className="space-y-2">
                <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">
                Veo Motion
                </h2>
                <p className="text-gray-400 text-lg font-light">Transform mathematical descriptions into cinematic reality.</p>
            </div>

            <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6">
                <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-2 uppercase tracking-wider">Prompt</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="A hypercube rotating in 4-dimensional space, neon aesthetics, cinematic lighting..."
                        className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-1 focus:ring-pink-500/50 h-40 resize-none placeholder-gray-600 text-base"
                    />
                </div>
                
                <div>
                   <label className="block text-[10px] font-bold text-gray-500 mb-2 uppercase tracking-wider">Start Frame (Optional)</label>
                   <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="block w-full text-sm text-gray-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20 transition-all cursor-pointer"
                    />
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={loading || !prompt}
                    className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.3)] disabled:opacity-50 transition-all active:scale-95 border border-white/10"
                >
                    {loading ? 'Dreaming (approx. 2 min)...' : 'Generate Video'}
                </button>
            </div>
            
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-center text-xs text-gray-600 hover:text-gray-400 transition-colors">
                Requires Paid Project API Key
            </a>
         </div>

         {/* Output Side */}
         <div className="flex items-center justify-center">
             <div className="w-full aspect-video bg-black/40 backdrop-blur-md rounded-3xl border border-white/10 flex items-center justify-center relative overflow-hidden shadow-2xl">
                {loading ? (
                    <div className="flex flex-col items-center gap-6">
                         <div className="relative">
                            <div className="w-20 h-20 border-t-2 border-r-2 border-pink-500 rounded-full animate-spin"></div>
                            <div className="absolute inset-0 w-20 h-20 border-b-2 border-l-2 border-purple-500 rounded-full animate-spin reverse"></div>
                         </div>
                         <p className="text-pink-300 font-mono text-sm animate-pulse">Synthesizing Frames...</p>
                    </div>
                ) : videoUrl ? (
                    <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover rounded-2xl" />
                ) : (
                    <div className="text-center text-gray-700">
                        <span className="material-symbols-outlined text-6xl opacity-20 mb-4 block">movie_filter</span>
                        <p className="font-light opacity-50">No video generated yet</p>
                    </div>
                )}
             </div>
         </div>

      </div>
    </div>
  );
};