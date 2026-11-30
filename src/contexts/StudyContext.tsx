import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  CANONICAL_SUBJECTS,
  normalizeSubject,
  type BioSubFilter,
  type CanonicalSubject,
} from '@/utils/subjectNormalizer';

export const STUDY_CONTEXT_STORAGE_KEY = 'study_os_context';

export interface LastChapterRef {
  chapterId: string;
  chapterSlug?: string;
  chapterTitle: string;
  ncertClass?: 11 | 12 | null;
}

export type ActiveClassFilter = 11 | 12 | 'all';

export interface StudyContextState {
  version: 2;
  activeSubject: CanonicalSubject;
  activeBioSub: BioSubFilter;
  activeClass: ActiveClassFilter;
  lastChapterBySubject: Partial<Record<CanonicalSubject, LastChapterRef>>;
}

export interface StudyContextValue {
  activeSubject: CanonicalSubject;
  activeBioSub: BioSubFilter;
  activeClass: ActiveClassFilter;
  lastChapterBySubject: Partial<Record<CanonicalSubject, LastChapterRef>>;
  setActiveSubject: (subject: CanonicalSubject) => void;
  setActiveBioSub: (bioSub: BioSubFilter) => void;
  setActiveClass: (cls: ActiveClassFilter) => void;
  setLastChapter: (subject: CanonicalSubject, chapter: LastChapterRef | null) => void;
  resetStudyContext: () => void;
}

const DEFAULT_STUDY_STATE: StudyContextState = {
  version: 2,
  activeSubject: 'physics',
  activeBioSub: 'all',
  activeClass: 'all',
  lastChapterBySubject: {},
};

const isBioSubFilter = (value: unknown): value is BioSubFilter =>
  value === 'all' || value === 'botany' || value === 'zoology';

const isActiveClassFilter = (value: unknown): value is ActiveClassFilter =>
  value === 11 || value === 12 || value === 'all';

const sanitizeLastChapter = (raw: unknown): LastChapterRef | null => {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.chapterId !== 'string' || typeof record.chapterTitle !== 'string') {
    return null;
  }

  const chapter: LastChapterRef = {
    chapterId: record.chapterId,
    chapterTitle: record.chapterTitle,
  };

  if (typeof record.chapterSlug === 'string' && record.chapterSlug.length > 0) {
    chapter.chapterSlug = record.chapterSlug;
  }

  if (record.ncertClass === 11 || record.ncertClass === 12 || record.ncertClass === null) {
    chapter.ncertClass = record.ncertClass;
  }

  return chapter;
};

const readStudyContextFromStorage = (): StudyContextState => {
  try {
    const raw = localStorage.getItem(STUDY_CONTEXT_STORAGE_KEY);
    if (!raw) return DEFAULT_STUDY_STATE;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 2) {
      return DEFAULT_STUDY_STATE;
    }

    const normalizedSubject = normalizeSubject(
      typeof parsed.activeSubject === 'string' ? parsed.activeSubject : null,
    );
    const activeSubject: CanonicalSubject = normalizedSubject.subject ?? 'physics';
    const rawBioSub = isBioSubFilter(parsed.activeBioSub) ? parsed.activeBioSub : 'all';
    const activeBioSub: BioSubFilter =
      activeSubject === 'biology' ? rawBioSub : 'all';
    const activeClass: ActiveClassFilter = isActiveClassFilter(parsed.activeClass)
      ? parsed.activeClass
      : 'all';

    const lastChapterBySubject: Partial<Record<CanonicalSubject, LastChapterRef>> = {};
    if (parsed.lastChapterBySubject && typeof parsed.lastChapterBySubject === 'object') {
      for (const subject of CANONICAL_SUBJECTS) {
        const sanitized = sanitizeLastChapter(
          (parsed.lastChapterBySubject as Record<string, unknown>)[subject],
        );
        if (sanitized) {
          lastChapterBySubject[subject] = sanitized;
        }
      }
    }

    return {
      version: 2,
      activeSubject,
      activeBioSub,
      activeClass,
      lastChapterBySubject,
    };
  } catch {
    return DEFAULT_STUDY_STATE;
  }
};

const writeStudyContextToStorage = (state: StudyContextState) => {
  try {
    localStorage.setItem(STUDY_CONTEXT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing write failures
  }
};

const StudyContext = createContext<StudyContextValue | undefined>(undefined);

export const StudyProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<StudyContextState>(() =>
    readStudyContextFromStorage(),
  );

  const updateState = useCallback(
    (updater: (prev: StudyContextState) => StudyContextState) => {
      setState((prev) => {
        const next = updater(prev);
        writeStudyContextToStorage(next);
        return next;
      });
    },
    [],
  );

  const setActiveSubject = useCallback(
    (subject: CanonicalSubject) => {
      updateState((prev) => ({
        ...prev,
        activeSubject: subject,
        activeBioSub: subject === 'biology' ? prev.activeBioSub : 'all',
      }));
    },
    [updateState],
  );

  const setActiveBioSub = useCallback(
    (bioSub: BioSubFilter) => {
      updateState((prev) => ({
        ...prev,
        activeSubject: bioSub === 'all' ? prev.activeSubject : 'biology',
        activeBioSub: bioSub,
      }));
    },
    [updateState],
  );

  const setActiveClass = useCallback(
    (cls: ActiveClassFilter) => {
      updateState((prev) => ({
        ...prev,
        activeClass: cls,
      }));
    },
    [updateState],
  );

  const setLastChapter = useCallback(
    (subject: CanonicalSubject, chapter: LastChapterRef | null) => {
      updateState((prev) => {
        const nextMap = { ...prev.lastChapterBySubject };
        if (chapter === null) {
          delete nextMap[subject];
        } else {
          nextMap[subject] = chapter;
        }
        return {
          ...prev,
          lastChapterBySubject: nextMap,
        };
      });
    },
    [updateState],
  );

  const resetStudyContext = useCallback(() => {
    setState(DEFAULT_STUDY_STATE);
    try {
      localStorage.removeItem(STUDY_CONTEXT_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      setState(readStudyContextFromStorage());
    };

    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('preferred-language-changed', syncFromStorage);
    window.addEventListener('study-os-context-changed', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('preferred-language-changed', syncFromStorage);
      window.removeEventListener('study-os-context-changed', syncFromStorage);
    };
  }, []);

  return (
    <StudyContext.Provider
      value={{
        activeSubject: state.activeSubject,
        activeBioSub: state.activeBioSub,
        activeClass: state.activeClass,
        lastChapterBySubject: state.lastChapterBySubject,
        setActiveSubject,
        setActiveBioSub,
        setActiveClass,
        setLastChapter,
        resetStudyContext,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

export const useStudy = (): StudyContextValue => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
};
