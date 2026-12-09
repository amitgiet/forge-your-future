import {
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Brain,
  CalendarDays,
  Crown,
  FileText,
  Flame,
  Home,
  Layers,
  MessageCircle,
  MessageCircleQuestion,
  Search,
  TrendingUp,
  Trophy,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  icon: LucideIcon;
  path: string;
  label: string;
}

export const primaryNav: NavItem[] = [
  { icon: Home, path: "/app/dashboard", label: "Home" },
  { icon: BookOpen, path: "/app/learn", label: "Learn" },
  { icon: FileText, path: "/app/tests", label: "Tests" },
  { icon: MessageCircle, path: "/app/social", label: "Social" },
  { icon: User, path: "/app/profile", label: "Profile" },
];

export const secondaryNav: NavItem[] = [
  { icon: Brain, path: "/app/revision", label: "NeuronZ Revision" },
  { icon: BarChart3, path: "/app/analytics", label: "Analytics" },
  { icon: Trophy, path: "/app/leaderboard", label: "Leaderboard" },
  { icon: Flame, path: "/app/daily-challenge", label: "Daily Challenge" },
  { icon: CalendarDays, path: "/app/study-plan", label: "Study Plan" },
  { icon: MessageCircleQuestion, path: "/app/doubts", label: "Doubts" },
  { icon: Bot, path: "/app/ai-assistant", label: "AI Assistant" },
  { icon: Search, path: "/app/ncert-search", label: "NCERT Search" },
  { icon: TrendingUp, path: "/app/mock-analyzer", label: "Mock Analyzer" },
];

export const commandOnlyNav: NavItem[] = [
  { icon: Layers, path: "/app/qbank", label: "Q-Bank" },
  { icon: BookMarked, path: "/app/formula-cards", label: "Formulas & Flashcards" },
  { icon: Crown, path: "/app/toppers-essentials", label: "Toppers" },
];

const PRIMARY_EXACT_PATHS = new Set([
  "/app/dashboard",
  "/app/profile",
]);

const PARENT_ROUTE_PATTERNS: Record<string, readonly string[]> = {
  "/app/learn": [
    "/app/learn",
    "/app/qbank",
    "/app/formula-cards*",
    "/app/flashcards*",
    "/app/toppers-essentials*",
    "/app/pyq-marked-ncert*",
    "/app/create-learning-path",
    "/app/my-learning-paths",
    "/app/learning-path/*",
    "/app/curriculum-quiz-instructions",
    "/app/ncert-reader",
  ],
  "/app/tests": [
    "/app/tests",
    "/app/test/*",
    "/app/quiz*",
    "/app/quiz-generator",
    "/app/ai-quiz-session",
  ],
  "/app/social": [
    "/app/social",
    "/app/add-friend",
    "/app/chat/*",
  ],
  "/app/doubts": [
    "/app/doubts",
    "/app/doubts/*",
  ],
  "/app/revision": [
    "/app/revision",
    "/app/revision-dashboard",
    "/app/revision/*",
    "/app/start-practice",
    "/app/my-challenges",
    "/app/practice-session/*",
  ],
};

function matchesRoutePattern(pathname: string, pattern: string): boolean {
  if (pattern.endsWith("*")) {
    return pathname.startsWith(pattern.slice(0, -1));
  }
  return pathname === pattern || pathname.startsWith(`${pattern}/`);
}

export function isNavItemActive(itemPath: string, pathname: string): boolean {
  const childPatterns = PARENT_ROUTE_PATTERNS[itemPath];
  if (childPatterns) {
    return childPatterns.some((pattern) => matchesRoutePattern(pathname, pattern));
  }
  if (PRIMARY_EXACT_PATHS.has(itemPath)) {
    return pathname === itemPath;
  }
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}
