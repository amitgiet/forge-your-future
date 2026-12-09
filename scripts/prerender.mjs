import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execFileSync } from "child_process";

import { DIAGRAMS } from "../src/marketing/content/diagrams.js";
import { getAllContentPages, buildPageSchema } from "../src/marketing/content/site.js";
import { PUBLISHED } from "../src/marketing/content/articles.js";
import { buildPageData } from "../src/marketing/content/pageData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "../dist");
const publicSitemapPath = path.resolve(__dirname, "../public/sitemap.xml");

const homeFaqs = [
  { question: "Is NEETFORGE updated for the NEET UG 2027 syllabus?", answer: "Yes. All 38,000+ PCB questions, 344+ NTA-pattern tests, and NCERT-mapped flashcards are aligned with the latest 50-unit NMC/NTA NEET UG syllabus baseline." },
  { question: "How can I practice PYQs on NEETFORGE?", answer: "Open the Learn Hub, pick Physics, Chemistry, or Biology (with Botany/Zoology sub-filters), and tap the PYQs tab to practice NCERT line-mapped Previous Year Questions from 1988–2025." },
  { question: "How does Bilingual EN / HI mode work?", answer: "You can switch between English and Hindi (Devanagari) with a single tap inside Formula Cards and Flashcards without losing your deck progress." },
  { question: "What is NeuronZ 7-level spaced repetition?", answer: "NeuronZ automatically schedules questions and flashcards you miss or mark Hard across 7 memory levels so you revise them right before forgetting." },
  { question: "Is NEETFORGE free?", answer: "Yes, during early access. Every Pro feature (the full 38K+ Q-Bank, all 344+ NTA tests, NeuronZ revision, EN/HI formulas and flashcards, Toppers' Essentials and AI analysis) is free until 31 March 2027. After that, Pro is ₹199/month." },
  { question: "Can I use NEETFORGE on Android, iOS, and Web?", answer: "Yes. Your streak, accuracy stats, and NeuronZ revision queue stay synced across Android, iOS, and mobile/desktop web browsers." },
];

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://neetforge.in/#organization",
      "name": "NEETFORGE",
      "url": "https://neetforge.in/",
      "logo": {
        "@type": "ImageObject",
        "url": "https://neetforge.in/apple-touch-icon.png",
        "width": 180,
        "height": 180,
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "support@neetforge.in",
        "contactType": "customer support",
      },
      "sameAs": [
        "https://twitter.com/neetforge",
        "https://youtube.com/@neetforge",
        "https://t.me/neetforge",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://neetforge.in/#website",
      "name": "NEETFORGE",
      "url": "https://neetforge.in/",
      "inLanguage": ["en", "hi"],
      "publisher": { "@id": "https://neetforge.in/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://neetforge.in/#app",
      "name": "NEETFORGE",
      "url": "https://neetforge.in/",
      "image": "https://neetforge.in/og-image.png",
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Web, Android, iOS",
      "inLanguage": ["en", "hi"],
      "description": "AI-powered NEET 2027 preparation platform featuring 38,000+ NCERT Q-Bank, 344+ NTA-style mock tests, bilingual EN/HI flashcards, Toppers' Essentials, and NeuronZ spaced repetition.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "INR",
      },
    },
  ],
};

