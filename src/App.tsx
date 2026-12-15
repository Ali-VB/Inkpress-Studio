import { useState } from 'react';
import { COMIC_STYLES, UI_COPY } from './data/studioData';
import {
  ComicPanel,
  ComicProject,
  ComicStyleId,
  Language,
  StudioStep,
} from './types/comic';
import { SetupView } from './components/SetupView';
import { ScriptEditorView } from './components/ScriptEditorView';
import { ComicStudioView } from './components/ComicStudioView';
import { PdfPreviewView } from './components/PdfPreviewView';
import { exportComicToPdf } from './utils/pdfExporter';

export default function App() {
  const [step, setStep] = useState<StudioStep>('setup');

  // Open-ended Setup Form State
  const [subject, setSubject] = useState('');
  const [comicLanguage, setComicLanguage] = useState<Language>('en');
  const [pageCount, setPageCount] = useState(2);
  const [panelsPerPage, setPanelsPerPage] = useState(4);
  const [styleId, setStyleId] = useState<ComicStyleId>('ligne-claire');
  const [customStylePrompt, setCustomStylePrompt] = useState('');
  const [toneText, setToneText] = useState('Adventure & Discovery');
  const [notes, setNotes] = useState('');

  // Active Comic Project (session-only, no database)
  const [comic, setComic] = useState<ComicProject | null>(null);

  // Operation States
  const [isWritingStory, setIsWritingStory] = useState(false);
  const [isRevisingStory, setIsRevisingStory] = useState(false);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [isQuickExporting, setIsQuickExporting] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getStylePrompt = (id: ComicStyleId, customPrompt?: string) => {
    if (id === 'custom') {
      return (
        customPrompt?.trim() ||
        'Contemporary expressive comic book illustration with crisp ink linework and rich color.'
      );
    }
    return (
      COMIC_STYLES.find((s) => s.id === id)?.promptDirective ||
      COMIC_STYLES[0].promptDirective
    );
  };

  const getStyleName = (id: ComicStyleId, customPrompt?: string) => {
    if (id === 'custom') {
      return customPrompt?.trim() || 'Custom Comic Art Style';
    }
    return COMIC_STYLES.find((s) => s.id === id)?.name || id;
  };

  const getAspectRatioForPanel = (
    panelCount: number,
    layout: string,
    panelIdx: number
  ) => {
    if (panelCount === 1) return '3:4';
    if (panelCount === 2) return '16:9';
    if (panelCount === 3 && layout === 'hero-top' && panelIdx === 0)
      return '16:9';
    if (panelCount === 3 && layout === '3-row') return '16:9';
    return '4:3';
  };

  const handleWriteStory = async () => {
    if (!subject.trim()) return;
    setErrorMessage(null);
    setIsWritingStory(true);
    try {
      const styleName = getStyleName(styleId, customStylePrompt);
      const toneName = toneText.trim() || 'Creative';
      const res = await fetch('/api/story/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          pageCount,
          panelsPerPage,
          styleId,
          styleName,
          toneId: toneName,
          toneName,
          language: comicLanguage,
          additionalNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate comic story.');
      }
      setComic({
        ...data.comic,
        customStylePrompt:
          styleId === 'custom' ? customStylePrompt.trim() : undefined,
      });
      setStep('script');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to write comic story.'
      );
    } finally {
      setIsWritingStory(false);
    }
  };

  const handleApplyRevision = async (
    revisionPrompt: string,
    targetToneText: string,
    targetLanguage: Language
  ) => {
    if (!comic) return;
    setErrorMessage(null);
    setIsRevisingStory(true);
    try {
      const cleanTone = targetToneText.trim() || comic.toneId;
      const res = await fetch('/api/story/revise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          comic: { ...comic, toneId: cleanTone },
          revisionPrompt,
          targetToneName: cleanTone,
          targetLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to revise comic script.');
      }
      setComic({
        ...data.comic,
        customStylePrompt: comic.customStylePrompt,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to apply story revision.'
      );
    } finally {
      setIsRevisingStory(false);
    }
  };

  const generateSinglePanelImage = async (
    project: ComicProject,
    pageId: string,
    panel: ComicPanel,
    aspectRatio: string
  ) => {
    setComic((prev) =>
      prev
        ? {
            ...prev,
            pages: prev.pages.map((pg) =>
              pg.id === pageId
                ? {
                    ...pg,
                    panels: pg.panels.map((pn) =>
                      pn.id === panel.id
                        ? { ...pn, isGenerating: true, error: undefined }
                        : pn
                    ),
                  }
                : pg
            ),
          }
        : null
    );

    try {
      const res = await fetch('/api/panel/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenePrompt: panel.scenePrompt,
          stylePrompt: getStylePrompt(
            project.styleId,
            project.customStylePrompt
          ),
          characters: project.characters,
          shotType: panel.shotType,
          aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Panel illustration failed.');
      }

      setComic((prev) =>
        prev
          ? {
              ...prev,
              pages: prev.pages.map((pg) =>
                pg.id === pageId
                  ? {
                      ...pg,
                      panels: pg.panels.map((pn) =>
                        pn.id === panel.id
                          ? {
                              ...pn,
                              isGenerating: false,
                              imageDataUrl: data.imageDataUrl,
                              error: undefined,
                            }
                          : pn
                      ),
                    }
                  : pg
              ),
            }
          : null
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to illustrate panel.';
      setComic((prev) =>
        prev
          ? {
              ...prev,
              pages: prev.pages.map((pg) =>
                pg.id === pageId
                  ? {
                      ...pg,
                      panels: pg.panels.map((pn) =>
                        pn.id === panel.id
                          ? { ...pn, isGenerating: false, error: msg }
                          : pn
                      ),
                    }
                  : pg
              ),
            }
          : null
      );
      throw err;
    }
  };

  const runBatchPanelGeneration = async (forceAll: boolean) => {
    if (!comic || isBatchGenerating) return;
    setErrorMessage(null);
    setIsBatchGenerating(true);

    const snapshot = comic;
    const tasks: Array<{
      pageId: string;
      panel: ComicPanel;
      aspectRatio: string;
    }> = [];

    snapshot.pages.forEach((pg) => {
      pg.panels.forEach((pn, idx) => {
        if (forceAll || !pn.imageDataUrl) {
          tasks.push({
            pageId: pg.id,
            panel: pn,
            aspectRatio: getAspectRatioForPanel(
              pg.panels.length,
              pg.layout,
              idx
            ),
          });
        }
      });
    });

    let completed = 0;
    const total = tasks.length;
    setProgressText(`0 / ${total} panels`);

    try {
      const queue = [...tasks];
      const workers = Array.from({ length: Math.min(2, queue.length) }).map(
        async () => {
          while (queue.length > 0) {
            const job = queue.shift();
            if (!job) break;
            await generateSinglePanelImage(
              snapshot,
              job.pageId,
              job.panel,
              job.aspectRatio
            );
            completed += 1;
            setProgressText(`${completed} / ${total} panels`);
          }
        }
      );
      await Promise.all(workers);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Some panels could not be illustrated.'
      );
    } finally {
      setIsBatchGenerating(false);
      setProgressText('');
    }
  };

  const handleProceedToComicStudio = () => {
    setStep('studio');
    if (comic) {
      const hasMissing = comic.pages.some((p) =>
        p.panels.some((pn) => !pn.imageDataUrl)
      );
      if (hasMissing) {
        void runBatchPanelGeneration(false);
      }
    }
  };

  const handleRegenerateSinglePanel = async (
    pageId: string,
    panel: ComicPanel
  ) => {
    if (!comic) return;
    setErrorMessage(null);
    const page = comic.pages.find((p) => p.id === pageId);
    const idx = page?.panels.findIndex((pn) => pn.id === panel.id) ?? 0;
    const aspectRatio = getAspectRatioForPanel(
      page?.panels.length || 4,
      page?.layout || '2x2',
      idx
    );
    try {
      await generateSinglePanelImage(comic, pageId, panel, aspectRatio);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to re-illustrate panel.'
      );
    }
  };

  const handleGenerateCover = async () => {
    if (!comic || isGeneratingCover) return;
    setErrorMessage(null);
    setIsGeneratingCover(true);
    try {
      const res = await fetch('/api/cover/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: comic.title,
          synopsis: comic.synopsis,
          stylePrompt: getStylePrompt(comic.styleId, comic.customStylePrompt),
          characters: comic.characters,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate cover artwork.');
      }
      setComic((prev) =>
        prev ? { ...prev, coverImageDataUrl: data.imageDataUrl } : null
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate cover artwork.'
      );
    } finally {
      setIsGeneratingCover(false);
    }
  };

  const handleHeaderAction = async () => {
    if (!comic) {
      if (step !== 'setup') {
        setStep('setup');
      } else {
        await handleWriteStory();
      }
      return;
    }

    setIsQuickExporting(true);
    setErrorMessage(null);
    try {
      await exportComicToPdf(comic, { includeCover: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export PDF.'
      );
    } finally {
      setIsQuickExporting(false);
    }
  };

  const navItems: Array<{ id: StudioStep; label: string; disabled?: boolean }> = [
    { id: 'setup', label: UI_COPY.navSetup },
    { id: 'script', label: UI_COPY.navScript, disabled: !comic },
    { id: 'studio', label: UI_COPY.navStudio, disabled: !comic },
    { id: 'preview', label: UI_COPY.navPreview, disabled: !comic },
  ];

  const activeStyleLabel = comic
    ? getStyleName(comic.styleId, comic.customStylePrompt)
    : '';

  return (
    <div dir="ltr" className="min-h-screen bg-[#FAF8F5] text-[#141413] flex flex-col">
      {/* Top Bar Contract: 1 row, 3 zones separated by gap-8 */}
      <header className="border-b border-[rgba(20,20,19,0.11)] bg-[#FAF8F5]">
        <div className="max-w-[1320px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark only */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setStep('setup');
            }}
            className="text-lg font-bold tracking-tight text-[#141413] font-display whitespace-nowrap shrink-0"
          >
            {UI_COPY.brand}
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => setStep(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    active
                      ? 'border-[#D9381E] text-[#141413] font-semibold'
                      : 'border-transparent text-[#5C5B57] hover:text-[#141413]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={
                isQuickExporting || (!comic && (isWritingStory || !subject.trim()))
              }
              onClick={handleHeaderAction}
              className="px-4 py-2 rounded-lg bg-[#141413] hover:bg-neutral-800 disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {comic
                ? isQuickExporting
                  ? UI_COPY.exportingPdf
                  : UI_COPY.exportPdfBtn
                : UI_COPY.writeStoryBtn}
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Sub-Bar (mobile nav & active project metadata) */}
      {(comic || true) && (
        <div className="border-b border-[rgba(20,20,19,0.07)] bg-[#F5F2EC]">
          <div className="max-w-[1320px] mx-auto px-6 py-2 flex flex-wrap items-center justify-between gap-4">
            <div className="flex md:hidden items-center gap-4 text-xs">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => setStep(item.id)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                    step === item.id
                      ? 'font-bold text-[#D9381E]'
                      : 'text-[#5C5B57]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {comic ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5B57]">
                <span className="font-semibold text-[#141413] truncate max-w-[280px]">
                  {comic.title}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[220px]">{activeStyleLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {comic.pages.length} {UI_COPY.pagesLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Output: {comic.language === 'fa' ? 'Persian (RTL)' : 'English (LTR)'}
                </span>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 text-xs text-[#5C5B57]">
                <span>12 Comic Styles & Custom Prompts</span>
                <span aria-hidden="true">·</span>
                <span>1–20 Pages</span>
                <span aria-hidden="true">·</span>
                <span>English & Persian Output</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-8 space-y-6">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 flex items-center justify-between gap-4"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {UI_COPY.closePanel}
            </button>
          </div>
        )}

        {step === 'setup' && (
          <SetupView
            subject={subject}
            comicLanguage={comicLanguage}
            pageCount={pageCount}
            panelsPerPage={panelsPerPage}
            styleId={styleId}
            customStylePrompt={customStylePrompt}
            toneText={toneText}
            notes={notes}
            isWriting={isWritingStory}
            onSubjectChange={setSubject}
            onComicLanguageChange={setComicLanguage}
            onPageCountChange={setPageCount}
            onPanelsPerPageChange={setPanelsPerPage}
            onStyleChange={setStyleId}
            onCustomStylePromptChange={setCustomStylePrompt}
            onToneChange={setToneText}
            onNotesChange={setNotes}
            onWriteStory={handleWriteStory}
          />
        )}

        {step !== 'setup' && !comic && (
          <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center max-w-lg mx-auto space-y-4">
            <h2 className="text-lg font-bold text-[#141413]">
              {UI_COPY.noStoryTitle}
            </h2>
            <p className="text-sm text-[#5C5B57]">{UI_COPY.noStoryBody}</p>
            <button
              type="button"
              onClick={() => setStep('setup')}
              className="px-4 py-2 rounded-lg bg-[#141413] text-white text-sm font-semibold cursor-pointer"
            >
              {UI_COPY.goToSetup}
            </button>
          </div>
        )}

        {step === 'script' && comic && (
          <ScriptEditorView
            comic={comic}
            isRevising={isRevisingStory}
            onUpdateComic={(updater) =>
              setComic((prev) => (prev ? updater(prev) : null))
            }
            onApplyRevision={handleApplyRevision}
            onProceedToComicStudio={handleProceedToComicStudio}
          />
        )}

        {step === 'studio' && comic && (
          <ComicStudioView
            comic={comic}
            isBatchGenerating={isBatchGenerating}
            isGeneratingCover={isGeneratingCover}
            progressText={progressText}
            onUpdateComic={(updater) =>
              setComic((prev) => (prev ? updater(prev) : null))
            }
            onGenerateMissingPanels={() => runBatchPanelGeneration(false)}
            onRegenerateAllPanels={() => runBatchPanelGeneration(true)}
            onRegenerateSinglePanel={handleRegenerateSinglePanel}
            onGenerateCover={handleGenerateCover}
            onGoToPreview={() => setStep('preview')}
          />
        )}

        {step === 'preview' && comic && (
          <PdfPreviewView
            comic={comic}
            isGeneratingCover={isGeneratingCover}
            onGenerateCover={handleGenerateCover}
          />
        )}
      </main>
    </div>
  );
}
