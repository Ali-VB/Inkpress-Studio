import React from 'react';
import { BookOpen, Layers, PenTool } from 'lucide-react';
import {
  COMIC_STYLES,
  SUBJECT_STARTERS,
  TONE_SUGGESTIONS,
  UI_COPY,
} from '../data/studioData';
import { ComicStyleId, Language } from '../types/comic';

interface SetupViewProps {
  subject: string;
  comicLanguage: Language;
  pageCount: number;
  panelsPerPage: number;
  styleId: ComicStyleId;
  customStylePrompt: string;
  toneText: string;
  notes: string;
  isWriting: boolean;
  onSubjectChange: (v: string) => void;
  onComicLanguageChange: (lang: Language) => void;
  onPageCountChange: (count: number) => void;
  onPanelsPerPageChange: (count: number) => void;
  onStyleChange: (id: ComicStyleId) => void;
  onCustomStylePromptChange: (v: string) => void;
  onToneChange: (v: string) => void;
  onNotesChange: (v: string) => void;
  onWriteStory: () => void;
}

const FigurativeStyleSwatch: React.FC<{ styleId: string }> = ({ styleId }) => {
  switch (styleId) {
    case 'vintage-retro':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <pattern id="retro-dots" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.5" fill="#D9381E" fillOpacity="0.32" />
            </pattern>
          </defs>
          <rect width="320" height="240" fill="#FEF3C7" />
          <rect width="320" height="240" fill="url(#retro-dots)" />
          {/* Classic retro hero bust & skyline */}
          <rect x="0" y="160" width="320" height="80" fill="#1E3A8A" stroke="#141413" strokeWidth="3" />
          <circle cx="160" cy="105" r="42" fill="#FDE68A" stroke="#141413" strokeWidth="3.5" />
          <path d="M118 96 Q160 50 202 96 L196 76 Q160 48 124 76 Z" fill="#141413" />
          <path d="M135 104 L152 104 M168 104 L185 104" stroke="#141413" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M148 126 Q160 136 172 126" fill="none" stroke="#141413" strokeWidth="3" strokeLinecap="round" />
          <path d="M98 240 L118 148 L202 148 L222 240 Z" fill="#D9381E" stroke="#141413" strokeWidth="3.5" />
        </svg>
      );
    case 'chibi':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="240" fill="#FCE7F3" />
          {/* Oversized cute chibi character */}
          <path d="M128 168 L192 168 L200 226 L120 226 Z" fill="#60A5FA" stroke="#141413" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="160" cy="102" r="56" fill="#FFE4C4" stroke="#141413" strokeWidth="3.5" />
          <path d="M102 96 Q116 38 160 40 Q206 38 218 96 Q192 68 160 74 Q128 68 102 96 Z" fill="#EC4899" stroke="#141413" strokeWidth="3" />
          {/* Big sparkling chibi eyes */}
          <ellipse cx="136" cy="108" rx="10" ry="13" fill="#141413" />
          <circle cx="133" cy="103" r="3.5" fill="#FFFFFF" />
          <ellipse cx="184" cy="108" rx="10" ry="13" fill="#141413" />
          <circle cx="181" cy="103" r="3.5" fill="#FFFFFF" />
          <circle cx="122" cy="122" r="6" fill="#FB7185" fillOpacity="0.5" />
          <circle cx="198" cy="122" r="6" fill="#FB7185" fillOpacity="0.5" />
          <path d="M153 122 Q160 130 167 122" fill="none" stroke="#141413" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'pixel-art':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full object-cover" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="320" height="240" fill="#0F172A" />
          {/* Pixel night skyline */}
          <rect x="0" y="176" width="320" height="64" fill="#1E293B" />
          <rect x="24" y="104" width="48" height="72" fill="#334155" />
          <rect x="36" y="116" width="8" height="8" fill="#FACC15" />
          <rect x="52" y="132" width="8" height="8" fill="#FACC15" />
          <rect x="240" y="88" width="56" height="88" fill="#334155" />
          <rect x="252" y="104" width="8" height="8" fill="#38BDF8" />
          <rect x="272" y="120" width="8" height="8" fill="#38BDF8" />
          {/* 16-bit Pixel Adventurer Sprite */}
          <rect x="136" y="64" width="48" height="16" fill="#EF4444" />
          <rect x="136" y="80" width="48" height="32" fill="#FDE68A" />
          <rect x="144" y="92" width="8" height="8" fill="#141413" />
          <rect x="168" y="92" width="8" height="8" fill="#141413" />
          <rect x="128" y="112" width="64" height="44" fill="#22C55E" />
          <rect x="136" y="156" width="16" height="20" fill="#1D4ED8" />
          <rect x="168" y="156" width="16" height="20" fill="#1D4ED8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F1EA" />
          <rect x="24" y="24" width="272" height="192" rx="8" fill="#FFFFFF" stroke="#141413" strokeWidth="2.5" strokeDasharray="8 6" />
          {/* Drawing pen nib icon */}
          <path d="M160 66 L194 114 L176 160 L144 160 L126 114 Z" fill="#FAF8F5" stroke="#141413" strokeWidth="2.5" />
          <line x1="160" y1="66" x2="160" y2="118" stroke="#141413" strokeWidth="2" />
          <circle cx="160" cy="122" r="5" fill="#D9381E" />
          <rect x="140" y="160" width="40" height="14" fill="#141413" />
        </svg>
      );
  }
};

