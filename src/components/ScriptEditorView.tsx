import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Wand2,
  Image as ImageIcon,
  MessageSquare,
} from 'lucide-react';
import {
  BubblePosition,
  BubbleType,
  ComicProject,
  Language,
} from '../types/comic';
import {
  REVISION_QUICK_PROMPTS,
  TONE_SUGGESTIONS,
  UI_COPY,
} from '../data/studioData';

interface ScriptEditorViewProps {
  comic: ComicProject;
  isRevising: boolean;
  onUpdateComic: (updater: (prev: ComicProject) => ComicProject) => void;
  onApplyRevision: (
    revisionPrompt: string,
    targetToneText: string,
    targetLanguage: Language
  ) => void;
  onProceedToComicStudio: () => void;
}

export const ScriptEditorView: React.FC<ScriptEditorViewProps> = ({
  comic,
  isRevising,
  onUpdateComic,
  onApplyRevision,
  onProceedToComicStudio,
}) => {
  const isComicRtl = comic.language === 'fa';
  const [revisionPrompt, setRevisionPrompt] = useState('');
  const [targetTone, setTargetTone] = useState(comic.toneId);
  const [targetLang, setTargetLang] = useState<Language>(comic.language);

  const handleRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionPrompt.trim()) return;
    onApplyRevision(revisionPrompt, targetTone, targetLang);
  };

  return (
    <div className="space-y-8">
      {/* Prompt-Driven Story & Tone Revision Bar */}
      <section className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#141413]">
            {UI_COPY.reviseHeading}
          </h2>
          <button
            type="button"
            onClick={onProceedToComicStudio}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9381E] hover:bg-[#B92B14] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
            <span>{UI_COPY.generateComicBtn}</span>
          </button>
        </div>

        <form onSubmit={handleRevisionSubmit} className="space-y-3">
          <div className="flex flex-col lg:flex-row gap-3">
            <input
              type="text"
              value={revisionPrompt}
              onChange={(e) => setRevisionPrompt(e.target.value)}
              placeholder={UI_COPY.revisePlaceholder}
              className="flex-1 rounded-lg border border-neutral-300 bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#141413] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
            />
            <input
              type="text"
              list="revision-tone-suggestions"
              value={targetTone}
              onChange={(e) => setTargetTone(e.target.value)}
              placeholder="Target tone..."
              aria-label={UI_COPY.toneLabel}
              className="lg:w-56 rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3 py-2.5 text-sm font-medium text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
            />
            <datalist id="revision-tone-suggestions">
              {TONE_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value as Language)}
              aria-label={UI_COPY.languageLabel}
              className="rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3 py-2.5 text-sm font-medium text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413]"
            >
              <option value="en">{UI_COPY.langEn}</option>
              <option value="fa">{UI_COPY.langFa}</option>
            </select>
            <button
              type="submit"
              disabled={isRevising || !revisionPrompt.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#141413] hover:bg-neutral-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              <span>{isRevising ? UI_COPY.revising : UI_COPY.reviseBtn}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {REVISION_QUICK_PROMPTS.map((qp) => (
              <button
                key={qp.label}
                type="button"
                onClick={() => {
                  setRevisionPrompt(qp.prompt);
                  if (qp.label.includes('Persian')) setTargetLang('fa');
                  if (qp.label.includes('English')) setTargetLang('en');
                }}
                className="text-xs font-medium px-2.5 py-1.5 rounded-md border border-neutral-200 bg-[#FAF8F5] text-[#141413] hover:border-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* Title, Subtitle & Synopsis */}
      <section
        dir={isComicRtl ? 'rtl' : 'ltr'}
        className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#5C5B57]">
              Title
            </label>
            <input
              type="text"
              value={comic.title}
              onChange={(e) =>
                onUpdateComic((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2 text-lg font-bold text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#5C5B57]">
              Subtitle
            </label>
            <input
              type="text"
              value={comic.subtitle}
              onChange={(e) =>
                onUpdateComic((prev) => ({ ...prev, subtitle: e.target.value }))
              }
              className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2 text-sm font-medium text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#5C5B57]">
            Synopsis
          </label>
          <textarea
            rows={2}
            value={comic.synopsis}
            onChange={(e) =>
              onUpdateComic((prev) => ({ ...prev, synopsis: e.target.value }))
            }
            className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
          />
        </div>
      </section>

      {/* Character Visual Sheet */}
      {comic.characters.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-base font-bold text-[#141413]">
            {UI_COPY.charactersTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {comic.characters.map((char) => (
              <div
                key={char.id}
                className="bg-white border border-neutral-200 rounded-xl p-4 space-y-2.5"
              >
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#5C5B57]">
                    {UI_COPY.characterName}
                  </label>
                  <input
                    type="text"
                    dir={isComicRtl ? 'rtl' : 'ltr'}
                    value={char.name}
                    onChange={(e) =>
                      onUpdateComic((prev) => ({
                        ...prev,
                        characters: prev.characters.map((c) =>
                          c.id === char.id ? { ...c, name: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-full rounded-md border border-neutral-300 bg-[#FAF8F5] px-3 py-1.5 text-sm font-semibold text-[#141413]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#5C5B57]">
                    {UI_COPY.characterLook}
                  </label>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={char.visualDescription}
                    onChange={(e) =>
                      onUpdateComic((prev) => ({
                        ...prev,
                        characters: prev.characters.map((c) =>
                          c.id === char.id
                            ? { ...c, visualDescription: e.target.value }
                            : c
                        ),
                      }))
                    }
                    className="w-full rounded-md border border-neutral-300 bg-[#FAF8F5] px-3 py-1.5 text-xs text-[#141413]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Page-by-Page Panels */}
      <section className="space-y-6">
        {comic.pages.map((page) => (
          <div key={page.id} className="space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
              <h3 className="text-base font-bold text-[#141413] tabular-nums">
                {UI_COPY.pageWord} {page.pageNumber}
              </h3>
              <span className="text-xs text-[#5C5B57] tabular-nums">
                {page.panels.length} {UI_COPY.panelWord}s
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {page.panels.map((panel) => (
                <div
                  key={panel.id}
                  className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#5C5B57]">
                    <span className="text-[#141413] tabular-nums">
                      {UI_COPY.panelWord} {panel.panelNumber} · {panel.shotType}
                    </span>
                  </div>

                  {/* Scene Prompt */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#5C5B57]">
                      {UI_COPY.panelScene}
                    </label>
                    <textarea
                      rows={2}
                      dir="ltr"
                      value={panel.scenePrompt}
                      onChange={(e) =>
                        onUpdateComic((prev) => ({
                          ...prev,
                          pages: prev.pages.map((pg) =>
                            pg.id === page.id
                              ? {
                                  ...pg,
                                  panels: pg.panels.map((pn) =>
                                    pn.id === panel.id
                                      ? { ...pn, scenePrompt: e.target.value }
                                      : pn
                                  ),
                                }
                              : pg
                          ),
                        }))
                      }
                      className="w-full rounded-md border border-neutral-300 bg-[#FAF8F5] px-3 py-2 text-xs text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413] focus:bg-white"
                    />
                  </div>

                  {/* Caption Box */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#5C5B57]">
                      {UI_COPY.panelCaption}
                    </label>
                    <input
                      type="text"
                      dir={isComicRtl ? 'rtl' : 'ltr'}
                      value={panel.caption || ''}
                      placeholder={UI_COPY.captionPlaceholder}
                      onChange={(e) =>
                        onUpdateComic((prev) => ({
                          ...prev,
                          pages: prev.pages.map((pg) =>
                            pg.id === page.id
                              ? {
                                  ...pg,
                                  panels: pg.panels.map((pn) =>
                                    pn.id === panel.id
                                      ? { ...pn, caption: e.target.value }
                                      : pn
                                  ),
                                }
                              : pg
                          ),
                        }))
                      }
                      className="w-full rounded-md border border-neutral-300 bg-[#FFFBEB] px-3 py-1.5 text-xs font-medium text-[#141413]"
                    />
                  </div>

                  {/* Speech Bubbles */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5C5B57] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{UI_COPY.panelBubbles}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateComic((prev) => ({
                            ...prev,
                            pages: prev.pages.map((pg) =>
                              pg.id === page.id
                                ? {
                                    ...pg,
                                    panels: pg.panels.map((pn) =>
                                      pn.id === panel.id
                                        ? {
                                            ...pn,
                                            bubbles: [
                                              ...pn.bubbles,
                                              {
                                                id: `b-${Date.now()}-${Math.random()
                                                  .toString(36)
                                                  .slice(2, 5)}`,
                                                speaker:
                                                  prev.characters[0]?.name || '',
                                                text: '',
                                                type: 'speech',
                                                position: 'top-left',
                                              },
                                            ],
                                          }
                                        : pn
                                    ),
                                  }
                                : pg
                            ),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9381E] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{UI_COPY.addBubble}</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {panel.bubbles.map((bubble) => (
                        <div
                          key={bubble.id}
                          className="p-2.5 rounded-lg bg-[#FAF8F5] border border-neutral-200 space-y-2"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              dir={isComicRtl ? 'rtl' : 'ltr'}
                              value={bubble.speaker}
                              placeholder={UI_COPY.speakerLabel}
                              onChange={(e) =>
                                onUpdateComic((prev) => ({
                                  ...prev,
                                  pages: prev.pages.map((pg) =>
                                    pg.id === page.id
                                      ? {
                                          ...pg,
                                          panels: pg.panels.map((pn) =>
                                            pn.id === panel.id
                                              ? {
                                                  ...pn,
                                                  bubbles: pn.bubbles.map((b) =>
                                                    b.id === bubble.id
                                                      ? {
                                                          ...b,
                                                          speaker: e.target.value,
                                                        }
                                                      : b
                                                  ),
                                                }
                                              : pn
                                          ),
                                        }
                                      : pg
                                  ),
                                }))
                              }
                              className="flex-1 min-w-[100px] rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-semibold text-[#141413]"
                            />
                            <select
                              value={bubble.type}
                              onChange={(e) =>
                                onUpdateComic((prev) => ({
                                  ...prev,
                                  pages: prev.pages.map((pg) =>
                                    pg.id === page.id
                                      ? {
                                          ...pg,
                                          panels: pg.panels.map((pn) =>
                                            pn.id === panel.id
                                              ? {
                                                  ...pn,
                                                  bubbles: pn.bubbles.map((b) =>
                                                    b.id === bubble.id
                                                      ? {
                                                          ...b,
                                                          type: e.target
                                                            .value as BubbleType,
                                                        }
                                                      : b
                                                  ),
                                                }
                                              : pn
                                          ),
                                        }
                                      : pg
                                  ),
                                }))
                              }
                              className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs text-[#141413]"
                            >
                              <option value="speech">{UI_COPY.bubbleSpeech}</option>
                              <option value="thought">{UI_COPY.bubbleThought}</option>
                              <option value="shout">{UI_COPY.bubbleShout}</option>
                            </select>
                            <select
                              value={bubble.position}
                              onChange={(e) =>
                                onUpdateComic((prev) => ({
                                  ...prev,
                                  pages: prev.pages.map((pg) =>
                                    pg.id === page.id
                                      ? {
                                          ...pg,
                                          panels: pg.panels.map((pn) =>
                                            pn.id === panel.id
                                              ? {
                                                  ...pn,
                                                  bubbles: pn.bubbles.map((b) =>
                                                    b.id === bubble.id
                                                      ? {
                                                          ...b,
                                                          position: e.target
                                                            .value as BubblePosition,
                                                        }
                                                      : b
                                                  ),
                                                }
                                              : pn
                                          ),
                                        }
                                      : pg
                                  ),
                                }))
                              }
                              className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs text-[#141413]"
                            >
                              <option value="top-left">Top Left</option>
                              <option value="top-right">Top Right</option>
                              <option value="bottom-left">Bottom Left</option>
                              <option value="bottom-right">Bottom Right</option>
                            </select>
                            <button
                              type="button"
                              aria-label={UI_COPY.deleteBubble}
                              onClick={() =>
                                onUpdateComic((prev) => ({
                                  ...prev,
                                  pages: prev.pages.map((pg) =>
                                    pg.id === page.id
                                      ? {
                                          ...pg,
                                          panels: pg.panels.map((pn) =>
                                            pn.id === panel.id
                                              ? {
                                                  ...pn,
                                                  bubbles: pn.bubbles.filter(
                                                    (b) => b.id !== bubble.id
                                                  ),
                                                }
                                              : pn
                                          ),
                                        }
                                      : pg
                                  ),
                                }))
                              }
                              className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            dir={isComicRtl ? 'rtl' : 'ltr'}
                            value={bubble.text}
                            placeholder={UI_COPY.textLabel}
                            onChange={(e) =>
                              onUpdateComic((prev) => ({
                                ...prev,
                                pages: prev.pages.map((pg) =>
                                  pg.id === page.id
                                    ? {
                                        ...pg,
                                        panels: pg.panels.map((pn) =>
                                          pn.id === panel.id
                                            ? {
                                                ...pn,
                                                bubbles: pn.bubbles.map((b) =>
                                                  b.id === bubble.id
                                                    ? { ...b, text: e.target.value }
                                                    : b
                                                ),
                                              }
                                            : pn
                                        ),
                                      }
                                    : pg
                                ),
                              }))
                            }
                            className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-[#141413]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
