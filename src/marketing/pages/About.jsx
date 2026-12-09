import React from "react";
import LandingLayout from "../components/neetforge/LandingLayout";
import { Target, Zap, Brain, ArrowRight, ShieldCheck, Atom, FlaskConical, Dna, Languages } from "lucide-react";
import Seo from "../components/Seo";

const values = [
    { icon: Target, title: "Performance-First", desc: "Every feature is built around one question: does this improve your NEET score? We don't add features for the sake of it." },
    { icon: Brain, title: "Data-Driven Learning", desc: "Gut feel is not a study strategy. We give you the data to know exactly what to work on next, every single day." },
    { icon: Zap, title: "Built for Mobile", desc: "NEET prep happens in buses, hostels, between coaching classes. We design every screen for fast, frictionless mobile use." },
];

const reviewStages = [
    { step: "01", title: "NMC Scope Check", desc: "Every topic, chapter tag, and PYQ note is checked against the latest 50-unit NMC NEET UG syllabus so deleted subtopics and NCERT gaps are flagged clearly." },
    { step: "02", title: "NCERT Verification", desc: "Concepts, diagrams, exceptions, and terminology are verified line-by-line against Class 11 & 12 NCERT textbooks and official Lab Manuals (Unit 20)." },
    { step: "03", title: "Numerical & Trap QA", desc: "Sign conventions, units, dimensional edge cases, Assertion-Reason logic, and common distractor traps are audited against historical NTA/AIPMT keys." },
    { step: "04", title: "Subject Desk Sign-off", desc: "Final factuality sign-off is completed by the dedicated Subject-Matter Expert (SME) Review Desk for Physics, Chemistry, Biology, or Bilingual EN/HI." },
];

const editorialDesks = [
    { icon: Atom, color: "bg-blue-50 text-[#2563EB]", title: "Physics Editorial & SME Desk", scope: "Units 1–20 • Mechanics, Electrodynamics, Optics, Modern Physics & 18 Experimental Skills", desc: "Audits derivations, SI unit consistency, physics-vs-chemistry sign conventions, and Unit 20 Lab Manual apparatus readings." },
    { icon: FlaskConical, color: "bg-emerald-50 text-emerald-600", title: "Chemistry Editorial & SME Desk", scope: "Units 1–20 • Physical, Organic, Inorganic & Practical Chemistry (Salt Analysis)", desc: "Verifies IUPAC naming, p-Block general trends vs pruned compounds, thermodynamic signs, and 10-cation / 8-anion confirmatory tests." },
    { icon: Dna, color: "bg-violet-50 text-violet-600", title: "Biology Editorial & SME Desk", scope: "Units 1–10 • Botany, Zoology, 5 NMC Plant Families, Frog, Cockroach & Ecology", desc: "Cross-checks NCERT line-by-line accuracy, old-vs-new NCERT taxonomy/family additions, enzyme classes, and Assertion-Reason traps." },
    { icon: Languages, color: "bg-amber-50 text-amber-600", title: "Bilingual EN / HI Editorial Desk", scope: "Dual-Language Glossaries • NTA Bilingual Paper Rules & Hindi NCERT Alignment", desc: "Maps exact Devanagari NCERT scientific terms to official English terminology so Hindi-medium aspirants avoid translation traps." },
];

