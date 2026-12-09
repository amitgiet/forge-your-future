import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { NormalizedQuestion, AnswerPayload, MatrixRowPair, MatchPair } from '@/lib/questionNormalization';
import { getCorrectOptionIndex } from '@/lib/questionNormalization';
import { useBreakpoint } from '@/hooks/use-breakpoint';

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ',
  'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ',
  'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ',
  'v': 'ᵥ', 'x': 'ₓ',
};

const sanitizeFormattedText = (raw: string | null | undefined): string => {
  if (!raw) return '';
  let text = String(raw)
    .replace(/\\n/g, '\n')
    .replace(/\/n/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

  text = text.replace(/<sup>(.*?)<\/sup>/gi, (_, inner) =>
    inner.split('').map((c: string) => SUPERSCRIPT_MAP[c] || c).join('')
  );

  text = text.replace(/<sub>(.*?)<\/sub>/gi, (_, inner) =>
    inner.split('').map((c: string) => SUBSCRIPT_MAP[c] || c).join('')
  );

  return text.replace(/<br\s*\/?>/gi, '\n');
};

export interface SpecializedRendererProps {
  question: NormalizedQuestion;
  answerPayload: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  readOnly?: boolean;
}

interface NormalizedLeftItem {
  id: string;
  badge: string;
  text: string;
  expectedRight?: string;
}

interface NormalizedRightItem {
  id: string;
  badge: string;
  text: string;
  value: string;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const PAIR_PALETTE = [
  { accent: '#0284c7', tint: 'rgba(2, 132, 199, 0.10)', border: 'rgba(2, 132, 199, 0.44)' },
  { accent: '#7c3aed', tint: 'rgba(124, 58, 237, 0.10)', border: 'rgba(124, 58, 237, 0.44)' },
  { accent: '#0d9488', tint: 'rgba(13, 148, 136, 0.10)', border: 'rgba(13, 148, 136, 0.44)' },
  { accent: '#d97706', tint: 'rgba(217, 119, 6, 0.10)', border: 'rgba(217, 119, 6, 0.44)' },
  { accent: '#db2777', tint: 'rgba(219, 39, 119, 0.10)', border: 'rgba(219, 39, 119, 0.44)' },
  { accent: '#4f46e5', tint: 'rgba(79, 70, 229, 0.10)', border: 'rgba(79, 70, 229, 0.44)' },
];

const getPairCardAppearance = ({
  isCorrect,
  isWrong,
  isActive,
  isTargetable,
  palette,
}: {
  isCorrect: boolean;
  isWrong: boolean;
  isActive: boolean;
  isTargetable: boolean;
  palette: (typeof PAIR_PALETTE)[number] | null;
}): {
  cardClass: string;
  badgeClass: string;
  pillClass: string;
  cardStyle?: React.CSSProperties;
  badgeStyle?: React.CSSProperties;
  pillStyle?: React.CSSProperties;
} => {
  if (isCorrect) {
    return {
      cardClass: 'bg-emerald-500/10 border-emerald-500',
      badgeClass: 'bg-emerald-500 border-emerald-500 text-white',
      pillClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    };
  }
  if (isWrong) {
    return {
      cardClass: 'bg-destructive/10 border-destructive',
      badgeClass: 'bg-destructive border-destructive text-white',
      pillClass: 'bg-destructive/15 text-destructive',
    };
  }
  if (isActive) {
    return {
      cardClass: 'bg-primary/10 border-primary shadow-sm',
      badgeClass: 'bg-primary border-primary text-primary-foreground',
      pillClass: 'bg-primary/15 text-primary',
    };
  }
  if (palette) {
    return {
      cardClass: '',
      badgeClass: 'text-white',
      pillClass: '',
      cardStyle: { backgroundColor: palette.tint, borderColor: palette.border },
      badgeStyle: { backgroundColor: palette.accent, borderColor: palette.accent },
      pillStyle: { backgroundColor: palette.tint, color: palette.accent },
    };
  }
  return {
    cardClass: isTargetable ? 'bg-card border-primary/40 hover:border-primary/60' : 'bg-card border-border',
    badgeClass: 'bg-muted/60 border-border text-foreground',
    pillClass: 'bg-muted/60 text-muted-foreground',
  };
};

export const MatchColumnRenderer: React.FC<SpecializedRendererProps> = ({
  question,
  answerPayload,
  onChange,
  readOnly = false,
}) => {
  const matrixData = question.typeData?.matrixData;
  const matrixPairs: MatrixRowPair[] = matrixData?.pairs || [];
  const directPairs: MatchPair[] = Array.isArray(question.typeData?.pairs)
    ? (question.typeData.pairs as MatchPair[])
    : [];

  const optionCodes: Record<string, string> = matrixData?.matrixOptions || {};
  const labels = ['A', 'B', 'C', 'D'];

  const optionsList = labels.map((key, index) => {
    if (optionCodes[key]) return optionCodes[key];
    if (Array.isArray(question.options)) return String(question.options[index] || '');
    if (question.options && typeof question.options === 'object') {
      const opts = question.options as Record<string, any>;
      return String(opts[key] ?? opts[key.toLowerCase()] ?? '');
    }
    return '';
  });

  const hasMcqOptions = optionsList.some((opt) => opt.trim().length > 0);
  const isInteractiveMatch = !hasMcqOptions;

  const questionKey = question.id || question.questionId;
  const isDesktopOrTablet = useBreakpoint() !== 'mobile';
  const [activeLeft, setActiveLeft] = useState<string | null>(null);
  const [draggedLeftId, setDraggedLeftId] = useState<string | null>(null);
  const [dragOverRightValue, setDragOverRightValue] = useState<string | null>(null);
  const [scratchPairs, setScratchPairs] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveLeft(null);
    setDraggedLeftId(null);
    setDragOverRightValue(null);
    setScratchPairs({});
  }, [questionKey]);

  const leftItems: NormalizedLeftItem[] = useMemo(() => {
    if (matrixPairs.length > 0) {
      return matrixPairs.map((pair, idx) => ({
        id: pair.id || String(idx),
        badge: pair.leftLabel || String.fromCharCode(65 + idx),
        text: pair.leftText,
      }));
    }
    return directPairs.map((pair, idx) => ({
      id: pair.id,
      badge: String.fromCharCode(65 + idx),
      text: pair.left,
      expectedRight: pair.right,
    }));
  }, [matrixPairs, directPairs]);

  const rightItems: NormalizedRightItem[] = useMemo(() => {
    if (matrixPairs.length > 0) {
      return matrixPairs.map((pair, idx) => ({
        id: pair.id || String(idx),
        badge: pair.rightLabel || ROMAN_NUMERALS[idx] || String(idx + 1),
        text: pair.rightText,
        value: pair.rightLabel || pair.rightText || ROMAN_NUMERALS[idx] || String(idx + 1),
      }));
    }
    return [...directPairs]
      .sort((a, b) => a.right.localeCompare(b.right))
      .map((pair, idx) => ({
        id: pair.id,
        badge: ROMAN_NUMERALS[idx] || String(idx + 1),
        text: pair.right,
        value: pair.right,
      }));
  }, [matrixPairs, directPairs]);

  const currentPairs: Record<string, string> = isInteractiveMatch
    ? answerPayload?.kind === 'match'
      ? answerPayload.pairs || {}
      : {}
    : scratchPairs;

  const commitPairs = (nextPairs: Record<string, string>) => {
    if (isInteractiveMatch) {
      onChange(Object.keys(nextPairs).length > 0 ? { kind: 'match', pairs: nextPairs } : null);
    } else {
      setScratchPairs(nextPairs);
    }
  };

  const handleTapLeft = (leftId: string) => {
    if (readOnly) return;
    setActiveLeft((prev) => (prev === leftId ? null : leftId));
  };

  const assignPair = (leftId: string, rightValue: string) => {
    const nextPairs: Record<string, string> = {};
    if (currentPairs[leftId] === rightValue) {
      Object.entries(currentPairs).forEach(([key, val]) => {
        if (key !== leftId) nextPairs[key] = val;
      });
    } else {
      Object.entries(currentPairs).forEach(([key, val]) => {
        if (val !== rightValue) nextPairs[key] = val;
      });
      nextPairs[leftId] = rightValue;
    }
    commitPairs(nextPairs);
    setActiveLeft(null);
  };

  const handleTapRight = (rightValue: string) => {
    if (readOnly) return;
    if (activeLeft) {
      assignPair(activeLeft, rightValue);
      return;
    }

    const linkedLeftId = Object.keys(currentPairs).find((key) => currentPairs[key] === rightValue);
    if (linkedLeftId) {
      const nextPairs: Record<string, string> = {};
      Object.entries(currentPairs).forEach(([key, val]) => {
        if (key !== linkedLeftId) nextPairs[key] = val;
      });
      commitPairs(nextPairs);
    }
  };

  const handleClearPairs = () => {
    if (readOnly) return;
    setActiveLeft(null);
    commitPairs({});
  };

  const selectedIndex = answerPayload?.kind === 'mcq' ? answerPayload.selectedOption : null;
  const correctIdx = getCorrectOptionIndex(question);

  const handleSelectOption = (index: number) => {
    if (readOnly) return;
    if (selectedIndex === index) {
      onChange(null);
    } else {
      onChange({ kind: 'mcq', selectedOption: index });
    }
  };

  const matchedCount = leftItems.filter((item) => Boolean(currentPairs[item.id])).length;
  const activeLeftItem = activeLeft ? leftItems.find((item) => item.id === activeLeft) : null;
  const hasExpectedAnswers = isInteractiveMatch && leftItems.some((item) => Boolean(item.expectedRight));
  const correctPairCount = hasExpectedAnswers
    ? leftItems.filter((item) => currentPairs[item.id] === item.expectedRight).length
    : 0;

  const statusText = readOnly
    ? hasExpectedAnswers
      ? `Review: ${correctPairCount}/${leftItems.length} correct`
      : matrixPairs.length > 0
        ? 'List - I & List - II'
        : 'Matched pairs'
    : activeLeftItem
      ? `Picking match for [${activeLeftItem.badge}]: tap right column`
      : '1. Tap an item in A -> 2. Tap match in B';

  return (
    <div className="space-y-3.5 w-full md:min-w-0">
      {leftItems.length > 0 && (
        <div className="space-y-2.5">
          <div
            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs md:px-3.5 md:py-2.5 ${
              activeLeftItem
                ? 'bg-primary/10 border-primary/40 text-primary'
                : 'bg-card border-border text-muted-foreground'
            }`}
          >
            <span className="font-semibold leading-snug flex-1 min-w-0">
              {statusText}
            </span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  matchedCount === leftItems.length && leftItems.length > 0
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-muted/70 text-foreground'
                }`}
              >
                {matchedCount}/{leftItems.length} matched
              </span>
              {!readOnly && matchedCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearPairs}
                  className="px-2 py-0.5 rounded-full border border-border bg-background text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 items-start md:gap-5 lg:gap-6">
            <div className="space-y-2 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 px-0.5">
                {matrixPairs.length > 0 ? 'List - I' : 'Column A'}
              </p>
              {leftItems.map((item, idx) => {
                const isActive = activeLeft === item.id;
                const pairedValue = currentPairs[item.id];
                const pairedRight = pairedValue
                  ? rightItems.find((entry) => entry.value === pairedValue)
                  : undefined;
                const palette = pairedRight ? PAIR_PALETTE[idx % PAIR_PALETTE.length] : null;
                const isPairCorrect = Boolean(
                  readOnly && hasExpectedAnswers && pairedValue && pairedValue === item.expectedRight
                );
                const isPairWrong = Boolean(
                  readOnly && hasExpectedAnswers && pairedValue && pairedValue !== item.expectedRight
                );
                const visual = getPairCardAppearance({
                  isCorrect: isPairCorrect,
                  isWrong: isPairWrong,
                  isActive,
                  isTargetable: false,
                  palette,
                });

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTapLeft(item.id)}
                    disabled={readOnly}
                    draggable={isDesktopOrTablet && !readOnly}
                    onDragStart={(e) => {
                      if (!isDesktopOrTablet || readOnly) return;
                      setDraggedLeftId(item.id);
                      setActiveLeft(item.id);
                      e.dataTransfer.setData('text/plain', item.id);
                      e.dataTransfer.effectAllowed = 'link';
                    }}
                    onDragEnd={() => {
                      setDraggedLeftId(null);
                      setDragOverRightValue(null);
                    }}
                    style={visual.cardStyle}
                    className={`w-full text-left px-2.5 py-2.5 rounded-xl border-[1.5px] transition-all flex flex-col gap-1.5 md:px-3.5 md:py-3 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${visual.cardClass} ${
                      readOnly ? 'cursor-default' : 'cursor-pointer active:scale-[0.98] md:cursor-grab md:active:cursor-grabbing md:hover:border-primary/60 md:hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        style={visual.badgeStyle}
                        className={`min-w-[22px] h-[22px] px-1.5 rounded-md border text-[11px] font-bold inline-flex items-center justify-center ${visual.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                      {pairedRight && (
                        <span
                          style={visual.pillStyle}
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold truncate ${visual.pillClass}`}
                        >
                          → {pairedRight.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-xs sm:text-[13px] leading-snug font-medium text-foreground whitespace-pre-wrap break-words md:text-sm md:min-w-0 md:overflow-x-auto">
                      {sanitizeFormattedText(item.text)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
                {matrixPairs.length > 0 ? 'List - II' : 'Column B'}
              </p>
              {rightItems.map((item) => {
                const linkedIdx = leftItems.findIndex((left) => currentPairs[left.id] === item.value);
                const linkedLeft = linkedIdx >= 0 ? leftItems[linkedIdx] : undefined;
                const palette = linkedIdx >= 0 ? PAIR_PALETTE[linkedIdx % PAIR_PALETTE.length] : null;
                const isPairCorrect = Boolean(
                  readOnly && hasExpectedAnswers && linkedLeft && linkedLeft.expectedRight === item.value
                );
                const isPairWrong = Boolean(
                  readOnly && hasExpectedAnswers && linkedLeft && linkedLeft.expectedRight !== item.value
                );
                const visual = getPairCardAppearance({
                  isCorrect: isPairCorrect,
                  isWrong: isPairWrong,
                  isActive: false,
                  isTargetable: Boolean(activeLeft && !readOnly),
                  palette,
                });

                return (
                  <button
                    key={`${item.id}-${item.badge}`}
                    type="button"
                    onClick={() => handleTapRight(item.value)}
                    disabled={readOnly || (!activeLeft && !linkedLeft)}
                    onDragOver={(e) => {
                      if (!isDesktopOrTablet || readOnly || (!draggedLeftId && !activeLeft)) return;
                      e.preventDefault();
                    }}
                    onDragEnter={() => {
                      if (isDesktopOrTablet && !readOnly && (draggedLeftId || activeLeft)) {
                        setDragOverRightValue(item.value);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverRightValue === item.value) setDragOverRightValue(null);
                    }}
                    onDrop={(e) => {
                      if (!isDesktopOrTablet || readOnly) return;
                      e.preventDefault();
                      const sourceLeftId = draggedLeftId || activeLeft || e.dataTransfer.getData('text/plain');
                      if (sourceLeftId) {
                        assignPair(sourceLeftId, item.value);
                      }
                      setDraggedLeftId(null);
                      setDragOverRightValue(null);
                    }}
                    style={visual.cardStyle}
                    className={`w-full text-left px-2.5 py-2.5 rounded-xl border-[1.5px] transition-all flex flex-col gap-1.5 md:px-3.5 md:py-3 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${visual.cardClass} ${
                      dragOverRightValue === item.value ? 'md:border-primary md:bg-primary/15 md:ring-2 md:ring-primary/40' : ''
                    } ${
                      readOnly || (!activeLeft && !linkedLeft) ? 'cursor-default' : 'cursor-pointer active:scale-[0.98] md:hover:border-primary/60 md:hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        style={visual.badgeStyle}
                        className={`min-w-[22px] h-[22px] px-1.5 rounded-md border text-[11px] font-bold inline-flex items-center justify-center ${visual.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                      {linkedLeft && (
                        <span
                          style={visual.pillStyle}
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold truncate ${visual.pillClass}`}
                        >
                          ← {linkedLeft.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-xs sm:text-[13px] leading-snug font-medium text-foreground whitespace-pre-wrap break-words md:text-sm md:min-w-0 md:overflow-x-auto">
                      {sanitizeFormattedText(item.text)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {hasMcqOptions && (
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Select the correct matching code:
          </p>

          <div className="space-y-2">
            {optionsList.map((codeText, index) => {
              if (!codeText.trim()) return null;
              const isSelected = selectedIndex === index;
              const isCorrect = correctIdx === index;

              let cardStyle = 'border-border bg-card hover:border-primary/40 hover:bg-primary/5';
              let badgeStyle = 'border-muted-foreground/30 text-muted-foreground bg-muted/40';

              if (readOnly) {
                if (isCorrect) {
                  cardStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
                  badgeStyle = 'border-emerald-500 bg-emerald-500 text-white';
                } else if (isSelected && !isCorrect) {
                  cardStyle = 'border-destructive bg-destructive/10 text-destructive';
                  badgeStyle = 'border-destructive bg-destructive text-white';
                }
              } else if (isSelected) {
                cardStyle = 'border-primary bg-primary/10 shadow-sm';
                badgeStyle = 'border-primary bg-primary text-primary-foreground';
              }

              return (
                <motion.button
                  key={labels[index]}
                  type="button"
                  onClick={() => handleSelectOption(index)}
                  disabled={readOnly}
                  whileTap={readOnly ? {} : { scale: 0.98 }}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all md:px-4 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${cardStyle}`}
                >
                  <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${badgeStyle}`}>
                    {labels[index]}
                  </span>
                  <span className="text-sm font-semibold tracking-wide text-foreground flex-1 md:min-w-0 md:break-words">
                    {sanitizeFormattedText(codeText)}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchColumnRenderer;
