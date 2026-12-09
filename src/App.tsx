import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Provider } from 'react-redux';
import { store } from '@/store';
import { ThemeProvider } from 'next-themes';
import { LanguageProvider } from "@/contexts/LanguageContext";
import { StudyProvider } from "@/contexts/StudyContext";
import { RevisionProvider } from "@/contexts/RevisionContext";
import { AuthProvider } from "@/contexts/AuthContext";
import ShellLayout from "@/components/layout/ShellLayout";
import FocusLayout from "@/components/layout/FocusLayout";

import MarketingHome from "./marketing/pages/Home";

const MarketingAbout = lazy(() => import("./marketing/pages/About"));
const MarketingMockTests = lazy(() => import("./marketing/pages/MockTests"));
const MarketingDailyPractice = lazy(() => import("./marketing/pages/DailyPractice"));
const MarketingAIAnalysis = lazy(() => import("./marketing/pages/AIAnalysis"));
const MarketingPrivacyPolicy = lazy(() => import("./marketing/pages/PrivacyPolicy"));
const MarketingDeleteAccount = lazy(() => import("./marketing/pages/DeleteAccount"));
const MarketingTerms = lazy(() => import("./marketing/pages/Terms"));
const MarketingNeetRevision = lazy(() => import("./marketing/pages/NeetRevision"));
const MarketingFormulaCards = lazy(() => import("./marketing/pages/FormulaCards"));
const MarketingMarksCalculator = lazy(() => import("./marketing/pages/NeetMarksCalculator"));
const MarketingContentPage = lazy(() => import("./marketing/pages/ContentPage"));
const MarketingFAQ = lazy(() => import("./marketing/pages/FAQ"));
const MarketingContact = lazy(() => import("./marketing/pages/Contact"));
const MarketingCareers = lazy(() => import("./marketing/pages/Careers"));
const MarketingCampus = lazy(() => import("./marketing/pages/Campus"));

