import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import AgeSelector from '@/components/content/AgeSelector';
import AudioNarrator from '@/components/content/AudioNarrator';
import ImageCard from '@/components/content/ImageCard';
import ExportModal from '@/components/export/ExportModal';
import QuizPanel from '@/components/quiz/QuizPanel';
import { useAppStore } from '@/lib/store';
import { t, getCategoryName } from '@/lib/translations';
import { getContent } from '@/lib/content';
import { isRTL } from '@/components/layout/LanguagePicker';
import type { Topic } from '@/types';

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', ar: 'العربية (Arabic)', ur: 'اردو (Urdu)', tr: 'Türkçe (Turkish)',
  fr: 'Français (French)', es: 'Español (Spanish)', hi: 'हिन्दी (Hindi)',
  id: 'Bahasa Indonesia', de: 'Deutsch (German)', ru: 'Русский (Russian)',
  bn: 'বাংলা (Bengali)', pt: 'Português (Portuguese)', zh: '简体中文 (Chinese)',
  ja: '日本語 (Japanese)', sw: 'Kiswahili (Swahili)', ko: '한국어 (Korean)',
};

function getDefensiveTitle(topic: Topic, locale: string): string {
  if (typeof topic.title === 'string') return topic.title;
  return (topic.title as any)?.[locale] || (topic.title as any)?.en || 'Topic';
}

function getDefensiveFunFact(topic: Topic, locale: string): string {
  if (typeof topic.funFact === 'string') return topic.funFact;
  return (topic.funFact as any)?.[locale] || (topic.funFact as any)?.en || '';
}

function getDefensiveContent(topic: Topic, ageLevel: string, locale: string): string {
  const textByAge = (topic.content as any)?.[ageLevel];
  if (typeof textByAge === 'string') return textByAge;
  return textByAge?.[locale] || textByAge?.en || '';
}

interface TopicReaderProps {
  selectedTopicId: string;
  translatedTopics: Record<string, Topic>;
  translating: boolean;
  translationError: string | null;
  onTranslationRetry: () => void;
  onBack: () => void;
  onTopicNavigate: (topicId: string) => void;
}

