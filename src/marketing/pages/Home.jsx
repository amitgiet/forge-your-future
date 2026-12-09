import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Atom, BarChart3, BookOpen, Brain, Calculator, CalendarDays, Check, ChevronDown,
  ClipboardCheck, FileText, FlaskConical, GraduationCap, Languages, Leaf, ListChecks,
} from "lucide-react";
import Seo from "../components/Seo";
import HeroPhoneFan from "../components/neetforge/HeroPhoneFan";
import AppScreensStrip from "../components/neetforge/AppScreensStrip";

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

const FEATURES = [
  { icon: BookOpen, title: "38K+ chapter-wise questions", desc: "NCERT-mapped Q-Bank with PYQs from 1988–2025." },
  { icon: ClipboardCheck, title: "344+ NTA-style tests", desc: "180 questions, 180 minutes, in a real exam player." },
  { icon: Brain, title: "NeuronZ revision", desc: "Questions you miss come back right before you forget them." },
  { icon: Languages, title: "English + हिंदी", desc: "Switch formulas and flashcards between languages in one tap." },
  { icon: BarChart3, title: "Weak-chapter analysis", desc: "See which chapters cost you marks after every mock." },
  { icon: GraduationCap, title: "Toppers' Essentials", desc: "Notes, podcasts, crosswords and memes for each chapter." },
];

const STEPS = [
  { title: "Practice", desc: "Solve chapter-wise questions and the Daily DPP in a timed NTA-style player." },
  { title: "Analyze", desc: "After each test, see the chapters and topics where you lost marks." },
  { title: "Revise", desc: "NeuronZ brings back the questions and cards you got wrong, on schedule." },
  { title: "Improve", desc: "Retake mocks and track your score week by week." },
];

const FREE_TOOLS = [
  { icon: ListChecks, title: "NEET 2027 syllabus checker", desc: "Every deleted and added PCB topic", to: "/guide/neet-deleted-and-added-syllabus" },
  { icon: Calculator, title: "NEET marks calculator", desc: "Your score out of 720 with +4 / −1", to: "/neet-marks-calculator" },
  { icon: FileText, title: "Exam pattern and marking scheme", desc: "180 questions, 720 marks, explained", to: "/guide/neet-exam-pattern-marking-scheme" },
  { icon: CalendarDays, title: "90-day study plan", desc: "A revision-first timetable for the last 3 months", to: "/guide/neet-90-day-study-plan" },
  { icon: Atom, title: "Physics chapter notes", desc: "NMC scope, formulas and NCERT traps", to: "/neet-physics" },
  { icon: FlaskConical, title: "Chemistry chapter notes", desc: "Reactions, trends and exceptions", to: "/neet-chemistry" },
  { icon: Leaf, title: "Biology chapter notes", desc: "Botany and Zoology, line by line", to: "/neet-biology" },
  { icon: Languages, title: "हिंदी माध्यम notes", desc: "Hindi + English notes for key topics", to: "/hi" },
];

const FAQS = [
  { q: "Is NEETFORGE updated for the NEET UG 2027 syllabus?", a: "Yes. All 38,000+ PCB questions, 344+ NTA-pattern tests, and NCERT-mapped flashcards are aligned with the latest NMC/NTA NEET UG 2027 syllabus." },
  { q: "How can I practice PYQs on NEETFORGE?", a: "Open the Learn Hub, pick Physics, Chemistry, or Biology (with Botany/Zoology sub-filters), and tap the PYQs tab to practice NCERT line-mapped Previous Year Questions from 1988–2025." },
  { q: "How does Bilingual EN / HI mode work?", a: "You can switch between English and Hindi (Devanagari) with a single tap inside Formula Cards and Flashcards without losing your deck progress." },
  { q: "What is NeuronZ 7-level spaced repetition?", a: "NeuronZ automatically schedules questions and flashcards you miss or mark Hard across 7 memory levels so you revise them right before forgetting." },
  { q: "What is included in the ₹99/month Pro plan?", a: "Pro unlocks the unlimited 38K+ PCB Q-Bank, all 344+ NTA tests + Custom Test Generator, NeuronZ 7-level spaced repetition, EN/HI formulas & flashcards, Toppers' Essentials, and AI weak-area analytics." },
  { q: "Can I use NEETFORGE on Android, iOS, and Web?", a: "Yes. Your streak, accuracy stats, and NeuronZ revision queue stay synced across Android, iOS, and mobile/desktop web browsers." }
];