export default function About() {
    return (
        <LandingLayout>
            <Seo
                title="About NEETFORGE — Our Mission, Story & Pedagogy | NEETFORGE"
                description="Learn about the mission behind NEETFORGE: empowering every medical aspirant in India with personalized, accessible, and high-impact digital preparation tools."
                canonicalPath="/about"
            />
            <div className="pt-28 pb-20">
                <section className="max-w-4xl mx-auto px-5 text-center mb-20">
                    <span className="inline-block bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-bold px-4 py-2 rounded-[8px] mb-5 uppercase tracking-wider">
                        Our Story
                    </span>
                    <h1 className="text-4xl md:text-5xl font-black text-[#0f172a] leading-tight mb-5">
                        Built by People Who Understand<br />
                        <span className="text-[#2563EB]">What NEET Prep Actually Needs</span>
                    </h1>
                    <p className="text-gray-500 text-lg leading-relaxed max-w-2xl mx-auto">
                        NEETFORGE was built after observing a simple problem: most NEET aspirants practice a lot but improve slowly — because they don't know *what* to fix. We built the tools that close that gap.
                    </p>
                </section>

                <section className="bg-[#0f172a] py-16 mb-20">
                    <div className="max-w-4xl mx-auto px-5 text-center">
                        <h2 className="text-3xl font-black text-white mb-4">Our Mission</h2>
                        <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto">
                            To give every NEET aspirant — regardless of coaching quality or geography — access to performance intelligence that was previously only available to toppers with private tutors.
                        </p>
                    </div>
                </section>

                <section className="max-w-5xl mx-auto px-5 mb-20">
                    <h2 className="text-3xl font-black text-[#0f172a] text-center mb-10">What We Stand For</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {values.map((v, i) => (
                            <div key={i} className="border border-gray-100 rounded-[8px] p-6 hover:shadow-md transition-shadow">
                                <div className="w-11 h-11 rounded-[12px] bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
                                    <v.icon className="w-5 h-5" />
                                </div>
                                <h3 className="font-black text-[#0f172a] text-lg mb-2">{v.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="editorial-board" className="bg-[#F8FAFF] py-16 mb-20 border-y border-gray-100">
                    <div className="max-w-5xl mx-auto px-5">
                        <div className="text-center max-w-2xl mx-auto mb-12">
                            <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-bold px-3.5 py-1.5 rounded-[8px] mb-4 uppercase tracking-wider">
                                <ShieldCheck className="w-3.5 h-3.5" /> SME Editorial &amp; Factuality Review
                            </span>
                            <h2 className="text-3xl font-black text-[#0f172a] mb-3">4-Stage Subject-Matter Expert Review Process</h2>
                            <p className="text-gray-500 text-sm leading-relaxed">
                                Every NEETFORGE syllabus guide, formula card, PYQ tag, and bilingual note passes through a structured 4-stage Subject-Matter Expert (SME) editorial workflow before publication.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                            {reviewStages.map((stage) => (
                                <div key={stage.step} className="bg-white border border-gray-100 rounded-[8px] p-5 shadow-sm">
                                    <span className="inline-block text-xs font-black text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-[8px] mb-3">
                                        Stage {stage.step}
                                    </span>
                                    <h3 className="font-black text-[#0f172a] text-base mb-1.5">{stage.title}</h3>
                                    <p className="text-gray-500 text-xs leading-relaxed">{stage.desc}</p>
                                </div>
                            ))}
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {editorialDesks.map((desk) => (
                                <div key={desk.title} className="bg-white border border-gray-100 rounded-[8px] p-6 shadow-sm">
                                    <div className="flex items-start gap-4">
                                        <div className={`w-11 h-11 rounded-[12px] ${desk.color} flex items-center justify-center shrink-0`}>
                                            <desk.icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-[#0f172a] text-lg">{desk.title}</h3>
                                            <p className="text-xs font-semibold text-[#2563EB] mt-0.5 mb-2">{desk.scope}</p>
                                            <p className="text-gray-500 text-sm leading-relaxed">{desk.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="max-w-2xl mx-auto px-5 text-center">
                    <h2 className="text-3xl font-black text-[#0f172a] mb-4">Ready to Try It?</h2>
                    <p className="text-gray-500 mb-8">See for yourself why thousands of NEET aspirants practice on NEETFORGE every day.</p>
                    <a href="https://neetforge.in/app" target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#2563EB] text-white font-bold px-8 py-4 rounded-[8px] hover:bg-blue-700 transition-colors shadow-lg text-base">
                        Start Free <ArrowRight className="w-5 h-5" />
                    </a>
                </section>
            </div>
        </LandingLayout>
    );
}