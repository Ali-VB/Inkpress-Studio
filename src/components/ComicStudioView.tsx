import React, { useState } from 'react';
import {
  FileDown,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  BubblePosition,
  BubbleType,
  ComicPanel,
  ComicProject,
} from '../types/comic';
import { UI_COPY } from '../data/studioData';
import { ComicPageSheet } from './ComicPageSheet';

interface ComicStudioViewProps {
  comic: ComicProject;
  isBatchGenerating: boolean;
  isGeneratingCover: boolean;
  progressText: string;
  onUpdateComic: (updater: (prev: ComicProject) => ComicProject) => void;
  onGenerateMissingPanels: () => void;
  onRegenerateAllPanels: () => void;
  onRegenerateSinglePanel: (pageId: string, panel: ComicPanel) => void;
  onGenerateCover: () => void;
  onGoToPreview: () => void;
}

export const ComicStudioView: React.FC<ComicStudioViewProps> = ({
  comic,
  isBatchGenerating,
  isGeneratingCover,
  progressText,
  onUpdateComic,
  onGenerateMissingPanels,
  onRegenerateAllPanels,
  onRegenerateSinglePanel,
  onGenerateCover,
  onGoToPreview,
}) => {
  const isComicRtl = comic.language === 'fa';

  const [selectedBubbleRef, setSelectedBubbleRef] = useState<{
    panelId: string;
    bubbleId: string;
  } | null>(null);
  const [selectedCaptionPanelId, setSelectedCaptionPanelId] = useState<
    string | null
  >(null);

  const selectedBubbleData = (() => {
    if (!selectedBubbleRef) return null;
    for (const pg of comic.pages) {
      for (const pn of pg.panels) {
        if (pn.id === selectedBubbleRef.panelId) {
          const b = pn.bubbles.find((x) => x.id === selectedBubbleRef.bubbleId);
          if (b) return { pageId: pg.id, panelId: pn.id, bubble: b };
        }
      }
    }
    return null;
  })();

  const selectedCaptionData = (() => {
    if (!selectedCaptionPanelId) return null;
    for (const pg of comic.pages) {
      for (const pn of pg.panels) {
        if (pn.id === selectedCaptionPanelId) {
          return { pageId: pg.id, panel: pn };
        }
      }
    }
    return null;
  })();

  const handleAddBubble = (pageId: string, panelId: string) => {
    const newId = `b-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    onUpdateComic((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === pageId
          ? {
              ...pg,
              panels: pg.panels.map((pn) =>
                pn.id === panelId
                  ? {
                      ...pn,
                      bubbles: [
                        ...pn.bubbles,
                        {
                          id: newId,
                          speaker: prev.characters[0]?.name || '',
                          text:
                            prev.language === 'fa'
                              ? 'متن گفتگوی جدید...'
                              : 'New dialogue...',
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
    }));
    setSelectedCaptionPanelId(null);
    setSelectedBubbleRef({ panelId, bubbleId: newId });
  };

  const missingCount = comic.pages.reduce(
    (sum, p) => sum + p.panels.filter((pn) => !pn.imageDataUrl).length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Studio Action Toolbar */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-lg font-bold text-[#141413]">
            {UI_COPY.studioTitle}
          </h2>
          <p className="text-xs text-[#5C5B57]">{UI_COPY.editOverlayHint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {missingCount > 0 && (
            <button
              type="button"
              disabled={isBatchGenerating}
              onClick={onGenerateMissingPanels}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#D9381E] hover:bg-[#B92B14] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isBatchGenerating ? 'animate-spin' : ''}`}
              />
              <span>
                {isBatchGenerating ? progressText : UI_COPY.generateAllImages}
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={isBatchGenerating}
            onClick={onRegenerateAllPanels}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-neutral-300 bg-[#FAF8F5] hover:border-[#141413] disabled:opacity-50 text-[#141413] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isBatchGenerating ? 'animate-spin' : ''}`}
            />
            <span>{UI_COPY.regenerateAllImages}</span>
          </button>

          <button
            type="button"
            disabled={isGeneratingCover}
            onClick={onGenerateCover}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-neutral-300 bg-[#FAF8F5] hover:border-[#141413] disabled:opacity-50 text-[#141413] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>
              {isGeneratingCover
                ? UI_COPY.regeneratingCover
                : UI_COPY.generateCoverArt}
            </span>
          </button>

          <button
            type="button"
            onClick={onGoToPreview}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141413] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{UI_COPY.navPreview}</span>
          </button>
        </div>
      </div>

      {/* Main Canvas + Floating/Side Bubble Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div
          className={`${
            selectedBubbleData || selectedCaptionData
              ? 'xl:col-span-8'
              : 'xl:col-span-12'
          } space-y-8`}
        >
          {comic.pages.map((page) => (
            <ComicPageSheet
              key={page.id}
              page={page}
              totalPages={comic.pages.length}
              title={comic.title}
              language={comic.language}
              editable
              selectedBubbleRef={selectedBubbleRef}
              selectedCaptionPanelId={selectedCaptionPanelId}
              onSelectBubble={(panelId, bubbleId) => {
                setSelectedCaptionPanelId(null);
                setSelectedBubbleRef({ panelId, bubbleId });
              }}
              onSelectCaption={(panelId) => {
                setSelectedBubbleRef(null);
                setSelectedCaptionPanelId(panelId);
              }}
              onRegeneratePanel={onRegenerateSinglePanel}
              onAddBubble={handleAddBubble}
            />
          ))}
        </div>

        {/* Selected Bubble Inspector */}
        {selectedBubbleData && (
          <aside className="xl:col-span-4 bg-white border border-neutral-200 rounded-xl p-5 space-y-4 sticky top-6">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-sm font-bold text-[#141413]">
                {UI_COPY.selectedBubbleEditor}
              </h3>
              <button
                type="button"
                aria-label={UI_COPY.closePanel}
                onClick={() => setSelectedBubbleRef(null)}
                className="p-1 text-neutral-500 hover:text-[#141413] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5C5B57]">
                {UI_COPY.speakerLabel}
              </label>
              <input
                type="text"
                dir={isComicRtl ? 'rtl' : 'ltr'}
                value={selectedBubbleData.bubble.speaker}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateComic((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === selectedBubbleData.pageId
                        ? {
                            ...pg,
                            panels: pg.panels.map((pn) =>
                              pn.id === selectedBubbleData.panelId
                                ? {
                                    ...pn,
                                    bubbles: pn.bubbles.map((b) =>
                                      b.id === selectedBubbleData.bubble.id
                                        ? { ...b, speaker: val }
                                        : b
                                    ),
                                  }
                                : pn
                            ),
                          }
                        : pg
                    ),
                  }));
                }}
                className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3 py-2 text-sm text-[#141413]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5C5B57]">
                {UI_COPY.textLabel}
              </label>
              <textarea
                rows={3}
                dir={isComicRtl ? 'rtl' : 'ltr'}
                value={selectedBubbleData.bubble.text}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateComic((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === selectedBubbleData.pageId
                        ? {
                            ...pg,
                            panels: pg.panels.map((pn) =>
                              pn.id === selectedBubbleData.panelId
                                ? {
                                    ...pn,
                                    bubbles: pn.bubbles.map((b) =>
                                      b.id === selectedBubbleData.bubble.id
                                        ? { ...b, text: val }
                                        : b
                                    ),
                                  }
                                : pn
                            ),
                          }
                        : pg
                    ),
                  }));
                }}
                className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-3 py-2 text-sm text-[#141413]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#5C5B57]">
                  {UI_COPY.typeLabel}
                </label>
                <select
                  value={selectedBubbleData.bubble.type}
                  onChange={(e) => {
                    const val = e.target.value as BubbleType;
                    onUpdateComic((prev) => ({
                      ...prev,
                      pages: prev.pages.map((pg) =>
                        pg.id === selectedBubbleData.pageId
                          ? {
                              ...pg,
                              panels: pg.panels.map((pn) =>
                                pn.id === selectedBubbleData.panelId
                                  ? {
                                      ...pn,
                                      bubbles: pn.bubbles.map((b) =>
                                        b.id === selectedBubbleData.bubble.id
                                          ? { ...b, type: val }
                                          : b
                                      ),
                                    }
                                  : pn
                              ),
                            }
                          : pg
                      ),
                    }));
                  }}
                  className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-2.5 py-2 text-xs font-medium text-[#141413]"
                >
                  <option value="speech">{UI_COPY.bubbleSpeech}</option>
                  <option value="thought">{UI_COPY.bubbleThought}</option>
                  <option value="shout">{UI_COPY.bubbleShout}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#5C5B57]">
                  {UI_COPY.positionLabel}
                </label>
                <select
                  value={selectedBubbleData.bubble.position}
                  onChange={(e) => {
                    const val = e.target.value as BubblePosition;
                    onUpdateComic((prev) => ({
                      ...prev,
                      pages: prev.pages.map((pg) =>
                        pg.id === selectedBubbleData.pageId
                          ? {
                              ...pg,
                              panels: pg.panels.map((pn) =>
                                pn.id === selectedBubbleData.panelId
                                  ? {
                                      ...pn,
                                      bubbles: pn.bubbles.map((b) =>
                                        b.id === selectedBubbleData.bubble.id
                                          ? { ...b, position: val }
                                          : b
                                      ),
                                    }
                                  : pn
                              ),
                            }
                          : pg
                      ),
                    }));
                  }}
                  className="w-full rounded-lg border border-neutral-300 bg-[#FAF8F5] px-2.5 py-2 text-xs font-medium text-[#141413]"
                >
                  <option value="top-left">Top Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-right">Bottom Right</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onUpdateComic((prev) => ({
                  ...prev,
                  pages: prev.pages.map((pg) =>
                    pg.id === selectedBubbleData.pageId
                      ? {
                          ...pg,
                          panels: pg.panels.map((pn) =>
                            pn.id === selectedBubbleData.panelId
                              ? {
                                  ...pn,
                                  bubbles: pn.bubbles.filter(
                                    (b) => b.id !== selectedBubbleData.bubble.id
                                  ),
                                }
                              : pn
                          ),
                        }
                      : pg
                  ),
                }));
                setSelectedBubbleRef(null);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{UI_COPY.deleteBubble}</span>
            </button>
          </aside>
        )}

        {/* Selected Caption Inspector */}
        {selectedCaptionData && (
          <aside className="xl:col-span-4 bg-white border border-neutral-200 rounded-xl p-5 space-y-4 sticky top-6">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-sm font-bold text-[#141413]">
                {UI_COPY.captionEditor}
              </h3>
              <button
                type="button"
                aria-label={UI_COPY.closePanel}
                onClick={() => setSelectedCaptionPanelId(null)}
                className="p-1 text-neutral-500 hover:text-[#141413] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5C5B57]">
                {UI_COPY.panelCaption}
              </label>
              <textarea
                rows={3}
                dir={isComicRtl ? 'rtl' : 'ltr'}
                value={selectedCaptionData.panel.caption || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateComic((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === selectedCaptionData.pageId
                        ? {
                            ...pg,
                            panels: pg.panels.map((pn) =>
                              pn.id === selectedCaptionData.panel.id
                                ? { ...pn, caption: val }
                                : pn
                            ),
                          }
                        : pg
                    ),
                  }));
                }}
                className="w-full rounded-lg border border-neutral-300 bg-[#FFFBEB] px-3 py-2 text-sm text-[#141413]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5C5B57]">
                {UI_COPY.positionLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['top', 'bottom'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() =>
                      onUpdateComic((prev) => ({
                        ...prev,
                        pages: prev.pages.map((pg) =>
                          pg.id === selectedCaptionData.pageId
                            ? {
                                ...pg,
                                panels: pg.panels.map((pn) =>
                                  pn.id === selectedCaptionData.panel.id
                                    ? { ...pn, captionPosition: pos }
                                    : pn
                                ),
                              }
                            : pg
                        ),
                      }))
                    }
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
                      (selectedCaptionData.panel.captionPosition || 'top') === pos
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-neutral-200 bg-[#FAF8F5] text-[#141413]'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