const faqs = [
  {
    question: "What is NEETFORGE?",
    answer: "NEETFORGE is an AI-powered NEET preparation platform that combines daily practice, mock test analysis, revision tracking, and targeted weak-area improvement in one place.",
  },
  {
    question: "How does NEETFORGE help improve NEET scores?",
    answer: "It closes the loop between practice, analysis, revision, and reattempts. Instead of only solving questions, students can identify weak chapters, revise at the right time, and train with structured NEET-style practice.",
  },
  {
    question: "Does NEETFORGE support NEET mock tests and daily practice?",
    answer: "Yes. The platform is designed around NEET-style practice, daily DPP sessions, mock tests, analytics, revision tools, and AI-guided follow-up based on performance.",
  },
  {
    question: "Is NEETFORGE useful for weak chapters and revision?",
    answer: "Yes. NEETFORGE is built to surface weak areas, organize revision, and help students repeatedly revisit topics until they become retention-friendly and exam ready.",
  },
  {
    question: "Who should use NEETFORGE?",
    answer: "It is useful for NEET aspirants who want a more structured preparation system, including droppers, class 11 students, class 12 students, and learners who want better feedback after practice.",
  },
  {
    question: "Is NEETFORGE free to use?",
    answer: "Yes. NEETFORGE has a free tier that gives you access to daily practice questions, formula cards, and basic analytics. Premium features like full mock test analysis, personalized revision plans, and AI insights are available with a Pro plan.",
  },
  {
    question: "Does NEETFORGE cover NEET Biology, Chemistry, and Physics?",
    answer: "Yes. NEETFORGE covers all three NEET subjects — Biology (Botany + Zoology), Chemistry (Physical, Organic, Inorganic), and Physics — with chapter-wise questions, PYQs, formula cards, and revision tools for each subject.",
  },
  {
    question: "How can I practice PYQ (Previous Year Questions) on NEETFORGE?",
    answer: "NEETFORGE includes a dedicated PYQ practice mode that lets you filter questions by subject, chapter, year, and exam type (NEET/AIPMT). You can attempt them in timed or untimed mode and see AI-generated explanations after each question.",
  },
  {
    question: "What is the AI analysis feature on NEETFORGE?",
    answer: "NEETFORGE's AI analysis reviews your mock test performance and pinpoints which chapters and question types are hurting your score. It generates a prioritized list of weak areas and recommends specific revision tasks — saving you hours of manual review.",
  },
  {
    question: "How does the revision system work?",
    answer: "NEETFORGE uses a spaced-repetition system. After you attempt questions, it tracks which concepts you struggled with and schedules them for automatic revision at the optimal time — so you never forget a topic close to the exam.",
  },
  {
    question: "Can I use NEETFORGE on Android?",
    answer: "Yes. NEETFORGE is available as an Android app. You can also access the full platform on any browser via the web app at neetforge.in/app, with no installation needed.",
  },
  {
    question: "How is NEETFORGE different from other NEET apps?",
    answer: "Most NEET apps focus only on content delivery. NEETFORGE focuses on performance improvement — it tells you what to fix, when to revise it, and tracks your accuracy over time so that every study session is targeted and efficient.",
  },
];

const calculatorFaqs = [
  { question: "How is the NEET UG score calculated?", answer: "Each correct answer gives +4 marks, each incorrect answer deducts 1 mark, and unattempted questions carry no marks. The maximum score is 720 for 180 compulsory questions." },
  { question: "What is the negative marking in NEET?", answer: "NEET UG has negative marking of -1 for every wrong answer, so a wrong answer costs you 5 marks compared with a correct one." },
  { question: "How many questions are there in NEET?", answer: "You answer 180 compulsory questions in 180 minutes (3 hours): 45 in Physics, 45 in Chemistry, and 90 in Biology (Botany + Zoology). There is no Section B optional choice from NEET 2025 onward." },
  { question: "Does this calculator predict my rank?", answer: "No. It only calculates your marks and accuracy. Rank depends on the difficulty of the paper and the number of candidates, so check the official NTA result and MCC/state counselling data for ranks and cutoffs." },
];