export default function TopicReader({
  selectedTopicId,
  translatedTopics,
  translating,
  translationError,
  onTranslationRetry,
  onBack,
  onTopicNavigate,
}: TopicReaderProps) {
  const { locale, ageLevel, progress, setQuizScore, addBadge, toggleSaveChapter } = useAppStore();
  const content = getContent(locale);

  const baseActiveTopic = content.find(t => t.id === selectedTopicId) || content[0];
  const cacheKey = `${locale}-${selectedTopicId}`;
  const activeTopic = (locale !== 'en' && translatedTopics[cacheKey])
    ? translatedTopics[cacheKey]
    : baseActiveTopic;

  // Quiz state
  const [quizActive, setQuizActive] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScoreLocal] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const resetQuizState = () => {
    setQuizActive(false);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setQuizScoreLocal(0);
    setQuizCompleted(false);
  };

  // Reset quiz when topic changes
  useEffect(() => {
    resetQuizState();
  }, [selectedTopicId]);

  const handleOptionPress = (choiceIdx: number, correctIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(choiceIdx);
    if (choiceIdx === correctIdx) {
      setQuizScoreLocal(prev => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    const totalQuestions = activeTopic.quiz?.length || 0;
    if (currentQuestionIdx < totalQuestions - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
    } else {
      // FIX: compute the final score directly from selectedOption instead of relying on
      // the stale quizScore state value, which hasn't flushed the last +1 yet.
      const isLastAnswerCorrect =
        selectedOption !== null &&
        selectedOption === activeTopic.quiz[currentQuestionIdx].correct;
      const finalScore = quizScore + (isLastAnswerCorrect ? 1 : 0);

      setQuizScoreLocal(finalScore);
      setQuizCompleted(true);

      const previousBestScore = progress.quizzesCompleted[activeTopic.id] || 0;
      if (finalScore > previousBestScore) {
        setQuizScore(activeTopic.id, finalScore);
        // Check badge triggers after score is saved
        setTimeout(() => {
          const { progress: updatedProgress, addBadge: addB } = useAppStore.getState();
          const { BADGES } = require('@/components/gamification/BadgeBoard');
          for (const badge of BADGES) {
            if (!updatedProgress.badges.includes(badge.id) && badge.condition(updatedProgress)) {
              addB(badge.id);
            }
          }
        }, 150);
      }
    }
  };

  const triggerNextTopic = () => {
    const idx = content.findIndex(t => t.id === selectedTopicId);
    if (idx !== -1 && idx < content.length - 1) onTopicNavigate(content[idx + 1].id);
  };

  const triggerPrevTopic = () => {
    const idx = content.findIndex(t => t.id === selectedTopicId);
    if (idx > 0) onTopicNavigate(content[idx - 1].id);
  };

  const currentIdx = content.findIndex(t => t.id === selectedTopicId);

  return (
    <motion.div
      key="topic-view"
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.99 }}
      className="px-4 py-4 max-w-7xl mx-auto w-full flex-1 flex flex-col lg:h-[calc(100vh-64px)] lg:max-h-[calc(100vh-64px)] lg:overflow-hidden"
    >
      {/* Back / actions bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3 no-print shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-emerald-800 hover:scale-[1.02] transition-transform font-bold text-xs uppercase tracking-wider cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
          <span>Explore Index</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="md:hidden">
            <AgeSelector />
          </div>
          <button
            onClick={() => toggleSaveChapter(activeTopic.id)}
            className={`flex items-center justify-center gap-1.5 px-4 py-2 border-2 text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all rounded-full shadow-sm active:translate-y-px ${
              progress.savedChapters?.includes(activeTopic.id)
                ? 'bg-amber-400 text-amber-950 border-amber-300'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-black/5'
            }`}
          >
            <span>★ {progress.savedChapters?.includes(activeTopic.id) ? 'Saved' : 'Save Offline'}</span>
          </button>
          <ExportModal content={content} currentTopicId={activeTopic.id} />
        </div>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1 min-h-0 lg:overflow-hidden mb-2">

        {/* Left: content */}
        <div className="lg:col-span-7 bg-white border-2 border-emerald-100 p-4 sm:p-5 space-y-4 rounded-3xl shadow-lg relative overflow-hidden flex flex-col h-full lg:overflow-y-auto custom-scrollbar">

          {translating && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
              <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
              <h3 className="text-xl font-serif font-bold text-gray-800">Translating Chapter...</h3>
              <p className="text-sm text-gray-500 max-w-sm mt-3 leading-relaxed">
                Gemini AI is crafting a natural, child-friendly translation in{' '}
                <span className="font-semibold text-emerald-600">{LANGUAGE_NAMES[locale] || locale}</span>. Just a second! 😊
              </p>
            </div>
          )}

          <div className="absolute right-0 top-0 text-[320px] font-sans font-black text-emerald-500/[0.015] select-none leading-none -mr-12 -mt-16 pointer-events-none">
            {activeTopic.emoji}
          </div>

          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-100/65 pb-4 relative z-10 shrink-0">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-[0.15em] text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-250">
                {getCategoryName(activeTopic.category, locale)}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-extrabold tracking-tight bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent mt-2 leading-none">
                {getDefensiveTitle(activeTopic, locale)}
              </h2>
            </div>
            <div className="text-4xl sm:text-5xl leading-none select-none filter drop-shadow-sm">{activeTopic.emoji}</div>
          </div>

          {/* Image */}
          <div className="relative z-10 w-full max-w-xs sm:max-w-sm mx-auto shrink-0 shadow-sm rounded-3xl overflow-hidden">
            <ImageCard src={activeTopic.image} alt={getDefensiveTitle(activeTopic, locale)} icon={activeTopic.emoji} />
          </div>

          {/* Audio */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-emerald-50/70 border border-emerald-100 rounded-2xl shadow-sm no-print relative z-10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500 rounded-full text-white">
                <Volume2 className="w-4 h-4 animate-bounce" style={{ animationDuration: '3s' }} />
              </div>
              <div>
                <span className="font-bold text-xs text-emerald-800 uppercase tracking-wider block">Listen to Story 🎧</span>
                <span className="text-[10px] text-emerald-600">Cheerful young female voice</span>
              </div>
            </div>
            <AudioNarrator text={getDefensiveContent(activeTopic, ageLevel, locale)} />
          </div>

          {/* Translation error */}
          {translationError && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300/60 text-slate-850 relative z-10 space-y-3 shadow-sm shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-lg">⚠️</span>
                <h4 className="font-serif font-bold text-slate-900 border-none">Translation Temp Unavailable</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                We are currently experiencing high demand on the Gemini translation engine. The text below is shown in English.
              </p>
              <button
                onClick={onTranslationRetry}
                className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 active:translate-y-px text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl shadow-sm transition-all duration-150 cursor-pointer"
              >
                Try Translating Again 🔄
              </button>
            </div>
          )}

          {/* Body text */}
          <div className="prose max-w-none text-[#2C3E50]/90 selection:bg-emerald-500/10 font-sans leading-relaxed text-sm sm:text-base font-medium relative z-10">
            <p>{getDefensiveContent(activeTopic, ageLevel, locale)}</p>
          </div>

          {/* Fun fact */}
          {getDefensiveFunFact(activeTopic, locale) && (
            <div className="p-4 rounded-3xl bg-amber-50 border border-amber-100/60 shadow-sm relative overflow-hidden z-10 shrink-0">
              <div className="absolute right-4 -bottom-4 text-6xl opacity-10 select-none text-amber-500">💡</div>
              <h4 className="text-xs font-bold uppercase tracking-[0.1em] text-amber-950 flex items-center gap-1.5 border-b border-amber-250 pb-2 mb-2">
                <span>🌟</span>
                <span>{t(locale, 'funFact')}</span>
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed relative z-10 font-normal">
                {getDefensiveFunFact(activeTopic, locale)}
              </p>
            </div>
          )}
        </div>

        {/* Right: quiz + navigation */}
        <div className="lg:col-span-5 flex flex-col h-full lg:overflow-y-auto custom-scrollbar space-y-4">
          <QuizPanel
            activeTopic={activeTopic}
            quizActive={quizActive}
            currentQuestionIdx={currentQuestionIdx}
            selectedOption={selectedOption}
            quizScore={quizScore}
            quizCompleted={quizCompleted}
            onStart={() => setQuizActive(true)}
            onOptionPress={handleOptionPress}
            onNext={handleNextQuizQuestion}
            onReset={resetQuizState}
          />

          {/* Navigation buttons */}
          <div className="flex gap-4 justify-between no-print shrink-0">
            <button
              id="btn-prev-topic"
              onClick={triggerPrevTopic}
              disabled={currentIdx === 0}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-3 bg-white hover:bg-gray-50 border border-gray-200 text-gray-650 rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shadow-sm"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Previous</span>
            </button>
            <button
              id="btn-next-topic"
              onClick={triggerNextTopic}
              disabled={currentIdx === content.length - 1}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shadow-md"
            >
              <span>Next Topic</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
