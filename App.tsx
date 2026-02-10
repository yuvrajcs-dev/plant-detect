
import React, { useState, useRef, useCallback } from 'react';
import { Layout } from './components/Layout';
import { StatCards } from './components/StatCards';
import { diagnosePlant } from './services/geminiService';
import { DiagnosisResult, ScanHistoryItem, PlantStats } from './types';

const App: React.FC = () => {
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [currentResult, setCurrentResult] = useState<DiagnosisResult | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getStats = useCallback((): PlantStats[] => {
    const statsMap: Record<string, { healthy: number; diseased: number }> = {};
    history.forEach(item => {
      const name = item.diagnosis.plantName || 'Unknown Species';
      if (!statsMap[name]) {
        statsMap[name] = { healthy: 0, diseased: 0 };
      }
      if (item.diagnosis.isHealthy) {
        statsMap[name].healthy += 1;
      } else {
        statsMap[name].diseased += 1;
      }
    });

    return Object.entries(statsMap).map(([name, counts]) => ({
      name,
      count: counts.healthy + counts.diseased,
      healthy: counts.healthy,
      diseased: counts.diseased
    }));
  }, [history]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError(null);
      }
    } catch (err) {
      setError("Optic sensor initialization failed. Check system permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const base64 = dataUrl.split(',')[1];
      
      setCapturedImage(dataUrl);
      setIsScanning(true);
      setError(null);
      
      try {
        const result = await diagnosePlant(base64);
        setCurrentResult(result);
        const newItem: ScanHistoryItem = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          imageUrl: dataUrl,
          diagnosis: result
        };
        setHistory(prev => [newItem, ...prev]);
        stopCamera();
      } catch (err: any) {
        setError(err.message || "Neural processing error. Sample resolution might be too low.");
      } finally {
        setIsScanning(false);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        const base64 = dataUrl.split(',')[1];
        
        setCapturedImage(dataUrl);
        setIsScanning(true);
        setCurrentResult(null);
        setError(null);

        try {
          const result = await diagnosePlant(base64);
          setCurrentResult(result);
          const newItem: ScanHistoryItem = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            imageUrl: dataUrl,
            diagnosis: result
          };
          setHistory(prev => [newItem, ...prev]);
        } catch (err: any) {
          setError(err.message || "Failed to analyze uploaded sample.");
        } finally {
          setIsScanning(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-8">
        
        {/* Modernized Hero Header */}
        <div className="mb-20 grid lg:grid-cols-2 gap-12 items-center">
           <div className="space-y-6">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-emerald-50 rounded-full border border-emerald-100">
                 <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                 <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Advanced CNN Model Enabled</span>
              </div>
              <h2 className="text-5xl lg:text-6xl font-bold text-slate-900 font-outfit tracking-tight leading-[1.1]">
                 Protecting Nature with <span className="text-emerald-600">Vision AI</span>.
              </h2>
              <p className="text-lg text-slate-500 leading-relaxed max-w-lg font-medium">
                 Instantly detect plant pathogens using our high-precision convolutional neural network. Simply capture a leaf to begin.
              </p>
           </div>
           
           <div className="hidden lg:flex justify-end relative">
              <div className="w-80 h-80 bg-emerald-50 rounded-[4rem] animate-float flex items-center justify-center p-8 border-2 border-emerald-100/50 relative">
                 <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-[4rem]"></div>
                 <svg className="w-32 h-32 text-emerald-600 opacity-80" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,3.05 16.25,9 12,9C11,9 8,7 8,7V5C8,5 7,4 6,2C5,4 4,3 4,5V8C4,8 5,9 6,9H12C15.11,9 18.53,6.11 20.28,4.32C19.95,5.58 18.76,7.85 17,8Z" />
                 </svg>
              </div>
           </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* Diagnostic Console (7 cols) */}
          <div className="lg:col-span-7 space-y-10">
            <div className="flex flex-col gap-2">
               <h3 className="text-3xl font-bold text-slate-900 font-outfit tracking-tight">Diagnostic Hub</h3>
               <div className="w-20 h-1.5 bg-emerald-500 rounded-full" />
            </div>

            <div className="relative">
              {/* Complex Visual Decoration */}
              <div className="absolute -inset-4 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-[3.5rem] blur-3xl opacity-50"></div>
              
              <div className="relative bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-800 ring-1 ring-white/10">
                {/* Viewport */}
                <div className="aspect-[4/3] bg-slate-900 relative overflow-hidden group">
                  {!isCameraActive && !capturedImage && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-16 text-center">
                      <div className="w-28 h-28 bg-white/5 rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/10 shadow-2xl backdrop-blur-md animate-pulse">
                        <svg className="w-12 h-12 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                      <h4 className="text-white text-2xl font-bold font-outfit mb-4">Initialize Vision Core</h4>
                      <p className="text-slate-400 text-sm max-w-sm mb-12 leading-relaxed font-medium">Position the specimen clearly in view. Natural lighting is recommended for optimal feature extraction.</p>
                      
                      <div className="flex flex-col sm:flex-row gap-5 w-full max-w-md px-8">
                        <button 
                          onClick={startCamera}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-5 px-8 rounded-3xl transition-all shadow-xl shadow-emerald-900/40 flex items-center justify-center gap-3 active:scale-95 group/btn"
                        >
                          <svg className="w-5 h-5 group-hover/btn:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                          Camera
                        </button>
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-5 px-8 rounded-3xl transition-all flex items-center justify-center gap-3 border border-slate-700 active:scale-95"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                          Upload
                        </button>
                      </div>
                      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                    </div>
                  )}

                  {isCameraActive && (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover brightness-110 contrast-125" />
                  )}

                  {capturedImage && (
                    <img src={capturedImage} className="w-full h-full object-cover" alt="Diagnostic subject" />
                  )}

                  {/* High-Tech Overlays */}
                  {isCameraActive && !isScanning && (
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute inset-16 border border-white/5 rounded-[3rem] neural-grid"></div>
                      <div className="absolute inset-20 border-2 border-emerald-500/20 rounded-[3rem]">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900 border border-emerald-500/50 px-4 py-1.5 rounded-full text-[9px] font-bold text-emerald-400 tracking-[0.3em] uppercase">Target Alignment</div>
                        
                        {/* Corner Accents */}
                        <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-emerald-500 rounded-tl-2xl -ml-1 -mt-1" />
                        <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-emerald-500 rounded-tr-2xl -mr-1 -mt-1" />
                        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-emerald-500 rounded-bl-2xl -ml-1 -mb-1" />
                        <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-emerald-500 rounded-br-2xl -mr-1 -mb-1" />
                      </div>
                      
                      <div className="absolute top-0 left-0 w-full h-1 scanner-line animate-scan" />
                      
                      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-slate-950/90 backdrop-blur-2xl px-10 py-4 rounded-full border border-white/10 shadow-2xl">
                        <div className="flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                           <span className="text-[10px] font-bold text-white uppercase tracking-[0.3em]">Sensors Active</span>
                        </div>
                        <div className="w-px h-4 bg-white/10"></div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">60 FPS</span>
                      </div>
                    </div>
                  )}

                  {isScanning && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-2xl flex items-center justify-center">
                      <div className="flex flex-col items-center">
                        <div className="relative w-32 h-32 mb-10">
                           <div className="absolute inset-0 border-4 border-emerald-500/10 rounded-full"></div>
                           <div className="absolute inset-0 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                           <div className="absolute inset-6 border-4 border-teal-500/30 border-b-transparent rounded-full animate-spin-slow"></div>
                           <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-12 h-12 bg-emerald-500/20 rounded-full blur-xl animate-pulse"></div>
                           </div>
                        </div>
                        <h4 className="text-white font-bold text-2xl font-outfit tracking-tight">Extracting Features</h4>
                        <p className="text-emerald-400/80 text-[10px] font-bold tracking-[0.4em] uppercase mt-3">Running Convolutional Analysis</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="p-10 bg-slate-900/40 border-t border-slate-800 backdrop-blur-xl flex items-center justify-center">
                  {isCameraActive ? (
                    <button 
                      onClick={captureAndAnalyze}
                      disabled={isScanning}
                      className="group relative flex items-center justify-center w-28 h-28 bg-white rounded-full transition-all active:scale-90 disabled:opacity-50 shadow-2xl"
                    >
                      <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-20 group-hover:opacity-40"></div>
                      <div className="w-24 h-24 bg-white border-[8px] border-slate-950 rounded-full flex items-center justify-center">
                         <div className="w-14 h-14 bg-emerald-600 rounded-full shadow-inner flex items-center justify-center text-white">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                         </div>
                      </div>
                    </button>
                  ) : capturedImage ? (
                    <button 
                      onClick={() => { setCapturedImage(null); setCurrentResult(null); startCamera(); }}
                      className="w-full max-w-sm bg-slate-800 hover:bg-slate-700 text-white font-bold py-5 rounded-[2rem] transition-all border border-slate-700 flex items-center justify-center gap-3 active:scale-95"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                      Recalibrate Optics
                    </button>
                  ) : (
                    <div className="flex items-center gap-5 text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">
                       <div className="w-2 h-2 rounded-full bg-slate-700"></div>
                       System Diagnostic Idle
                    </div>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-rose-50/90 backdrop-blur-xl border border-rose-100 p-8 rounded-[2rem] flex items-start gap-6 animate-in slide-in-from-top-4 duration-500">
                <div className="w-14 h-14 bg-rose-100 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-sm">
                  <svg className="w-7 h-7 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </div>
                <div>
                  <h5 className="font-bold text-rose-900 text-xl font-outfit mb-1">Hardware Alert</h5>
                  <p className="text-sm text-rose-700 font-medium leading-relaxed">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Report Area (5 cols) */}
          <div className="lg:col-span-5 space-y-12">
            {currentResult ? (
              <div className="bg-white/95 backdrop-blur-2xl rounded-[3rem] shadow-2xl shadow-emerald-900/10 border border-white/50 overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-700">
                {/* Visual Header */}
                <div className={`px-10 py-12 ${currentResult.isHealthy ? 'bg-emerald-50/40' : 'bg-rose-50/40'} border-b border-slate-100 relative`}>
                  <div className="absolute top-10 right-10">
                    <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-xl transform rotate-6 ring-4 ring-white ${currentResult.isHealthy ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                       {currentResult.isHealthy ? (
                         <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                       ) : (
                         <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                       )}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-4 block">Official AI Verdict</span>
                  <h2 className="text-4xl font-bold text-slate-900 font-outfit mb-5 leading-tight">{currentResult.plantName}</h2>
                  <div className="flex flex-wrap items-center gap-4">
                    <span className={`px-5 py-2 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm ${currentResult.isHealthy ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                      {currentResult.condition}
                    </span>
                    {!currentResult.isHealthy && (
                      <span className="px-5 py-2 rounded-2xl text-xs font-bold uppercase tracking-widest bg-slate-900 text-white shadow-sm">
                        {currentResult.severity} RISK
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-10 space-y-12">
                  {/* Analysis Summary */}
                  <div className="relative pl-8">
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Neural Narrative</h3>
                    <p className="text-slate-700 leading-relaxed text-lg font-medium tracking-tight italic">"{currentResult.summary}"</p>
                  </div>

                  {/* Quantitative Data */}
                  <div className="grid grid-cols-2 gap-6">
                     <div className="bg-slate-50 p-6 rounded-[1.5rem] border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Model Conf.</p>
                        <p className="text-3xl font-bold text-slate-900 font-outfit">{Math.round(currentResult.confidence * 100)}%</p>
                     </div>
                     <div className="bg-slate-50 p-6 rounded-[1.5rem] border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Condition</p>
                        <p className="text-xl font-bold text-slate-900 font-outfit truncate">{currentResult.isHealthy ? 'Nominal' : 'Compromised'}</p>
                     </div>
                  </div>

                  {/* Observations */}
                  <div className="space-y-12">
                    {currentResult.symptoms.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] mb-6 flex items-center gap-4">
                          <span className="w-2 h-4 bg-emerald-500 rounded-full shadow-lg shadow-emerald-200" />
                          Feature Detection
                        </h4>
                        <div className="flex flex-wrap gap-3">
                          {currentResult.symptoms.map((s, idx) => (
                            <span key={idx} className="bg-white text-slate-700 px-5 py-3 rounded-2xl text-xs font-bold border border-slate-200 shadow-sm transition-transform hover:scale-105 cursor-default">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] mb-6 flex items-center gap-4">
                        <span className="w-2 h-4 bg-blue-500 rounded-full shadow-lg shadow-blue-200" />
                        Remediation Logic
                      </h4>
                      <div className="space-y-4">
                        {currentResult.recommendations.map((r, idx) => (
                          <div key={idx} className="flex items-start gap-5 bg-blue-50/40 p-5 rounded-[1.5rem] border border-blue-100/30 hover:bg-blue-50 transition-all group">
                             <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                             </div>
                             <p className="text-sm font-bold text-blue-900 leading-relaxed">{r}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center p-16 text-center border-2 border-dashed border-slate-200 rounded-[4rem] bg-white/50 backdrop-blur-xl shadow-inner-xl group">
                <div className="w-32 h-32 bg-white shadow-2xl border border-slate-50 rounded-[3rem] flex items-center justify-center mb-10 transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-700 ease-out">
                  <div className="absolute inset-4 border-2 border-slate-100 rounded-[2rem] border-dashed animate-spin-slow"></div>
                  <svg className="w-14 h-14 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                </div>
                <h3 className="text-3xl font-bold text-slate-900 font-outfit mb-4">Neural Analysis Pending</h3>
                <p className="text-sm text-slate-400 max-w-[320px] font-medium leading-relaxed">System is in standby. Provide a visual specimen input to initialize the diagnostic sequence and manifest the report.</p>
              </div>
            )}

            {history.length > 0 && <StatCards stats={getStats()} />}
          </div>
        </div>

        {/* Global Statistics History */}
        {history.length > 0 && (
          <section id="history" className="mt-48 scroll-mt-32">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
              <div className="space-y-2">
                 <div className="flex items-center gap-5">
                    <div className="w-3 h-10 bg-emerald-600 rounded-full" />
                    <h2 className="text-5xl font-bold text-slate-900 font-outfit tracking-tight">Biological Ledger</h2>
                 </div>
                 <p className="text-lg text-slate-500 font-medium ml-8">Permanent record of archived diagnostic events</p>
              </div>
              <button 
                onClick={() => { if(confirm("Permanently purge all archived biological data?")) setHistory([]); }} 
                className="px-8 py-4 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-all text-xs font-bold rounded-[1.5rem] flex items-center gap-4 border border-rose-100 shadow-xl shadow-rose-900/5 active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                Purge Database
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {history.map(item => (
                <div key={item.id} className="bg-white rounded-[3.5rem] overflow-hidden shadow-sm border border-slate-100 hover:shadow-2xl hover:-translate-y-3 transition-all duration-700 group">
                  <div className="h-64 relative overflow-hidden">
                    <img src={item.imageUrl} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110 brightness-95" alt={item.diagnosis.plantName} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    <div className="absolute top-6 right-6">
                      <span className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] shadow-2xl backdrop-blur-xl border border-white/20 ${item.diagnosis.isHealthy ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/90 text-white'}`}>
                        {item.diagnosis.condition}
                      </span>
                    </div>
                  </div>
                  <div className="p-10">
                    <h4 className="font-bold text-slate-900 font-outfit text-2xl truncate mb-3">{item.diagnosis.plantName}</h4>
                    <div className="flex items-center gap-4 mb-10">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleDateString()}</span>
                       <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <button 
                      onClick={() => {
                        setCurrentResult(item.diagnosis);
                        setCapturedImage(item.imageUrl);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full py-5 bg-slate-950 text-white text-[10px] font-bold uppercase tracking-[0.3em] rounded-[1.75rem] transition-all duration-500 flex items-center justify-center gap-4 hover:bg-emerald-600 shadow-xl shadow-slate-900/10 active:scale-95"
                    >
                      Manifest Report
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default App;
