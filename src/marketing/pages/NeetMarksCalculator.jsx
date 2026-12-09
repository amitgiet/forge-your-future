import React, { useMemo, useState } from "react";
import LandingLayout from "../components/neetforge/LandingLayout";
import { ArrowRight, Calculator } from "lucide-react";
import Seo from "../components/Seo";

// NEET UG scheme: +4 correct, -1 incorrect, 0 unattempted. 720 marks, 180 attempted questions.
// Per subject you can attempt up to 45 (Physics), 45 (Chemistry) and 90 (Botany + Zoology).
const SUBJECTS = [
    { key: "physics", label: "Physics", maxAttempt: 45 },
    { key: "chemistry", label: "Chemistry", maxAttempt: 45 },
    { key: "biology", label: "Biology (Botany + Zoology)", maxAttempt: 90 },
];

export const calculatorFaqs = [
    { q: "How is the NEET UG score calculated?", a: "Each correct answer gives +4 marks, each incorrect answer deducts 1 mark, and unattempted questions carry no marks. The maximum score is 720 for 180 attempted questions." },
    { q: "What is the negative marking in NEET?", a: "NEET UG has negative marking of -1 for every wrong answer, so a wrong answer costs you 5 marks compared with a correct one." },
    { q: "How many questions can I attempt in NEET?", a: "You can attempt 180 questions: 45 in Physics, 45 in Chemistry and 90 in Biology (Botany + Zoology). All 180 questions are compulsory (no optional Section B choices from NEET 2025 onward)." },
    { q: "Does this calculator predict my rank?", a: "No. It only calculates your marks and accuracy. Rank depends on the difficulty of the paper and the number of candidates, so check the official NTA result and MCC/state counselling data for ranks and cutoffs." },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function NeetMarksCalculator() {
    const [inputs, setInputs] = useState({
        physics: { correct: 0, wrong: 0 },
        chemistry: { correct: 0, wrong: 0 },
        biology: { correct: 0, wrong: 0 },
    });

    const setValue = (subject, field, raw, maxAttempt) => {
        const next = clamp(parseInt(raw, 10) || 0, 0, maxAttempt);
        setInputs((prev) => {
            const other = field === "correct" ? prev[subject].wrong : prev[subject].correct;
            const value = Math.min(next, maxAttempt - other);
            return { ...prev, [subject]: { ...prev[subject], [field]: value } };
        });
    };

    const result = useMemo(() => {
        let correct = 0;
        let wrong = 0;
        const rows = SUBJECTS.map((s) => {
            const c = inputs[s.key].correct;
            const w = inputs[s.key].wrong;
            correct += c;
            wrong += w;
            return { ...s, marks: c * 4 - w, attempted: c + w };
        });
        const attempted = correct + wrong;
        return {
            rows,
            marks: correct * 4 - wrong,
            attempted,
            accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
        };
    }, [inputs]);

    return (
        <LandingLayout>
            <Seo
                title="NEET Marks Calculator 2027: Score Calculator with Negative Marking | NEETFORGE"
                description="Free NEET UG marks calculator. Enter correct and wrong answers for Physics, Chemistry and Biology to get your score out of 720 with +4 / -1 negative marking and accuracy."
                canonicalPath="/neet-marks-calculator"
            />

            <section className="pt-28 pb-10 bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDF4]">
                <div className="max-w-3xl mx-auto px-5 text-center">
                    <span className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-600 text-xs font-bold px-4 py-2 rounded-[8px] mb-5 uppercase tracking-wider">
                        <Calculator className="w-4 h-4" /> Free tool
                    </span>
                    <h1 className="text-4xl md:text-5xl font-black text-[#0f172a] leading-tight mb-4">
                        NEET Marks Calculator 2027
                    </h1>
                    <p className="text-gray-500 text-lg leading-relaxed max-w-2xl mx-auto">
                        Enter how many questions you got right and wrong in each subject. We apply the NEET UG scheme
                        (+4 for correct, -1 for wrong, 0 for unattempted) and show your score out of 720.
                    </p>
                </div>
            </section>

            <section className="py-10 bg-white">
                <div className="max-w-3xl mx-auto px-5">
                    <div className="grid gap-4">
                        {SUBJECTS.map((s) => (
                            <div key={s.key} className="border border-gray-100 rounded-[8px] p-5 shadow-sm">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="font-black text-[#0f172a] text-lg">{s.label}</h2>
                                    <span className="text-xs text-gray-400">max {s.maxAttempt} attempted</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    {[["correct", "Correct"], ["wrong", "Wrong"]].map(([field, label]) => (
                                        <label key={field} className="text-sm text-gray-500 font-semibold">
                                            {label}
                                            <input
                                                type="number"
                                                inputMode="numeric"
                                                min={0}
                                                max={s.maxAttempt}
                                                value={inputs[s.key][field]}
                                                onChange={(e) => setValue(s.key, field, e.target.value, s.maxAttempt)}
                                                className="mt-1 w-full rounded-[12px] border border-gray-200 px-3 py-2 text-base text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-blue-300"
                                            />
                                        </label>
                                    ))}
                                </div>
                                <p className="mt-3 text-sm text-gray-500">
                                    Marks: <span className="font-bold text-[#0f172a]">{result.rows.find((r) => r.key === s.key).marks}</span>
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 rounded-[8px] bg-[#0f172a] text-white p-6 text-center">
                        <p className="text-sm text-slate-300">Your NEET score</p>
                        <p className="text-5xl font-black mt-1">{result.marks} <span className="text-2xl text-slate-400">/ 720</span></p>
                        <p className="mt-2 text-sm text-slate-300">
                            {result.attempted} attempted · {result.accuracy}% accuracy
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-gray-400 text-center">
                        This tool calculates marks only. For rank and cutoff, refer to the official NTA result and MCC / state counselling data.
                    </p>
                </div>
            </section>

            <section className="py-12 bg-[#F8FAFC]">
                <div className="max-w-3xl mx-auto px-5">
                    <h2 className="text-2xl font-black text-[#0f172a] mb-5">NEET marking scheme at a glance</h2>
                    <ul className="text-gray-600 space-y-2 mb-10 list-disc pl-5">
                        <li>Correct answer: +4 marks</li>
                        <li>Wrong answer: -1 mark</li>
                        <li>Unattempted: 0 marks</li>
                        <li>Maximum score: 720 (180 questions attempted)</li>
                    </ul>
                    <h2 className="text-2xl font-black text-[#0f172a] mb-5">Frequently asked questions</h2>
                    <div className="space-y-4">
                        {calculatorFaqs.map((f) => (
                            <div key={f.q} className="bg-white rounded-[8px] border border-gray-100 p-5">
                                <h3 className="font-bold text-[#0f172a] mb-1">{f.q}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{f.a}</p>
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-10">
                        <a href="/neet-mock-tests"
                            className="inline-flex items-center gap-2 bg-blue-600 text-white font-bold px-8 py-4 rounded-[8px] hover:bg-blue-700 transition-colors">
                            Practice with NEET mock tests <ArrowRight className="w-5 h-5" />
                        </a>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}