const routes = [
  {
    path: "/",
    title: "NEETFORGE — NEET 2027 Mock Tests, 38K+ Q-Bank & NCERT Flashcards",
    description: "Crack NEET 2027 with 38,000+ NCERT Q-Bank, 344+ NTA mock tests, bilingual EN/HI flashcards, daily DPP & NeuronZ spaced repetition. Free to start.",
    canonical: "https://neetforge.in/",
    h1: "NEETFORGE — Convert Effort Into Marks for NEET 2027",
    content: "Prepare for NEET UG 2027 with 38,000+ NCERT Q-Bank, 344+ NTA-pattern mock tests, bilingual EN/HI flashcards, Toppers' Essentials, and NeuronZ 7-level spaced repetition.",
    schema: homeSchema,
    faqs: homeFaqs,
  },
  {
    path: "/neet-daily-practice",
    title: "NEET Daily Practice Problems (DPP) 2027 — 38K+ NCERT Q-Bank | NEETFORGE",
    description: "Master NEET 2027 with daily practice problems (DPP). Solve 38,000+ NCERT questions across Physics, Chemistry & Biology with bilingual EN/HI explanations.",
    canonical: "https://neetforge.in/neet-daily-practice",
    h1: "NEET Daily Practice Problems (DPP) 2027 — 38K+ Question Consistency Engine",
    content: "Daily consistency is the #1 predictor of NEET 2027 success. Practice chapter-wise NCERT-aligned questions daily with bilingual EN/HI step-by-step explanations and accuracy tracking.",
  },
  {
    path: "/neet-mock-tests",
    title: "NEET Mock Tests 2027: 344+ NTA Pattern Tests (29+ Full-Length + Part Tests) | NEETFORGE",
    description: "Attempt 344+ NTA pattern NEET 2027 tests (29+ full-length 720-mark Astra mocks plus 315+ chapter and part tests) with 180 compulsory Qs and 180-minute timer.",
    canonical: "https://neetforge.in/neet-mock-tests",
    h1: "NEET Mock Tests 2027: 344+ NTA Pattern Full-Length & Part Tests",
    content: "Experience real NEET 2027 exam pressure before exam day. Practice across 344+ NTA-pattern tests — 29+ full-length 720-mark mocks plus 315+ chapter and part tests — simulating the compulsory 180-question, 180-minute exam.",
  },
  {
    path: "/neet-ai-analysis",
    title: "NEET AI Analysis: Pinpoint Weak Chapters & Negative Marking | NEETFORGE",
    description: "AI-driven test analysis for NEET 2027. Analyze test attempts across 38K+ Q-Bank to uncover hidden syllabus blindspots, guess-pattern penalties, and time traps.",
    canonical: "https://neetforge.in/neet-ai-analysis",
    h1: "NEET AI Analysis: Pinpoint Weak Chapters & Negative Marking Trends",
    content: "Transform raw test attempts into clear score improvement plans for NEET 2027. Pinpoint exactly which sub-topics leak marks and get personalized recovery quizzes.",
  },
  {
    path: "/neet-formula-cards",
    title: "NEET Formula Cards: Physics, Chemistry & Biology Rapid Revision | NEETFORGE",
    description: "Review all essential NEET 2027 formulas, constants, and reactions with bilingual EN/HI digital flashcards designed for rapid recall and spaced repetition.",
    canonical: "https://neetforge.in/neet-formula-cards",
    h1: "NEET Formula Cards: Physics, Chemistry & Biology Rapid Revision",
    content: "High-yield digital formula flashcards covering Mechanics, Electrodynamics, Organic Named Reactions, Physical Chemistry formulas, and Biology diagrams for NEET 2027.",
  },
  {
    path: "/neet-marks-calculator",
    title: "NEET Marks Calculator 2027: Score Calculator with Negative Marking | NEETFORGE",
    description: "Free NEET UG marks calculator. Enter correct and wrong answers for Physics, Chemistry and Biology to get your score out of 720 with +4 / -1 negative marking and accuracy.",
    canonical: "https://neetforge.in/neet-marks-calculator",
    h1: "NEET Marks Calculator 2027",
    content: "Enter how many questions you got right and wrong in each subject. We apply the NEET UG scheme (+4 for correct, -1 for wrong, 0 for unattempted) and show your score out of 720.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "NEET Marks Calculator",
      "url": "https://neetforge.in/neet-marks-calculator",
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Web",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
    },
    faqs: calculatorFaqs,
  },
  {
    path: "/neet-revision",
    title: "NEET Revision System (NeuronZ): Spaced Repetition for 650+ Score in NEET 2027 | NEETFORGE",
    description: "Beat the Ebbinghaus forgetting curve for NEET 2027. NeuronZ 7-level spaced repetition algorithm automatically schedules reviews at optimal intervals for permanent retention.",
    canonical: "https://neetforge.in/neet-revision",
    h1: "NEET Revision System (NeuronZ): Spaced Repetition for 650+ Score in NEET 2027",
    content: "Spaced repetition engineered specifically for medical aspirants. Never forget complex organic pathways or genetics formulas again.",
  },
  {
    path: "/about",
    title: "About NEETFORGE — Our Mission, Pedagogy & SME Review Process | NEETFORGE",
    description: "Learn about NEETFORGE's mission and 4-stage Subject-Matter Expert (SME) editorial review desk verifying Physics, Chemistry, Biology, and bilingual content.",
    canonical: "https://neetforge.in/about",
    h1: "About NEETFORGE — Built by People Who Understand What NEET Prep Actually Needs",
    content: "Every NEETFORGE guide, formula card, and Q-Bank item passes through a 4-stage Subject-Matter Expert verification process (NMC scope, NCERT check, numerical audit, SME sign-off).",
  },
  {
    path: "/contact",
    title: "Contact NEETFORGE: Academic Counseling & Student Support | NEETFORGE",
    description: "Get in touch with NEETFORGE academic counseling, technical support, and campus coordinators. We are here to support your medical entrance journey.",
    canonical: "https://neetforge.in/contact",
    h1: "Contact NEETFORGE Academic Support & Counseling",
    content: "Have questions about subscriptions, test series, or campus programs? Connect with our dedicated academic support team.",
  },
  {
    path: "/careers",
    title: "Careers at NEETFORGE: Join Our Mission to Empower Aspirants | NEETFORGE",
    description: "Join the team modernizing medical entrance coaching in India. View open faculty, engineering, content development, and community lead roles.",
    canonical: "https://neetforge.in/careers",
    h1: "Careers at NEETFORGE: Help Millions of NEET Aspirants Succeed",
    content: "We are hiring passionate educators, curriculum designers, and software engineers to build India's premier NEET learning platform.",
  },
  {
    path: "/campus",
    title: "NEETFORGE Offline Campuses & Intensive Coaching Centers | NEETFORGE",
    description: "Discover NEETFORGE physical classroom centers and intensive residential coaching campuses across Kerala featuring top faculty and dedicated mentorship.",
    canonical: "https://neetforge.in/campus",
    h1: "NEETFORGE Physical Campus Locations & Intensive Coaching Centers",
    content: "Experience offline classroom coaching and residential batches at our modern campuses in Malappuram, Kozhikode, and Thrissur.",
  },
  {
    path: "/faq",
    title: "NEETFORGE FAQ — All Your NEET Prep & Subscription Questions Answered | NEETFORGE",
    description: "Frequently asked questions regarding NEETFORGE daily practice problems, NTA mock tests, AI score analysis, pro subscriptions, and platform access.",
    canonical: "https://neetforge.in/faq",
    h1: "Frequently Asked Questions on NEETFORGE & NEET 2027 Preparation",
    content: "Find quick answers to common questions about test series patterns, free tier access, subscription cancellation, and mobile app availability.",
    faqs,
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | NEETFORGE",
    description: "NEETFORGE privacy policy detailing student data protection, encrypted telemetry, cookie usage, and adherence to Indian digital personal data privacy regulations.",
    canonical: "https://neetforge.in/privacy-policy",
    h1: "Privacy Policy",
    content: "Your privacy and data security are our top priority. Learn how NEETFORGE collects, uses, and protects student performance telemetry.",
  },
  {
    path: "/delete-account",
    title: "Delete Account & Data | NEETFORGE",
    description: "Instructions to permanently delete your NEETFORGE account and associated personal data via the app or support request.",
    canonical: "https://neetforge.in/delete-account",
    h1: "Delete Your NEETFORGE Account",
    content: "Delete your NEETFORGE account instantly from Profile > Delete Account in the app or by emailing support@neetforge.in from your registered email address.",
  },
  {
    path: "/terms",
    title: "Terms of Service | NEETFORGE",
    description: "Terms and conditions governing the use of NEETFORGE web and mobile applications, subscription billing, fair practice policies, and intellectual property rights.",
    canonical: "https://neetforge.in/terms",
    h1: "Terms of Service",
    content: "Terms of service and student honor code governing participation in NEETFORGE mock tests and digital learning tools.",
  },
];

