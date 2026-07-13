import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  ExternalLink, 
  AlertTriangle, 
  Loader2, 
  RefreshCw,
  FileText
} from 'lucide-react';

// Configure the worker globally
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface InlinePdfViewerProps {
  pdfUrl: string;
  title: string;
}

export default function InlinePdfViewer({ pdfUrl, title }: InlinePdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [useFallback, setUseFallback] = useState<boolean>(false);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setPageNumber(1);
    setIsLoading(false);
    setHasError(false);
    setUseFallback(false);
  }

  function onDocumentLoadError(error: Error) {
    console.error('react-pdf load error:', error);
    setIsLoading(false);
    // If react-pdf fails, seamlessly fallback to iframe
    setUseFallback(true);
  }

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => {
      const next = prevPageNumber + offset;
      if (numPages) {
        return Math.max(1, Math.min(next, numPages));
      }
      return next;
    });
  };

  const handleZoom = (type: 'in' | 'out' | 'reset') => {
    if (type === 'in') setScale(prev => Math.min(prev + 0.2, 2.0));
    if (type === 'out') setScale(prev => Math.max(prev - 0.2, 0.6));
    if (type === 'reset') setScale(1.0);
  };

  // Safe file size or file type checkers
  const isLocalFile = pdfUrl.startsWith('/uploads/');
  const fullUrl = isLocalFile ? `${window.location.origin}${pdfUrl}` : pdfUrl;

  return (
    <div id="inline-pdf-viewer-container" className="flex flex-col h-[520px] md:h-[580px] bg-slate-100 dark:bg-slate-950/80 rounded-xl border border-navy-slate/30 overflow-hidden shadow-inner">
      {/* Viewer Header / Toolbar */}
      <div className="bg-[#0B1F3A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-gold-primary/30 shrink-0">
        <div className="flex items-center gap-2">
          <FileText size={15} className="text-gold-primary animate-pulse shrink-0" />
          <span className="text-[11px] font-bold text-white truncate max-w-[140px] md:max-w-[200px]" title={title}>
            {title}
          </span>
        </div>

        {/* Navigation & Controls */}
        {!useFallback && !hasError && numPages && (
          <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg border border-white/10">
            <button
              onClick={() => changePage(-1)}
              disabled={pageNumber <= 1}
              className="text-white hover:text-gold-primary disabled:opacity-30 p-1 rounded transition-colors"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-[10px] font-mono font-bold text-slate-200 px-1 whitespace-nowrap">
              {pageNumber} / {numPages}
            </span>
            <button
              onClick={() => changePage(1)}
              disabled={pageNumber >= (numPages || 1)}
              className="text-white hover:text-gold-primary disabled:opacity-30 p-1 rounded transition-colors"
              title="Halaman Selanjutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}

        {/* Zoom & Utility Controls */}
        <div className="flex items-center gap-1.5">
          {!useFallback && !hasError && (
            <div className="flex items-center gap-1 bg-white/5 px-1.5 py-1 rounded-lg border border-white/10">
              <button
                onClick={() => handleZoom('out')}
                className="text-white hover:text-gold-primary p-0.5 rounded transition-colors"
                title="Perkecil"
              >
                <ZoomOut size={13} />
              </button>
              <span className="text-[9px] font-mono text-slate-300 px-1 font-bold">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={() => handleZoom('in')}
                className="text-white hover:text-gold-primary p-0.5 rounded transition-colors"
                title="Perbesar"
              >
                <ZoomIn size={13} />
              </button>
              <button
                onClick={() => handleZoom('reset')}
                className="text-[9px] text-slate-300 hover:text-white hover:bg-white/10 px-1 py-0.5 rounded transition-all font-semibold"
                title="Atur Ulang Zoom"
              >
                Reset
              </button>
            </div>
          )}

          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-gold-primary bg-white/10 p-1.5 rounded-lg border border-white/10 hover:bg-white/20 transition-all cursor-pointer"
            title="Buka di Tab Baru / Layar Penuh"
          >
            <Maximize2 size={13} />
          </a>
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="flex-1 overflow-auto p-4 flex justify-center items-start relative select-text">
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#121c2c] z-10 gap-3">
            <Loader2 size={32} className="text-gold-primary animate-spin" />
            <div className="text-center">
              <span className="text-xs font-bold text-navy-primary dark:text-gold-light block">Memuat Dokumen</span>
              <span className="text-[10px] text-slate-500 block mt-1 animate-pulse">Menyiapkan kanvas peninjau...</span>
            </div>
          </div>
        )}

        {/* Fallback iframe/object renderer (Ultimate compatibility) */}
        {useFallback ? (
          <div className="w-full h-full flex flex-col">
            <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 border-b border-emerald-100 dark:border-emerald-900/30 px-3 py-1.5 text-[9px] font-semibold flex items-center gap-1.5 shrink-0 select-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              Pratinjau Dokumen Interaktif Terkoneksi (Browser Native Viewer)
            </div>
            <iframe 
              src={fullUrl} 
              className="w-full h-full bg-white border-0" 
              title={title}
            />
          </div>
        ) : (
          <div className="shadow-lg border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 p-2 max-w-full">
            <Document
              file={fullUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={null}
            >
              <Page 
                pageNumber={pageNumber} 
                scale={scale} 
                renderAnnotationLayer={false}
                renderTextLayer={false}
                className="max-w-full overflow-hidden"
              />
            </Document>
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div className="bg-slate-200 dark:bg-slate-900 px-4 py-1.5 text-[9px] font-mono text-slate-500 border-t border-navy-slate/20 flex justify-between items-center select-none shrink-0">
        <span>Arsip Digital Terenkripsi SHA-256</span>
        <span>SATRIA Rutan Surakarta</span>
      </div>
    </div>
  );
}
