import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, CheckCircle2, Search, X, Check } from 'lucide-react';
import ExportModal from '@/components/export/ExportModal';
import { useAppStore } from '@/lib/store';
import { t, getCategoryName } from '@/lib/translations';
import { CATEGORIES, TOPICS } from '@/lib/topics';
import { getContent } from '@/lib/content';
import { isRTL } from '@/components/layout/LanguagePicker';
import { CATEGORY_THEMES } from '@/constants/categoryThemes';
import type { Topic } from '@/types';

interface TopicGridProps {
  onTopicSelect: (topicId: string) => void;
}

function getDefensiveTitle(topic: Topic, locale: string): string {
  if (typeof topic.title === 'string') return topic.title;
  return (topic.title as any)?.[locale] || (topic.title as any)?.en || 'Topic';
}

function getDefensiveFunFact(topic: Topic, locale: string): string {
  if (typeof topic.funFact === 'string') return topic.funFact;
  return (topic.funFact as any)?.[locale] || (topic.funFact as any)?.en || '';
}

export default function TopicGrid({ onTopicSelect }: TopicGridProps) {
  const { locale, progress } = useAppStore();
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isRtlLayout = isRTL(locale);
  const content = getContent(locale);
  const topicsReadCount = progress.topicsRead.length;
  const totalTopics = TOPICS.length;

  const getDefensiveContent = (topic: Topic) => {
    const contentObj = topic.content as any;
    const starter = contentObj?.starter;
    if (typeof starter === 'string') return starter;
    return starter?.[locale] || starter?.en || '';
  };

  return (
    <motion.div
      key="grid-view"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-10"
    >
      {/* Header progress card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-white to-[#F9FBF8] p-6 sm:p-8 text-slate-800 border-2 border-emerald-100 shadow-md mb-12">
        <div className="absolute inset-y-0 right-0 opacity-[0.03] pointer-events-none select-none text-[320px] font-serif font-black leading-none -mr-16 -mt-16 text-emerald-600">🕌</div>
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-emerald-800 text-[10px] font-extrabold uppercase tracking-[0.15em] bg-emerald-50 border border-emerald-200 px-4.5 py-2 rounded-full shadow-sm">🎈 Little Muslim Adventure</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold mt-4 leading-tight text-[#2C3E50]">My Learning Map! 🗺️</h2>
            <p className="text-sm sm:text-base text-gray-500 mt-2 font-medium">Read letters, play fun quizzes, and collect glowing gold badges! ✨</p>

            {/* Offline Saved filter */}
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => setShowSavedOnly(prev => !prev)}
                className={`flex items-center gap-2 px-5 py-2.5 border-2 text-[11px] font-extrabold uppercase tracking-wider rounded-full shadow-sm active:translate-y-px cursor-pointer transition-all ${
                  showSavedOnly
                    ? 'bg-amber-400 text-amber-950 border-amber-300 shadow-amber-100'
                    : 'bg-white text-gray-600 border-gray-250 hover:bg-gray-50'
                }`}
              >
                <span>{showSavedOnly ? '★ Showing Offline Saved' : '★ Filter Offline Saved'}</span>
                {(progress.savedChapters || []).length > 0 && (
                  <span className="ml-1.5 bg-amber-500 text-white px-2 py-0.5 text-[9px] rounded-full font-bold">
                    {(progress.savedChapters || []).length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Progress tracker */}
          <div className="w-full md:max-w-xs shrink-0 bg-white border border-emerald-100 p-5 rounded-3xl shadow-md">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider mb-2 text-[#2C3E50]">
              <span className="flex items-center gap-1">🏆 Adventure Score</span>
              <span className="font-sans text-emerald-650 bg-emerald-50 px-2.5 py-0.5 rounded-full">{Math.round((topicsReadCount / totalTopics) * 100)}%</span>
            </div>
            <div className="h-3.5 bg-emerald-50 border border-emerald-100/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-750 ease-out"
                style={{ width: `${(topicsReadCount / totalTopics) * 100}%` }}
              />
            </div>
            <div className="text-[10px] text-gray-500 mt-2.5 text-right font-bold uppercase tracking-wider">
              You've unlocked {topicsReadCount} of {totalTopics} secrets! 🔑
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-amber-50/65 border-2 border-amber-100/60 p-5 sm:p-6 rounded-3xl shadow-sm mb-12 flex flex-col gap-4 text-[#2C3E50]">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className={`absolute inset-y-0 ${isRtlLayout ? 'right-4' : 'left-4'} flex items-center pointer-events-none text-amber-500/80`}>
              <Search className="w-4 h-4 stroke-[2.5]" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === 'ar' ? 'ابحث في الفصول بالاسم، الكلمات الرئيسية...' : 'Search chapters by name or concepts...'}
              className={`w-full py-3 ${isRtlLayout ? 'pr-11 pl-10' : 'pl-11 pr-10'} border-2 border-amber-250 rounded-full outline-none focus:ring-2 focus:ring-amber-300 bg-white font-sans text-sm tracking-wide font-medium text-slate-800 shadow-inner`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute inset-y-0 ${isRtlLayout ? 'left-3' : 'right-3'} flex items-center text-gray-400 hover:text-rose-500 cursor-pointer`}
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Search Tags */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2C3E50]/70">Quick Searches:</span>
          {['Pillars', 'Wudu', 'Kaaba', 'Ramadan', 'Arafat', 'Values', 'Stories'].map((tag) => (
            <button
              key={tag}
              onClick={() => setSearchQuery(prev => prev.toLowerCase() === tag.toLowerCase() ? '' : tag)}
              className={`px-3.5 py-1.5 border text-[10px] font-bold uppercase tracking-wider rounded-full transition-all duration-150 cursor-pointer shadow-sm active:translate-y-px ${
                searchQuery.toLowerCase() === tag.toLowerCase()
                  ? 'bg-amber-400 text-amber-950 border-amber-400 font-extrabold ring-2 ring-amber-300'
                  : 'bg-white text-gray-700 border-amber-200/50 hover:bg-amber-400 hover:text-amber-950 hover:border-amber-400'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Category Sections */}
      <div className="space-y-16">
        {(() => {
          let overallHasAtLeastOneTopic = false;
          const englishContent = getContent('en');

          const renderedCategories = CATEGORIES.map(category => {
            const topicsInCat = content.filter(topic => {
              const matchesCategory = topic.category === category.id;
              const matchesSaved = !showSavedOnly || (progress.savedChapters || []).includes(topic.id);
              if (!matchesCategory || !matchesSaved) return false;

              const query = searchQuery.toLowerCase().trim();
              if (!query) return true;

              const engTopic = englishContent.find(t => t.id === topic.id) || topic;
              const titleLocal = getDefensiveTitle(topic, locale).toLowerCase();
              const titleEng = (typeof engTopic.title === 'string' ? engTopic.title : (engTopic.title as any)?.en || '').toLowerCase();
              const funFactLocal = getDefensiveFunFact(topic, locale).toLowerCase();
              const funFactEng = (typeof engTopic.funFact === 'string' ? engTopic.funFact : (engTopic.funFact as any)?.en || '').toLowerCase();
              const categoryId = topic.category.toLowerCase();
              const categoryNameLocal = getCategoryName(topic.category, locale).toLowerCase();
              const categoryNameEng = getCategoryName(topic.category, 'en').toLowerCase();
              const topicId = topic.id.toLowerCase();

              const isPillars = query === 'pillars' && topic.category === 'pillars_of_islam';
              const isWudu = query === 'wudu' && (topic.id === 'wudu' || topic.category === 'daily_practices');
              const isKaaba = query === 'kaaba' && (topic.id === 'hajj' || topic.id === 'salah' || topic.category === 'pillars_of_islam');
              const isRamadan = query === 'ramadan' && (topic.id === 'sawm' || topic.id === 'ramadan' || topic.category === 'special_times');
              const isArafat = query === 'arafat' && (topic.id === 'hajj' || topic.id === 'eid_al_adha');
              const isValues = query === 'values' && topic.category === 'islamic_values';
              const isStories = query === 'stories' && topic.category === 'stories_history';

              return (
                titleLocal.includes(query) || titleEng.includes(query) ||
                funFactLocal.includes(query) || funFactEng.includes(query) ||
                categoryId.includes(query) || categoryNameLocal.includes(query) ||
                categoryNameEng.includes(query) || topicId.includes(query) ||
                isPillars || isWudu || isKaaba || isRamadan || isArafat || isValues || isStories
              );
            });

            if (topicsInCat.length === 0) return null;
            overallHasAtLeastOneTopic = true;

            const theme = CATEGORY_THEMES[category.id] || CATEGORY_THEMES.pillars_of_islam;
            const completedInCat = topicsInCat.filter(t => progress.topicsRead.includes(t.id)).length;
            const quizzesCompletedInCat = topicsInCat.filter(t => progress.quizzesCompleted[t.id] !== undefined).length;
            const isCategoryComplete = completedInCat === topicsInCat.length;
            const isCategoryQuizzesComplete = quizzesCompletedInCat === topicsInCat.length;

            return (
              <section key={category.id} className="scroll-mt-20 text-black">
                {/* Category banner */}
                <div className={`relative rounded-3xl ${theme.bg} p-6 sm:p-7 text-white mb-8 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/20 shadow-lg`}>
                  <div className="absolute right-6 text-9xl select-none opacity-[0.12] leading-none pointer-events-none font-sans">{category.emoji}</div>
                  <div className="relative flex items-center gap-4">
                    <span className="text-4xl sm:text-5xl leading-none select-none filter drop-shadow-md">{category.emoji}</span>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-serif font-extrabold tracking-tight text-white leading-tight">
                        {getCategoryName(category.id, locale)}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] sm:text-xs">
                        <span className="bg-white/15 backdrop-blur-sm px-2.5 py-0.5 rounded-full font-semibold border border-white/10">
                          📖 {completedInCat} of {topicsInCat.length} Read
                        </span>
                        <span className="bg-white/15 backdrop-blur-sm px-2.5 py-0.5 rounded-full font-semibold border border-white/10">
                          🎯 {quizzesCompletedInCat} of {topicsInCat.length} Quizzes
                        </span>
                      </div>
                    </div>
                  </div>

                  {isCategoryQuizzesComplete ? (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: [1, 1.05, 1], opacity: 1 }}
                      transition={{ repeat: Infinity, repeatType: 'reverse', duration: 3, ease: 'easeInOut' }}
                      className="relative shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-amber-950 border border-amber-250 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-md shadow-amber-400/20"
                    >
                      <span>🏆 Category Mastered!</span>
                    </motion.div>
                  ) : isCategoryComplete ? (
                    <div className="relative shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/20 backdrop-blur-sm text-emerald-100 border border-emerald-400/30 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>All Read</span>
                    </div>
                  ) : null}
                </div>

                {/* Topic Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {topicsInCat.map(topic => {
                    const isRead = progress.topicsRead.includes(topic.id);
                    const quizRecord = progress.quizzesCompleted[topic.id];
                    const hasQuizScore = quizRecord !== undefined;

                    return (
                      <button
                        id={`topic-launcher-${topic.id}`}
                        key={topic.id}
                        onClick={() => onTopicSelect(topic.id)}
                        className="group relative text-left rounded-none overflow-hidden transition-all bg-white border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-px active:translate-y-px cursor-pointer"
                      >
                        <div className="relative aspect-[16/10] bg-[#FDFCFB] flex items-center justify-center overflow-hidden border-b border-black">
                          <img
                            src={`/images/${topic.image}`}
                            alt={getDefensiveTitle(topic, locale)}
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                            className="w-full h-full object-cover grayscale opacity-90 transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          <div className="absolute top-3.5 left-3.5 text-lg bg-white border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] rounded-none w-8 h-8 flex items-center justify-center select-none font-serif leading-none">
                            {topic.emoji}
                          </div>
                          <div className="absolute top-3.5 right-3.5 flex flex-col items-end gap-1.5">
                            {isRead && (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0A5430] border border-black text-white rounded-none text-[9px] font-bold uppercase tracking-wider">
                                <Check className="w-3 h-3 stroke-[3]" />
                                <span>Read Completed</span>
                              </div>
                            )}
                            {progress.savedChapters?.includes(topic.id) && (
                              <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-400 border border-black text-black rounded-none text-[8px] font-bold uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                                <span>★ Saved Offline</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="p-4">
                          <h4 className="text-sm font-bold uppercase tracking-wider text-black group-hover:underline underline-offset-4 decoration-2 font-mono">
                            {getDefensiveTitle(topic, locale)}
                          </h4>
                          <div className="flex items-center justify-between mt-3 text-[9px] font-bold uppercase tracking-widest text-black/50 border-t border-black/10 pt-2.5">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 opacity-70 text-black" />
                              <span>Read details</span>
                            </span>
                            {hasQuizScore ? (
                              <span className="flex items-center gap-1 px-2 py-0.5 bg-[#0a5430]/10 border border-[#0a5430]/30 rounded-none text-[#0a5430]">
                                ⭐ Quiz: {quizRecord}/3
                              </span>
                            ) : (
                              <span className="text-black/40">Quiz pending</span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          });

          if (!overallHasAtLeastOneTopic) {
            return (
              <div className="bg-white border border-black p-10 sm:p-12 text-center rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center max-w-xl mx-auto my-8">
                <span className="text-6xl mb-6">🔍</span>
                <h3 className="text-2xl font-serif font-light italic text-black leading-tight">No Chapters Found</h3>
                <p className="text-xs sm:text-sm text-black/50 mt-3 font-medium max-w-sm">
                  We couldn't find any results for <strong className="text-black bg-amber-200 px-1.5 py-0.5 font-mono">"{searchQuery}"</strong>. Try checking your spelling or searching for other pillars or values.
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-none text-xs font-bold uppercase tracking-widest border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-[#0A5430] active:translate-y-px transition-all cursor-pointer"
                >
                  Clear Search Bar
                </button>
              </div>
            );
          }

          return renderedCategories;
        })()}
      </div>

      {/* Footer */}
      <div className="mt-16 pt-8 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <p className="text-xs text-gray-400 font-medium">{t(locale, 'footer')}</p>
        <div className="shrink-0">
          <ExportModal content={content} />
        </div>
      </div>
    </motion.div>
  );
}
