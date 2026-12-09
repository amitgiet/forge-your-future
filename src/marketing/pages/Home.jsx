import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
                <span className="hidden sm:inline">See Inside the App</span> &darr;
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
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">1988&ndash;2025</div>
                <div className="text-xs font-medium text-slate-400 mt-1">NEET PYQs</div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. APP SCREENS STRIP */}
        <AppScreensStrip />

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

        {/* 8. PRICING */}
        <section id="pricing" className="scroll-mt-16 bg-white py-16 sm:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs font-bold uppercase tracking-wider">
                04 &bull; Simple Pricing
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
