import { Atom, FlaskConical, Layers, Leaf } from 'lucide-react';
import { useStudy } from '@/contexts/StudyContext';
import { cn } from '@/lib/utils';
import {
  CANONICAL_SUBJECTS,
  SUBJECT_META,
  type BioSubFilter,
  type CanonicalSubject,
  type StudySubjectFilter,
} from '@/utils/subjectNormalizer';

export interface SubjectContextBarProps {
  value?: StudySubjectFilter;
  onChange?: (subject: StudySubjectFilter) => void;
  bioSub?: BioSubFilter;
  onBioSubChange?: (bioSub: BioSubFilter) => void;
  showAll?: boolean;
  allLabel?: string;
  showBioSub?: boolean;
  className?: string;
}

const SUBJECT_ICONS: Record<CanonicalSubject, typeof Atom> = {
  physics: Atom,
  chemistry: FlaskConical,
  biology: Leaf,
};

const BIO_SUB_OPTIONS: ReadonlyArray<{ value: BioSubFilter; label: string }> = [
  { value: 'all', label: 'All Biology' },
  { value: 'botany', label: 'Botany' },
  { value: 'zoology', label: 'Zoology' },
];

export const SubjectContextBar = ({
  value,
  onChange,
  bioSub,
  onBioSubChange,
  showAll = false,
  allLabel = 'All',
  showBioSub = true,
  className,
}: SubjectContextBarProps) => {
  const study = useStudy();

  const currentSubject: StudySubjectFilter = value ?? study.activeSubject;
  const currentBioSub: BioSubFilter = bioSub ?? study.activeBioSub;

  const handleSubjectClick = (next: StudySubjectFilter) => {
    if (onChange) {
      onChange(next);
    }
    if (value === undefined && next !== 'all') {
      study.setActiveSubject(next);
    }
  };

  const handleBioSubClick = (next: BioSubFilter) => {
    if (onBioSubChange) {
      onBioSubChange(next);
    }
    if (bioSub === undefined) {
      study.setActiveBioSub(next);
    }
  };

  const showBiologySubPills = showBioSub && currentSubject === 'biology';

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar md:flex-wrap md:overflow-visible"
        role="group"
        aria-label="Subject filter"
      >
        {showAll && (
          <button
            type="button"
            onClick={() => handleSubjectClick('all')}
            aria-pressed={currentSubject === 'all'}
            data-subject="all"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-all shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring',
              currentSubject === 'all'
                ? 'bg-foreground text-background border-foreground shadow-sm'
                : 'bg-card text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground',
            )}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{allLabel}</span>
          </button>
        )}

        {CANONICAL_SUBJECTS.map((subject) => {
          const meta = SUBJECT_META[subject];
          const Icon = SUBJECT_ICONS[subject];
          const isActive = currentSubject === subject;

          return (
            <button
              key={subject}
              type="button"
              onClick={() => handleSubjectClick(subject)}
              aria-pressed={isActive}
              data-subject={subject}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-all shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring',
                isActive
                  ? cn(meta.activeBgClass, meta.activeTextClass, meta.activeBorderClass, 'shadow-sm')
                  : cn('bg-card text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground'),
              )}
            >
              <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-white' : meta.textClass)} />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {showBiologySubPills && (
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar md:flex-wrap md:overflow-visible"
          role="group"
          aria-label="Biology discipline filter"
        >
          {BIO_SUB_OPTIONS.map((option) => {
            const isActive = currentBioSub === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleBioSubClick(option.value)}
                aria-pressed={isActive}
                data-biosub={option.value}
                className={cn(
                  'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-all shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring',
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 font-semibold'
                    : 'bg-muted/50 text-muted-foreground border-transparent hover:bg-muted hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SubjectContextBar;
