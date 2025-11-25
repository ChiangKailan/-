import React, { useState } from 'react';
import { generateImagePro, editImageFlash } from '../services/geminiService';
import { ImageSize } from '../types';

export const VisualizerTab: React.FC = () => {
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [uploadImage, setUploadImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const data = base64.split(',')[1];
        setUploadImage(data);
        setResultImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      if (mode === 'generate') {
        const img = await generateImagePro(prompt, size);
        setResultImage(img);
      } else {
        if (!uploadImage) {
          alert("Please upload an image to edit first.");
          return;
        }
        const img = await editImageFlash(uploadImage, prompt);
        setResultImage(img);
      }
    } catch (e) {
      console.error(e);
      alert("Visual operation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full p-6 lg:p-10 gap-8 max-w-7xl mx-auto animate-fadeIn">
      {/* Controls Panel */}
      <div className="w-full lg:w-1/3 space-y-8">
        <div className="bg-black/30 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
              <span className="material-symbols-outlined text-indigo-400 text-3xl">palette</span>
              <h3 className="text-2xl font-bold text-white tracking-tight">Studio</h3>
          </div>
          
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 bg-black/40 rounded-xl p-1 mb-8 border border-white/5">
            <button
              onClick={() => { setMode('generate'); setResultImage(null); }}
              className={`py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${mode === 'generate' ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Generate
            </button>
            <button
              onClick={() => { setMode('edit'); setResultImage(null); }}
              className={`py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${mode === 'edit' ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Edit
            </button>
          </div>

          {mode === 'generate' && (
             <div className="mb-6 animate-fadeIn">
              <label className="block text-[10px] font-bold text-gray-500 mb-3 uppercase tracking-wider">Resolution</label>
              <div className="flex gap-3">
                {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${size === s ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-white/10 text-gray-500 hover:border-white/20'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
             </div>
          )}

          {mode === 'edit' && (
            <div className="mb-6 animate-fadeIn">
               <label className="block text-[10px] font-bold text-gray-500 mb-3 uppercase tracking-wider">Reference Image</label>
               <div className="relative group">
                   <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"/>
                   <div className="w-full bg-black/20 border border-dashed border-gray-600 rounded-xl py-6 flex flex-col items-center justify-center group-hover:border-indigo-500 group-hover:bg-indigo-500/5 transition-all">
                        <span className="material-symbols-outlined text-gray-500 mb-2 group-hover:text-indigo-400">upload_file</span>
                        <span className="text-xs text-gray-400 group-hover:text-gray-300">Click to upload image</span>
                   </div>
               </div>
            </div>
          )}

          <div className="space-y-3">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'generate' ? "A minimalist geometric composition showing the golden ratio..." : "Make it look like a pencil sketch..."}
              className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 h-36 resize-none placeholder-gray-600 text-sm leading-relaxed"
            />
          </div>

          <button
            onClick={handleAction}
            disabled={loading || !prompt || (mode === 'edit' && !uploadImage)}
            className="w-full mt-8 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95 border border-white/10"
          >
            {loading ? (
                <div className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                    <span>Rendering...</span>
                </div>
            ) : (
                <span>{mode === 'generate' ? 'Generate Artwork' : 'Apply Edits'}</span>
            )}
          </button>
        </div>
      </div>

      {/* Preview Panel */}
      <div className="flex-1 bg-black/20 backdrop-blur-sm rounded-3xl border border-white/5 flex items-center justify-center relative overflow-hidden group">
        {resultImage ? (
          <div className="relative w-full h-full flex items-center justify-center p-4">
              <img src={resultImage} alt="Result" className="max-w-full max-h-full object-contain rounded-lg shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]" />
          </div>
        ) : (
          <div className="text-center text-gray-700 flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                 <span className="material-symbols-outlined text-4xl opacity-30">image</span>
            </div>
            <p className="font-medium opacity-50">Canvas Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};