const SITE_URL = "https://neetforge.in";

const WEBSITE_REF = { "@id": `${SITE_URL}/#website` };

// Gives every marketing route without bespoke schema a WebPage + BreadcrumbList node (FAQPage stays omitted, see site.js).
const withBaseSchema = (route) => {
  const url = route.canonical;
  const hasGraph = route.schema && route.schema["@graph"];
  const graph = hasGraph
    ? [...route.schema["@graph"]]
    : route.schema
      ? [(({ "@context": _ctx, ...node }) => node)(route.schema)]
      : [];
  const types = new Set(graph.map((n) => n["@type"]));

  if (!types.size || (!types.has("WebPage") && !types.has("WebApplication") && !types.has("SoftwareApplication") && !types.has("Article"))) {
    graph.push({ "@type": "WebPage", "@id": `${url}#webpage`, url, name: route.title, description: route.description, inLanguage: "en", isPartOf: WEBSITE_REF });
  }
  if (!types.has("BreadcrumbList") && route.path !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "NEETFORGE", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: route.h1, item: url },
      ],
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
};

const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (t) => esc(t).replace(/"/g, "&quot;");

const inlineHtml = (t) =>
  esc(t)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

const renderTableHtml = (rows) => {
  if (!rows || rows.length < 2) return "";
  return `<table><thead><tr>${rows[0].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows
    .slice(1)
    .map((r) => `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;
};

const blocksHtml = (blocks) =>
  (blocks || [])
    .map((b) => {
      if (b.type === "h2") return `<h2>${esc(b.text)}</h2>`;
      if (b.type === "h3") return `<h3>${esc(b.text)}</h3>`;
      if (b.type === "ul") return `<ul>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join("")}</ul>`;
      if (b.type === "tip") return `<blockquote>${inlineHtml(b.text)}</blockquote>`;
      if (b.type === "table") return renderTableHtml(b.rows);
      return `<p>${inlineHtml(b.text)}</p>`;
    })
    .join("\n");

const renderLeafHtml = (page) => {
  const leaf = page.leaf;
  if (!leaf) return "";
  const parts = [];

  parts.push(`<section><h2>Direct Answer</h2><p>${esc(leaf.directAnswer)}</p></section>`);

  if (leaf.locator) {
    parts.push(
      `<section><h2>NMC 2027 Syllabus Locator</h2><ul>` +
        `<li><strong>Unit:</strong> ${esc(leaf.locator.nmcUnit)}</li>` +
        `<li><strong>NCERT:</strong> ${esc(leaf.locator.ncertRef)}</li>` +
        `<li><strong>PYQ Trend:</strong> ${esc(leaf.locator.pyqFrequency)}</li>` +
        `<li><strong>Excluded (Do Not Study):</strong> ${esc(leaf.locator.excludedSubtopics)}</li>` +
        `</ul></section>`
    );
  }

  if (leaf.diagramId && DIAGRAMS[leaf.diagramId]) {
    const diag = DIAGRAMS[leaf.diagramId];
    parts.push(`<figure><figcaption>${esc(diag.title)} — ${esc(diag.caption)}</figcaption>${diag.svg}</figure>`);
  }

  if (leaf.formulaTable?.length > 1) {
    parts.push(`<section><h2>Formulas &amp; Validity Conditions</h2>${renderTableHtml(leaf.formulaTable)}</section>`);
  }

  if (leaf.steps?.length) {
    parts.push(
      `<section><h2>${esc(leaf.mechanismTitle || "Mechanism & Steps")}</h2><ol>${leaf.steps
        .map((s) => {
          const obj = typeof s === "string" ? { title: s, detail: "" } : s;
          return `<li><strong>${esc(obj.title)}</strong>${obj.detail ? ` — ${esc(obj.detail)}` : ""}</li>`;
        })
        .join("")}</ol></section>`
    );
  }

  if (leaf.extraSections?.length) {
    leaf.extraSections.forEach((sec) => {
      const heading = sec.heading || sec.title;
      const paragraphs = sec.paragraphs || (sec.text ? [sec.text] : []);
      const bullets = sec.bullets || sec.items || [];
      let secHtml = `<section>${heading ? `<h2>${esc(heading)}</h2>` : ""}`;
      secHtml += paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
      if (bullets.length) secHtml += `<ul>${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
      if (sec.table?.length > 1) secHtml += renderTableHtml(sec.table);
      secHtml += "</section>";
      parts.push(secHtml);
    });
  }

  if (leaf.comparisonMatrix?.length > 1) {
    parts.push(
      `<section><h2>${esc(leaf.comparisonTitle || "Comparison Matrix")}</h2>${renderTableHtml(leaf.comparisonMatrix)}</section>`
    );
  }

  if (leaf.ncertTraps?.length) {
    parts.push(
      `<section><h2>NCERT Traps &amp; Negative-Mark Killers</h2><ul>${leaf.ncertTraps
        .map((t) => {
          const obj = typeof t === "string" ? { trap: t, fix: "" } : t;
          return `<li><strong>${esc(obj.trap)}</strong>${obj.fix ? ` -> ${esc(obj.fix)}` : ""}</li>`;
        })
        .join("")}</ul></section>`
    );
  }

  if (leaf.workedQuestions?.length) {
    parts.push(
      `<section><h2>Worked NEET Practice Questions</h2>${leaf.workedQuestions
        .map((q, idx) => {
          const stem = q.stem || q.question || q.q || "";
          const correct = q.options?.[q.correctIndex] || "";
          return (
            `<article><h3>Q${idx + 1} (${esc(q.format)})</h3>` +
            `<p>${esc(stem)}</p>` +
            `<ul>${(q.options || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` +
            `<p><strong>Answer:</strong> ${esc(correct)} — ${esc(q.rationale)}</p></article>`
          );
        })
        .join("")}</section>`
    );
  }

  if (leaf.flashcards?.length) {
    parts.push(
      `<section><h2>Active-Recall Flashcards</h2><dl>${leaf.flashcards
        .map((fc) => `<dt>${esc(fc.q)}</dt><dd>${esc(fc.a)}</dd>`)
        .join("")}</dl></section>`
    );
  }

  if (leaf.bilingualTerms?.length) {
    const rows = String(leaf.bilingualTerms[0]?.[0] || "").toLowerCase().includes("english")
      ? leaf.bilingualTerms
      : [["English Term", "Hindi Meaning", "Exam Cue"], ...leaf.bilingualTerms];
    parts.push(`<section><h2>Bilingual EN / HI Key Terms</h2>${renderTableHtml(rows)}</section>`);
  }

  if (page.parentChapters?.length) {
    parts.push(
      `<nav><h2>Related Chapter Pillars</h2><ul>${page.parentChapters
        .map((c) => `<li><a href="${c.path}">${esc(c.name)}</a></li>`)
        .join("")}</ul></nav>`
    );
  }

  return parts.join("\n");
};

const chaptersPath = path.resolve(__dirname, "../src/marketing/content/chapters.json");
const chapterData = fs.existsSync(chaptersPath) ? JSON.parse(fs.readFileSync(chaptersPath, "utf-8")) : [];
const contentPages = getAllContentPages(chapterData);

// Per-page JSON that ContentPage fetches at runtime (see src/marketing/content/pageData.js).
const contentDataDir = path.join(distDir, "__content");
fs.rmSync(contentDataDir, { recursive: true, force: true });
for (const page of contentPages) {
  const file = path.join(contentDataDir, `${page.path}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(buildPageData(page)), "utf-8");
}
console.log(`Wrote ${contentPages.length} content data files to dist/__content.`);

for (const page of contentPages) {
  let bodyHtml = page.kind === "leaf" ? renderLeafHtml(page) : blocksHtml(page.blocks);
  if (page.hasTopicChecker && page.checkerItems?.length) {
    const checkerRows = [["Topic", "Subject", "Unit", "NEET 2027 Status"], ...page.checkerItems.map((i) => [i.topic, i.subject, i.unit, i.status])];
    bodyHtml += `\n<section><h2>NEET 2027 Complete Topic Status Reference</h2>${renderTableHtml(checkerRows)}</section>`;
  }
  if (page.diagramIds?.length) {
    bodyHtml += page.diagramIds
      .map((id) => (DIAGRAMS[id] ? `<figure><figcaption>${esc(DIAGRAMS[id].title)}</figcaption>${DIAGRAMS[id].svg}</figure>` : ""))
      .join("\n");
  }
  if (page.faqs?.length) {
    bodyHtml += `\n<section><h2>Frequently asked questions</h2><dl>${page.faqs.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd>`).join("")}</dl></section>`;
  }

  routes.push({
    path: page.path,
    title: page.title,
    description: page.description,
    canonical: `https://neetforge.in${page.path}`,
    h1: page.h1,
    content: "",
    schema: buildPageSchema(page),
    bodyHtml,
    lang: page.lang || "en",
    kind: page.kind,
    alternates: page.alternates || [],
    faqs: page.faqs || [],
    modified: page.modified,
  });
}

