/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback } from 'react';
import { 
  Camera, 
  Upload, 
  Dumbbell, 
  Activity, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  RefreshCcw,
  Info,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { cn } from './lib/utils';
import { analyzeMuscleMass, MuscleAnalysis } from './services/gemini';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<MuscleAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError(null);
      }
    } catch (err) {
      setError('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeMuscleMass(image, 'image/jpeg');
      setResult(analysis);
    } catch (err) {
      setError('Analysis failed. Please try again with a clearer image.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setIsCameraActive(false);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-neutral-800/50 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">MyoScan AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-400">
            <a href="#" className="hover:text-white transition-colors">How it works</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">About</a>
          </nav>
          <button className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-full text-sm font-medium transition-all">
            Get Pro
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {!result ? (
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column: Info */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <Zap className="w-3 h-3" />
                  Powered by Gemini Vision AI
                </div>
                <h1 className="font-display text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
                  Analyze Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Muscle Mass</span> Instantly.
                </h1>
                <p className="text-lg text-neutral-400 max-w-lg">
                  Upload a photo or use your camera to get a detailed AI-powered analysis of your body composition, muscle definition, and physique type.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Activity, label: "Muscle Index", desc: "1-10 scale rating" },
                  { icon: TrendingUp, label: "Body Fat %", desc: "Visual estimation" },
                  { icon: ShieldCheck, label: "Privacy First", desc: "Encrypted analysis" },
                  { icon: CheckCircle2, label: "Smart Tips", desc: "Personalized advice" },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800">
                    <item.icon className="w-6 h-6 text-indigo-400 mb-2" />
                    <div className="font-semibold">{item.label}</div>
                    <div className="text-xs text-neutral-500">{item.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right Column: Upload/Camera */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-square md:aspect-[4/5] bg-neutral-900 rounded-3xl border-2 border-dashed border-neutral-800 overflow-hidden group"
            >
              {!image && !isCameraActive ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-20 h-20 bg-neutral-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                    <Upload className="w-8 h-8 text-neutral-400" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Upload your photo</h3>
                  <p className="text-neutral-500 text-sm mb-8 max-w-xs">
                    For best results, use a clear photo with good lighting. Front or side profile works best.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Browse Files
                    </button>
                    <button 
                      onClick={startCamera}
                      className="flex-1 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      Use Camera
                    </button>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
              ) : isCameraActive ? (
                <div className="absolute inset-0 bg-black">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4">
                    <button 
                      onClick={capturePhoto}
                      className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                    >
                      <div className="w-12 h-12 border-4 border-neutral-900 rounded-full" />
                    </button>
                    <button 
                      onClick={stopCamera}
                      className="px-6 py-3 bg-neutral-900/80 backdrop-blur-md rounded-xl font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0">
                  <img src={image!} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
                  <div className="absolute bottom-8 left-8 right-8 space-y-4">
                    <button 
                      onClick={runAnalysis}
                      disabled={isAnalyzing}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCcw className="w-6 h-6 animate-spin" />
                          Analyzing Physique...
                        </>
                      ) : (
                        <>
                          <Zap className="w-6 h-6" />
                          Analyze Now
                        </>
                      )}
                    </button>
                    <button 
                      onClick={reset}
                      disabled={isAnalyzing}
                      className="w-full py-3 bg-neutral-900/80 backdrop-blur-md hover:bg-neutral-800 rounded-2xl font-bold transition-all"
                    >
                      Retake Photo
                    </button>
                  </div>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </motion.div>
          </div>
        ) : (
          /* Results Section */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <button 
                  onClick={reset}
                  className="mb-4 text-neutral-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Start New Scan
                </button>
                <h2 className="font-display text-4xl font-bold">Analysis Results</h2>
                <p className="text-neutral-400">Scan completed on {new Date().toLocaleDateString()}</p>
              </div>
              <div className="flex gap-4">
                <div className="px-6 py-4 bg-neutral-900 rounded-2xl border border-neutral-800 text-center">
                  <div className="text-xs text-neutral-500 uppercase font-bold tracking-widest mb-1">Physique Type</div>
                  <div className="text-2xl font-black text-indigo-400">{result.physiqueType}</div>
                </div>
                <div className="px-6 py-4 bg-neutral-900 rounded-2xl border border-neutral-800 text-center">
                  <div className="text-xs text-neutral-500 uppercase font-bold tracking-widest mb-1">Muscle Index</div>
                  <div className="text-2xl font-black text-cyan-400">{result.muscleMassIndex}/10</div>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Stats Cards */}
              <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
                <div className="p-8 bg-neutral-900 rounded-3xl border border-neutral-800 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <TrendingUp className="w-24 h-24" />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-neutral-500 font-bold text-sm uppercase tracking-widest mb-4">Muscle Mass %</h3>
                    <div className="text-6xl font-black mb-2">{result.estimatedMuscleMassPercentage}%</div>
                    <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.estimatedMuscleMassPercentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-neutral-900 rounded-3xl border border-neutral-800 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Activity className="w-24 h-24" />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-neutral-500 font-bold text-sm uppercase tracking-widest mb-4">Body Fat %</h3>
                    <div className="text-6xl font-black mb-2">{result.bodyFatPercentage}%</div>
                    <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.bodyFatPercentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Muscle Group Radar Chart */}
                <div className="sm:col-span-2 p-8 bg-neutral-900 rounded-3xl border border-neutral-800">
                  <h3 className="text-neutral-500 font-bold text-sm uppercase tracking-widest mb-8">Muscle Group Distribution</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.muscleGroups}>
                        <PolarGrid stroke="#333" />
                        <PolarAngleAxis dataKey="name" tick={{ fill: '#888', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
                        <Radar
                          name="Development"
                          dataKey="score"
                          stroke="#6366f1"
                          fill="#6366f1"
                          fillOpacity={0.5}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#171717', border: '1px solid #333', borderRadius: '8px' }}
                          itemStyle={{ color: '#fff' }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Sidebar: Recommendations */}
              <div className="space-y-6">
                <div className="p-8 bg-indigo-600 rounded-3xl text-white shadow-xl shadow-indigo-500/20">
                  <h3 className="font-black text-xl mb-6 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6" />
                    AI Recommendations
                  </h3>
                  <div className="space-y-4">
                    {result.recommendations.map((rec, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="mt-1 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                        <p className="text-sm font-medium leading-relaxed">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-8 bg-neutral-900 rounded-3xl border border-neutral-800">
                  <h3 className="text-neutral-500 font-bold text-sm uppercase tracking-widest mb-6">Muscle Definition</h3>
                  <div className="p-4 bg-neutral-800/50 rounded-2xl border border-neutral-700/50">
                    <p className="text-neutral-300 italic">"{result.muscleDefinition}"</p>
                  </div>
                </div>

                <div className="p-6 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex gap-4">
                  <Info className="w-6 h-6 text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-500/80 leading-relaxed">
                    <strong>Disclaimer:</strong> This analysis is an AI-generated estimation based on visual data. It is not a medical diagnosis or a professional body composition test.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500"
          >
            <AlertCircle className="w-5 h-5" />
            <p className="font-medium">{error}</p>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 grayscale opacity-50">
            <Dumbbell className="w-5 h-5" />
            <span className="font-bold">MyoScan AI</span>
          </div>
          <div className="text-neutral-600 text-sm">
            © 2026 MyoScan AI. All rights reserved.
          </div>
          <div className="flex gap-6 text-neutral-500 text-sm">
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
