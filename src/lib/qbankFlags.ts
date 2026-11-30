export interface QbankFlags {
  qb_warmup: boolean;
  qb_resume_strip: boolean;
  qb_weak_fix: boolean;
  qb_pyq_filter: boolean;
  qb_difficulty: boolean;
  qb_streak: boolean;
  qb_celebrate: boolean;
  qb_quiz_revise: boolean;
}

export const DEFAULT_QBANK_FLAGS: QbankFlags = {
  qb_warmup: true,
  qb_resume_strip: true,
  qb_weak_fix: true,
  qb_pyq_filter: true,
  qb_difficulty: true,
  qb_streak: true,
  qb_celebrate: true,
  qb_quiz_revise: true,
};
