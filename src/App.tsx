import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Award, ArrowLeft } from 'lucide-react';
import LanguagePicker from '@/components/layout/LanguagePicker';
import { isRTL } from '@/components/layout/LanguagePicker';
import AgeSelector from '@/components/content/AgeSelector';
import BadgeBoard, { BADGES } from '@/components/gamification/BadgeBoard';
import LandingPage from '@/components/landing/LandingPage';
import Onboarding from '@/components/landing/Onboarding';
import TopicGrid from '@/components/grid/TopicGrid';
import TopicReader from '@/components/topic/TopicReader';
import CelebrationOverlays from '@/components/overlays/CelebrationOverlays';
import { useAppStore } from '@/lib/store';
import { t, getCategoryName } from '@/lib/translations';
import { CATEGORIES, TOPICS } from '@/lib/topics';
import { getContent } from '@/lib/content';
import type { Topic } from '@/types';

export default function App() {
  const {
    locale,
    progress,
    markTopicRead,
    setQuizScore,
    addBadge,
    audioEnabled,
    toggleAudio,
    isOnline,
    setOnline,
    hasCompletedOnboarding,
    completeOnboarding,
  } = useAppStore();

  const [currentView, setCurrentView] = useState<'landing' | 'onboarding' | 'grid' | 'topic'>(
    hasCompletedOnboarding ? 'grid' : 'landing'
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>('shahada');
  const [showBadges, setShowBadges] = useState(false);
  const [unlockedBadgeName, setUnlockedBadgeName] = useState<string | null>(null);
  const [completedQuizCategories, setCompletedQuizCategories] = useState<string[]>([]);
  const [masteredCategory, setMasteredCategory] = useState<{ name: string; emoji: string } | null>(null);
  const hasInitializedCompletedCategories = useRef(false);

  // Translation cache (persisted in localStorage)
  const [translatedTopics, setTranslatedTopics] = useState<Record<string, Topic>>(() => {
    try {
      const cached = localStorage.getItem('translated_topics_cache_v2');
      if (!cached) return {};
      const parsed = JSON.parse(cached);
      if (typeof parsed !== 'object' || parsed === null) return {};

      const validated: Record<string, Topic> = {};
      let hasChanges = false;
      const englishContent = getContent('en');

      Object.entries(parsed).forEach(([key, val]: [string, any]) => {
        if (typeof key !== 'string' || !key.includes('-')) { hasChanges = true; return; }
        const [loc, topicId] = key.split('-');
        const engTopic = englishContent.find(t => t.id === topicId);
        if (
          val?.id && val?.title && val?.content &&
          typeof val.content.starter === 'string' &&
          typeof val.content.explorer === 'string' &&
          typeof val.content.thinker === 'string' &&
          Array.isArray(val.quiz)
        ) {
          if (loc !== 'en' && engTopic) {
            const isTitleIdentical = val.title === engTopic.title;
            const isStarterIdentical = val.content?.starter === engTopic.content?.starter;
            if (isTitleIdentical && isStarterIdentical) { hasChanges = true; return; }
          }
          validated[key] = val;
        } else {
          hasChanges = true;
        }
      });

      if (hasChanges) localStorage.setItem('translated_topics_cache_v2', JSON.stringify(validated));
      return validated;
    } catch {
      return {};
    }
  });
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translationRetryCount, setTranslationRetryCount] = useState(0);

  const isRtlLayout = isRTL(locale);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      setOnline(navigator.onLine);
    }
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  // Category mastery detection
  useEffect(() => {
    const currentCompleted = CATEGORIES.filter(cat => {
      const topicsInCat = TOPICS.filter(t => t.category === cat.id);
      return topicsInCat.length > 0 && topicsInCat.every(t => progress.quizzesCompleted[t.id] !== undefined);
    }).map(cat => cat.id);

    if (!hasInitializedCompletedCategories.current) {
      setCompletedQuizCategories(currentCompleted);
      hasInitializedCompletedCategories.current = true;
    } else {
      const newlyCompleted = currentCompleted.find(catId => !completedQuizCategories.includes(catId));
      if (newlyCompleted) {
        setCompletedQuizCategories(currentCompleted);
        const category = CATEGORIES.find(c => c.id === newlyCompleted);
        if (category) {
          triggerCategoryCelebration(getCategoryName(category.id, locale), category.emoji);
        }
      } else if (currentCompleted.length < completedQuizCategories.length) {
        setCompletedQuizCategories(currentCompleted);
      }
    }
  }, [progress.quizzesCompleted, locale]);

  const triggerCategoryCelebration = (name: string, emoji: string) => {
    const duration = 4 * 1000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.8 }, colors: ['#34D399', '#059669', '#FBBF24', '#F59E0B', '#3B82F6', '#EC4899'] });
      confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.8 }, colors: ['#34D399', '#059669', '#FBBF24', '#F59E0B', '#3B82F6', '#EC4899'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 }, colors: ['#34D399', '#059669', '#FBBF24', '#F59E0B', '#3B82F6', '#9333EA'] });
    frame();
    setMasteredCategory({ name, emoji });
  };

  // Badge check
  const checkBadgeTriggers = () => {
    setTimeout(() => {
      const updatedProgress = useAppStore.getState().progress;
      for (const badge of BADGES) {
        if (!updatedProgress.badges.includes(badge.id) && badge.condition(updatedProgress)) {
          addBadge(badge.id);
          setUnlockedBadgeName(badge.name);
        }
      }
    }, 150);
  };

  // Mark topic read when entering topic view
  useEffect(() => {
    if (currentView === 'topic') {
      const content = getContent(locale);
      const activeTopic = content.find(t => t.id === selectedTopicId);
      if (activeTopic && !progress.topicsRead.includes(activeTopic.id)) {
        markTopicRead(activeTopic.id);
        checkBadgeTriggers();
      }
    }
  }, [currentView, selectedTopicId]);

  // On-demand translation
  useEffect(() => {
    let active = true;
    const fetchTranslation = async () => {
      if (locale === 'en') { setTranslationError(null); return; }
      const content = getContent(locale);
      const topicToTranslate = content.find(t => t.id === selectedTopicId);
      if (!topicToTranslate) return;
      const currentKey = `${locale}-${selectedTopicId}`;
      if (translatedTopics[currentKey]) { setTranslationError(null); return; }

      setTranslating(true);
      setTranslationError(null);
      try {
        const res = await fetch('/api/translate-topic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic: topicToTranslate, locale }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Server translation error');
        }
        const data = await res.json();
        if (active && data.topic) {
          const engTopic = getContent('en').find(t => t.id === selectedTopicId);
          if (engTopic && data.topic.title === engTopic.title && data.topic.content?.starter === engTopic.content?.starter) {
            throw new Error('API returned untranslated English content fallback. Retrying...');
          }
          setTranslatedTopics(prev => {
            const updated = { ...prev, [currentKey]: data.topic };
            try { localStorage.setItem('translated_topics_cache_v2', JSON.stringify(updated)); } catch {}
            return updated;
          });
          setTranslationError(null);
        }
      } catch (err: any) {
        if (active) setTranslationError(err.message || 'Translation failed');
      } finally {
        if (active) setTranslating(false);
      }
    };
    fetchTranslation();
    return () => { active = false; };
  }, [locale, selectedTopicId, translationRetryCount]);

  const handleTopicSelect = (topicId: string) => {
    setSelectedTopicId(topicId);
    setCurrentView('topic');
  };

  const handleTopicNavigate = (topicId: string) => {
    setSelectedTopicId(topicId);
  };

  return (
    <div
      className={`min-h-screen ${currentView === 'topic' ? 'lg:h-screen lg:max-h-screen lg:overflow-hidden' : ''} flex flex-col antialiased relative selection:bg-emerald-500/10 selection:text-emerald-700 bg-[#F8FAF5]`}
      dir={isRtlLayout ? 'rtl' : 'ltr'}
    >
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#F8FAF5]/90 backdrop-blur-md border-b border-emerald-100/40 shadow-sm no-print shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => {
              if (currentView === 'topic') setCurrentView('grid');
              else setCurrentView('landing');
            }}
            className="flex items-center gap-2 text-emerald-800 hover:scale-[1.03] transition-transform font-bold text-sm cursor-pointer uppercase tracking-wider"
          >
            {currentView !== 'landing' ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 rounded-full hover:bg-emerald-100 transition-colors">
                <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
                <span className="text-xs font-bold px-1">Back</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-emerald-700">
                <span className="text-2xl animate-pulse">🎈</span>
                <span className="font-serif text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">{t(locale, 'title')}</span>
              </div>
            )}
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            {currentView !== 'landing' && (
              <div className="hidden md:block"><AgeSelector /></div>
            )}

            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border rounded-full shadow-sm ${
                isOnline
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-700'
                  : 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
            </div>

            <LanguagePicker />

            <button
              id="header-btn-badges"
              onClick={() => setShowBadges(true)}
              className="relative p-2.5 rounded-full bg-white hover:bg-amber-100 text-amber-600 border border-amber-200 shadow-sm transition-all cursor-pointer"
              title={t(locale, 'yourBadges')}
            >
              <Award className="w-4.5 h-4.5 stroke-[2.2]" />
              {progress.badges.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  {progress.badges.length}
                </span>
              )}
            </button>

            <button
              onClick={toggleAudio}
              className={`p-2.5 rounded-full text-xs font-bold border transition-colors cursor-pointer shadow-sm ${
                audioEnabled
                  ? 'bg-emerald-500 border-emerald-400 text-white hover:bg-emerald-600'
                  : 'bg-white border-gray-200 text-gray-500 hover:bg-emerald-50/50'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-4.5 h-4.5 animate-pulse" /> : <VolumeX className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {currentView === 'landing' && (
            <LandingPage key="landing" onStart={() => setCurrentView('onboarding')} />
          )}

          {currentView === 'onboarding' && (
            <Onboarding 
              key="onboarding" 
              onComplete={() => {
                completeOnboarding();
                setCurrentView('grid');
              }} 
            />
          )}

          {currentView === 'grid' && (
            <TopicGrid key="grid" onTopicSelect={handleTopicSelect} />
          )}

          {currentView === 'topic' && (
            <TopicReader
              key="topic"
              selectedTopicId={selectedTopicId}
              translatedTopics={translatedTopics}
              translating={translating}
              translationError={translationError}
              onTranslationRetry={() => setTranslationRetryCount(prev => prev + 1)}
              onBack={() => setCurrentView('grid')}
              onTopicNavigate={handleTopicNavigate}
            />
          )}
        </AnimatePresence>
      </main>

      <CelebrationOverlays
        showBadges={showBadges}
        unlockedBadgeName={unlockedBadgeName}
        masteredCategory={masteredCategory}
        onCloseBadges={() => setShowBadges(false)}
        onCloseBadgeAlert={() => setUnlockedBadgeName(null)}
        onCloseMasteredCategory={() => setMasteredCategory(null)}
      />
    </div>
  );
}
