import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowsIn,
  ArrowsOut,
  ArrowsOutLineHorizontal,
  DownloadSimple,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Printer,
  WarningCircle,
} from '@phosphor-icons/react';
import type { Language } from '../types/exercise';
import { getCopy } from '../i18n/translations';
import { resolveYearBundleUrl } from '../config/assets';

interface PdfReaderProps {
  lang: Language;
  year: number;
  exerciseId: string;
  exercisePdfUrl: string | null;
  correctionPdfUrl: string | null;
  hasCorrection: boolean;
}

type DocTab = 'exercise' | 'correction';

export const PdfReader: React.FC<PdfReaderProps> = ({
  lang,
  year,
  exerciseId,
  exercisePdfUrl,
  correctionPdfUrl,
  hasCorrection,
}) => {
  const copy = getCopy(lang);
  const bundleUrl = resolveYearBundleUrl(year);
  const containerRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<DocTab>('exercise');
  const [zoom, setZoom] = useState<number>(100);
  const [fitWidth, setFitWidth] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<boolean>(false);

  const canShowCorrection = hasCorrection && Boolean(correctionPdfUrl);
  const activeUrl =
    activeTab === 'correction' && canShowCorrection ? correctionPdfUrl : exercisePdfUrl;
  const activeFilename =
    activeTab === 'correction' && canShowCorrection
      ? `${exerciseId}-corr.pdf`
      : `${exerciseId}.pdf`;

  // Reset tab and error state when switching exercises
  useEffect(() => {
    setActiveTab('exercise');
    setLoadError(false);
  }, [exerciseId]);

  // Verify active PDF is reachable (prevents raw 404 page inside iframe)
  useEffect(() => {
    if (!activeUrl) return;
    let cancelled = false;
    setLoadError(false);
    fetch(activeUrl, { method: 'HEAD' })
      .then((res) => {
        if (!cancelled && !res.ok) setLoadError(true);
      })
      .catch(() => {
        // Ignore CORS/network errors on HEAD for cross-origin PDFs; iframe will handle
      });
    return () => {
      cancelled = true;
    };
  }, [activeUrl]);

  // Sync native Fullscreen API state
  useEffect(() => {
    const onFsChange = () => {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement;
      setIsFullscreen(Boolean(fsEl));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Lock background scroll & handle Esc when in CSS fixed-viewport fullscreen (iOS/iPadOS fallback)
  useEffect(() => {
    if (!isCssFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCssFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCssFullscreen]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;

    if (isFullscreen || isCssFullscreen) {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      } else {
        const docWithWebkit = document as unknown as {
          webkitExitFullscreen?: () => Promise<void> | void;
        };
        if (docWithWebkit.webkitExitFullscreen) {
          await docWithWebkit.webkitExitFullscreen();
        }
      }
      setIsCssFullscreen(false);
      return;
    }

    if (el?.requestFullscreen) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fall back to CSS fixed-viewport fullscreen
      }
    } else if (el?.webkitRequestFullscreen) {
      try {
        await el.webkitRequestFullscreen();
        return;
      } catch {
        // Fall back to CSS fixed-viewport fullscreen
      }
    }

    setIsCssFullscreen(true);
  }, [isFullscreen, isCssFullscreen]);

  const handleDownload = useCallback(async () => {
    if (!activeUrl) return;
    try {
      const res = await fetch(activeUrl);
      if (!res.ok) throw new Error('Fetch failed');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = activeFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const a = document.createElement('a');
      a.href = activeUrl;
      a.download = activeFilename;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }, [activeUrl, activeFilename]);

  const handlePrint = useCallback(() => {
    if (!activeUrl) return;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.src = activeUrl;
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.open(activeUrl, '_blank', 'noopener,noreferrer');
      }
      setTimeout(() => iframe.remove(), 60_000);
    };
    document.body.appendChild(iframe);
  }, [activeUrl]);

  const zoomIn = () => {
    setFitWidth(false);
    setZoom((z) => Math.min(250, z + 25));
  };

  const zoomOut = () => {
    setFitWidth(false);
    setZoom((z) => Math.max(50, z - 25));
  };

  const resetZoom = () => {
    setFitWidth(false);
    setZoom(100);
  };

  const handleFitWidth = () => {
    setFitWidth(true);
    setZoom(100);
  };

  const inAnyFullscreen = isFullscreen || isCssFullscreen;

  return (
    <div
      ref={containerRef}
      className={
        isCssFullscreen
          ? 'fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col bg-zinc-50 pb-[env(safe-area-inset-bottom)] dark:bg-[#0d0f12]'
          : 'flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-zinc-50 dark:border-zinc-800 dark:bg-[#0d0f12]'
      }
    >
      {/* Reader Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/90 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-[#13161b]">
        {/* Exercise / Correction Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-zinc-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900/70">
          <button
            type="button"
            onClick={() => {
              setActiveTab('exercise');
              setLoadError(false);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'exercise'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {copy.pdfExerciseTab}
          </button>

          <button
            type="button"
            disabled={!canShowCorrection}
            onClick={() => {
              if (canShowCorrection) {
                setActiveTab('correction');
                setLoadError(false);
              }
            }}
            title={!canShowCorrection ? copy.correctionUnavailable : undefined}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'correction' && canShowCorrection
                ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                : canShowCorrection
                  ? 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  : 'cursor-not-allowed text-zinc-400 dark:text-zinc-600'
            }`}
          >
            {canShowCorrection ? copy.pdfCorrectionTab : copy.correctionUnavailable}
          </button>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= 50 && !fitWidth}
            aria-label={copy.zoomOut}
            title={copy.zoomOut}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <MagnifyingGlassMinus size={16} />
          </button>

          <button
            type="button"
            onClick={resetZoom}
            title={copy.resetZoom}
            className="inline-flex h-9 min-w-[52px] items-center justify-center rounded-lg border border-zinc-200 bg-white px-2 font-mono text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {fitWidth ? copy.fitWidth : `${zoom}%`}
          </button>

          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= 250}
            aria-label={copy.zoomIn}
            title={copy.zoomIn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <MagnifyingGlassPlus size={16} />
          </button>

          <button
            type="button"
            onClick={handleFitWidth}
            aria-label={copy.fitWidth}
            title={copy.fitWidth}
            className={`hidden h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors sm:inline-flex ${
              fitWidth
                ? 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
            }`}
          >
            <ArrowsOutLineHorizontal size={15} />
          </button>
        </div>

        {/* Download, Print & Fullscreen */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!activeUrl}
            aria-label={copy.downloadPdf}
            title={copy.downloadPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <DownloadSimple size={16} />
            <span className="hidden md:inline">{copy.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={!activeUrl}
            aria-label={copy.printPdf}
            title={copy.printPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Printer size={16} />
            <span className="hidden md:inline">{copy.printPdf}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={inAnyFullscreen ? copy.fullscreenExit : copy.fullscreenEnter}
            title={inAnyFullscreen ? copy.fullscreenExit : copy.fullscreenEnter}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-2.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            {inAnyFullscreen ? <ArrowsIn size={16} /> : <ArrowsOut size={16} />}
            <span className="hidden sm:inline">
              {inAnyFullscreen ? copy.fullscreenExit : copy.fullscreenEnter}
            </span>
          </button>
        </div>
      </div>

      {/* PDF Viewport */}
      <div
        className={`relative flex-1 overflow-auto bg-zinc-100/70 dark:bg-zinc-950 ${
          inAnyFullscreen ? 'h-full' : 'h-[72dvh] min-h-[460px]'
        }`}
        style={{ touchAction: 'pan-x pan-y pinch-zoom' }}
      >
        {!activeUrl || loadError ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <WarningCircle size={28} className="text-zinc-400 dark:text-zinc-500" />
            <p className="mt-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {copy.pdfLoadError}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {bundleUrl && (
                <a
                  href={bundleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                >
                  <DownloadSimple size={15} />
                  <span>{copy.downloadYearBundle(year)}</span>
                </a>
              )}
              {activeUrl && (
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <DownloadSimple size={14} />
                  <span>{activeFilename}</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div
            className="mx-auto h-full transition-all duration-150"
            style={{
              width: fitWidth ? '100%' : `${zoom}%`,
              minWidth: '100%',
            }}
          >
            <iframe
              key={activeUrl}
              src={`${activeUrl}#toolbar=0&navpanes=0`}
              title={activeFilename}
              onError={() => setLoadError(true)}
              className="h-full w-full border-0 bg-white dark:bg-zinc-900"
            />
          </div>
        )}
      </div>
    </div>
  );
};