for (const route of routes) {
  if (!route.kind) route.schema = withBaseSchema(route);
}

const homeRoute = routes.find((r) => r.path === "/");
homeRoute.bodyHtml = `<nav aria-label="Explore NEET preparation resources"><h2>NEET 2027 Preparation Resources</h2><ul>
<li><a href="/guide/neet-deleted-and-added-syllabus">NEET 2027 Deleted &amp; Added Syllabus Checker</a></li>
<li><a href="/guide/neet-nmc-syllabus-topics-not-in-ncert">NMC Syllabus Topics Not in New NCERT</a></li>
<li><a href="/neet-physics">NEET Physics Chapters &amp; Clarity Notes</a></li>
<li><a href="/neet-chemistry">NEET Chemistry Chapters &amp; Clarity Notes</a></li>
<li><a href="/neet-biology">NEET Biology Chapters &amp; Clarity Notes</a></li>
<li><a href="/hi">Hindi Medium NEET 2027 Preparation Hub (/hi)</a></li>
<li><a href="/blog">NEET Preparation Blog &amp; Guides</a></li>
<li><a href="/neet-marks-calculator">NEET Marks Calculator (Out of 720)</a></li></ul></nav>`;

const templatePath = path.join(distDir, "index.html");
if (!fs.existsSync(templatePath)) {
  console.error("dist/index.html not found! Run vite build first.");
  process.exit(1);
}

