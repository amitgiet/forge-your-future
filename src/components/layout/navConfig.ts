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
  { icon: Brain, path: "/app/revision", label: "Revision" },
  { icon: Layers, path: "/app/qbank", label: "Q-Bank" },
  { icon: BookMarked, path: "/app/formula-cards", label: "Formulas & Flashcards" },
  { icon: BarChart3, path: "/app/analytics", label: "Analytics" },
  { icon: CalendarDays, path: "/app/study-plan", label: "Study Plan" },
  { icon: MessageCircleQuestion, path: "/app/doubts", label: "Doubts" },
  { icon: Trophy, path: "/app/leaderboard", label: "Leaderboard" },
  { icon: Flame, path: "/app/daily-challenge", label: "Daily Challenge" },
  { icon: Crown, path: "/app/toppers-essentials", label: "Toppers" },
  { icon: Bot, path: "/app/ai-assistant", label: "AI Assistant" },
  { icon: Search, path: "/app/ncert-search", label: "NCERT Search" },
  { icon: TrendingUp, path: "/app/mock-analyzer", label: "Mock Analyzer" },
];

const PRIMARY_EXACT_PATHS = new Set([
  "/app/dashboard",
  "/app/social",
  "/app/profile",
]);

const PRIMARY_PREFIX_PATHS = new Set(["/app/learn", "/app/tests"]);

export function isNavItemActive(itemPath: string, pathname: string): boolean {
  if (PRIMARY_PREFIX_PATHS.has(itemPath)) {
    return pathname.startsWith(itemPath);
  }
  if (PRIMARY_EXACT_PATHS.has(itemPath)) {
    return pathname === itemPath;
  }
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}
