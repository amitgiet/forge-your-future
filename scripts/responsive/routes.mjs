// Static /app routes captured for the responsive baseline.
// Dynamic routes need real ids; pass them via env (see PARAMS) or they are skipped.
export const PARAMS = {
  testId: process.env.SHOT_TEST_ID,
  attemptId: process.env.SHOT_ATTEMPT_ID,
  chapterId: process.env.SHOT_FORMULA_CHAPTER_ID,
  chatId: process.env.SHOT_CHAT_ID,
  doubtId: process.env.SHOT_DOUBT_ID,
};

export const ROUTES = [
  // entry / auth (no login needed)
  { name: 'splash', path: '/app', auth: false },
  { name: 'login', path: '/app/login', auth: false },
  { name: 'signup', path: '/app/signup', auth: false },
  // home + account
  { name: 'dashboard', path: '/app/dashboard' },
  { name: 'profile', path: '/app/profile' },
  { name: 'leaderboard', path: '/app/leaderboard' },
  { name: 'analytics', path: '/app/analytics' },
  // learn
  { name: 'learn', path: '/app/learn' },
  { name: 'learn-physics', path: '/app/learn/physics' },
  { name: 'qbank', path: '/app/qbank' },
  { name: 'formula-cards', path: '/app/formula-cards' },
  { name: 'formula-chapter', path: '/app/formula-cards/:chapterId', needs: 'chapterId' },
  { name: 'formula-viewer', path: '/app/formula-cards/viewer' },
  { name: 'flashcard-viewer', path: '/app/flashcards/viewer' },
  { name: 'revision', path: '/app/revision' },
  { name: 'revision-dashboard', path: '/app/revision-dashboard' },
  { name: 'toppers', path: '/app/toppers-essentials' },
  { name: 'ncert-search', path: '/app/ncert-search' },
  { name: 'ncert-reader', path: '/app/ncert-reader' },
  { name: 'pyq-marked-ncert', path: '/app/pyq-marked-ncert' },
  { name: 'study-plan', path: '/app/study-plan' },
  { name: 'doubts', path: '/app/doubts' },
  { name: 'doubt-detail', path: '/app/doubts/:doubtId', needs: 'doubtId' },
  { name: 'create-learning-path', path: '/app/create-learning-path' },
  { name: 'my-learning-paths', path: '/app/my-learning-paths' },
  { name: 'ai-assistant', path: '/app/ai-assistant' },
  // tests / quizzes / practice
  { name: 'tests', path: '/app/tests' },
  { name: 'test-start', path: '/app/test/start/:testId', needs: 'testId' },
  { name: 'test-session', path: '/app/test/session/:attemptId', needs: 'attemptId' },
  { name: 'test-report', path: '/app/test/report/:attemptId', needs: 'attemptId' },
  { name: 'custom-test-create', path: '/app/test/custom/create' },
  { name: 'quiz', path: '/app/quiz' },
  { name: 'quiz-generator', path: '/app/quiz-generator' },
  { name: 'quiz-start', path: '/app/quiz-start' },
  { name: 'start-practice', path: '/app/start-practice' },
  { name: 'my-challenges', path: '/app/my-challenges' },
  { name: 'daily-challenge', path: '/app/daily-challenge' },
  { name: 'mock-analyzer', path: '/app/mock-analyzer' },
  // social
  { name: 'social', path: '/app/social' },
  { name: 'chat', path: '/app/chat/:chatId', needs: 'chatId' },
  { name: 'add-friend', path: '/app/add-friend' },
];

export const WIDTHS = [360, 390, 768, 1024, 1280, 1536];
export const THEMES = ['light', 'dark'];
