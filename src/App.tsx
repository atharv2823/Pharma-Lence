/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  MessageSquare, 
  Info, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  Pill, 
  Clock, 
  Calendar, 
  User, 
  Stethoscope,
  Send,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Heart,
  Languages,
  Menu,
  X,
  Check,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { analyzePrescription, chatWithPharmacist, analyzeSymptoms, translateAnalysis, type PrescriptionAnalysis, type Medication, type SymptomAnalysis } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Navbar = ({ onReset, onSymptomCheck, language, setLanguage, isAnalyzing }: { 
  onReset: () => void, 
  onSymptomCheck: () => void,
  language: string,
  setLanguage: (lang: string) => void,
  isAnalyzing: boolean
}) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const languages = ["English", "Hindi", "Marathi"];

  return (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={onReset}
      >
        <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center ">
          <Pill className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">PharmaLens</span>
      </div>
      <div className="flex items-center gap-3 md:gap-6">
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button onClick={onSymptomCheck} className="hover:text-emerald-600 transition-colors cursor-pointer">Symptom Checker</button>
          
          <div className="relative">
            <button 
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 transition-all cursor-pointer min-w-[110px] justify-between group"
            >
              <div className="flex items-center gap-2">
                {isAnalyzing ? (
                  <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
                ) : (
                  <Languages className="w-4 h-4 text-slate-500 group-hover:text-emerald-500 transition-colors" />
                )}
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{language}</span>
              </div>
              <ChevronRight className={cn("w-3 h-3 text-slate-400 transition-transform duration-300", isLangOpen ? "rotate-90" : "rotate-0")} />
            </button>

            <AnimatePresence>
              {isLangOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-2 w-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden z-[100]"
                >
                  <div className="p-1">
                    {languages.map((lang) => (
                      <button
                        key={lang}
                        onClick={() => {
                          setLanguage(lang);
                          setIsLangOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-2 rounded-xl text-xs font-medium transition-all flex items-center justify-between group",
                          language === lang 
                            ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400" 
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        )}
                      >
                        {lang}
                        {language === lang && <CheckCircle2 className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        <button 
          onClick={onReset}
          className="hidden sm:block bg-slate-900 dark:bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-slate-800 dark:hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
        >
          New Analysis
        </button>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>
    </div>

    {/* Mobile Menu Overlay */}
    <AnimatePresence>
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          <div className="px-4 py-6 space-y-6">
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => { onSymptomCheck(); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
              >
                <Stethoscope className="w-5 h-5 text-emerald-500" />
                Symptom Checker
              </button>
              <button 
                onClick={() => { onReset(); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-600 text-white font-bold"
              >
                <Zap className="w-5 h-5" />
                New Analysis
              </button>
            </div>
            
            <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Language</div>
              <div className="grid grid-cols-3 gap-2">
                {languages.map(lang => (
                  <button
                    key={lang}
                    onClick={() => { setLanguage(lang); setIsMobileMenuOpen(false); }}
                    className={cn(
                      "px-3 py-2 rounded-xl text-xs font-bold transition-all border",
                      language === lang 
                        ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400" 
                        : "border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </nav>
);
};

const LandingPage = ({ onStart }: { onStart: () => void }) => (
  <div className="min-h-screen pt-24 sm:pt-32 pb-20 px-4 overflow-x-hidden">
    <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">
          <Zap className="w-3 h-3" />
          AI-Powered Health Assistant
        </div>
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-slate-900 dark:text-white leading-[1.1] mb-6">
          Understand your <span className="text-emerald-600">prescriptions</span> in seconds.
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed max-w-xl">
          PharmaLens uses advanced AI to analyze your medical prescriptions, explaining medications, dosages, and safety precautions in plain language.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onStart}
            className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 dark:shadow-none flex items-center justify-center gap-2 group"
          >
            Get Started
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <div className="flex items-center gap-4 px-6 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            Secure & Private
          </div>
        </div>
        
        <div className="mt-12 sm:mt-16 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 border-t border-slate-100 dark:border-slate-800 pt-12">
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">99%</div>
            <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">OCR Accuracy</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Instant</div>
            <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Analysis</div>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">24/7</div>
            <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">AI Support</div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative"
      >
        <div className="absolute -top-10 -left-10 w-48 sm:w-64 h-48 sm:h-64 bg-emerald-200/30 dark:bg-emerald-900/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -right-10 w-48 sm:w-64 h-48 sm:h-64 bg-blue-200/30 dark:bg-blue-900/10 rounded-full blur-3xl" />
        
        <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <User className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <div className="h-3 w-24 bg-slate-100 dark:bg-slate-800 rounded-full mb-2" />
                <div className="h-2 w-16 bg-slate-50 dark:bg-slate-800/50 rounded-full" />
              </div>
            </div>
            <div className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
              Verified
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <Pill className="w-5 h-5 text-emerald-500" />
                <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded-full" />
              </div>
              <div className="space-y-2">
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full" />
                <div className="h-2 w-3/4 bg-slate-100 dark:bg-slate-800 rounded-full" />
              </div>
            </div>
            
            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-emerald-600" />
                <div className="h-4 w-24 bg-emerald-200 dark:bg-emerald-800 rounded-full" />
              </div>
              <div className="h-2 w-1/2 bg-emerald-100 dark:bg-emerald-800/50 rounded-full" />
            </div>

            <div className="flex justify-center pt-4">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="User" referrerPolicy="no-referrer" />
                  </div>
                ))}
                <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500 flex items-center justify-center text-[10px] text-white font-bold">
                  +2k
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  </div>
);

const UploadSection = ({ onUpload, isAnalyzing }: { onUpload: (file: File) => void, isAnalyzing: boolean }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
      onUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Upload your prescription</h2>
        <p className="text-slate-600 dark:text-slate-400">We accept clear photos or PDF scans of your medical prescriptions.</p>
      </motion.div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isAnalyzing && fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer transition-all duration-300",
          "border-2 border-dashed rounded-[2rem] p-6 sm:p-12 text-center",
          isDragging ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20" : "border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/50",
          isAnalyzing && "opacity-50 cursor-not-allowed"
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*,application/pdf"
          disabled={isAnalyzing}
        />
        
        <div className="flex flex-col items-center gap-6">
          <div className={cn(
            "w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300",
            isDragging ? "bg-emerald-500 text-white scale-110" : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900 group-hover:text-emerald-500 dark:group-hover:text-emerald-400"
          )}>
            {isAnalyzing ? (
              <Loader2 className="w-10 h-10 animate-spin" />
            ) : (
              <Upload className="w-10 h-10" />
            )}
          </div>
          
          <div>
            <p className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              {isAnalyzing ? "Analyzing Prescription..." : "Drop your file here"}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {isAnalyzing ? "Our AI is reading the medical details. This takes a few seconds." : "or click to browse from your device"}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-400 dark:text-slate-500">
            <div className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              JPG, PNG, PDF
            </div>
            <div className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Encrypted
            </div>
          </div>
        </div>

        {isAnalyzing && (
          <motion.div 
            className="absolute bottom-0 left-0 h-1 bg-emerald-500 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 10, ease: "linear" }}
          />
        )}
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <Info className="w-5 h-5" />, title: "Clear Text", desc: "Ensure the handwriting or print is legible." },
          { icon: <AlertCircle className="w-5 h-5" />, title: "Full View", desc: "Include all edges of the document." },
          { icon: <CheckCircle2 className="w-5 h-5" />, title: "Good Lighting", desc: "Avoid shadows and glare on the paper." }
        ].map((item, i) => (
          <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-4">
              {item.icon}
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">{item.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const SymptomChecker = ({ onBack, language }: { onBack: () => void, language: string }) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SymptomAnalysis | null>(null);

  const commonSymptoms = [
    "Fever", "Cough", "Headache", "Sore Throat", "Fatigue", 
    "Shortness of Breath", "Body Aches", "Nausea", "Dizziness", "Rash"
  ];

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const handleAddCustom = () => {
    if (customSymptom.trim() && !selectedSymptoms.includes(customSymptom.trim())) {
      setSelectedSymptoms(prev => [...prev, customSymptom.trim()]);
      setCustomSymptom('');
    }
  };

  const handleAnalyze = async () => {
    if (selectedSymptoms.length === 0) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeSymptoms(selectedSymptoms, language);
      setResult(analysis);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-32 pb-20">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium mb-8 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back
      </button>

      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Symptom Checker</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">Select your symptoms for a quick AI-powered health assessment.</p>
          
          <div className="flex flex-wrap gap-3 mb-8">
            {commonSymptoms.map(s => (
              <button
                key={s}
                onClick={() => toggleSymptom(s)}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                  selectedSymptoms.includes(s) 
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200 dark:shadow-none" 
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-emerald-400 dark:hover:border-emerald-500"
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mb-8">
            <input
              type="text"
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
              placeholder="Add other symptoms..."
              className="flex-1 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm dark:text-white"
            />
            <button
              onClick={handleAddCustom}
              className="px-4 py-2 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl hover:bg-slate-800 dark:hover:bg-emerald-700 transition-colors"
            >
              Add
            </button>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={selectedSymptoms.length === 0 || isAnalyzing}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isAnalyzing ? <Loader2 className="w-6 h-6 animate-spin" /> : "Analyze Symptoms"}
          </button>
        </div>

        <div>
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 shadow-xl border border-slate-100 dark:border-slate-800"
              >
                <div className={cn(
                  "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6",
                  result.urgency === 'Emergency' ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : 
                  result.urgency === 'Urgent' ? "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400" : "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                )}>
                  <AlertCircle className="w-3 h-3" />
                  {result.urgency} Action Recommended
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Potential Conditions</h3>
                <div className="space-y-4 mb-8">
                  {result.potentialConditions?.map((c, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-slate-900 dark:text-white">{c.name}</span>
                        <span className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                          c.likelihood === 'High' ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" :
                          c.likelihood === 'Moderate' ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                        )}>
                          {c.likelihood} Likelihood
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{c.description}</p>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 mb-6">
                  <div className="font-bold text-emerald-900 dark:text-emerald-400 text-sm mb-1">Recommendation</div>
                  <p className="text-emerald-700 dark:text-emerald-300 text-sm">{result.recommendation}</p>
                </div>

                <div className="text-[10px] text-slate-400 dark:text-slate-500 italic leading-relaxed">
                  {result.disclaimer}
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem]">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-700 mb-4">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <p className="text-slate-400 dark:text-slate-500">Select symptoms and click analyze to see potential conditions.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const FloatingChat = ({ data, language }: { data: PrescriptionAnalysis, language: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: language === 'Hindi' ? "नमस्ते! मैंने आपके नुस्खे का विश्लेषण किया है। क्या आपके पास इन दवाओं के बारे में कोई सवाल है?" : language === 'Marathi' ? "नमस्कार! मी तुमच्या प्रिस्क्रिप्शनचे विश्लेषण केले आहे. तुम्हाला या औषधांबद्दल काही प्रश्न आहेत का?" : "Hello! I've analyzed your prescription. Do you have any questions about these medications or how to take them?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    { label: "Side effects?", icon: <AlertCircle className="w-3 h-3" /> },
    { label: "When to take?", icon: <Clock className="w-3 h-3" /> },
    { label: "Food rules?", icon: <Info className="w-3 h-3" /> }
  ];

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async () => {
    if (!input.trim() || isTyping) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const response = await chatWithPharmacist(userMsg, data, messages, language);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "I'm sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-2 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 sm:bottom-20 right-0 w-[calc(100vw-24px)] sm:w-[400px] h-[480px] sm:h-[550px] max-h-[calc(100vh-100px)] bg-white dark:bg-slate-900 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-emerald-600 text-white">
               <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-4 h-4 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-xs sm:text-sm">PharmaLens Assistant</div>
                    <div className="text-[8px] sm:text-[10px] opacity-80 font-bold uppercase tracking-widest leading-none">AI Medical Guidance</div>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-1.5 sm:p-2 hover:bg-white/10 rounded-lg sm:rounded-xl transition-colors">
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/30 dark:bg-slate-950/50">
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  "flex",
                  m.role === 'user' ? "justify-end" : "justify-start"
                )}>
                  <div className="group relative flex flex-col items-start gap-1 max-w-[85%]">
                    <div className={cn(
                      "p-3 sm:p-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm shadow-sm",
                      m.role === 'user' 
                        ? "bg-emerald-600 text-white rounded-tr-none self-end" 
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700 rounded-tl-none self-start"
                    )}>
                      <div className={cn("prose prose-sm max-w-none", m.role === 'user' ? "prose-invert" : "dark:prose-invert")}>
                        <Markdown>{m.text}</Markdown>
                      </div>
                    </div>
                    {m.role === 'model' && (
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(m.text);
                          setCopiedIndex(i);
                          setTimeout(() => setCopiedIndex(null), 2000);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400"
                      >
                        {copiedIndex === i ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl rounded-tl-none shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide no-scrollbar">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(s.label); }}
                    className="whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all shrink-0"
                  >
                    {s.icon}
                    {s.label}
                  </button>
                ))}
              </div>
              
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask anything..."
                  className="w-full pl-4 pr-10 py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-xs sm:text-sm dark:text-white"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isTyping}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 bg-emerald-600 text-white rounded-lg sm:rounded-xl flex items-center justify-center hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-3">
                AI can make mistakes. Consult a doctor for medical decisions.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-14 h-14 sm:w-16 sm:h-16 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-all duration-300 relative",
          isOpen ? "bg-slate-900 dark:bg-slate-800 text-white" : "bg-emerald-600 text-white hover:bg-emerald-700"
        )}
      >
        {isOpen ? (
          <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7 rotate-90" />
        ) : (
          <>
            <MessageSquare className="w-6 h-6 sm:w-7 sm:h-7" />
            <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full" />
          </>
        )}
      </motion.button>
    </div>
  );
};

const Dashboard = ({ data, onBack }: { data: PrescriptionAnalysis, onBack: () => void }) => {
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 bg-slate-50/50 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Upload
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Card */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 dark:bg-emerald-900/10 rounded-bl-[4rem] -mr-8 -mt-8" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Prescription Summary
                  </div>
                  <div className="text-slate-400 dark:text-slate-500 font-medium text-sm">
                    {data.date || 'Date not specified'}
                  </div>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-8 mb-8">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0">
                      <User className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Patient</div>
                      <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{data.patientName || 'Not specified'}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500">
                      <Stethoscope className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Prescribed By</div>
                      <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{data.doctorName || 'Not specified'}</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 rounded-2xl bg-emerald-50/30 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/50">
                  <div className="text-[10px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">Analysis Summary</div>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {data.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Age Group Wise Dosage */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3 mb-6 sm:mb-8">
                <User className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                Age Group Wise Dosage
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.ageGroupDoses?.map((item, i) => (
                  <div key={i} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">{item.ageGroup}</div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.dose}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Medications List */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <Pill className="w-6 h-6 text-emerald-600" />
                Medications
              </h3>
              
              {data.medications?.map((med, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div className="space-y-2">
                      <h4 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight">{med.name}</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {med.activeIngredients?.map((ing, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[9px] font-bold uppercase tracking-wider">
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <div className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {med.frequency}
                      </div>
                      <div className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {med.duration}
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Dosage</div>
                        <div className="text-slate-700 dark:text-slate-300 font-medium p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-sm sm:text-base">
                          {med.dosage}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Instructions</div>
                        <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {med.instructions}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 sm:p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
                        <div className={cn(
                          "w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0",
                          med.withFood ? "bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400" : "bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-400"
                        )}>
                          <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {med.withFood ? "Take with food" : "Take on empty stomach"}
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">{med.bestTimeToTake}</div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="p-6 rounded-[1.5rem] bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/50">
                        <div className="flex items-center gap-2 mb-4">
                          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <div className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Precautions</div>
                        </div>
                        <ul className="space-y-3">
                          {med.precautions?.map((p, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-2" />
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-6 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2 mb-4">
                          <Info className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Potential Side Effects</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {med.sideEffects?.map((s, i) => (
                            <span key={i} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-sm">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* General Advice */}
            <div className="bg-slate-900 dark:bg-slate-900 text-white rounded-[2rem] p-8 shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center mb-6">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-4">General Health Advice</h3>
              <div className="text-slate-300 dark:text-slate-400 text-sm leading-relaxed space-y-4">
                <div className="prose prose-sm prose-invert max-w-none">
                  <Markdown>{data.generalAdvice}</Markdown>
                </div>
              </div>
            </div>

            {/* Safety Checklist */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white">Safety Checklist</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "Check expiration dates before use",
                  "Store in a cool, dry place away from sunlight",
                  "Keep all medications out of reach of children",
                  "Do not share your prescription with others",
                  "Complete the full course as directed"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                "Your health is our priority. If you experience severe side effects, contact emergency services immediately."
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [language, setLanguage] = useState('English');
  const [step, setStep] = useState<'landing' | 'upload' | 'dashboard' | 'symptoms'>('landing');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<PrescriptionAnalysis | null>(null);
  const [lastUploadedImage, setLastUploadedImage] = useState<{ base64: string, type: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const base64 = await base64Promise;
      setLastUploadedImage({ base64, type: file.type });
      const result = await analyzePrescription(base64, file.type, language);
      
      setAnalysisResult(result);
      setStep('dashboard');
    } catch (err) {
      console.error(err);
      setError("Failed to analyze prescription. Please ensure the image is clear and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reAnalyze = async () => {
    if (!lastUploadedImage) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzePrescription(lastUploadedImage.base64, lastUploadedImage.type, language);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    const performFastTranslation = async () => {
      if (analysisResult && lastUploadedImage) {
        setIsAnalyzing(true);
        try {
          const translated = await translateAnalysis(analysisResult, language);
          setAnalysisResult(translated);
        } catch (err) {
          console.error("Fast translation failed, falling back to full analysis:", err);
          reAnalyze(); // Fallback to full re-analysis if fast translation fails
        } finally {
          setIsAnalyzing(false);
        }
      }
    };

    performFastTranslation();
  }, [language]);

  const reset = () => {
    setStep('landing');
    setAnalysisResult(null);
    setLastUploadedImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-emerald-100 selection:text-emerald-900 transition-colors duration-300 bg-white dark:bg-slate-950">
      <Navbar 
        onReset={reset} 
        onSymptomCheck={() => setStep('symptoms')} 
        language={language}
        setLanguage={setLanguage}
        isAnalyzing={isAnalyzing}
      />
      
      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LandingPage onStart={() => setStep('upload')} />
          </motion.div>
        )}

        {step === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
          >
            <UploadSection onUpload={handleUpload} isAnalyzing={isAnalyzing} />
            {error && (
              <div className="max-w-3xl mx-auto px-4 -mt-10 mb-20">
                <div className="p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5" />
                  {error}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {step === 'dashboard' && analysisResult && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Dashboard data={analysisResult} onBack={() => setStep('upload')} />
          </motion.div>
        )}

        {step === 'symptoms' && (
          <motion.div
            key="symptoms"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <SymptomChecker onBack={() => setStep(analysisResult ? 'dashboard' : 'landing')} language={language} />
          </motion.div>
        )}
      </AnimatePresence>

      {analysisResult && <FloatingChat data={analysisResult} language={language} />}

      <footer className="py-8 sm:py-12 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/30">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Pill className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">PharmaLens</span>
          </div>
          <div className="text-slate-400 dark:text-slate-500 text-sm">
            © 2026 PharmaLens AI. For informational purposes only.
          </div>
          <div className="flex items-center gap-6 text-slate-400 dark:text-slate-500">
            <a href="#" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"><ShieldCheck className="w-5 h-5" /></a>
            <a href="#" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"><Info className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
