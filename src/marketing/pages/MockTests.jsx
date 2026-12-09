
import React from "react";
import LandingLayout from "../components/neetforge/LandingLayout";
import { ArrowRight, Clock, FileText, BarChart2, Target, CheckCircle, Zap } from "lucide-react";
import Seo from "../components/Seo";

const faqs = [
    { q: "Are the mock tests NTA-pattern?", a: "Yes. Every NEETFORGE mock test follows the official NTA pattern — 180 compulsory MCQs, Physics/Chemistry/Biology split, -1 negative marking, and a 180-minute timer." },
    { q: "How many mock tests are available?", a: "There are 344+ NTA-pattern tests in total: 29+ full-length 720-mark mocks (including the Astra Full Test Series) plus 315+ chapter-wise and unit part tests across Physics, Chemistry, and Biology." },
    { q: "Can I review solutions after the test?", a: "Absolutely. After every test you get a full solution breakdown with subject-wise analysis and weak-chapter detection." },
    { q: "Are mock tests free?", a: "Yes, during early access. All 344+ tests are free until 31 March 2027. After that, full access is part of Pro (₹199/month)." },
];

export default function MockTests() {
    return (
        <LandingLayout>
            <Seo
                title="NEET Mock Tests 2027: NTA Pattern 720-Mark Full Syllabus Series | NEETFORGE"
                description="Take authentic NTA pattern NEET mock tests with standard 720-mark scoring, negative marking calculation, national percentile benchmarking, and in-depth question analysis."
                canonicalPath="/neet-mock-tests"
            />

            {/* Hero */}
            <section className="pt-28 pb-16 bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDF4]">
                <div className="max-w-4xl mx-auto px-5 text-center">
                    <span className="inline-block bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-bold px-4 py-2 rounded-[8px] mb-5 uppercase tracking-wider">
                        NTA-Pattern Mock Tests
                    </span>
                    <h1 className="text-4xl md:text-5xl font-black text-[#0f172a] leading-tight mb-5">
                        NEET Mock Tests 2027<br />
                        <span className="text-[#2563EB]">Full Length. Real Pattern. Deep Analysis.</span>
                    </h1>
                    <p className="text-gray-500 text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
                        Practice with NTA-style full-length mock tests. After every test, NEETFORGE shows you exactly which chapters cost you marks — so you fix the right things.
                    </p>
                    <a href="https://neetforge.in/app" target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#2563EB] text-white font-bold px-8 py-4 rounded-[8px] hover:bg-blue-700 transition-colors shadow-lg text-base">
                        Start a Free Mock Test <ArrowRight className="w-5 h-5" />
                    </a>
                </div>
            </section>

            {/* Why mock tests matter */}
            <section className="py-16 bg-white">
                <div className="max-w-5xl mx-auto px-5">
                    <h2 className="text-3xl font-black text-[#0f172a] text-center mb-10">Why Regular Mock Tests Improve Your NEET Score</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { icon: Clock, title: "Time Management", desc: "Regular timed practice trains you to pace 180 compulsory questions in 180 minutes — a skill that can't be built from theory alone.", color: "bg-blue-50 text-blue-600" },
                            { icon: BarChart2, title: "Identify Weak Chapters", desc: "Post-test AI analysis pinpoints which Biology chapters, Physics topics, or Chemistry units are dragging your score down.", color: "bg-indigo-50 text-indigo-600" },
                            { icon: Target, title: "Exam Day Confidence", desc: "Repeated NTA-interface exposure reduces exam-day anxiety and decision fatigue during the actual NEET exam.", color: "bg-green-50 text-green-600" },
                        ].map((item, i) => (
                            <div key={i} className="border border-gray-100 rounded-[8px] p-6 hover:shadow-md transition-shadow">
                                <div className={`w-11 h-11 rounded-[12px] ${item.color} flex items-center justify-center mb-4`}>
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <h3 className="font-black text-[#0f172a] text-lg mb-2">{item.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features list */}
            <section className="py-16 bg-[#F8FAFF]">
                <div className="max-w-4xl mx-auto px-5">
                    <h2 className="text-3xl font-black text-[#0f172a] text-center mb-10">What's Inside NEETFORGE Mock Tests</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        {[
                            "180 compulsory MCQs — Physics, Chemistry, Biology",
                            "180-minute countdown timer",
                            "NTA-style interface (familiar = less anxiety)",
                            "Negative marking (-1 for wrong answers)",
                            "Chapter-wise accuracy breakdown after test",
                            "AI weak-area detection post-analysis",
                            "Compare performance with other aspirants",
                            "Full solution review with explanations",
                            "344+ NTA tests (29+ full-length mocks + 315+ part tests)",
                            "Free access to initial tests — no signup barrier",
                        ].map((f, i) => (
                            <div key={i} className="flex items-center gap-3 bg-white rounded-[12px] px-4 py-3 border border-gray-100">
                                <CheckCircle className="w-4 h-4 text-[#2563EB] flex-shrink-0" />
                                <span className="text-gray-700 text-sm font-medium">{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-16 bg-white">
                <div className="max-w-3xl mx-auto px-5">
                    <h2 className="text-3xl font-black text-[#0f172a] text-center mb-10">Frequently Asked Questions</h2>
                    <div className="space-y-4">
                        {faqs.map((f, i) => (
                            <div key={i} className="border border-gray-200 rounded-[8px] p-6">
                                <h3 className="font-bold text-[#0f172a] mb-2">{f.q}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{f.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-14 bg-[#0f172a] text-center">
                <div className="max-w-2xl mx-auto px-5">
                    <h2 className="text-3xl font-black text-white mb-4">Ready to Test Yourself?</h2>
                    <p className="text-gray-400 mb-8">Take your first free NEET mock test today and see exactly where you stand.</p>
                    <a href="https://neetforge.in/app" target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#2563EB] text-white font-bold px-8 py-4 rounded-[8px] hover:bg-blue-700 transition-colors text-base">
                        <Zap className="w-5 h-5" /> Take Free Mock Test
                    </a>
                </div>
            </section>
        </LandingLayout>
    );
}