const template = fs.readFileSync(templatePath, "utf-8");

for (const route of routes) {
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(route.title)}</title>`);
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?\/?>/i, `<link rel="canonical" href="${escAttr(route.canonical)}" />`);
  html = html.replace(/<meta\s+name="description"[\s\S]*?\/?>/i, `<meta name="description" content="${escAttr(route.description)}" />`);
  html = html.replace(/<meta\s+property="og:description"[\s\S]*?\/?>/i, `<meta property="og:description" content="${escAttr(route.description)}" />`);
  html = html.replace(/<meta\s+name="twitter:description"[\s\S]*?\/?>/i, `<meta name="twitter:description" content="${escAttr(route.description)}" />`);
  html = html.replace(/<meta\s+property="og:title"[\s\S]*?\/?>/i, `<meta property="og:title" content="${escAttr(route.title)}" />`);
  html = html.replace(/<meta\s+name="twitter:title"[\s\S]*?\/?>/i, `<meta name="twitter:title" content="${escAttr(route.title)}" />`);
  html = html.replace(/<meta\s+property="og:url"[\s\S]*?\/?>/i, `<meta property="og:url" content="${escAttr(route.canonical)}" />`);

  if (route.lang === "hi") {
    html = html.replace(/<html[^>]*lang="[^"]*"/i, '<html lang="hi"');
  }

  if (route.kind) {
    // Start fetching the page data alongside the JS bundle; must match ContentPage's fetch URL and mode.
    html = html.replace(
      "</head>",
      `  <link rel="preload" href="/__content${escAttr(route.path)}.json" as="fetch" type="application/json" crossorigin="anonymous" />\n</head>`
    );
  }

  if (route.alternates?.length) {
    const hreflangs = route.alternates
      .map((a) => `  <link rel="alternate" hreflang="${escAttr(a.hrefLang)}" href="${escAttr(a.href)}" />`)
      .join("\n");
    html = html.replace("</head>", `${hreflangs}\n</head>`);
  }

  if (route.schema) {
    const schemaBlock = `<script type="application/ld+json" id="route-schema-jsonld">${JSON.stringify(route.schema)}</script>`;
    if (html.includes('id="route-schema-jsonld"')) {
      html = html.replace(/<script type="application\/ld\+json" id="route-schema-jsonld">[\s\S]*?<\/script>/i, schemaBlock);
    } else {
      html = html.replace("</head>", `  ${schemaBlock}\n</head>`);
    }
  }

  let semanticDom = `
    <header class="sr-only"><h1>${esc(route.h1)}</h1></header>
    <main class="sr-only">
      ${route.content ? `<p>${esc(route.content)}</p>` : ""}
  `;
  if (route.faqs && route.faqs.length && !route.bodyHtml?.includes("Frequently asked questions")) {
    semanticDom += `    <section>
      <h2>Frequently Asked Questions</h2>
      <dl>
        ${route.faqs.map((f) => `<dt>${esc(f.question || f.q)}</dt><dd>${esc(f.answer || f.a)}</dd>`).join("\n        ")}
      </dl>
    </section>
  `;
  }
  if (route.bodyHtml) semanticDom += `    ${route.bodyHtml}\n`;
  semanticDom += `  </main>`;

  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, "");
  html = html.replace('<div id="root"></div>', `<div id="root">${semanticDom}</div>`);

  if (route.path === "/") {
    fs.writeFileSync(path.join(distDir, "index.html"), html, "utf-8");
  } else {
    const cleanRel = route.path.replace(/^\//, "");
    const routeDir = path.join(distDir, cleanRel);
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, "index.html"), html, "utf-8");
    fs.mkdirSync(path.dirname(path.join(distDir, `${cleanRel}.html`)), { recursive: true });
    fs.writeFileSync(path.join(distDir, `${cleanRel}.html`), html, "utf-8");
  }
}

console.log(`Pre-rendered ${routes.length} canonical marketing, guide, hub, chapter, and clarity routes.`);

// ---- 404 page: real 404 status on Vercel (dist/404.html), never indexable ----
const notFoundHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, follow" />
  <meta name="theme-color" content="#1E3A8A" />
  <title>Page not found | NEETFORGE</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>
    body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#F8FAFC;color:#0F172A;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:16px}
    main{max-width:480px;text-align:center}
    h1{font-size:3rem;margin:0 0 8px}
    p{color:#475569;margin:0 0 20px}
    ul{list-style:none;padding:0;margin:24px 0 0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
    a.btn{display:inline-block;background:#1E3A8A;color:#fff;text-decoration:none;padding:10px 24px;border-radius:12px;font-weight:600}
    li a{color:#1E3A8A;font-size:.9rem}
  </style>
</head>
<body>
  <main>
    <h1>404</h1>
    <p>This page doesn't exist or has moved. Try one of the NEET 2027 resources below.</p>
    <a class="btn" href="/">Back to NEETFORGE</a>
    <ul>
      <li><a href="/neet-mock-tests">Mock Tests</a></li>
      <li><a href="/neet-physics">Physics</a></li>
      <li><a href="/neet-chemistry">Chemistry</a></li>
      <li><a href="/neet-biology">Biology</a></li>
      <li><a href="/blog">Blog</a></li>
      <li><a href="/hi">हिंदी</a></li>
    </ul>
  </main>
</body>
</html>
`;
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf-8");

