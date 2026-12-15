import React from 'react';
import { RefreshCw, Plus, MessageSquare } from 'lucide-react';
import {
  BubblePosition,
  ComicPage,
  ComicPanel,
  Language,
  SpeechBubble,
} from '../types/comic';
import { UI_COPY } from '../data/studioData';

interface ComicPageSheetProps {
  page: ComicPage;
  totalPages: number;
  title: string;
  language: Language;
  editable?: boolean;
  selectedBubbleRef?: { panelId: string; bubbleId: string } | null;
  selectedCaptionPanelId?: string | null;
  onSelectBubble?: (panelId: string, bubbleId: string) => void;
  onSelectCaption?: (panelId: string) => void;
  onRegeneratePanel?: (pageId: string, panel: ComicPanel) => void;
  onAddBubble?: (pageId: string, panelId: string) => void;
}

function getBubbleCornerClasses(pos: BubblePosition): string {
  switch (pos) {
    case 'top-left':
      return 'top-3 left-3';
    case 'top-right':
      return 'top-3 right-3';
    case 'bottom-left':
      return 'bottom-3 left-3';
    case 'bottom-right':
      return 'bottom-3 right-3';
  }
}

function getPanelGridClass(page: ComicPage, index: number): string {
  const count = page.panels.length;
  if (count === 1) return 'col-span-2 row-span-2';
  if (count === 2) return 'col-span-2';
  if (count === 3) {
    if (page.layout === 'hero-top') {
      return index === 0 ? 'col-span-2' : 'col-span-1';
    }
    return 'col-span-2';
  }
  return 'col-span-1';
}