export default function Home() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);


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
        .bg-dots-blue {
          background-color: #EFF6FF;
          background-image: radial-gradient(rgba(37, 99, 235, 0.16) 1px, transparent 1px);
          background-size: 22px 22px;
        }
        .bg-grid-blue {
          background-color: #F5F8FF;
          background-image:
            linear-gradient(to right, rgba(37, 99, 235, 0.07) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(37, 99, 235, 0.07) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .bg-dots-slate {
          background-color: #F1F5F9;
          background-image: radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        .bg-navy-grid {
          background-color: #0F172A;
          background-image:
            linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
          background-size: 44px 44px;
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
              <a href="#free-tools" className="hover:text-[#2563EB] transition whitespace-nowrap">Free Tools</a>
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
                <a href="#free-tools" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2563EB]">Free Tools</a>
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
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
              NEET 2027 &middot; English + हिंदी
            </div>

            <h1 className="mt-5 font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] text-[#0F172A]">
              Convert Effort<br className="sm:hidden" /> <span className="text-royal-grad">Into Marks.</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Practice 38K+ questions, take 344+ NTA-style mock tests and revise what you get wrong, in English or Hindi.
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
                <span className="hidden sm:inline">See Inside the App</span> &darr;
              </a>
            </div>

            <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
              {["Physics, Chemistry, Botany, Zoology", "Free to start", "Phone and laptop"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white border border-slate-200 text-[11px] sm:text-xs font-semibold text-slate-700">
                  <Check className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  {t}
                </span>
              ))}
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
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">7-Level</div>
                <div className="text-xs font-medium text-slate-400 mt-1">NeuronZ Retention</div>
              </div>
              <div className="px-2">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">1988&ndash;2025</div>
                <div className="text-xs font-medium text-slate-400 mt-1">NEET PYQs</div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. APP SCREENS STRIP */}
        <AppScreensStrip />

        {/* 5. FEATURES */}
        <section id="features" className="scroll-mt-16 bg-white py-14 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">What you get</p>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-[#0F172A] tracking-tight text-balance">
                Everything for NEET 2027, in one app
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Practice, test, revise and track Physics, Chemistry, Botany and Zoology.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-4 sm:p-6 hover:border-[#2563EB]/40 hover:bg-white transition">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 sm:mt-4 font-display font-bold text-sm sm:text-lg text-[#0F172A] leading-snug">{title}</h3>
                  <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-16 bg-navy-grid py-14 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400">How it works</p>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight text-balance">
                Practice, find the gaps, fix them
              </h2>
            </div>

            <ol className="relative grid grid-cols-1 lg:grid-cols-4 gap-7 lg:gap-6">
              <div className="hidden lg:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-slate-700" aria-hidden="true" />
              <div className="lg:hidden absolute top-6 bottom-6 left-6 w-px bg-slate-700" aria-hidden="true" />
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative flex lg:flex-col items-start lg:items-center lg:text-center gap-4 lg:gap-0">
                  <span className="relative z-10 w-12 h-12 rounded-full bg-[#2563EB] text-white font-display font-extrabold text-base flex items-center justify-center shrink-0 ring-8 ring-[#0F172A]">
                    {i + 1}
                  </span>
                  <div className="lg:mt-5">
                    <h3 className="font-display font-bold text-lg text-white">{step.title}</h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed max-w-xs">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 7. FREE TOOLS */}
        <section id="free-tools" className="scroll-mt-16 bg-grid-blue py-14 sm:py-24 border-b border-blue-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Free, no sign-up</p>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-[#0F172A] tracking-tight text-balance">
                Free NEET 2027 tools and notes
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Check the syllabus, calculate your score and revise chapter by chapter.
              </p>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FREE_TOOLS.map(({ icon: Icon, title, desc, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="group flex items-center gap-3.5 bg-white rounded-2xl border border-slate-200 px-4 py-3.5 hover:border-[#2563EB]/40 hover:shadow-sm transition"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-sm sm:text-[15px] text-[#0F172A]">{title}</span>
                      <span className="block text-xs sm:text-sm text-slate-500 truncate">{desc}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0 transition" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 8. PRICING */}
        <section id="pricing" className="scroll-mt-16 bg-white py-14 sm:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Pricing</p>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-[#0F172A] tracking-tight text-balance">
                Start free. Go Pro for &#8377;99 a month.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">That&rsquo;s about &#8377;3.3 a day for the full app.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 items-stretch">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl text-[#0F172A]">Free</h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl text-[#0F172A]">&#8377;0</span>
                    <span className="text-sm font-medium text-slate-500">/ forever</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-slate-700">
                    {["Daily DPP", "Basic Q-Bank", "Formula previews", "NCERT search", "Progress tracking"].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 mt-0.5 text-[#059669] shrink-0" aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => navigate("/app/signup")}
                  className="mt-8 w-full py-3.5 rounded-full border-2 border-[#0F172A] text-[#0F172A] font-bold text-sm hover:bg-[#0F172A] hover:text-white transition"
                >
                  Start free &rarr;
                </button>
              </div>

              <div className="bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between ring-2 ring-[#2563EB]">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-xl">Pro</h3>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#2563EB] text-white uppercase tracking-wider">Full access</span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-display font-extrabold text-4xl">&#8377;99</span>
                    <span className="text-sm font-medium text-slate-400">/ month</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-slate-200">
                    {[
                      "Everything in Free",
                      "Unlimited 38K+ Q-Bank",
                      "All 344+ NTA tests and custom test builder",
                      "NeuronZ 7-level spaced repetition",
                      "English + Hindi formulas and flashcards",
                      "Toppers' Essentials: notes, podcasts, crosswords",
                      "AI weak-chapter analysis",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => navigate("/app/signup")}
                  className="mt-8 w-full py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-500 text-white font-bold text-sm transition"
                >
                  Get Pro &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 9. FAQ */}
        <section id="faq" className="scroll-mt-16 bg-dots-slate py-14 sm:py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-10">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">FAQ</p>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] tracking-tight text-balance">Questions students ask</h2>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-200">
              {FAQS.map((item, i) => {
                const isOpen = openFaqIndex === i;
                return (
                  <div key={item.q}>
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                    >
                      <span className="font-semibold text-sm sm:text-base text-[#0F172A]">{item.q}</span>
                      <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                    {isOpen && <div className="px-5 sm:px-6 pb-5 -mt-1 text-sm text-slate-600 leading-relaxed">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. FINAL CTA & FOOTER */}
        <footer className="bg-[#090E1A] text-white pt-16 pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#0F172A] rounded-3xl p-8 sm:p-14 text-center border border-slate-800 mb-14">
              <div className="max-w-2xl mx-auto space-y-5">
                <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-balance leading-tight">
                  Stop studying randomly.<br />Start improving systematically.
                </h2>
                <p className="text-slate-300 text-sm sm:text-base">
                  Replace guesswork with data-driven daily NEET 2027 preparation.
                </p>
                <div className="pt-1">
                  <Link
                    to="/app/signup"
                    className="inline-block px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-600/30 transition"
                  >
                    Start Free Today &rarr;
                  </Link>
                </div>
                <p className="text-xs text-slate-400">
                  Already have an account? <Link to="/app/login" className="font-semibold text-white hover:underline">Log in</Link>
                </p>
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
                  NEET UG 2027 practice, mock tests and revision for Physics, Chemistry, Botany &amp; Zoology.
                </p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="font-bold text-white">Product</div>
                <a href="#live-app" className="block text-slate-400 hover:text-white transition">App Preview</a>
                <a href="#features" className="block text-slate-400 hover:text-white transition">Features</a>
                <a href="#free-tools" className="block text-slate-400 hover:text-white transition">Free Tools</a>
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