// ---- Sitemap: honest lastmod, hreflang alternates, no legal/utility pages ----
const gitDate = (relPath) => {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", relPath], {
      cwd: path.resolve(__dirname, ".."),
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
};
// Static marketing routes have no per-page date; use the last commit touching the marketing sources.
const staticLastmod = gitDate("src/marketing/pages") || gitDate("src/marketing") || PUBLISHED;

const skip = new Set(["/careers", "/campus", "/privacy-policy", "/terms", "/delete-account"]);
const sitemapRoutes = routes.filter((r) => !skip.has(r.path));
const urls = sitemapRoutes
  .map((r) => {
    const loc = `${SITE_URL}${r.path === "/" ? "/" : r.path}`;
    const lastmod = r.kind ? r.modified || staticLastmod : staticLastmod;
    const alts = (r.alternates || [])
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hrefLang}" href="${a.href}"/>`)
      .join("\n");
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>${alts ? `\n${alts}` : ""}\n  </url>`;
  })
  .join("\n");
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;

fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf-8");
fs.writeFileSync(publicSitemapPath, sitemapXml, "utf-8");
console.log(`Sitemap written to dist/sitemap.xml and public/sitemap.xml with ${sitemapRoutes.length} URLs.`);

// ---- llms.txt: curated map for AI crawlers (replaces the old SPA-HTML fallback) ----
const byPath = (p) => routes.find((r) => r.path === p);
const link = (p, label) => `- [${label || byPath(p)?.h1 || p}](${SITE_URL}${p}): ${(byPath(p)?.description || "").replace(/\s+/g, " ")}`;
const coreLinks = [
  "/neet-mock-tests",
  "/neet-daily-practice",
  "/neet-formula-cards",
  "/neet-revision",
  "/neet-ai-analysis",
  "/neet-marks-calculator",
].filter(byPath);
const hubLinks = ["/neet-physics", "/neet-chemistry", "/neet-biology", "/blog", "/hi"].filter(byPath);
const guideLinks = routes.filter((r) => r.path.startsWith("/guide/")).slice(0, 12);

const llmsTxt = `# NEETFORGE

> NEETFORGE is an AI-powered NEET UG 2027 preparation platform: 38,000+ NCERT-aligned Q-Bank questions, 344+ NTA-pattern mock tests, bilingual English/Hindi formula cards and flashcards, NeuronZ 7-level spaced repetition, and AI weak-area analysis. All Pro features are free during early access until 31 March 2027; after that Pro is Rs 199/month.

Content is reviewed by subject desks (Physics, Chemistry, Biology) against the NMC/NTA NEET UG 2027 syllabus and NCERT. Chapter pages list syllabus inclusions/exclusions, PYQ trends, worked questions and flashcards. The student app at ${SITE_URL}/app/ is private and not for indexing.

## Core pages
${coreLinks.map((p) => link(p)).join("\n")}

## Subject hubs and guides
${hubLinks.map((p) => link(p)).join("\n")}
${guideLinks.map((r) => `- [${r.h1}](${SITE_URL}${r.path}): ${r.description}`).join("\n")}

## Optional
- [Sitemap](${SITE_URL}/sitemap.xml)
- [About and editorial process](${SITE_URL}/about)
- [FAQ](${SITE_URL}/faq)
`;
fs.writeFileSync(path.join(distDir, "llms.txt"), llmsTxt, "utf-8");
fs.writeFileSync(path.resolve(__dirname, "../public/llms.txt"), llmsTxt, "utf-8");
console.log("llms.txt and 404.html written.");
