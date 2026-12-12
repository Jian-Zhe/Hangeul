import React, { useState, useMemo, useEffect } from 'react';
import { VOCAB_DATABASE, VOCAB_CATEGORY_META } from '../data/vocabData';
import { VocabCategory, UserProgress } from '../types';
import {
  Play,
  Volume2,
  RotateCcw,
  Search,
  Check,
  BookOpen,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { soundFx } from '../utils/audio';

interface VocabSelectorProps {
  selectedVocabIds: string[];
  onChangeSelectedVocabIds: (ids: string[]) => void;
  onStartLearning: () => void;
  progress: UserProgress;
}

const PAGE_CHUNK_SIZE = 48;

export const VocabSelector: React.FC<VocabSelectorProps> = ({
  selectedVocabIds,
  onChangeSelectedVocabIds,
  onStartLearning,
  progress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<VocabCategory | 'all'>('all');
  const [visibleLimitByCat, setVisibleLimitByCat] = useState<Record<string, number>>({});

  // O(1) membership lookup across 5,000+ words
  const selectedSet = useMemo(() => new Set(selectedVocabIds), [selectedVocabIds]);
  const isAllSelected = selectedVocabIds.length === VOCAB_DATABASE.length;

  useEffect(() => {
    setVisibleLimitByCat({});
  }, [searchQuery, selectedCategoryTab]);

  const handleToggle = (id: string) => {
    if (selectedSet.has(id)) {
      if (selectedVocabIds.length === 1) return;
      onChangeSelectedVocabIds(selectedVocabIds.filter((item) => item !== id));
    } else {
      onChangeSelectedVocabIds([...selectedVocabIds, id]);
    }
  };

  const handleSelectCategory = (category: VocabCategory, select: boolean) => {
    const catIdSet = new Set(
      VOCAB_DATABASE.filter((w) => w.category === category).map((w) => w.id)
    );
    if (select) {
      const merged = new Set(selectedVocabIds);
      catIdSet.forEach((id) => merged.add(id));
      onChangeSelectedVocabIds(Array.from(merged));
    } else {
      const filtered = selectedVocabIds.filter((id) => !catIdSet.has(id));
      onChangeSelectedVocabIds(filtered.length > 0 ? filtered : [VOCAB_DATABASE[0].id]);
    }
  };

  const handleSelectPreset = (
    preset: 'all' | 'idol' | 'gaming' | 'starter500' | 'greetings' | 'food' | 'travel' | 'taiwanese' | 'weak'
  ) => {
    let ids: string[] = [];
    switch (preset) {
      case 'all':
        ids = VOCAB_DATABASE.map((w) => w.id);
        break;
      case 'idol':
        ids = VOCAB_DATABASE.filter((w) => w.category === 'idol_live').map((w) => w.id);
        break;
      case 'gaming':
        ids = VOCAB_DATABASE.filter((w) => w.category === 'gaming_live').map((w) => w.id);
        break;
      case 'starter500':
        ids = VOCAB_DATABASE.filter(
          (w) =>
            w.category === 'idol_live' ||
            w.category === 'gaming_live' ||
            w.category === 'daily_greeting' ||
            w.difficulty === 1
        )
          .slice(0, 500)
          .map((w) => w.id);
        break;
      case 'greetings':
        ids = VOCAB_DATABASE.filter(
          (w) => w.category === 'daily_greeting' || w.category === 'daily_phrase'
        )
          .slice(0, 200)
          .map((w) => w.id);
        break;
      case 'food':
        ids = VOCAB_DATABASE.filter((w) => w.category === 'food_dining').map((w) => w.id);
        break;
      case 'travel':
        ids = VOCAB_DATABASE.filter((w) => w.category === 'travel_shopping').map((w) => w.id);
        break;
      case 'taiwanese':
        ids = VOCAB_DATABASE.filter((w) => w.category === 'taiwanese_cognate').map((w) => w.id);
        break;
      case 'weak':
        ids = VOCAB_DATABASE.filter((w) => {
          const status = progress.vocabMastery?.[w.id]?.status;
          return status === 'learning';
        }).map((w) => w.id);
        if (ids.length === 0) {
          ids = VOCAB_DATABASE.slice(0, 120).map((w) => w.id);
        }
        break;
    }
    onChangeSelectedVocabIds(ids);
  };

  const categories: VocabCategory[] = [
    'idol_live',
    'gaming_live',
    'daily_greeting',
    'daily_phrase',
    'food_dining',
    'travel_shopping',
    'taiwanese_cognate',
    'mandarin_cognate',
    'loanword',
    'core_verb_adj',
    'daily_basic',
  ];

  // Pre-group vocabulary by category once
  const wordsByCategory = useMemo(() => {
    const grouped: Record<string, typeof VOCAB_DATABASE> = {};
    for (const cat of categories) grouped[cat] = [];
    for (const w of VOCAB_DATABASE) {
      if (grouped[w.category]) grouped[w.category].push(w);
    }
    return grouped;
  }, []);

  const displayedCategories = useMemo(() => {
    if (selectedCategoryTab === 'all') return categories;
    return [selectedCategoryTab];
  }, [selectedCategoryTab]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-5 space-y-4">
      {/* Top Banner with Presets & Action */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen className="w-5 h-5 text-rose-600 shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold text-stone-900">挑選直播與日常用語背誦清單</h2>
              <span className="text-xs text-stone-500 font-semibold">
                共 {VOCAB_DATABASE.length.toLocaleString()} 詞彙庫
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              包含 Karina / Winter 偶像直播、Faker / LoL 電競實況與延世・TOPIK 5000 常用韓語單字
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="start-vocab-learning-btn"
              onClick={onStartLearning}
              disabled={selectedVocabIds.length === 0}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold text-sm sm:text-base shadow-md shadow-rose-500/25 hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              <span>開始背誦單字 ({selectedVocabIds.length.toLocaleString()} 詞)</span>
            </button>
          </div>
        </div>

        {/* Quick Presets Bar */}
        <div className="border-t border-stone-100 pt-2.5">
          <div className="text-[11px] font-semibold text-stone-500 mb-1.5">
            常用主題快捷挑選：
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => handleSelectPreset('idol')}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-fuchsia-50 text-fuchsia-800 hover:bg-fuchsia-100 border border-fuchsia-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              偶像直播 (Karina/Winter)
            </button>
            <button
              onClick={() => handleSelectPreset('gaming')}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyan-50 text-cyan-800 hover:bg-cyan-100 border border-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              電競實況 (Faker/T1)
            </button>
            <button
              onClick={() => handleSelectPreset('starter500')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              精選起手 500 詞
            </button>
            <button
              onClick={() => handleSelectPreset('greetings')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              問候與口頭短句
            </button>
            <button
              onClick={() => handleSelectPreset('food')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              韓國美食
            </button>
            <button
              onClick={() => handleSelectPreset('travel')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              旅遊購物
            </button>
            <button
              onClick={() => handleSelectPreset('taiwanese')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              台語超像詞
            </button>
            <button
              onClick={() => handleSelectPreset('weak')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>需加強詞彙</span>
            </button>
            <button
              onClick={() => handleSelectPreset('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isAllSelected
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              全選 {VOCAB_DATABASE.length.toLocaleString()} 詞
            </button>
          </div>
        </div>

        {/* Search Bar & Category Filter Tabs */}
        <div className="border-t border-stone-100 pt-2.5 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="relative w-full sm:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="搜尋 5000 詞庫 (韓文、中文、漢字、拼音)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-stone-50"
            />
          </div>

          <div className="flex flex-wrap gap-1 w-full sm:w-auto">
            <button
              onClick={() => setSelectedCategoryTab('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategoryTab === 'all'
                  ? 'bg-rose-600 text-white font-semibold'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              全部類別
            </button>
            {categories.map((catKey) => {
              const meta = VOCAB_CATEGORY_META[catKey];
              if (!meta) return null;
              const count = wordsByCategory[catKey]?.length || 0;
              return (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategoryTab(catKey)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategoryTab === catKey
                      ? 'bg-rose-600 text-white font-semibold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {meta.label.split('・')[0].split(' ')[0]} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vocabulary Categories & Paginated Items */}
      <div className="space-y-4">
        {displayedCategories.map((categoryKey) => {
          const meta = VOCAB_CATEGORY_META[categoryKey];
          if (!meta) return null;

          let words = wordsByCategory[categoryKey] || [];

          if (trimmedQuery) {
            words = words.filter(
              (w) =>
                w.hangul.toLowerCase().includes(trimmedQuery) ||
                w.meaning.toLowerCase().includes(trimmedQuery) ||
                (w.hanja && w.hanja.toLowerCase().includes(trimmedQuery)) ||
                w.romaja.toLowerCase().includes(trimmedQuery) ||
                w.zhuyin.toLowerCase().includes(trimmedQuery) ||
                w.cognateClue.toLowerCase().includes(trimmedQuery)
            );
          }

          if (words.length === 0) return null;

          const categorySelectedCount = words.reduce(
            (acc, w) => (selectedSet.has(w.id) ? acc + 1 : acc),
            0
          );
          const limit = visibleLimitByCat[categoryKey] || PAGE_CHUNK_SIZE;
          const visibleWords = words.slice(0, limit);
          const hasMore = words.length > limit;

          return (
            <div
              key={categoryKey}
              className="bg-white rounded-2xl p-3.5 sm:p-4 border border-stone-200 shadow-xs space-y-3"
            >
              {/* Category Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-stone-900">
                  <span>{meta.label}</span>
                  <span className="text-xs font-medium text-stone-500 tabular-nums">
                    · 已選 {categorySelectedCount} / {words.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs shrink-0">
                  <button
                    onClick={() => handleSelectCategory(categoryKey, true)}
                    className="font-medium text-rose-600 hover:text-rose-800 px-2 py-0.5 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    全選本類
                  </button>
                  <span className="text-stone-300">|</span>
                  <button
                    onClick={() => handleSelectCategory(categoryKey, false)}
                    className="font-medium text-stone-500 hover:text-stone-700 px-2 py-0.5 rounded hover:bg-stone-100 transition-colors cursor-pointer"
                  >
                    取消本類
                  </button>
                </div>
              </div>

              {/* Paginated Words Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {visibleWords.map((word) => {
                  const isSelected = selectedSet.has(word.id);
                  const mastery = progress.vocabMastery?.[word.id]?.status || 'unlearned';

                  return (
                    <div
                      key={word.id}
                      onClick={() => handleToggle(word.id)}
                      className={`relative rounded-xl p-3 border transition-all duration-150 cursor-pointer flex flex-col justify-between select-none ${
                        isSelected
                          ? 'border-rose-500/80 bg-rose-50/40 shadow-xs ring-1.5 ring-rose-500/20'
                          : 'border-stone-200 bg-stone-50/40 hover:bg-stone-100/60 opacity-65 hover:opacity-95'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <div
                            className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] ${
                              isSelected
                                ? 'bg-rose-600 text-white font-bold'
                                : 'border border-stone-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          {mastery === 'mastered' && (
                            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> 已熟記
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            soundFx.playTap();
                            soundFx.speakKorean(word.hangul, progress.settings.audioSpeed);
                          }}
                          className="p-1 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-100/50 transition-colors cursor-pointer"
                          title="發音試聽"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-base font-bold text-stone-900 tracking-tight font-sans">
                            {word.hangul}
                          </span>
                          <span className="text-xs font-semibold text-rose-600 text-right">
                            {word.meaning}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-500 font-mono mt-0.5 truncate">
                          [{word.romaja}] · {word.zhuyin}
                        </div>
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-stone-200/50 flex items-center justify-between text-[11px]">
                        <span className="text-amber-800 font-medium truncate">
                          {word.cognateClue}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Load More Button inside Category */}
              {hasMore && (
                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleLimitByCat((prev) => ({
                        ...prev,
                        [categoryKey]: limit + PAGE_CHUNK_SIZE,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>
                      顯示更多 ({words.length - limit} 個尚未展開)
                    </span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
