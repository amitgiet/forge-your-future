import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../components/Seo";
import HeroPhoneFan from "../components/neetforge/HeroPhoneFan";

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://neetforge.in/#organization",
      "name": "NEETFORGE",
      "url": "https://neetforge.in",
      "logo": {
        "@type": "ImageObject",
        "url": "https://neetforge.in/apple-touch-icon.png",
        "width": 180,
        "height": 180
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "support@neetforge.in",
        "contactType": "customer support"
      },
      "sameAs": []
    },
    {
      "@type": "WebSite",
      "@id": "https://neetforge.in/#website",
      "url": "https://neetforge.in",
      "name": "NEETFORGE",
      "description": "AI-powered NEET UG 2027 preparation platform with 38K+ PCB Q-Bank, 344+ NTA Tests, Bilingual EN/HI Flashcards & NeuronZ Spaced Repetition.",
      "publisher": { "@id": "https://neetforge.in/#organization" }
    }
  ]
};

const SLIDE_GLOWS = [
  "radial-gradient(45% 45% at 62% 55%, rgba(37, 99, 235, 0.30) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(5, 150, 105, 0.28) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(14, 165, 233, 0.28) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(217, 119, 6, 0.26) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(20, 184, 166, 0.28) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(99, 102, 241, 0.28) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(225, 29, 72, 0.26) 0%, rgba(11, 17, 32, 0) 72%)",
  "radial-gradient(45% 45% at 62% 55%, rgba(147, 51, 234, 0.28) 0%, rgba(11, 17, 32, 0) 72%)"
];

