import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '@/lib/store';
import AgeSelector from '@/components/content/AgeSelector';
import LanguagePicker from '@/components/layout/LanguagePicker';
import { ArrowRight, Sparkles, BookOpen, Globe } from 'lucide-react';
import { t } from '@/lib/translations';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const { locale } = useAppStore();

  const nextStep = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#F8FAF5] to-white overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-100/30 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-24 -right-24 w-80 h-80 bg-amber-100/30 rounded-full blur-3xl"
        />
      </div>

      <div className="w-full max-w-xl relative z-10">
        <div className="flex justify-center mb-8 gap-2">
          {[1, 2].map((s) => (
            <div 
              key={s} 
              className={`h-2 rounded-full transition-all duration-300 ${
                step === s ? 'w-8 bg-emerald-500' : 'w-2 bg-emerald-200'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl shadow-emerald-900/5 border border-emerald-50 text-center"
            >
              <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Globe className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-slate-800 mb-4">Choose Your Language</h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                Select the language you're most comfortable with. You can change this anytime later.
              </p>
              
              <div className="flex justify-center mb-10">
                <div className="scale-125 origin-center">
                  <LanguagePicker />
                </div>
              </div>

              <button
                onClick={nextStep}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
              >
                <span>Next Step</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl shadow-emerald-900/5 border border-emerald-50 text-center"
            >
              <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <BookOpen className="w-10 h-10 text-amber-600" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-slate-800 mb-4">Select Learning Level</h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                We tailor the content based on age to make learning fun and easy to understand!
              </p>
              
              <div className="flex justify-center mb-10">
                <AgeSelector />
              </div>

              <button
                onClick={nextStep}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-lg shadow-emerald-200"
              >
                <Sparkles className="w-5 h-5 text-amber-200" />
                <span>Start Your Adventure!</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        <p className="text-center mt-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
          {t(locale, 'title')}
        </p>
      </div>
    </div>
  );
}
