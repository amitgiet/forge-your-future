import React from 'react';
import type { ResolvedDiagram } from '@/lib/questionNormalization';
import DiagramLightboxViewer from '@/components/questions/DiagramLightboxViewer';
import { useBreakpoint } from '@/hooks/use-breakpoint';

interface DiagramGalleryProps {
  diagrams?: ResolvedDiagram[];
  className?: string;
}

// Drop gallery diagrams whose image is already shown above (or repeated), so one figure never renders twice.
export const uniqueDiagrams = <T extends { imageUrl?: string | null; status?: string }>(
  diagrams: T[] | undefined,
  alreadyShown: Array<string | null | undefined>,
): T[] => {
  const seen = new Set(alreadyShown.filter(Boolean) as string[]);
  return (diagrams || []).filter((d) => {
    if (!d.imageUrl) return d.status !== 'missing' || seen.size === 0;
    if (seen.has(d.imageUrl)) return false;
    seen.add(d.imageUrl);
    return true;
  });
};

const DiagramGallery: React.FC<DiagramGalleryProps> = ({ diagrams = [], className = '' }) => {
  const isMobile = useBreakpoint() === 'mobile';
  const visibleDiagrams = diagrams.filter((entry) => entry && (entry.imageUrl || entry.status === 'missing' || entry.status === 'error'));

  if (!visibleDiagrams.length) return null;

  return (
    <div
      className={`space-y-2.5 ${
        visibleDiagrams.length > 1
          ? 'md:grid md:grid-cols-2 md:gap-4 md:space-y-0'
          : 'md:max-w-2xl md:mx-auto'
      } ${className}`.trim()}
    >
      {visibleDiagrams.map((diagram, index) => (
        diagram.imageUrl ? (
          <DiagramLightboxViewer
            key={`${diagram.ref}-${index}`}
            imageUrl={diagram.imageUrl}
            title={diagram.ref ? `Diagram (${diagram.ref})` : `Diagram ${index + 1}`}
            thumbnailHeight={isMobile ? 260 : '60vh'}
            className="md:min-w-0 md:[&_img]:max-w-full md:[&_img]:object-contain md:[&_img]:max-h-[60vh]"
          />
        ) : (
          <div
            key={`${diagram.ref}-${index}`}
            className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground md:min-w-0 md:break-words"
          >
            Diagram not available{diagram.ref ? ` (${diagram.ref})` : ''}.
          </div>
        )
      ))}
    </div>
  );
};

export default DiagramGallery;