const PAGE_QUICK_PRESETS = [1, 4, 8, 12, 16, 20];

export const SetupView: React.FC<SetupViewProps> = ({
  subject,
  comicLanguage,
  pageCount,
  panelsPerPage,
  styleId,
  customStylePrompt,
  toneText,
  notes,
  isWriting,
  onSubjectChange,
  onComicLanguageChange,
  onPageCountChange,
  onPanelsPerPageChange,
  onStyleChange,
  onCustomStylePromptChange,
  onToneChange,
  onNotesChange,
  onWriteStory,
}) => {
  const starters = SUBJECT_STARTERS[comicLanguage];

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <section className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#5C5B57]">
          {UI_COPY.heroKicker}
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#141413] leading-[1.15] [text-wrap:balance]">
          {UI_COPY.heroTitle}
        </h1>
        <p className="text-[15px] leading-relaxed text-[#5C5B57] max-w-2xl">
          {UI_COPY.heroSubtitle}
        </p>
      </section>

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Open Story, Expanded Pages & Tone Parameters */}
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6 space-y-6">
          {/* Subject Input (Open) */}
          <div className="space-y-2">
            <label
              htmlFor="comic-subject"
              className="block text-sm font-semibold text-[#141413]"
            >
              {UI_COPY.subjectLabel}
            </label>
            <textarea
              id="comic-subject"
              rows={4}
              dir={comicLanguage === 'fa' ? 'rtl' : 'ltr'}
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              placeholder={UI_COPY.subjectPlaceholder}
              className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white transition-colors"
            />
            <div className="pt-1 space-y-1.5">
              <span className="block text-xs font-medium text-[#5C5B57]">
                {UI_COPY.startersTitle}
              </span>
              <div className="flex flex-wrap gap-2">
                {starters.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => {
                      onSubjectChange(starter.subject);
                      onStyleChange(starter.style);
                      onToneChange(starter.tone);
                    }}
                    className="text-xs font-medium px-2.5 py-1.5 rounded-md border border-neutral-200 bg-[#FAF8F5] text-[#141413] hover:border-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {starter.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Comic Output Language */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#141413]">
              {UI_COPY.languageLabel}
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EFE9] rounded-lg border border-neutral-200">
              <button
                type="button"
                onClick={() => onComicLanguageChange('en')}
                className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  comicLanguage === 'en'
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5C5B57] hover:text-[#141413]'
                }`}
              >
                {UI_COPY.langEn}
              </button>
              <button
                type="button"
                onClick={() => onComicLanguageChange('fa')}
                className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  comicLanguage === 'fa'
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5C5B57] hover:text-[#141413]'
                }`}
              >
                {UI_COPY.langFa}
              </button>
            </div>
          </div>

          {/* Expanded Page Count (1-20) & Panels Per Page */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="page-count"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#141413]"
                >
                  <BookOpen className="w-4 h-4 text-[#5C5B57]" />
                  <span>{UI_COPY.pagesLabel} (1–20)</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={pageCount}
                  onChange={(e) => {
                    const val = Math.min(20, Math.max(1, Number(e.target.value) || 1));
                    onPageCountChange(val);
                  }}
                  aria-label="Page count number"
                  className="w-16 text-center rounded-md border border-neutral-300 bg-[#FAF8F5] py-1 text-sm font-bold text-[#D9381E] tabular-nums"
                />
              </div>
              <input
                id="page-count"
                type="range"
                min={1}
                max={20}
                value={pageCount}
                onChange={(e) => onPageCountChange(Number(e.target.value))}
                className="w-full accent-[#D9381E] cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {PAGE_QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onPageCountChange(preset)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                      pageCount === preset
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-neutral-200 bg-[#FAF8F5] text-[#5C5B57] hover:border-[#141413] hover:text-[#141413]'
                    }`}
                  >
                    {preset} {preset === 1 ? 'pg' : 'pgs'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-[#141413]">
                <Layers className="w-4 h-4 text-[#5C5B57]" />
                <span>{UI_COPY.panelsPerPageLabel}</span>
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2EFE9] rounded-lg border border-neutral-200">
                {[2, 3, 4].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => onPanelsPerPageChange(cnt)}
                    className={`py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      panelsPerPage === cnt
                        ? 'bg-white text-[#141413] shadow-sm'
                        : 'text-[#5C5B57] hover:text-[#141413]'
                    }`}
                  >
                    {cnt} Panels
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Free-Form Story Genre & Tone */}
          <div className="space-y-2">
            <label
              htmlFor="story-tone"
              className="block text-sm font-semibold text-[#141413]"
            >
              {UI_COPY.toneLabel}
            </label>
            <input
              id="story-tone"
              type="text"
              value={toneText}
              onChange={(e) => onToneChange(e.target.value)}
              placeholder={UI_COPY.tonePlaceholder}
              className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white transition-colors"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {TONE_SUGGESTIONS.map((suggestion) => {
                const active =
                  toneText.trim().toLowerCase() === suggestion.toLowerCase();
                return (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onToneChange(suggestion)}
                    className={`text-xs font-medium px-2.5 py-1 rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-neutral-200 bg-[#FAF8F5] text-[#5C5B57] hover:border-[#141413] hover:text-[#141413]'
                    }`}
                  >
                    {suggestion}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Visual Notes */}
          <div className="space-y-2">
            <label
              htmlFor="visual-notes"
              className="block text-sm font-semibold text-[#141413]"
            >
              {UI_COPY.notesLabel}
            </label>
            <input
              id="visual-notes"
              type="text"
              dir={comicLanguage === 'fa' ? 'rtl' : 'ltr'}
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder={UI_COPY.notesPlaceholder}
              className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white transition-colors"
            />
          </div>

          {/* Primary Action */}
          <button
            type="button"
            disabled={isWriting || !subject.trim()}
            onClick={onWriteStory}
            className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#D9381E] hover:bg-[#B92B14] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PenTool className="w-4 h-4" />
            <span>{isWriting ? UI_COPY.writingStory : UI_COPY.writeStoryBtn}</span>
          </button>
        </div>

        {/* Right: 12 Concrete Comic Styles + Custom */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold text-[#141413]">{UI_COPY.styleLabel}</h2>
            <span className="text-xs text-[#5C5B57] tabular-nums">
              {pageCount} × {panelsPerPage} = {pageCount * panelsPerPage}{' '}
              {UI_COPY.panelWord}s
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {COMIC_STYLES.map((style) => {
              const selected = style.id === styleId;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onStyleChange(style.id)}
                  className={`group text-start rounded-xl border overflow-hidden transition-all cursor-pointer bg-white ${
                    selected
                      ? 'border-[#141413] ring-2 ring-[#141413]'
                      : 'border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  <div className="aspect-[4/3] w-full bg-[#EFECE5] overflow-hidden relative">
                    {style.imageUrl ? (
                      <img
                        src={style.imageUrl}
                        alt={style.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    ) : (
                      <FigurativeStyleSwatch styleId={style.id} />
                    )}
                  </div>
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#5C5B57]">
                        {style.category}
                      </span>
                      {selected && (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: '#D9381E' }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span className="block text-sm font-bold text-[#141413] truncate">
                      {style.name}
                    </span>
                    <p className="text-xs text-[#5C5B57] leading-snug line-clamp-2">
                      {style.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Custom Style Prompt Input when Custom is chosen */}
          {styleId === 'custom' && (
            <div className="bg-white border border-[#141413] rounded-xl p-4 space-y-2">
              <label
                htmlFor="custom-style-prompt"
                className="block text-sm font-semibold text-[#141413]"
              >
                {UI_COPY.customStyleLabel}
              </label>
              <textarea
                id="custom-style-prompt"
                rows={2}
                value={customStylePrompt}
                onChange={(e) => onCustomStylePromptChange(e.target.value)}
                placeholder={UI_COPY.customStylePlaceholder}
                className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