const Splash = lazy(() => import("./pages/Splash"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Quiz = lazy(() => import("./pages/Quiz"));
const MockAnalyzer = lazy(() => import("./pages/MockAnalyzer"));
const NCERTSearch = lazy(() => import("./pages/NCERTSearch"));
const NCERTReader = lazy(() => import("./pages/NCERTReader"));
const Profile = lazy(() => import("./pages/Profile"));
const Revision = lazy(() => import("./pages/Revision"));
const CreateLearningPath = lazy(() => import("./pages/CreateLearningPath"));
const LearningPathFlow = lazy(() => import("./pages/LearningPathFlow"));
const MyLearningPaths = lazy(() => import("./pages/MyLearningPaths"));
const StartPractice = lazy(() => import("./pages/StartPractice"));
const PracticeSession = lazy(() => import("./pages/PracticeSession"));
const MyChallenges = lazy(() => import("./pages/MyChallenges"));
const Social = lazy(() => import("./pages/Social"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const AddFriend = lazy(() => import("./pages/AddFriend"));
const QuizStart = lazy(() => import("./pages/QuizStart"));
const QuizSession = lazy(() => import("./pages/QuizSession"));
const QuizResults = lazy(() => import("./pages/QuizResults"));
const RevisionDashboard = lazy(() => import("./pages/RevisionDashboard"));
const QuizGenerator = lazy(() => import("./pages/QuizGenerator"));
const TestSeries = lazy(() => import("./pages/TestSeries"));
const MockPdfViewer = lazy(() => import("./pages/MockPdfViewer"));
const TestSession = lazy(() => import("./pages/TestSession"));
const TestReport = lazy(() => import("./pages/TestReport"));
const CustomTestCreate = lazy(() => import("./pages/CustomTestCreate"));
const CustomTestSession = lazy(() => import("./pages/CustomTestSession"));
const DailyChallenge = lazy(() => import("./pages/DailyChallenge"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const AIAssistant = lazy(() => import("./pages/AIAssistant"));
const TestStart = lazy(() => import("./pages/TestStart"));
const AIQuizSession = lazy(() => import("./pages/AIQuizSession"));
const PYQMarkedNCERT = lazy(() => import("./pages/PYQMarkedNCERT"));
const PYQTopicViewer = lazy(() => import("./pages/PYQTopicViewer"));
const CurriculumQuizInstructions = lazy(() => import("./pages/CurriculumQuizInstructions"));
const Analytics = lazy(() => import("./pages/Analytics"));
const DoubtForum = lazy(() => import("./pages/DoubtForum"));
const DoubtDetail = lazy(() => import("./pages/DoubtDetail"));
const FormulaCards = lazy(() => import("./pages/FormulaCards"));
const FormulaChapterDetail = lazy(() => import("./pages/FormulaChapterDetail"));
const FormulaCardViewer = lazy(() => import("./pages/FormulaCardViewer"));
const FlashcardViewer = lazy(() => import("./pages/FlashcardViewer"));
const ToppersEssentials = lazy(() => import("./pages/ToppersEssentials"));
const StudyPlanner = lazy(() => import("./pages/StudyPlanner"));
const LearnHub = lazy(() => import("./pages/LearnHub"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const legacyAppRoots = new Set([
  "dashboard",
  "login",
  "signup",
  "onboarding",
  "tests",
  "social",
  "profile",
  "ai-assistant",
  "revision",
  "curriculum-browser",
  "pyq-marked-ncert",
  "mock-analyzer",
  "ncert-search",
  "my-learning-paths",
  "doubts",
  "formula-cards",
  "flashcards",
  "quiz-generator",
  "study-plan",
  "leaderboard",
  "daily-challenge",
  "chat",
  "add-friend",
  "test",
  "quiz",
  "analytics",
  "practice-session",
  "learning-path",
  "curriculum-quiz-instructions",
  "learn"
]);

const LegacyAppRedirect = () => {
  const location = useLocation();
  const firstSegment = location.pathname.split('/').filter(Boolean)[0];
  if (!firstSegment || !legacyAppRoots.has(firstSegment)) {
    return <NotFound />;
  }
  return <Navigate to={`/app${location.pathname}${location.search}${location.hash}`} replace />;
};

const PageFallback = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center" aria-hidden="true">
    <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
  </div>
);

const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <BrowserRouter>
          <AuthProvider>
            <LanguageProvider>
              <StudyProvider>
                <RevisionProvider>
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <Suspense fallback={<PageFallback />}>
                    <Routes>
                      <Route path="/" element={<MarketingHome />} />
                      <Route path="/Home" element={<MarketingHome />} />
                      <Route path="/about" element={<MarketingAbout />} />
                      <Route path="/neet-mock-tests" element={<MarketingMockTests />} />
                      <Route path="/neet-daily-practice" element={<MarketingDailyPractice />} />
                      <Route path="/neet-ai-analysis" element={<MarketingAIAnalysis />} />
                      <Route path="/privacy-policy" element={<MarketingPrivacyPolicy />} />
                      <Route path="/delete-account" element={<MarketingDeleteAccount />} />
                      <Route path="/terms" element={<MarketingTerms />} />
                      <Route path="/neet-revision" element={<MarketingNeetRevision />} />
                      <Route path="/neet-formula-cards" element={<MarketingFormulaCards />} />
                      <Route path="/blog" element={<MarketingContentPage />} />
                      <Route path="/blog/:slug" element={<MarketingContentPage />} />
                      <Route path="/guide/:slug" element={<MarketingContentPage />} />
                      <Route path="/hi" element={<MarketingContentPage />} />
                      <Route path="/hi/:slug" element={<MarketingContentPage />} />
                      <Route path="/neet-physics" element={<MarketingContentPage />} />
                      <Route path="/neet-physics/:chapter" element={<MarketingContentPage />} />
                      <Route path="/neet-chemistry" element={<MarketingContentPage />} />
                      <Route path="/neet-chemistry/:chapter" element={<MarketingContentPage />} />
                      <Route path="/neet-biology" element={<MarketingContentPage />} />
                      <Route path="/neet-biology/human-health-and-diseases" element={<Navigate to="/neet-biology/human-health-and-disease" replace />} />
                      <Route path="/neet-biology/:chapter" element={<MarketingContentPage />} />
                      <Route path="/neet-marks-calculator" element={<MarketingMarksCalculator />} />
                      <Route path="/faq" element={<MarketingFAQ />} />
                      <Route path="/contact" element={<MarketingContact />} />
                      <Route path="/careers" element={<MarketingCareers />} />
                      <Route path="/campus" element={<MarketingCampus />} />
                      <Route path="/app" element={<Splash />} />
                      <Route path="/app/" element={<Splash />} />
                      <Route path="/app/login" element={<Login />} />
                      <Route path="/app/signup" element={<Signup />} />
                      <Route element={<ShellLayout />}>
                        <Route path="/app/dashboard" element={<Dashboard />} />
                        <Route path="/app/quiz" element={<Quiz />} />
                        <Route path="/app/mock-analyzer" element={<MockAnalyzer />} />
                        <Route path="/app/ncert-search" element={<NCERTSearch />} />
                        <Route path="/app/profile" element={<Profile />} />
                        <Route path="/app/revision" element={<Revision />} />
                        <Route path="/app/create-learning-path" element={<CreateLearningPath />} />
                        <Route path="/app/learning-path/:pathId" element={<LearningPathFlow />} />
                        <Route path="/app/my-learning-paths" element={<MyLearningPaths />} />
                        <Route path="/app/start-practice" element={<StartPractice />} />
                        <Route path="/app/practice-session/:challengeId" element={<PracticeSession />} />
                        <Route path="/app/my-challenges" element={<MyChallenges />} />
                        <Route path="/app/social" element={<Social />} />
                        <Route path="/app/add-friend" element={<AddFriend />} />
                        <Route path="/app/chat/:chatId" element={<ChatPage />} />
                        <Route path="/app/quiz-start" element={<QuizStart />} />
                        <Route path="/app/quiz/start" element={<QuizStart />} />
                        <Route path="/app/quiz-results" element={<QuizResults />} />
                        <Route path="/app/revision-dashboard" element={<RevisionDashboard />} />
                        <Route path="/app/revision/track" element={<StartPractice />} />
                        <Route path="/app/quiz-generator" element={<QuizGenerator />} />
                        <Route path="/app/tests" element={<TestSeries />} />
                        <Route path="/app/tests/:seriesKey" element={<TestSeries />} />
                        <Route path="/app/tests/:seriesKey/:typeKey" element={<TestSeries />} />
                        <Route path="/app/test/start/:testId" element={<TestStart />} />
                        <Route path="/app/test/custom/create" element={<CustomTestCreate />} />
                        <Route path="/app/test/report/:attemptId" element={<TestReport />} />
                        <Route path="/app/daily-challenge" element={<DailyChallenge />} />
                        <Route path="/app/leaderboard" element={<Leaderboard />} />
                        <Route path="/app/ai-assistant" element={<AIAssistant />} />
                        <Route path="/app/pyq-marked-ncert" element={<PYQMarkedNCERT />} />
                        <Route path="/app/qbank" element={<LearnHub qbankOnly />} />
                        <Route path="/app/qbank/:subject?/:chapterSlug?" element={<LearnHub qbankOnly />} />
                        <Route path="/app/curriculum-quiz-instructions" element={<CurriculumQuizInstructions />} />
                        <Route path="/app/analytics" element={<Analytics />} />
                        <Route path="/app/study-plan" element={<StudyPlanner />} />
                        <Route path="/app/doubts" element={<DoubtForum />} />
                        <Route path="/app/doubts/:id" element={<DoubtDetail />} />
                        <Route path="/app/formula-cards" element={<FormulaCards />} />
                        <Route path="/app/formula-cards/:chapterId" element={<FormulaChapterDetail />} />
                        <Route path="/app/toppers-essentials/*" element={<ToppersEssentials />} />
                        <Route path="/app/learn" element={<LearnHub />} />
                        <Route path="/app/learn/:subject?/:chapterSlug?/:tab?" element={<LearnHub />} />
                      </Route>
                      <Route element={<FocusLayout />}>
                        <Route path="/app/onboarding" element={<Onboarding />} />
                        <Route path="/app/ncert-reader" element={<NCERTReader />} />
                        <Route path="/app/quiz-session" element={<QuizSession />} />
                        <Route path="/app/tests/pdf-viewer" element={<MockPdfViewer />} />
                        <Route path="/app/test/custom-session" element={<CustomTestSession />} />
                        <Route path="/app/test/session/:attemptId" element={<TestSession />} />
                        <Route path="/app/ai-quiz-session" element={<AIQuizSession />} />
                        <Route path="/app/pyq-marked-ncert/:topicId" element={<PYQTopicViewer />} />
                        <Route path="/app/formula-cards/flashcard-viewer" element={<FlashcardViewer />} />
                        <Route path="/app/flashcards/viewer" element={<FlashcardViewer />} />
                        <Route path="/app/formula-cards/viewer" element={<FormulaCardViewer />} />
                      </Route>
                      <Route path="/app/curriculum-browser" element={<Navigate to="/app/qbank" replace />} />
                      <Route path="*" element={<LegacyAppRedirect />} />
                    </Routes>
                  </Suspense>
                </TooltipProvider>
                </RevisionProvider>
              </StudyProvider>
            </LanguageProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </Provider>
);

export default App;