const STATUS_BAR_THEMES = [
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-slate-900 bg-[#ECFDF5] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-slate-900 bg-[#EFF6FF] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0 transition-colors duration-300",
  "px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0 transition-colors duration-300"
];

const DESK_SCREENS = [
  { label: "01 Home", tag: "Dashboard", desc: "Progress, Chemistry Daily DPP & PCB Quick Actions.", color: "text-blue-400", bar: "bg-[#2563EB]" },
  { label: "02 Toppers", tag: "Learn Hub", desc: "Notes, Podcasts, Crosswords & Memes per chapter.", color: "text-emerald-400", bar: "bg-[#059669]" },
  { label: "03 Formulas", tag: "Physics", desc: "167 vibrant Physics formula decks for rapid skim.", color: "text-sky-400", bar: "bg-sky-500" },
  { label: "04 Flashcards", tag: "Active Recall", desc: "5,500+ NCERT active recall cards across PCB.", color: "text-amber-400", bar: "bg-amber-500" },
  { label: "05 Roadmap", tag: "Sub-Topics", desc: "Staggered sub-topic mastery tests & resume flow.", color: "text-teal-400", bar: "bg-teal-500" },
  { label: "06 Test Series", tag: "344+ Tests", desc: "Custom Test Generator, Astra Full Tests & Dropper.", color: "text-indigo-400", bar: "bg-indigo-500" },
  { label: "07 NTA Player", tag: "Exam UI", desc: "Timed exam engine with zoomable NCERT diagrams.", color: "text-rose-400", bar: "bg-rose-500" },
  { label: "08 NeuronZ", tag: "SM-2 Ladder", desc: "7-Level spaced repetition memory retention queue.", color: "text-purple-400", bar: "bg-purple-500" }
];

const MOB_TABS = [
  { label: "Home", bar: "bg-blue-300" },
  { label: "Toppers", bar: "bg-emerald-400" },
  { label: "Formulas", bar: "bg-sky-400" },
  { label: "Flashcards", bar: "bg-amber-400" },
  { label: "Roadmap", bar: "bg-teal-400" },
  { label: "Tests", bar: "bg-indigo-400" },
  { label: "NTA Player", bar: "bg-rose-400" },
  { label: "NeuronZ", bar: "bg-purple-400" }
];

const STUDENTS = [
  {
    id: "arjun",
    name: "Arjun P.",
    tag: "NEET 2027 Prep • Biology & Physics Focus",
    gain: "+242 pts",
    before: 310,
    after: 552,
    quote: '"The AI weak-chapter heatmap after every mock showed me exactly which NCERT topics were costing me marks. NeuronZ pushed my Biology accuracy to 89%."'
  },
  {
    id: "meghna",
    name: "Meghna S.",
    tag: "NEET 2027 Dropper • Chemistry & Mock Series",
    gain: "+230 pts",
    before: 340,
    after: 570,
    quote: '"Having Q-Bank, Formulas, PYQs, and Toppers\' Essentials in one Learn Hub saved hours every week. Astra Full Tests feels identical to the real NTA paper."'
  },
  {
    id: "riya",
    name: "Riya K.",
    tag: "NEET 2027 Prep • Bilingual EN/HI Mode",
    gain: "+228 pts",
    before: 362,
    after: 590,
    quote: '"Switching between English and Hindi inside Formula Cards and Flashcards made revising Organic Chemistry and Physics on my phone effortless."'
  }
];

const FAQS = [
  { q: "Is NEETFORGE updated for the NEET UG 2027 syllabus?", a: "Yes. All 38,000+ PCB questions, 344+ NTA-pattern tests, and NCERT-mapped flashcards are aligned with the latest NMC/NTA NEET UG 2027 syllabus." },
  { q: "How can I practice PYQs on NEETFORGE?", a: "Open the Learn Hub, pick Physics, Chemistry, or Biology (with Botany/Zoology sub-filters), and tap the PYQs tab to practice NCERT line-mapped Previous Year Questions from 1988–2025." },
  { q: "How does Bilingual EN / HI mode work?", a: "You can switch between English and Hindi (Devanagari) with a single tap inside Formula Cards and Flashcards without losing your deck progress." },
  { q: "What is NeuronZ 7-level spaced repetition?", a: "NeuronZ automatically schedules questions and flashcards you miss or mark Hard across 7 memory levels so you revise them right before forgetting." },
  { q: "What is included in the ₹99/month Pro plan?", a: "Pro unlocks the unlimited 38K+ PCB Q-Bank, all 344+ NTA tests + Custom Test Generator, NeuronZ 7-level spaced repetition, EN/HI formulas & flashcards, Toppers' Essentials, and AI weak-area analytics." },
  { q: "Can I use NEETFORGE on Android, iOS, and Web?", a: "Yes. Your streak, accuracy stats, and NeuronZ revision queue stay synced across Android, iOS, and mobile/desktop web browsers." }
];

const BottomNavBar = ({ active }) => {
  const itemClass = (key) =>
    `flex flex-col items-center justify-center gap-0.5 ${active === key ? "text-[#2563EB]" : "text-slate-500"}`;
  const textClass = (key) =>
    `text-[9px] ${active === key ? "font-extrabold" : "font-medium"}`;
  const stroke = (key) => (active === key ? 2.3 : 1.9);

  return (
    <div className="shrink-0 bg-white border-t border-slate-200 grid grid-cols-5 px-1 py-1.5">
      <div className={itemClass("home")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={stroke("home")}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V10" />
        </svg>
        <span className={textClass("home")}>Home</span>
      </div>
      <div className={itemClass("learn")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={stroke("learn")}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <span className={textClass("learn")}>Learn</span>
      </div>
      <div className={itemClass("tests")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={stroke("tests")}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <span className={textClass("tests")}>Tests</span>
      </div>
      <div className={itemClass("social")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={stroke("social")}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <span className={textClass("social")}>Social</span>
      </div>
      <div className={itemClass("profile")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={stroke("profile")}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span className={textClass("profile")}>Profile</span>
      </div>
    </div>
  );
};

export default function Home() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeStudentId, setActiveStudentId] = useState("arjun");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  useEffect(() => {
    const id = setInterval(() => {
      if (!isPaused && !isHovered) {
        setSlideIndex((prev) => (prev + 1) % 8);
      }
    }, 2000);
    return () => clearInterval(id);
  }, [isPaused, isHovered]);

  const paused = isPaused || isHovered;
  const activeStudent = STUDENTS.find((s) => s.id === activeStudentId) || STUDENTS[0];

  const selectSlide = (idx) => {
    setSlideIndex(idx);
  };

  const nextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % 8);
  };

  const prevSlide = () => {
    setSlideIndex((prev) => (prev - 1 + 8) % 8);
  };

  return (
    <>
      <Seo
        title="NEETFORGE — AI-Powered NEET UG 2027 Preparation App"
        description="Convert Effort Into Marks. One unified app for 38K+ PCB Q-Bank, 344+ NTA Tests, Bilingual (EN/HI) Flashcards, Toppers' Essentials & NeuronZ Spaced Repetition."
        canonicalPath="/"
        schema={homeSchema}
      />

      <style>{`
        .hero-surface {
          background-color: #FFFFFF;
          background-image:
            radial-gradient(65% 55% at 50% 0%, rgba(37, 99, 235, 0.12) 0%, rgba(37, 99, 235, 0) 70%),
            linear-gradient(to right, rgba(15, 23, 42, 0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(15, 23, 42, 0.035) 1px, transparent 1px);
          background-size: 100% 100%, 32px 32px, 32px 32px;
        }
        .bg-royal-grad {
          background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%);
        }
        .bg-pro-grad {
          background: linear-gradient(145deg, #0F172A 0%, #172554 55%, #1E3A8A 100%);
        }
        .text-royal-grad {
          background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 60%, #3B82F6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .app-slide {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          background: #F1F5F9;
          overflow: hidden;
          animation: slideFadeIn 0.35s ease;
        }
        @keyframes slideFadeIn {
          from { opacity: 0.25; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .slide-scroll {
          flex: 1;
          overflow-y: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .slide-scroll::-webkit-scrollbar {
          display: none;
        }
        @keyframes swapProgress {
          from { width: 0%; }
          to { width: 100%; }
        }
        .swap-progress-active {
          animation: swapProgress 2s linear forwards;
        }
        .swap-progress-paused {
          animation-play-state: paused !important;
        }
        .hero-fan-stage {
          position: relative;
          height: 440px;
          margin-top: 32px;
          overflow: hidden;
          background: linear-gradient(to bottom, transparent 0 56%, #0F172A 56% 100%);
        }
        .hero-fan-phone {
          position: absolute;
          left: 50%;
          top: 0;
          width: 296px;
          height: 620px;
        }
        .hero-fan-center { transform-origin: 50% 0; transform: translateX(-50%) scale(.64); z-index: 3; }
        .hero-fan-left { transform-origin: 50% 100%; transform: translateX(calc(-50% - 150px)) translateY(-196px) rotate(-9deg) scale(.56); z-index: 1; }
        .hero-fan-right { transform-origin: 50% 100%; transform: translateX(calc(-50% + 150px)) translateY(-196px) rotate(9deg) scale(.56); z-index: 1; }
        @media (min-width: 640px) {
          .hero-fan-stage {
            height: 700px;
            margin-top: 56px;
            background: linear-gradient(to bottom, transparent 0 54%, #0F172A 54% 100%);
          }
          .hero-fan-center { transform: translateX(-50%) translateY(24px); }
          .hero-fan-left { transform: translateX(calc(-50% - 262px)) translateY(68px) rotate(-9deg) scale(.86); }
          .hero-fan-right { transform: translateX(calc(-50% + 262px)) translateY(68px) rotate(9deg) scale(.86); }
        }
      `}</style>

      <div className="bg-white text-slate-900 font-sans antialiased selection:bg-[#2563EB] selection:text-white overflow-x-clip">
        {/* 1. STICKY GLASS NAVBAR */}
        <header className="sticky top-0 z-50 h-16 bg-white/90 backdrop-blur-xl border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
            <a href="#" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-royal-grad text-white flex items-center justify-center shadow-sm shadow-blue-600/25">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5h-6.5L13 2z" />
                </svg>
              </div>
              <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#0F172A] whitespace-nowrap">NEETFORGE</span>
            </a>

            <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-semibold text-slate-600" aria-label="Primary Navigation">
              <a href="#features" className="hover:text-[#2563EB] transition whitespace-nowrap">Features</a>
              <a href="#how-it-works" className="hover:text-[#2563EB] transition whitespace-nowrap">How It Works</a>
              <a href="#pricing" className="hover:text-[#2563EB] transition whitespace-nowrap">Pricing</a>
              <Link to="/guide/neet-deleted-and-added-syllabus" className="hover:text-[#2563EB] transition whitespace-nowrap">Syllabus 2027</Link>
              <Link to="/blog" className="hover:text-[#2563EB] transition whitespace-nowrap">Blogs &amp; Notes</Link>
              <Link to="/hi" className="hover:text-[#2563EB] transition whitespace-nowrap">हिंदी Notes</Link>
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <Link
                to="/app/login"
                className="hidden md:inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold text-slate-700 hover:text-[#0F172A] hover:bg-slate-100 border border-slate-200 transition whitespace-nowrap"
              >
                Log In
              </Link>
              <Link
                to="/app/signup"
                className="hidden md:inline-flex items-center gap-1 px-5 py-2 rounded-full text-sm font-bold bg-[#2563EB] hover:bg-[#1E3A8A] text-white shadow-sm shadow-blue-600/25 transition whitespace-nowrap"
              >
                <span>Start Free</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>

              <Link
                to="/app/login"
                className="md:hidden inline-flex items-center px-3.5 py-2 rounded-full text-xs font-bold bg-[#2563EB] hover:bg-[#1E3A8A] text-white shadow-sm transition whitespace-nowrap"
              >
                Open App
              </Link>

              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden bg-white border-b border-slate-200 shadow-xl px-4 pt-2 pb-5">
              <div className="flex flex-col space-y-1">
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">Features</a>
                <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">How It Works</a>
                <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">Pricing</a>
                <Link to="/guide/neet-deleted-and-added-syllabus" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">Syllabus 2027 Checker</Link>
                <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">Blogs &amp; Notes</Link>
                <Link to="/hi" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">हिंदी Notes (/hi)</Link>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
                <Link to="/app/login" onClick={() => setMobileMenuOpen(false)} className="w-1/2 py-2.5 rounded-full border border-slate-300 text-[#0F172A] font-bold text-sm text-center">Log In</Link>
                <Link to="/app/signup" onClick={() => setMobileMenuOpen(false)} className="w-1/2 py-2.5 rounded-full bg-[#2563EB] text-white font-bold text-sm text-center">Start Free &rarr;</Link>
              </div>
            </div>
          )}
        </header>

        {/* 2. HERO SECTION */}
        <section className="hero-surface pt-12 sm:pt-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#1E3A8A]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]"></span>
              </span>
              AI-Powered NEET 2027 Prep OS
            </div>

            <h1 className="mt-5 font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] text-[#0F172A]">
              Convert Effort<br className="sm:hidden" /> <span className="text-royal-grad">Into Marks.</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              One unified app for 38K+ PCB Q-Bank, 344+ NTA Tests, Bilingual EN/HI Flashcards, Toppers&rsquo; Essentials, and NeuronZ Spaced Repetition.
            </p>

            <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 sm:gap-3">
              <Link
                to="/app/signup"
                className="flex-1 sm:flex-none px-4 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#2563EB] hover:bg-[#1E3A8A] text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-600/25 transition text-center"
              >
                <span className="sm:hidden">Start free</span>
                <span className="hidden sm:inline">Start Practicing Free</span> &rarr;
              </Link>
              <a
                href="#live-app"
                className="flex-1 sm:flex-none px-4 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-[#0F172A] font-bold text-sm sm:text-base shadow-sm transition text-center"
              >
                <span className="sm:hidden">See the app</span>
                <span className="hidden sm:inline">Preview 8 Real Screens</span> &darr;
              </a>
            </div>

            <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] sm:text-xs font-semibold text-emerald-900">
                <svg className="w-3.5 h-3.5 text-[#059669]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                PCB + Botany/Zoology
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] sm:text-xs font-semibold text-amber-900">
                <svg className="w-3.5 h-3.5 text-[#D97706]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" /></svg>
                EN &amp; Hindi Bilingual
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-slate-100/90 border border-slate-200 text-[11px] sm:text-xs font-semibold text-slate-700">
                <svg className="w-3.5 h-3.5 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>
                Android, iOS &amp; Web
              </span>
            </div>
          </div>
          <HeroPhoneFan />
        </section>

        {/* 3. FULL-BLEED DARK NAVY TRUST STRIP */}
        <section className="bg-[#0F172A] border-b border-slate-800 py-7">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 lg:divide-x lg:divide-slate-800 text-center">
              <div className="px-2">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">38,000+</div>
                <div className="text-xs font-medium text-slate-400 mt-1">PCB Q-Bank</div>
              </div>
              <div className="px-2">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">344+</div>
                <div className="text-xs font-medium text-slate-400 mt-1">NTA-Style Tests</div>
              </div>
              <div className="px-2">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-400">7-Level</div>
                <div className="text-xs font-medium text-slate-400 mt-1">NeuronZ Retention</div>
              </div>
              <div className="px-2">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">10,000+</div>
                <div className="text-xs font-medium text-slate-400 mt-1">Active Aspirants</div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. DARK MIDNIGHT REAL APP SHOWCASE */}
        <section id="live-app" className="scroll-mt-16 relative bg-[#0B1120] py-14 sm:py-20 overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{ background: SLIDE_GLOWS[slideIndex] }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-bold uppercase tracking-wider">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400"></span>
                </span>
                01 &bull; 8 Real App Screens
              </div>
              <h2 className="mt-3 font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight">
                Inside the NEETFORGE App.
              </h2>
              <div className="mt-2.5 flex items-center justify-center gap-2">
                <span
                  className={
                    paused
                      ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold"
                      : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold"
                  }
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${paused ? "bg-amber-400" : "bg-emerald-400"}`} />
                  {paused ? "Paused" : "Auto-switching every 2s"}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-slate-300 text-[11px] font-bold">
                  {slideIndex + 1} / 8
                </span>
              </div>
            </div>

            {/* Mobile (<lg): Compact 4x2 Pill Switcher */}
            <div className="lg:hidden max-w-[344px] mx-auto mb-4">
              <div className="grid grid-cols-4 gap-1 bg-[#111827] p-1 rounded-2xl border border-slate-800">
                {MOB_TABS.map((t, i) => {
                  const isAct = slideIndex === i;
                  return (
                    <button
                      key={t.label}
                      onClick={() => selectSlide(i)}
                      className={`relative overflow-hidden py-1.5 px-1 rounded-xl text-[10px] transition text-center ${
                        isAct ? "font-bold bg-[#2563EB] text-white shadow-sm" : "font-semibold text-slate-400 hover:text-white"
                      }`}
                    >
                      <span className="relative z-10">{t.label}</span>
                      {isAct && (
                        <span
                          key={`mob-${slideIndex}`}
                          className={`absolute bottom-0 left-0 h-0.5 ${t.bar} swap-progress-active ${paused ? "swap-progress-paused" : ""}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:grid lg:grid-cols-12 lg:gap-10 items-center">
              {/* Desktop Left 6 Cols: 2x4 Grid */}
              <div className="hidden lg:flex lg:col-span-6 flex-col space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {DESK_SCREENS.map((s, i) => {
                    const isAct = slideIndex === i;
                    return (
                      <button
                        key={s.label}
                        onClick={() => selectSlide(i)}
                        className={`relative overflow-hidden text-left p-3.5 rounded-2xl border transition ${
                          isAct
                            ? "border-blue-500/60 bg-[#151E32] shadow-lg"
                            : "border-slate-800 bg-[#0F172A]/70 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-extrabold uppercase tracking-wider ${s.color}`}>{s.label}</span>
                          <span className="text-[10px] font-semibold text-slate-400">{s.tag}</span>
                        </div>
                        <p className={`text-[11.5px] mt-1 leading-snug ${isAct ? "text-slate-300" : "text-slate-400"}`}>{s.desc}</p>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800/80">
                          {isAct && (
                            <div
                              key={`desk-${slideIndex}`}
                              className={`h-full ${s.bar} swap-progress-active ${paused ? "swap-progress-paused" : ""}`}
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button onClick={prevSlide} className="px-3.5 py-2 rounded-full bg-[#151E32] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition">&larr; Prev</button>
                    <button onClick={nextSlide} className="px-3.5 py-2 rounded-full bg-[#151E32] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition">Next &rarr;</button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400">{slideIndex + 1} / 8</span>
                    <button
                      onClick={() => setIsPaused((p) => !p)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#151E32] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition"
                    >
                      <span>{isPaused ? "▶" : "⏸"}</span>
                      <span>{isPaused ? "Play" : "Pause"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: Realistic Dark iPhone Frame */}
              <div className="lg:col-span-6 flex flex-col items-center">
                <div
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  onClick={nextSlide}
                  className="cursor-pointer w-full max-w-[344px] h-[620px] rounded-[42px] bg-[#090D16] p-[9px] ring-1 ring-white/15 shadow-2xl select-none"
                  title="Click to switch screen • Hover to pause"
                >
                  <div className="w-full h-full rounded-[34px] overflow-hidden flex flex-col bg-[#F1F5F9] relative">
                    <div className={STATUS_BAR_THEMES[slideIndex]}>
                      <span>9:41</span>
                      <div className="w-16 h-3.5 bg-black rounded-full" />
                      <div className="flex items-center gap-1">
                        <span>5G</span>
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                          <rect x="2" y="7" width="16" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                          <rect x="4" y="9" width="11" height="6" rx="1" />
                          <rect x="19" y="10" width="2" height="4" rx="0.5" />
                        </svg>
                      </div>
                    </div>

                    <div className="flex-1 relative overflow-hidden">
                      {slideIndex === 0 && (
                        <div className="app-slide">
                          <div className="slide-scroll bg-[#F1F5F9]">
                            <div className="bg-royal-grad px-3.5 pt-2 pb-9">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="font-display font-extrabold text-[15px] text-white tracking-tight leading-none">NEETFORGE</div>
                                  <div className="text-[10px] text-blue-100 mt-0.5">Let&rsquo;s crush today&rsquo;s goals 💪</div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <div className="w-7 h-7 rounded-full bg-white ring-2 ring-white/30 flex items-center justify-center shadow-sm">
                                    <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2"><circle cx="12" cy="12" r="4" /><path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" /></svg>
                                  </div>
                                  <div className="flex items-center gap-1 pl-2 pr-0.5 py-0.5 rounded-full bg-white/15 border border-white/25">
                                    <span className="text-[9.5px] font-bold text-white">🔥 1d</span>
                                    <span className="w-5 h-5 rounded-full bg-white text-[#1E3A8A] text-[10px] font-extrabold flex items-center justify-center">B</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="px-3 -mt-6 space-y-2.5 pb-3">
                              <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                                <div className="text-[11px] font-extrabold text-[#0F172A] mb-2">Overall Progress</div>
                                <div className="grid grid-cols-3 text-center divide-x divide-slate-200/80">
                                  <div className="px-1">
                                    <div className="flex items-center justify-center gap-1">
                                      <svg className="w-3.5 h-3.5 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.1"><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 4a3.5 3.5 0 00-3.5 3.5c0 .7.2 1.3.5 1.9A3.5 3.5 0 005 12.5a3.5 3.5 0 002 3.1V17a3 3 0 003 3h1V4h-1.5zm5 0H13v16h1a3 3 0 003-3v-1.4a3.5 3.5 0 002-3.1 3.5 3.5 0 00-1.5-3.1c.3-.6.5-1.2.5-1.9A3.5 3.5 0 0014.5 4z" /></svg>
                                      <span className="text-xs font-extrabold text-[#0F172A]">0</span>
                                    </div>
                                    <div className="text-[9px] text-slate-500 mt-0.5">Due Today</div>
                                  </div>
                                  <div className="px-1">
                                    <div className="flex items-center justify-center gap-1">
                                      <svg className="w-3.5 h-3.5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.1"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
                                      <span className="text-xs font-extrabold text-[#0F172A]">0</span><span className="text-[9px] text-slate-400 font-semibold">/ 38K</span>
                                    </div>
                                    <div className="text-[9px] text-slate-500 mt-0.5">Practiced</div>
                                    <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mt-1" />
                                  </div>
                                  <div className="px-1">
                                    <div className="flex items-center justify-center gap-0.5">
                                      <svg className="w-3.5 h-3.5 text-[#059669]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5h-6.5L13 2z" /></svg>
                                      <span className="text-xs font-extrabold text-[#059669]">0%</span>
                                    </div>
                                    <div className="text-[9px] text-slate-500 mt-0.5">Accuracy</div>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-[#111B2E] rounded-2xl p-3 text-white shadow-sm space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[8.5px] font-bold uppercase tracking-wider text-slate-200">DAILY DPP</span>
                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-[8.5px] font-bold text-amber-300">Chemistry</span>
                                  </div>
                                  <span className="text-[9px] font-semibold text-slate-300">Leaderboard &rarr;</span>
                                </div>
                                <div className="font-bold text-[11.5px] leading-snug text-white">Electrophilic Addition to Alkenes: Carbocation Stability</div>
                                <div className="text-[9px] text-slate-400">Hard &bull; 12m &bull; +200 XP</div>
                                <div className="pt-1">
                                  <div className="w-full py-1.5 rounded-full bg-white text-[#0F172A] text-center font-extrabold text-[10.5px]">Solve Daily DPP &rarr;</div>
                                </div>
                              </div>

                              <div>
                                <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 px-0.5">QUICK ACTIONS</div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="w-6 h-6 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center text-xs font-bold">📘</span>
                                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[8.5px] font-extrabold">PCB</span>
                                    </div>
                                    <div className="text-[11px] font-extrabold text-[#0F172A]">Formulas</div>
                                    <div className="text-[9px] text-slate-500">Quick Revision Cards</div>
                                  </div>
                                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="w-6 h-6 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-xs font-bold">📚</span>
                                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 text-[8.5px] font-extrabold">38K Qs</span>
                                    </div>
                                    <div className="text-[11px] font-extrabold text-[#0F172A]">Q-Bank</div>
                                    <div className="text-[9px] text-slate-500">Chapterwise Practice</div>
                                  </div>
                                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">📊</span>
                                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[8.5px] font-bold">Insights</span>
                                    </div>
                                    <div className="text-[11px] font-extrabold text-[#0F172A]">Analytics</div>
                                    <div className="text-[9px] text-slate-500">Weakness Stats</div>
                                  </div>
                                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="w-6 h-6 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center text-xs font-bold">🧠</span>
                                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[8.5px] font-extrabold">0 due</span>
                                    </div>
                                    <div className="text-[11px] font-extrabold text-[#0F172A]">NeuronZ Revision</div>
                                    <div className="text-[9px] text-slate-500">Spaced Repetition</div>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-sm flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-[10.5px] font-extrabold text-[#0F172A] truncate">Explore All Chapters (Biology)</div>
                                  <div className="text-[8.5px] text-slate-500 truncate">Notes &amp; Toppers, Formulas, Flashcards, PYQs &amp;...</div>
                                </div>
                                <span className="shrink-0 px-3 py-1 rounded-full bg-[#2563EB] text-white text-[9.5px] font-bold">Open</span>
                              </div>
                            </div>
                          </div>
                          <BottomNavBar active="home" />
                        </div>
                      )}

                      {slideIndex === 1 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] px-3 pt-2 pb-3 space-y-2 border-b border-emerald-200/70">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-700 shrink-0">&lsaquo;</div>
                              <div className="min-w-0">
                                <div className="font-display font-extrabold text-[13.5px] text-[#0F172A] leading-tight">Learn Hub</div>
                                <div className="text-[9px] text-slate-600 truncate">Biology &middot; Anatomy of Flowering Plants</div>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <span className="py-1 px-2 rounded-full bg-white text-slate-700 text-[9.5px] font-bold flex items-center justify-center gap-1 shadow-sm"><span className="text-[#2563EB]">&#9883;</span> Physics</span>
                              <span className="py-1 px-2 rounded-full bg-white text-slate-700 text-[9.5px] font-bold flex items-center justify-center gap-1 shadow-sm"><span className="text-[#D97706]">&#9879;</span> Chemistry</span>
                              <span className="py-1 px-2 rounded-full bg-[#059669] text-white text-[9.5px] font-bold flex items-center justify-center gap-1 shadow-sm"><span>🌿</span> Biology</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#A7F3D0] border border-emerald-400/60 text-[#065F46] text-[9px] font-extrabold">All Biology</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white/75 text-slate-600 text-[9px] font-semibold">Botany</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white/75 text-slate-600 text-[9px] font-semibold">Zoology</span>
                            </div>
                            <div className="bg-white rounded-full px-3 py-1.5 shadow-sm border border-emerald-200/80 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-[10.5px] font-bold text-[#0F172A] truncate">Anatomy of Flowering Plants</span>
                                <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[8px] font-bold shrink-0">Botany</span>
                              </div>
                              <span className="text-slate-400 text-[10px] font-bold shrink-0">&#8597;</span>
                            </div>
                          </div>
                          <div className="slide-scroll p-3 space-y-3 bg-[#F8FAFC]">
                            <div className="bg-slate-200/75 p-1 rounded-full flex items-center justify-between text-[9px] font-bold">
                              <span className="px-2 py-1 text-slate-600">Q-Bank</span>
                              <span className="px-2 py-1 text-slate-600">Flashcards</span>
                              <span className="px-2 py-1 text-slate-600">Formulas</span>
                              <span className="px-2.5 py-1 rounded-full bg-[#059669] text-white shadow-sm">Notes &amp; Toppers</span>
                            </div>
                            <div className="flex items-center justify-between px-0.5">
                              <span className="text-[11.5px] font-extrabold text-[#0F172A]">Toppers&rsquo; Essentials</span>
                              <span className="text-[9px] font-semibold text-slate-500">4 resource types</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                              {[
                                { title: "Notes", sub: "Chapter pages", meta: "30 PAGES", icon: "📖", bg: "bg-blue-50 text-[#2563EB]" },
                                { title: "Podcast", sub: "Listen chapter-wise audio", meta: "3 ITEMS", icon: "🎧", bg: "bg-amber-50 text-amber-600" },
                                { title: "Crosswords", sub: "Fun recall prompts", meta: "7 PUZZLES", icon: "🧩", bg: "bg-emerald-50 text-[#059669]" },
                                { title: "Memes", sub: "Visual memory hooks", meta: "1 SET", icon: "🖼️", bg: "bg-blue-50 text-[#2563EB]" }
                              ].map((card) => (
                                <div key={card.title} className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm space-y-2.5">
                                  <div className={`w-8 h-8 rounded-full ${card.bg} flex items-center justify-center text-sm`}>{card.icon}</div>
                                  <div>
                                    <div className="text-[12px] font-extrabold text-[#0F172A]">{card.title}</div>
                                    <div className="text-[9.5px] text-slate-500 mt-0.5 leading-snug">{card.sub}</div>
                                  </div>
                                  <div className="text-[9px] font-extrabold text-[#2563EB] uppercase tracking-wide">{card.meta}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <BottomNavBar active="learn" />
                        </div>
                      )}

                      {slideIndex === 2 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE] px-3 pt-2 pb-3 space-y-2 border-b border-blue-200/70">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-700 shrink-0">&lsaquo;</div>
                              <div>
                                <div className="font-display font-extrabold text-[13.5px] text-[#0F172A] leading-tight">Learn Hub</div>
                                <div className="text-[9px] text-slate-600">Physics &middot; All Chapters</div>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <span className="py-1 px-2 rounded-full bg-[#2563EB] text-white text-[9.5px] font-bold flex items-center justify-center gap-1 shadow-sm"><span>&#9883;</span> Physics</span>
                              <span className="py-1 px-2 rounded-full bg-white text-slate-700 text-[9.5px] font-bold flex items-center justify-center gap-1 shadow-sm"><span className="text-[#D97706]">&#9879;</span> Chemistry</span>
                              <span className="py-1 px-2 rounded-full bg-white text-slate-700 text-[9.5px] font-bold flex items-center justify-center gap-1 shadow-sm"><span className="text-[#059669]">🌿</span> Biology</span>
                            </div>
                            <div className="bg-white rounded-full px-3 py-1.5 shadow-sm border border-blue-200/80 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10.5px] font-bold text-[#0F172A]">All Chapters</span>
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[8.5px] font-bold">27 chapters</span>
                              </div>
                              <span className="text-slate-400 text-[10px] font-bold shrink-0">&#8597;</span>
                            </div>
                          </div>
                          <div className="slide-scroll p-3 space-y-2.5 bg-[#F8FAFC]">
                            <div className="bg-slate-200/75 p-1 rounded-full flex items-center justify-between text-[9px] font-bold">
                              <span className="px-2 py-1 text-slate-600">Q-Bank</span>
                              <span className="px-2 py-1 text-slate-600">Flashcards</span>
                              <span className="px-2.5 py-1 rounded-full bg-[#2563EB] text-white shadow-sm">Formulas</span>
                              <span className="px-2 py-1 text-slate-600">Notes &amp; Toppers</span>
                            </div>
                            <div className="flex items-center justify-between px-0.5">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center text-xs font-bold">&#9889;</span>
                                <div>
                                  <div className="text-[11px] font-extrabold text-[#0F172A] leading-tight">Physics Formula Decks</div>
                                  <div className="text-[8.5px] text-slate-500">167 Formula Cards &middot; 5 chapters</div>
                                </div>
                              </div>
                              <span className="text-[9.5px] font-extrabold text-[#2563EB]">Full Hub</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                              {[
                                { title: "Semiconductors", cards: "51 cards", grad: "from-[#16A34A] to-[#22C55E]" },
                                { title: "Current Electricity", cards: "39 cards", grad: "from-[#0EA5E9] to-[#38BDF8]" },
                                { title: "Alternating Current", cards: "11 cards", grad: "from-[#F43F5E] to-[#EC4899]" },
                                { title: "Rotational Motion", cards: "33 cards", grad: "from-[#A855F7] to-[#C084FC]" }
                              ].map((d) => (
                                <div key={d.title} className={`relative overflow-hidden rounded-2xl p-3 h-32 bg-gradient-to-br ${d.grad} text-white flex flex-col justify-between shadow-sm`}>
                                  <div className="absolute -bottom-5 -right-5 w-16 h-16 rounded-full bg-white/15" />
                                  <div className="text-[11.5px] font-extrabold leading-tight relative z-10">{d.title}</div>
                                  <div className="flex items-center justify-between relative z-10">
                                    <span className="px-2 py-0.5 rounded-full bg-black/25 text-[8.5px] font-bold">{d.cards}</span>
                                    <span className="text-xs font-bold">&rsaquo;</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <BottomNavBar active="learn" />
                        </div>
                      )}

                      {slideIndex === 3 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-royal-grad px-3 pt-1.5 pb-3 text-white space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">&lsaquo;</div>
                                <div className="min-w-0">
                                  <div className="font-display font-extrabold text-[12.5px] leading-tight truncate">Formulas &amp; Flashcards</div>
                                  <div className="text-[8.5px] text-blue-100 truncate">Active recall &amp; NCERT diagram deciphering</div>
                                </div>
                              </div>
                              <span className="shrink-0 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[9px] font-bold">🔥 1d</span>
                            </div>
                            <div className="bg-white/15 border border-white/20 p-0.5 rounded-full grid grid-cols-2 text-[9px] font-bold">
                              <span className="py-1 text-center text-blue-100">&#9889; Formulas (Skim)</span>
                              <span className="py-1 text-center rounded-full bg-[#0F172A] text-white shadow-sm">📖 Flashcards (Recall)</span>
                            </div>
                            <div className="flex items-center gap-1.5 overflow-hidden">
                              <span className="px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[9px] font-bold shrink-0">All Subjects</span>
                              <span className="px-2.5 py-1 rounded-full bg-white text-slate-700 text-[9px] font-bold shrink-0"><span className="text-[#2563EB]">&#9883;</span> Physics</span>
                              <span className="px-2.5 py-1 rounded-full bg-white text-slate-700 text-[9px] font-bold shrink-0"><span className="text-[#D97706]">&#9879;</span> Chemistry</span>
                            </div>
                          </div>
                          <div className="slide-scroll p-3 space-y-3 bg-[#F8FAFC]">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center text-xs">🌿</span>
                                  <div>
                                    <div className="text-[11px] font-extrabold text-[#0F172A] leading-tight">Biology</div>
                                    <div className="text-[8.5px] text-slate-500">1587 Active Flashcards</div>
                                  </div>
                                </div>
                                <span className="text-slate-400 text-xs">&rsaquo;</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="relative overflow-hidden rounded-2xl p-2.5 h-28 bg-gradient-to-br from-[#047857] to-[#10B981] text-white flex flex-col justify-between shadow-sm">
                                  <div className="text-[10.5px] font-extrabold leading-tight">Animal Kingdom</div>
                                  <span className="self-start px-2 py-0.5 rounded-full bg-black/25 text-[8.5px] font-bold">168 cards</span>
                                </div>
                                <div className="relative overflow-hidden rounded-2xl p-2.5 h-28 bg-gradient-to-br from-[#059669] to-[#34D399] text-white flex flex-col justify-between shadow-sm">
                                  <div className="text-[10.5px] font-extrabold leading-tight">Biological Classification</div>
                                  <span className="self-start px-2 py-0.5 rounded-full bg-black/25 text-[8.5px] font-bold">425 cards</span>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-full bg-amber-50 text-[#D97706] flex items-center justify-center text-xs">&#9879;</span>
                                  <div>
                                    <div className="text-[11px] font-extrabold text-[#0F172A] leading-tight">Chemistry</div>
                                    <div className="text-[8.5px] text-slate-500">3188 Active Flashcards</div>
                                  </div>
                                </div>
                                <span className="text-slate-400 text-xs">&rsaquo;</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="relative overflow-hidden rounded-2xl p-2.5 h-28 bg-gradient-to-br from-[#C2410C] to-[#EA580C] text-white flex flex-col justify-between shadow-sm">
                                  <div className="text-[10.5px] font-extrabold leading-tight">Hydrocarbon</div>
                                  <span className="self-start px-2 py-0.5 rounded-full bg-black/25 text-[8.5px] font-bold">1213 cards</span>
                                </div>
                                <div className="relative overflow-hidden rounded-2xl p-2.5 h-28 bg-gradient-to-br from-[#D97706] to-[#F59E0B] text-white flex flex-col justify-between shadow-sm">
                                  <div className="text-[10.5px] font-extrabold leading-tight">Some basic concepts of chemistry</div>
                                  <span className="self-start px-2 py-0.5 rounded-full bg-black/25 text-[8.5px] font-bold">1209 cards</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <BottomNavBar active="learn" />
                        </div>
                      )}

                      {slideIndex === 4 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-royal-grad px-3 pt-1.5 pb-3 flex items-center justify-between gap-2 text-white">
                            <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">&lsaquo;</div>
                            <div className="min-w-0 flex-1">
                              <div className="font-display font-extrabold text-[13px] leading-tight truncate">Body Fluids &amp; Circulation</div>
                              <div className="text-[8.5px] text-blue-100 truncate">Biology &gt; HUMAN PHYSIOLOGY &gt; Body Flui...</div>
                            </div>
                            <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0 text-xs">📘</div>
                          </div>
                          <div className="slide-scroll p-3 space-y-2.5 bg-[#F1F5F9]">
                            <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-[9.5px] text-slate-500 font-medium">Chapter Progress</div>
                                  <div className="text-[12px] font-extrabold text-[#0F172A] leading-tight mt-0.5">0/19 sub-topics<br />completed</div>
                                </div>
                                <div className="text-right">
                                  <div className="text-[11px] font-extrabold text-[#2563EB]">0% complete</div>
                                  <div className="text-[9px] text-slate-500 mt-0.5">Avg best score:<br />0%</div>
                                </div>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full" />
                            </div>
                            <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-2.5">
                              <div className="mr-4 rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-2.5 space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[11px] font-extrabold text-[#0F172A]">Introduction</span>
                                  <span className="px-1.5 py-0.5 rounded-full bg-amber-200/80 text-amber-800 text-[8px] font-bold">In Progress</span>
                                </div>
                                <div className="text-[8.5px] text-slate-600"># 4 questions &nbsp;Attempts: 0 &nbsp;Best: 0%</div>
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-[#047857] text-[9px] font-extrabold">
                                  <span>&#9654;</span><span>Resume Test</span>
                                </div>
                              </div>
                              <div className="ml-5 rounded-2xl bg-white border border-[#E2E8F0] p-2.5 space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[11px] font-extrabold text-[#0F172A]">Blood and Plasma</span>
                                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[8px] font-bold">Not Started</span>
                                </div>
                                <div className="text-[8.5px] text-slate-500"># 11 questions &nbsp;Attempts: 0</div>
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[9px] font-bold">
                                  <span>🎓</span><span>Start Test</span>
                                </div>
                              </div>
                              <div className="mr-5 rounded-2xl bg-white border border-[#E2E8F0] p-2.5 space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[11px] font-extrabold text-[#0F172A]">Formed elements</span>
                                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[8px] font-bold">Not Started</span>
                                </div>
                                <div className="text-[8.5px] text-slate-500"># 34 questions</div>
                              </div>
                            </div>
                          </div>
                          <BottomNavBar active="learn" />
                        </div>
                      )}

                      {slideIndex === 5 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-royal-grad px-3 pt-1.5 pb-3 text-white space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-display font-extrabold text-[14.5px] leading-tight">Test Series</div>
                                <div className="text-[9.5px] text-blue-100">344 tests available</div>
                              </div>
                              <div className="w-7 h-7 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-xs">⚡</div>
                            </div>
                            <div className="rounded-full bg-white/15 border border-white/25 px-3 py-1.5 flex items-center gap-2 text-[10px] text-blue-100">
                              <span>🔍 Search tests...</span>
                            </div>
                          </div>
                          <div className="slide-scroll p-3 space-y-2.5 bg-[#F1F5F9]">
                            <div className="bg-slate-200/80 p-1 rounded-full grid grid-cols-2 text-[10px] font-bold">
                              <span className="py-1.5 text-center rounded-full bg-[#0F172A] text-white shadow-sm">All Series</span>
                              <span className="py-1.5 text-center text-slate-600">Chapter Series</span>
                            </div>
                            <div className="bg-[#111B2E] rounded-2xl p-3 text-white flex items-center justify-between gap-2 shadow-sm">
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold truncate">Custom Test Generator</div>
                                <div className="text-[8.5px] text-slate-400 truncate">Pick chapters &amp; subtopics</div>
                              </div>
                              <span className="shrink-0 px-2.5 py-1 rounded-full bg-white text-[#0F172A] text-[9.5px] font-extrabold">Create &rarr;</span>
                            </div>
                            {[
                              { title: "Bootcamp Series", sub: "Quick Sprint", count: "2 tests", done: "0/2" },
                              { title: "Astra Full Tests", sub: "Full Syllabus • 180 Qs", count: "20 tests", done: "0/20" },
                              { title: "Astra Part Tests", sub: "NEET Mock Series", count: "30 tests", done: "0/30" }
                            ].map((s) => (
                              <div key={s.title} className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-sm space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-extrabold text-[#0F172A]">{s.title}</div>
                                    <div className="text-[8.5px] text-slate-500">{s.sub}</div>
                                    <div className="text-[8.5px] font-bold mt-0.5"><span className="text-[#2563EB]">{s.count}</span> &nbsp;<span className="text-[#059669]">✓ Completed {s.done}</span></div>
                                  </div>
                                  <span className="text-slate-400 text-xs">&rsaquo;</span>
                                </div>
                                <div className="w-full h-1 bg-slate-100 rounded-full" />
                              </div>
                            ))}
                          </div>
                          <BottomNavBar active="tests" />
                        </div>
                      )}

                      {slideIndex === 6 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-royal-grad px-3 pt-1.5 pb-2.5 text-white space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-bold text-[11px] truncate">The Female Reproductive System 1 &ndash;...</div>
                              <div className="shrink-0 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[9.5px] font-bold">00:31:44</div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[9.5px] font-bold">📝 All</span>
                                <span className="text-[10px] font-bold text-blue-100">Q 15/21</span>
                              </div>
                              <span className="px-2.5 py-1 rounded-full bg-[#DC2626] text-white text-[9.5px] font-extrabold shadow-sm">Submit</span>
                            </div>
                          </div>
                          <div className="slide-scroll p-2.5 bg-[#F1F5F9]">
                            <div className="bg-white rounded-2xl p-3 border border-[#E2E8F0] shadow-sm space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[10px] font-extrabold">Question 15</span>
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[9px] font-semibold text-slate-500">🕒 00:00:06</span>
                              </div>
                              <div className="text-[11px] font-semibold text-[#0F172A]">Identify the diagram</div>
                              <div className="rounded-xl border border-[#E2E8F0] bg-slate-50 p-3 text-center text-[10px] text-slate-500">
                                Zoomable NCERT Diagram Canvas 🔍
                              </div>
                              <div className="space-y-1.5">
                                {[
                                  { k: "A", txt: "Diagrammatic sectional view of female pelvic showing reproductive system" },
                                  { k: "B", txt: "diagrammatic sectional view of the female reproductive system" },
                                  { k: "C", txt: "A diagrammatic sectional view of Mammary gland" },
                                  { k: "D", txt: "diagrammatic sectional view of the male reproductive system" }
                                ].map((o) => (
                                  <div key={o.k} className="rounded-xl border border-[#E2E8F0] px-2.5 py-2 flex items-center gap-2 bg-white">
                                    <span className="w-5 h-5 rounded-full border border-slate-300 text-[9px] font-bold text-slate-600 flex items-center justify-center shrink-0">{o.k}</span>
                                    <span className="text-[9.5px] leading-snug text-slate-800 font-medium">{o.txt}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 bg-white border-t border-slate-200 px-2.5 py-2 flex items-center justify-between gap-1.5">
                            <span className="px-2.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-[9.5px] font-bold">&lt; Previous</span>
                            <span className="px-2.5 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-[9.5px] font-semibold">Clear</span>
                            <span className="px-3.5 py-1.5 rounded-full bg-[#2563EB] text-white text-[9.5px] font-extrabold shadow-sm">Save &amp; Next &gt;</span>
                          </div>
                        </div>
                      )}

                      {slideIndex === 7 && (
                        <div className="app-slide">
                          <div className="shrink-0 bg-royal-grad px-3 pt-1.5 pb-3 text-white space-y-2.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">&lsaquo;</div>
                              <div>
                                <div className="font-display font-extrabold text-[13.5px] leading-tight">NeuronZ Revision</div>
                                <div className="text-[9.5px] text-blue-100">Spaced Repetition Ladder</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 overflow-hidden">
                              <span className="px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[9.5px] font-bold shrink-0">All</span>
                              <span className="px-2.5 py-1 rounded-full bg-white text-slate-700 text-[9.5px] font-bold shrink-0">Physics</span>
                              <span className="px-2.5 py-1 rounded-full bg-white text-slate-700 text-[9.5px] font-bold shrink-0">Chemistry</span>
                              <span className="px-2.5 py-1 rounded-full bg-white text-slate-700 text-[9.5px] font-bold shrink-0">Biology</span>
                            </div>
                          </div>
                          <div className="slide-scroll p-3 space-y-2.5 bg-[#F1F5F9]">
                            <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 text-[9.5px] text-slate-700 leading-snug">
                              <span className="text-[#2563EB] font-bold">&#9889;</span> Practice questions enter Level 1. Answer correctly to move them up the memory ladder.
                            </div>
                            <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold text-[#0F172A]">Overall Progress</span>
                                <span className="text-xs font-extrabold text-[#2563EB]">0/11</span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#6366F1]" />
                            </div>
                            {[
                              { lvl: "L1 · Temporary Memory", due: "After 24 hrs", count: "11", bg: "bg-[#3B82F6]" },
                              { lvl: "L2 · Short Term (Encoding)", due: "After 3 days", count: "0", bg: "bg-[#6366F1]" },
                              { lvl: "L3 · Repeating Short", due: "After 5 days", count: "0", bg: "bg-[#A855F7]" },
                              { lvl: "L4 · Arriving Long Term", due: "After 7 days", count: "0", bg: "bg-[#D946EF]" }
                            ].map((l) => (
                              <div key={l.lvl} className="bg-white rounded-2xl p-2.5 shadow-sm border border-slate-100 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className={`w-7 h-7 rounded-full ${l.bg} shrink-0`} />
                                  <div className="min-w-0">
                                    <div className="text-[10.5px] font-extrabold text-[#0F172A] truncate">{l.lvl}</div>
                                    <div className="text-[9px] text-slate-500">{l.due}</div>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-xs font-extrabold text-[#0F172A] leading-none">{l.count}</div>
                                  <div className="text-[7.5px] font-bold text-slate-400 uppercase mt-0.5">DUE NOW</div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <BottomNavBar active="home" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Controls Below Phone */}
                <div className="mt-4 flex items-center justify-center gap-2.5">
                  <button onClick={prevSlide} className="lg:hidden px-2.5 py-1 rounded-full bg-[#151E32] border border-slate-700 text-[11px] font-bold text-slate-200">&larr;</button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => selectSlide(i)}
                        className={`h-2 rounded-full transition-all ${slideIndex === i ? "bg-[#2563EB] w-5" : "bg-slate-600 w-2"}`}
                        aria-label={`Screen ${i + 1}`}
                      />
                    ))}
                  </div>
                  <button onClick={nextSlide} className="lg:hidden px-2.5 py-1 rounded-full bg-[#151E32] border border-slate-700 text-[11px] font-bold text-slate-200">&rarr;</button>
                  <button
                    onClick={() => setIsPaused((p) => !p)}
                    className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#151E32] border border-slate-700 text-[11px] font-bold text-slate-200"
                  >
                    <span>{isPaused ? "▶" : "⏸"}</span>
                    <span>{isPaused ? "Play" : "Pause"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. COOL SLATE BENTO GRID */}
        <section id="features" className="scroll-mt-16 bg-[#EEF2F7] py-16 sm:py-24 border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#1E3A8A] text-xs font-bold uppercase tracking-wider shadow-sm">
                02 &bull; Built for NEET 2027
              </span>
              <h2 className="mt-3.5 font-display font-extrabold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                Everything You Need. Nothing You Don&rsquo;t.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-lg flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[11px] font-bold uppercase tracking-wider">SM-2 Retention Engine</span>
                  <h3 className="mt-3 font-display font-extrabold text-2xl">NeuronZ 7-Level Spaced Repetition</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-xl">
                    Every missed MCQ, tricky formula, and NCERT flashcard automatically moves through 7 memory levels and resurfaces right before you forget it.
                  </p>
                </div>
                <div className="mt-7 pt-5 border-t border-slate-800">
                  <div className="flex items-end justify-between gap-2 sm:gap-3 h-28">
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-rose-500/85 rounded-t-lg h-7" /><span className="text-[10px] font-bold text-slate-400">L1</span></div>
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-amber-500/85 rounded-t-lg h-10" /><span className="text-[10px] font-bold text-slate-400">L2</span></div>
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-amber-400/90 rounded-t-lg h-14" /><span className="text-[10px] font-bold text-slate-400">L3</span></div>
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-blue-500/90 rounded-t-lg h-16" /><span className="text-[10px] font-bold text-slate-400">L4</span></div>
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-blue-400 rounded-t-lg h-20" /><span className="text-[10px] font-bold text-slate-400">L5</span></div>
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-emerald-500/90 rounded-t-lg h-24" /><span className="text-[10px] font-bold text-slate-400">L6</span></div>
                    <div className="flex-1 flex flex-col items-center gap-1.5"><div className="w-full bg-emerald-400 rounded-t-lg h-28 shadow-[0_0_18px_rgba(52,211,153,0.45)]" /><span className="text-[10px] font-extrabold text-emerald-400">L7</span></div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/80 rounded-3xl p-6 sm:p-7 border border-emerald-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-600/15 text-[#065F46] text-[11px] font-bold uppercase tracking-wider">360 / 720 Marks</span>
                  <h3 className="mt-3 font-display font-extrabold text-xl text-[#0F172A]">Botany &amp; Zoology Exam Split</h3>
                  <p className="mt-2 text-sm text-emerald-950/80 leading-relaxed">
                    Seamlessly switches between unified Biology study and the 180Q NTA 4-section exam view.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full bg-[#059669] text-white text-xs font-bold shadow-sm">All Biology</span>
                  <span className="px-3 py-1.5 rounded-full bg-white text-[#065F46] border border-emerald-300 text-xs font-bold">Botany</span>
                  <span className="px-3 py-1.5 rounded-full bg-white text-[#065F46] border border-emerald-300 text-xs font-bold">Zoology</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/80 rounded-3xl p-6 sm:p-7 border border-amber-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-amber-600/15 text-[#92400E] text-[11px] font-bold uppercase tracking-wider">1-Tap Toggle</span>
                  <h3 className="mt-3 font-display font-extrabold text-xl text-[#0F172A]">Bilingual EN / HI Cards &amp; Formulas</h3>
                  <p className="mt-2 text-sm text-amber-950/80 leading-relaxed">
                    Revise NCERT concepts and high-yield formulas in English or Hindi without losing your deck progress.
                  </p>
                </div>
                <div className="mt-6 bg-white rounded-2xl p-3.5 border border-amber-200 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F172A]">English &harr; हिन्दी</span>
                  <span className="px-2.5 py-1 rounded-full bg-[#D97706] text-white text-[11px] font-extrabold">EN / HI</span>
                </div>
              </div>

              <div className="bg-royal-grad text-white rounded-3xl p-6 sm:p-7 shadow-md flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white/15 text-blue-100 text-[11px] font-bold uppercase tracking-wider">Exam-Ready Engine</span>
                  <h3 className="mt-3 font-display font-extrabold text-xl">344+ NTA-Style Mock Tests</h3>
                  <p className="mt-2 text-sm text-blue-100/90 leading-relaxed">
                    Astra Full Tests, Part Tests, Dropper Series &amp; Custom Multi-Subject Test Builder.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/20 text-white text-[11px] font-bold">Astra Full Tests</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/20 text-white text-[11px] font-bold">Dropper Series</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white text-[#1E3A8A] text-[11px] font-extrabold">Custom Builder</span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold uppercase tracking-wider">AI Diagnostics</span>
                  <h3 className="mt-3 font-display font-extrabold text-xl text-[#0F172A]">AI Weak-Chapter Heatmap</h3>
                </div>
                <div className="mt-5 space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-bold mb-1"><span className="text-slate-800">Optics</span><span className="text-rose-600">42%</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-rose-500 rounded-full w-[42%]" /></div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold mb-1"><span className="text-slate-800">Ionic Equilibrium</span><span className="text-amber-600">51%</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-amber-500 rounded-full w-[51%]" /></div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold mb-1"><span className="text-slate-800">Genetics</span><span className="text-emerald-600">86%</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full w-[86%]" /></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. 4-STEP LOOP */}
        <section id="how-it-works" className="scroll-mt-16 bg-white py-16 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="inline-block px-3.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
                03 &bull; The NEETFORGE Loop
              </span>
              <h2 className="mt-3.5 font-display font-extrabold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                A Closed Loop That Turns Effort Into Rank.
              </h2>
            </div>

            <div className="relative">
              <div className="hidden lg:block absolute top-7 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-[#2563EB] via-amber-500 to-[#059669]" />
              <div className="lg:hidden absolute top-6 bottom-6 left-6 w-0.5 bg-gradient-to-b from-[#2563EB] to-[#059669]" />

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-6 relative">
                {[
                  { num: "01", title: "Practice", desc: "38K+ Q-Bank & Daily DPP in timed NTA solving flows.", bg: "bg-[#2563EB]" },
                  { num: "02", title: "Analyze", desc: "AI Weak-Area Heatmap pinpoints exact chapter & topic leaks.", bg: "bg-[#0F172A]" },
                  { num: "03", title: "Revise", desc: "NeuronZ SM-2 Queue schedules missed questions & EN/HI cards.", bg: "bg-[#D97706]" },
                  { num: "04", title: "Improve", desc: "NTA Mock Rank Jump tracked week over week toward 650+.", bg: "bg-[#059669]" }
                ].map((step) => (
                  <div key={step.num} className="flex lg:flex-col items-start lg:items-center lg:text-center gap-4 lg:gap-0">
                    <div className={`relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${step.bg} text-white font-display font-extrabold text-base flex items-center justify-center shadow-lg shrink-0`}>
                      {step.num}
                    </div>
                    <div className="lg:mt-5">
                      <h3 className="font-display font-bold text-lg text-[#0F172A]">{step.title}</h3>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. STUDENT SCORE JUMPS */}
        <section id="results" className="scroll-mt-16 bg-[#F1F5F9] py-16 sm:py-24 border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-100 text-[#065F46] text-xs font-bold uppercase tracking-wider">
                04 &bull; Proven Results
              </span>
              <h2 className="mt-3.5 font-display font-extrabold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                Scores Don&rsquo;t Lie.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 space-y-3">
                {STUDENTS.map((s) => {
                  const act = s.id === activeStudentId;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveStudentId(s.id)}
                      className={`w-full text-left p-5 rounded-2xl border transition flex items-center justify-between ${
                        act ? "bg-[#0F172A] text-white border-slate-800 shadow-lg" : "bg-white text-[#0F172A] border-slate-200 hover:border-blue-300"
                      }`}
                    >
                      <div>
                        <div className="font-display font-bold text-base">{s.name}</div>
                        <div className={`text-xs mt-0.5 ${act ? "text-slate-300" : "text-slate-500"}`}>{s.before} &rarr; {s.after} / 720</div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${act ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30" : "bg-emerald-50 text-emerald-700"}`}>
                        {s.gain}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
                    <div>
                      <h3 className="font-display font-extrabold text-2xl text-[#0F172A]">{activeStudent.name}</h3>
                      <p className="text-xs sm:text-sm font-medium text-slate-500">{activeStudent.tag}</p>
                    </div>
                    <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-right">
                      <div className="text-[10px] font-bold uppercase text-emerald-700">Score Jump</div>
                      <div className="font-display font-extrabold text-xl text-[#059669]">{activeStudent.gain}</div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-slate-500">Initial Mock Score</span>
                        <span className="text-slate-700">{activeStudent.before} / 720</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-400 rounded-full transition-all duration-500" style={{ width: `${Math.round((activeStudent.before / 720) * 100)}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-[#1E3A8A]">Current Score on NEETFORGE</span>
                        <span className="text-[#2563EB]">{activeStudent.after} / 720</span>
                      </div>
                      <div className="w-full h-3.5 bg-blue-50 rounded-full overflow-hidden">
                        <div className="h-full bg-royal-grad rounded-full transition-all duration-500" style={{ width: `${Math.round((activeStudent.after / 720) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <blockquote className="mt-6 pt-5 border-t border-slate-100">
                  <p className="text-sm sm:text-base text-slate-700 italic leading-relaxed">{activeStudent.quote}</p>
                </blockquote>
              </div>
            </div>
          </div>
        </section>

        {/* 8. PRICING */}
        <section id="pricing" className="scroll-mt-16 bg-white py-16 sm:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs font-bold uppercase tracking-wider">
                05 &bull; Simple Pricing
              </span>
              <h2 className="mt-3.5 font-display font-extrabold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                Simple. Transparent. Worth It.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-xl text-[#0F172A]">Free</h3>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600">Core Starter</span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl text-[#0F172A]">&#8377;0</span>
                    <span className="text-sm font-medium text-slate-500">/ forever</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-slate-700">
                    {["Daily DPP", "Basic Q-Bank", "Formula Previews", "NCERT Search", "Progress Tracking"].map((f) => (
                      <li key={f} className="flex items-start gap-2.5"><span className="text-[#059669] font-bold">&#10003;</span> {f}</li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => navigate("/app/signup")}
                  className="mt-8 w-full py-3.5 rounded-full border-2 border-[#0F172A] text-[#0F172A] font-bold text-sm hover:bg-[#0F172A] hover:text-white transition"
                >
                  Start Free &rarr;
                </button>
              </div>

              <div className="bg-pro-grad text-white rounded-3xl border border-blue-500/30 shadow-2xl p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -top-20 -right-20 w-56 h-56 bg-blue-500/30 rounded-full blur-3xl pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-xl text-white">Pro</h3>
                    <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-400 text-slate-950 uppercase tracking-wider shadow-sm">Most Popular</span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl text-white">&#8377;99</span>
                    <span className="text-sm font-medium text-blue-200">/ month</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-slate-100">
                    {[
                      "Unlimited 38K+ Q-Bank",
                      "All 344+ NTA Tests & Custom Test Generator",
                      "NeuronZ 7-Level Spaced Repetition",
                      "Bilingual EN/HI Formulas & Flashcards",
                      "Toppers' Essentials (Notes, Podcasts, Crosswords, Memes)",
                      "AI Weak-Area Analytics"
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5"><span className="text-emerald-400 font-bold">&#10003;</span> {f}</li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => navigate("/app/signup")}
                  className="relative mt-8 w-full py-3.5 rounded-full bg-white text-[#0F172A] font-extrabold text-sm hover:bg-blue-50 shadow-lg transition"
                >
                  Get Pro Access &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 9. FAQ */}
        <section id="faq" className="scroll-mt-16 bg-[#F8FAFC] py-16 sm:py-24 border-t border-slate-200/80">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider">FAQ</span>
              <h2 className="mt-3.5 font-display font-extrabold text-3xl text-[#0F172A] tracking-tight">Questions Students Ask</h2>
            </div>
            <div className="space-y-3">
              {FAQS.map((item, i) => {
                const isOpen = openFaqIndex === i;
                return (
                  <div key={item.q} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                      className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                    >
                      <span className="font-bold text-sm sm:text-base text-[#0F172A]">{item.q}</span>
                      <span className="text-xl font-bold text-[#2563EB] shrink-0">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. FINAL CTA & FOOTER */}
        <footer className="bg-[#090E1A] text-white pt-16 pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#0F172A] rounded-3xl p-8 sm:p-14 text-center border border-slate-800 relative overflow-hidden shadow-2xl mb-14">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[460px] h-48 bg-[#2563EB]/25 rounded-full blur-3xl pointer-events-none" />
              <div className="relative max-w-2xl mx-auto space-y-5">
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
                  Stop Studying Randomly.<br />Start Improving Systematically.
                </h2>
                <p className="text-slate-300 text-sm sm:text-base">
                  Join 10,000+ NEET 2027 aspirants replacing guesswork with data-driven daily preparation.
                </p>
                <div className="pt-1">
                  <Link
                    to="/app/signup"
                    className="inline-block px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-600/30 transition"
                  >
                    Start Free Today &rarr;
                  </Link>
                </div>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5">
                  <Link to="/app/login" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition">App Store</Link>
                  <Link to="/app/login" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition">Google Play</Link>
                  <Link to="/app/login" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition">Web App</Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
              <div className="col-span-2 md:col-span-1 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-royal-grad text-white flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5h-6.5L13 2z" />
                    </svg>
                  </div>
                  <span className="font-display font-extrabold text-lg text-white">NEETFORGE</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  AI-Powered NEET UG 2027 Preparation OS for Physics, Chemistry, Botany &amp; Zoology.
                </p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="font-bold text-white">Product</div>
                <a href="#live-app" className="block text-slate-400 hover:text-white transition">App Preview</a>
                <a href="#features" className="block text-slate-400 hover:text-white transition">Features</a>
                <a href="#how-it-works" className="block text-slate-400 hover:text-white transition">How It Works</a>
                <a href="#pricing" className="block text-slate-400 hover:text-white transition">Pricing</a>
              </div>

              <div className="space-y-2 text-sm">
                <div className="font-bold text-white">NEET 2027 Resources</div>
                <Link to="/guide/neet-deleted-and-added-syllabus" className="block text-slate-400 hover:text-white transition">Deleted Syllabus Checker</Link>
                <Link to="/guide/neet-nmc-syllabus-topics-not-in-ncert" className="block text-slate-400 hover:text-white transition">NMC Topics Not in NCERT</Link>
                <Link to="/neet-physics" className="block text-slate-400 hover:text-white transition">NEET Physics Study Hub</Link>
                <Link to="/neet-chemistry" className="block text-slate-400 hover:text-white transition">NEET Chemistry Study Hub</Link>
                <Link to="/neet-biology" className="block text-slate-400 hover:text-white transition">NEET Biology Study Hub</Link>
                <Link to="/hi" className="block text-slate-400 hover:text-white transition">Hindi Medium Notes (/hi)</Link>
                <Link to="/blog" className="block text-slate-400 hover:text-white transition">All Guides &amp; Blog</Link>
                <Link to="/neet-marks-calculator" className="block text-slate-400 hover:text-white transition">NEET Marks Calculator</Link>
              </div>

              <div className="space-y-2 text-sm">
                <div className="font-bold text-white">Company</div>
                <Link to="/about" className="block text-slate-400 hover:text-white transition">About &amp; Editorial Review</Link>
                <a href="#faq" className="block text-slate-400 hover:text-white transition">FAQ</a>
                <Link to="/privacy-policy" className="block text-slate-400 hover:text-white transition">Privacy Policy</Link>
                <Link to="/terms" className="block text-slate-400 hover:text-white transition">Terms of Service</Link>
                <Link to="/contact" className="block text-slate-400 hover:text-white transition">Support</Link>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <span>&copy; 2026 NEETFORGE. All Rights Reserved.</span>
              <span>Built for NEET UG (PCB) Aspirants &bull; neetforge.in</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
