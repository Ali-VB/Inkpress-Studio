import React, { useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';
import { COMIC_STYLES, UI_COPY } from '../data/studioData';
import { ComicProject } from '../types/comic';
import { exportComicToPdf } from '../utils/pdfExporter';
import { ComicPageSheet } from './ComicPageSheet';

interface PdfPreviewViewProps {
  comic: ComicProject;
  isGeneratingCover: boolean;
  onGenerateCover: () => void;
}

export const PdfPreviewView: React.FC<PdfPreviewViewProps> = ({
  comic,
  isGeneratingCover,
  onGenerateCover,
}) => {
  const isComicRtl = comic.language === 'fa';
  const [includeCover, setIncludeCover] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const styleObj = COMIC_STYLES.find((s) => s.id === comic.styleId);
  const styleLabel =
    comic.styleId === 'custom'
      ? comic.customStylePrompt?.slice(0, 40) || 'Custom Style'
      : styleObj?.name || comic.styleId;
  const coverImage =
    comic.coverImageDataUrl || comic.pages[0]?.panels[0]?.imageDataUrl;

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      await exportComicToPdf(comic, { includeCover });
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Failed to export PDF document.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Export Action Header */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-[#141413]">
            {UI_COPY.previewTitle}
          </h2>
          <p className="text-sm text-[#5C5B57]">{UI_COPY.previewSubtitle}</p>
          <label className="inline-flex items-center gap-2 pt-2 text-xs font-medium text-[#141413] cursor-pointer">
            <input
              type="checkbox"
              checked={includeCover}
              onChange={(e) => setIncludeCover(e.target.checked)}
              className="rounded accent-[#D9381E] w-4 h-4 cursor-pointer"
            />
            <span>{UI_COPY.includeCoverLabel}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={isGeneratingCover}
            onClick={onGenerateCover}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-neutral-300 bg-[#FAF8F5] hover:border-[#141413] disabled:opacity-50 text-[#141413] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
            <span>
              {isGeneratingCover
                ? UI_COPY.regeneratingCover
                : UI_COPY.generateCoverArt}
            </span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9381E] hover:bg-[#B92B14] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>
              {isExporting ? UI_COPY.exportingPdf : UI_COPY.downloadPdf}
            </span>
          </button>
        </div>
      </div>

      {exportError && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {exportError}
        </div>
      )}

      {/* Cover Proof */}
      {includeCover && (
        <div
          dir={isComicRtl ? 'rtl' : 'ltr'}
          className={`bg-white border border-neutral-300 shadow-sm w-full max-w-[820px] mx-auto aspect-[1/1.414] p-7 sm:p-10 ${
            isComicRtl ? 'comic-font-fa' : 'comic-font-en'
          }`}
        >
          <div className="relative w-full h-full border-[4px] border-[#141413] bg-[#141413] overflow-hidden flex flex-col justify-between">
            {coverImage && (
              <img
                src={coverImage}
                alt={comic.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="relative z-10 p-8 sm:p-10 bg-gradient-to-b from-black/85 via-black/55 to-transparent space-y-2">
              <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
                {comic.title}
              </h1>
              {comic.subtitle && (
                <p className="text-base sm:text-xl font-semibold text-[#FCD34D]">
                  {comic.subtitle}
                </p>
              )}
            </div>

            <div className="relative z-10 p-8 sm:p-10 bg-gradient-to-t from-black/90 via-black/65 to-transparent space-y-3">
              {comic.synopsis && (
                <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
                  {comic.synopsis}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs font-semibold text-white/75">
                <span>{styleLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {comic.language === 'fa'
                    ? `${comic.pages.length} صفحه`
                    : `${comic.pages.length} Pages`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comic Pages Print Proofs */}
      <div className="space-y-8">
        {comic.pages.map((page) => (
          <ComicPageSheet
            key={page.id}
            page={page}
            totalPages={comic.pages.length}
            title={comic.title}
            language={comic.language}
            editable={false}
          />
        ))}
      </div>
    </div>
  );
};