export const ComicPageSheet: React.FC<ComicPageSheetProps> = ({
  page,
  totalPages,
  title,
  language,
  editable = false,
  selectedBubbleRef,
  selectedCaptionPanelId,
  onSelectBubble,
  onSelectCaption,
  onRegeneratePanel,
  onAddBubble,
}) => {
  const isRtlComic = language === 'fa';

  return (
    <div
      dir={isRtlComic ? 'rtl' : 'ltr'}
      className={`bg-white border border-neutral-300 shadow-sm w-full max-w-[820px] mx-auto aspect-[1/1.414] p-5 sm:p-7 flex flex-col gap-3 ${
        isRtlComic ? 'comic-font-fa' : 'comic-font-en'
      }`}
    >
      {/* Page Header */}
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 border-b border-neutral-200 pb-2">
        <span className="truncate">{title}</span>
        <span className="tabular-nums whitespace-nowrap shrink-0">
          {language === 'fa'
            ? `صفحه ${page.pageNumber} از ${totalPages}`
            : `Page ${page.pageNumber} of ${totalPages}`}
        </span>
      </div>

      {/* Comic Panel Grid */}
      <div
        className={`grid grid-cols-2 gap-3 flex-1 min-h-0 ${
          page.panels.length === 3 && page.layout === '3-row'
            ? 'grid-rows-3'
            : 'grid-rows-2'
        }`}
      >
        {page.panels.map((panel, pIdx) => {
          const hasTopCaption =
            Boolean(panel.caption?.trim()) && panel.captionPosition !== 'bottom';
          const hasBottomCaption =
            Boolean(panel.caption?.trim()) && panel.captionPosition === 'bottom';

          return (
            <div
              key={panel.id}
              className={`relative border-[2.5px] border-[#141413] bg-[#F3F1EC] overflow-hidden group ${getPanelGridClass(
                page,
                pIdx
              )}`}
            >
              {/* Artwork */}
              {panel.imageDataUrl ? (
                <img
                  src={panel.imageDataUrl}
                  alt={panel.scenePrompt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block select-none"
                />
              ) : (
                <div
                  dir="ltr"
                  className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#F7F4EE] to-[#ECE7DC]"
                >
                  {panel.isGenerating ? (
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw className="w-5 h-5 text-[#D9381E] animate-spin" />
                      <span className="text-xs font-medium text-[#141413]">
                        {UI_COPY.panelDrawing}
                      </span>
                    </div>
                  ) : (
                    <div className="max-w-[240px] space-y-1.5">
                      <p className="text-xs font-semibold text-[#141413] tabular-nums">
                        {UI_COPY.panelWord} {panel.panelNumber} · {panel.shotType}
                      </p>
                      <p className="text-xs text-neutral-600 line-clamp-3">
                        {panel.scenePrompt}
                      </p>
                      {panel.error && (
                        <p className="text-xs text-red-700 font-medium pt-1">
                          {panel.error}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Narrative Caption Box */}
              {panel.caption?.trim() && (
                <button
                  type="button"
                  disabled={!editable}
                  onClick={() => editable && onSelectCaption?.(panel.id)}
                  className={`absolute z-20 max-w-[78%] px-2.5 py-1.5 bg-[#FEF3C7] border-2 border-[#141413] text-[#141413] text-xs font-semibold leading-snug shadow-[2px_2px_0_rgba(20,20,19,0.2)] transition-transform ${
                    panel.captionPosition === 'bottom' ? 'bottom-2.5' : 'top-2.5'
                  } ${isRtlComic ? 'right-2.5 text-right' : 'left-2.5 text-left'} ${
                    editable ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-default'
                  } ${
                    selectedCaptionPanelId === panel.id
                      ? 'ring-2 ring-[#D9381E] ring-offset-1'
                      : ''
                  }`}
                >
                  {panel.caption}
                </button>
              )}

              {/* Speech / Thought / Shout Bubbles */}
              {panel.bubbles.map((bubble: SpeechBubble) => {
                if (!bubble.text.trim() && !editable) return null;
                const isSelected =
                  selectedBubbleRef?.panelId === panel.id &&
                  selectedBubbleRef?.bubbleId === bubble.id;

                const isTop = bubble.position.startsWith('top');
                const isLeft = bubble.position.endsWith('left');
                const verticalOffset =
                  isTop && hasTopCaption
                    ? 'mt-9'
                    : !isTop && hasBottomCaption
                    ? 'mb-9'
                    : '';

                return (
                  <button
                    key={bubble.id}
                    type="button"
                    disabled={!editable}
                    onClick={() => editable && onSelectBubble?.(panel.id, bubble.id)}
                    className={`absolute z-20 max-w-[62%] px-3 py-2 text-xs font-semibold leading-snug text-[#141413] border-2 border-[#141413] shadow-[2px_2px_0_rgba(20,20,19,0.18)] transition-transform ${getBubbleCornerClasses(
                      bubble.position
                    )} ${verticalOffset} ${
                      bubble.type === 'shout'
                        ? 'bg-[#FEF08A] rounded-md rotate-[-1deg]'
                        : bubble.type === 'thought'
                        ? 'bg-white rounded-[22px] border-dashed'
                        : 'bg-white rounded-2xl'
                    } ${editable ? 'cursor-pointer hover:scale-[1.03]' : 'cursor-default'} ${
                      isSelected ? 'ring-2 ring-[#D9381E] ring-offset-1' : ''
                    }`}
                  >
                    <span className="block text-center">
                      {bubble.text || (editable ? '...' : '')}
                    </span>

                    {/* Speech Tail */}
                    {bubble.type === 'speech' && (
                      <span
                        aria-hidden="true"
                        className={`absolute w-2.5 h-2.5 bg-white border-[#141413] rotate-45 ${
                          isTop
                            ? '-bottom-[7px] border-r-2 border-b-2'
                            : '-top-[7px] border-l-2 border-t-2'
                        } ${isLeft ? 'left-4' : 'right-4'}`}
                      />
                    )}
                  </button>
                );
              })}

              {/* Editable Studio Hover Actions */}
              {editable && (
                <div
                  dir="ltr"
                  className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-1.5 bg-[#141413]/90 text-white px-2 py-1 rounded-md shadow-md"
                >
                  <button
                    type="button"
                    disabled={panel.isGenerating}
                    onClick={() => onRegeneratePanel?.(page.id, panel)}
                    className="flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 hover:text-[#FCD34D] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${panel.isGenerating ? 'animate-spin' : ''}`}
                    />
                    <span>{UI_COPY.regeneratePanel}</span>
                  </button>
                  <span className="text-neutral-500">|</span>
                  <button
                    type="button"
                    onClick={() => onAddBubble?.(page.id, panel.id)}
                    className="flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 hover:text-[#FCD34D] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <MessageSquare className="w-3 h-3" />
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
