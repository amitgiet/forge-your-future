import { useState } from 'react';
import { ArrowLeft, FileText, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '@/lib/api';

const extractDriveFileId = (urlValue: string): string | null => {
  const url = String(urlValue || '').trim();
  if (!url) return null;

  const byQuery = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (byQuery?.[1]) return byQuery[1];

  const byPath = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (byPath?.[1]) return byPath[1];

  return null;
};

const toEmbedPdfUrl = (urlValue: string): string => {
  const raw = String(urlValue || '').trim();
  if (!raw) return raw;

  if (/drive\.google\.com|googleusercontent\.com/i.test(raw)) {
    const fileId = extractDriveFileId(raw);
    if (fileId) {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
  }

  return `${API_BASE_URL}/api/v1/mocks/pdf-proxy?url=${encodeURIComponent(raw)}#toolbar=0&navpanes=0`;
};

const MockPdfViewer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [frameLoading, setFrameLoading] = useState(true);

  const rawUrl = searchParams.get('url') || '';
  const title = searchParams.get('title') || 'Mock PDF';
  const embedUrl = toEmbedPdfUrl(rawUrl);

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background flex flex-col md:min-h-dvh md:h-dvh">
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white px-4 py-3.5 shadow-sm md:px-6 lg:px-8 md:shrink-0">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-extrabold text-white truncate">{title}</h1>
            <p className="text-[11px] text-white/75 flex items-center gap-1">
              <FileText className="w-3 h-3" />
              In-App PDF Reader
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-3 sm:p-4 max-w-6xl w-full mx-auto md:px-6 lg:px-8 md:min-h-0 md:flex md:flex-col">
        {!rawUrl ? (
          <div className="bg-white dark:bg-card rounded-[16px] border border-[#E2E8F0] dark:border-border p-8 text-center shadow-sm">
            <p className="text-sm text-muted-foreground">No PDF URL provided.</p>
          </div>
        ) : (
          <div className="relative rounded-[16px] border border-[#E2E8F0] dark:border-border overflow-hidden bg-white dark:bg-card shadow-sm h-[calc(100vh-96px)] md:h-full md:flex-1 md:min-h-0">
            {frameLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 dark:bg-card/90 z-10 pointer-events-none">
                <Loader2 className="w-7 h-7 animate-spin text-[#2563EB]" />
                <p className="text-xs font-medium text-muted-foreground">Loading PDF...</p>
              </div>
            )}
            <iframe
              src={embedUrl}
              title={title}
              onLoad={() => setFrameLoading(false)}
              className="w-full h-full border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MockPdfViewer;
