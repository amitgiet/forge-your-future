import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { getAllContentPages, buildPageSchema } from "../src/marketing/content/site.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "../dist");

const homeFaqs = [
  { question: "Is NEETFORGE updated for the NEET UG 2027 syllabus?", answer: "Yes. All 38,000+ PCB questions, 344+ NTA-pattern tests, and NCERT-mapped flashcards are aligned with the latest NMC/NTA NEET UG 2027 syllabus." },
  { question: "How can I practice PYQs on NEETFORGE?", answer: "Open the Learn Hub, pick Physics, Chemistry, or Biology (with Botany/Zoology sub-filters), and tap the PYQs tab to practice NCERT line-mapped Previous Year Questions from 1988–2025." },
  { question: "How does Bilingual EN / HI mode work?", answer: "You can switch between English and Hindi (Devanagari) with a single tap inside Formula Cards and Flashcards without losing your deck progress." },
  { question: "What is NeuronZ 7-level spaced repetition?", answer: "NeuronZ automatically schedules questions and flashcards you miss or mark Hard across 7 memory levels so you revise them right before forgetting." },
  { question: "What is included in the ₹99/month Pro plan?", answer: "Pro unlocks the unlimited 38K+ PCB Q-Bank, all 344+ NTA tests + Custom Test Generator, NeuronZ 7-level spaced repetition, EN/HI formulas & flashcards, Toppers' Essentials, and AI weak-area analytics." },
  { question: "Can I use NEETFORGE on Android, iOS, and Web?", answer: "Yes. Your streak, accuracy stats, and NeuronZ revision queue stay synced across Android, iOS, and mobile/desktop web browsers." }
];

const buildFaqSchema = (items) => ({
  "@type": "FAQPage",
  "mainEntity": items.map((f) => ({
    "@type": "Question",
    "name": f.question,
    "acceptedAnswer": { "@type": "Answer", "text": f.answer }
  }))
});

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
        "height": 180
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "support@neetforge.in",
        "contactType": "customer support"
      },
      "sameAs": [
        "https://twitter.com/neetforge",
        "https://youtube.com/@neetforge",
        "https://t.me/neetforge"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://neetforge.in/#website",
      "name": "NEETFORGE",
      "url": "https://neetforge.in/",
      "inLanguage": ["en", "hi"],
      "publisher": {
        "@id": "https://neetforge.in/#organization"
      }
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
        "priceCurrency": "INR"
      }
    },
    buildFaqSchema(homeFaqs)
  ]
};

const faqs = [
  {
    question: "What is NEETFORGE?",
    answer: "NEETFORGE is an AI-powered NEET preparation platform that combines daily practice, mock test analysis, revision tracking, and targeted weak-area improvement in one place."
  },
  {
    question: "How does NEETFORGE help improve NEET scores?",
    answer: "It closes the loop between practice, analysis, revision, and reattempts. Instead of only solving questions, students can identify weak chapters, revise at the right time, and train with structured NEET-style practice."
  },
  {
    question: "Does NEETFORGE support NEET mock tests and daily practice?",
    answer: "Yes. The platform is designed around NEET-style practice, daily DPP sessions, mock tests, analytics, revision tools, and AI-guided follow-up based on performance."
  },
  {
    question: "Is NEETFORGE useful for weak chapters and revision?",
    answer: "Yes. NEETFORGE is built to surface weak areas, organize revision, and help students repeatedly revisit topics until they become retention-friendly and exam ready."
  },
  {
    question: "Who should use NEETFORGE?",
    answer: "It is useful for NEET aspirants who want a more structured preparation system, including droppers, class 11 students, class 12 students, and learners who want better feedback after practice."
  },
  {
    question: "Is NEETFORGE free to use?",
    answer: "Yes. NEETFORGE has a free tier that gives you access to daily practice questions, formula cards, and basic analytics. Premium features like full mock test analysis, personalized revision plans, and AI insights are available with a Pro plan."
  },
  {
    question: "Does NEETFORGE cover NEET Biology, Chemistry, and Physics?",
    answer: "Yes. NEETFORGE covers all three NEET subjects — Biology (Botany + Zoology), Chemistry (Physical, Organic, Inorganic), and Physics — with chapter-wise questions, PYQs, formula cards, and revision tools for each subject."
  },
  {
    question: "How can I practice PYQ (Previous Year Questions) on NEETFORGE?",
    answer: "NEETFORGE includes a dedicated PYQ practice mode that lets you filter questions by subject, chapter, year, and exam type (NEET/AIPMT). You can attempt them in timed or untimed mode and see AI-generated explanations after each question."
  },
  {
    question: "What is the AI analysis feature on NEETFORGE?",
    answer: "NEETFORGE's AI analysis reviews your mock test performance and pinpoints which chapters and question types are hurting your score. It generates a prioritized list of weak areas and recommends specific revision tasks — saving you hours of manual review."
  },
  {
    question: "How does the revision system work?",
    answer: "NEETFORGE uses a spaced-repetition system. After you attempt questions, it tracks which concepts you struggled with and schedules them for automatic revision at the optimal time — so you never forget a topic close to the exam."
  },
  {
    question: "Can I use NEETFORGE on Android?",
    answer: "Yes. NEETFORGE is available as an Android app. You can also access the full platform on any browser via the web app at neetforge.in/app, with no installation needed."
  },
  {
    question: "How is NEETFORGE different from other NEET apps?",
    answer: "Most NEET apps focus only on content delivery. NEETFORGE focuses on performance improvement — it tells you what to fix, when to revise it, and tracks your accuracy over time so that every study session is targeted and efficient."
  }
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map((faq) => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer
    }
  }))
};

const calculatorFaqs = [
  { question: "How is the NEET UG score calculated?", answer: "Each correct answer gives +4 marks, each incorrect answer deducts 1 mark, and unattempted questions carry no marks. The maximum score is 720 for 180 attempted questions." },
  { question: "What is the negative marking in NEET?", answer: "NEET UG has negative marking of -1 for every wrong answer, so a wrong answer costs you 5 marks compared with a correct one." },
  { question: "How many questions can I attempt in NEET?", answer: "You can attempt 180 questions: 45 in Physics, 45 in Chemistry and 90 in Biology (Botany + Zoology). Each subject also has optional questions in Section B." },
  { question: "Does this calculator predict my rank?", answer: "No. It only calculates your marks and accuracy. Rank depends on the difficulty of the paper and the number of candidates, so check the official NTA result and MCC/state counselling data for ranks and cutoffs." }
];

const routes = [
  {
    path: "/",
    title: "NEETFORGE — NEET 2027 Mock Tests, 38K+ Q-Bank & NCERT Flashcards",
    description: "Crack NEET 2027 with 38,000+ NCERT Q-Bank, 344+ NTA mock tests, bilingual EN/HI flashcards, daily DPP & NeuronZ spaced repetition. Free to start.",
    canonical: "https://neetforge.in/",
    h1: "NEETFORGE — Convert Effort Into Marks for NEET 2027",
    content: "Prepare for NEET UG 2027 with 38,000+ NCERT Q-Bank, 344+ NTA-pattern mock tests, bilingual EN/HI flashcards, Toppers' Essentials, and NeuronZ 7-level spaced repetition.",
    schema: homeSchema
  },
  {
    path: "/neet-daily-practice",
    title: "NEET Daily Practice Problems (DPP) 2027 — 38K+ NCERT Q-Bank | NEETFORGE",
    description: "Master NEET 2027 with daily practice problems (DPP). Solve 38,000+ NCERT questions across Physics, Chemistry & Biology with bilingual EN/HI explanations.",
    canonical: "https://neetforge.in/neet-daily-practice",
    h1: "NEET Daily Practice Problems (DPP) 2027 — 38K+ Question Consistency Engine",
    content: "Daily consistency is the #1 predictor of NEET 2027 success. Practice chapter-wise NCERT-aligned questions daily with bilingual EN/HI step-by-step explanations and accuracy tracking."
  },
  {
    path: "/neet-mock-tests",
    title: "NEET Mock Tests 2027: 344+ NTA Pattern 720-Mark Full Syllabus Series | NEETFORGE",
    description: "Attempt 344+ authentic NTA pattern NEET 2027 mock tests with 720-mark scoring, negative marking calculation, bilingual EN/HI questions, and All-India benchmarking.",
    canonical: "https://neetforge.in/neet-mock-tests",
    h1: "NEET Mock Tests 2027: 344+ NTA Pattern 720-Mark Full Syllabus Series",
    content: "Experience real NEET 2027 exam pressure before the big day. Our 344+ full-length 720-mark mock tests simulate NTA exam timing, section gating, and sectional cutoff requirements."
  },
  {
    path: "/neet-ai-analysis",
    title: "NEET AI Analysis: Pinpoint Weak Chapters & Negative Marking | NEETFORGE",
    description: "AI-driven test analysis for NEET 2027. Analyze test attempts across 38K+ Q-Bank to uncover hidden syllabus blindspots, guess-pattern penalties, and time traps.",
    canonical: "https://neetforge.in/neet-ai-analysis",
    h1: "NEET AI Analysis: Pinpoint Weak Chapters & Negative Marking Trends",
    content: "Transform raw test attempts into clear score improvement plans for NEET 2027. Pinpoint exactly which sub-topics leak marks and get personalized recovery quizzes."
  },
  {
    path: "/neet-formula-cards",
    title: "NEET Formula Cards: Physics, Chemistry & Biology Rapid Revision | NEETFORGE",
    description: "Review all essential NEET 2027 formulas, constants, and reactions with bilingual EN/HI digital flashcards designed for rapid recall and spaced repetition.",
    canonical: "https://neetforge.in/neet-formula-cards",
    h1: "NEET Formula Cards: Physics, Chemistry & Biology Rapid Revision",
    content: "High-yield digital formula flashcards covering Mechanics, Electrodynamics, Organic Named Reactions, Physical Chemistry formulas, and Biology diagrams for NEET 2027."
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
      "@graph": [
        {
          "@type": "WebApplication",
          "name": "NEET Marks Calculator",
          "url": "https://neetforge.in/neet-marks-calculator",
          "applicationCategory": "EducationalApplication",
          "operatingSystem": "Web",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" }
        },
        buildFaqSchema(calculatorFaqs)
      ]
    },
    faqs: calculatorFaqs
  },
  {
    path: "/neet-revision",
    title: "NEET Revision System (NeuronZ): Spaced Repetition for 650+ Score in NEET 2027 | NEETFORGE",
    description: "Beat the Ebbinghaus forgetting curve for NEET 2027. NeuronZ 7-level spaced repetition algorithm automatically schedules reviews at optimal intervals for permanent retention.",
    canonical: "https://neetforge.in/neet-revision",
    h1: "NEET Revision System (NeuronZ): Spaced Repetition for 650+ Score in NEET 2027",
    content: "Spaced repetition engineered specifically for medical aspirants. Never forget complex organic pathways or genetics formulas again."
  },
  {
    path: "/about",
    title: "About NEETFORGE — Our Mission, Story & Pedagogy | NEETFORGE",
    description: "Learn about the mission behind NEETFORGE: empowering every medical aspirant in India with personalized, accessible, and high-impact digital preparation tools.",
    canonical: "https://neetforge.in/about",
    h1: "About NEETFORGE — Transforming How India Prepares for NEET",
    content: "Built by educators and engineers to democratize access to elite exam preparation frameworks across tier-1, tier-2, and rural India."
  },
  {
    path: "/contact",
    title: "Contact NEETFORGE: Academic Counseling & Student Support | NEETFORGE",
    description: "Get in touch with NEETFORGE academic counseling, technical support, and campus coordinators. We are here to support your medical entrance journey.",
    canonical: "https://neetforge.in/contact",
    h1: "Contact NEETFORGE Academic Support & Counseling",
    content: "Have questions about subscriptions, test series, or campus programs? Connect with our dedicated academic support team."
  },
  {
    path: "/careers",
    title: "Careers at NEETFORGE: Join Our Mission to Empower Aspirants | NEETFORGE",
    description: "Join the team modernizing medical entrance coaching in India. View open faculty, engineering, content development, and community lead roles.",
    canonical: "https://neetforge.in/careers",
    h1: "Careers at NEETFORGE: Help Millions of NEET Aspirants Succeed",
    content: "We are hiring passionate educators, curriculum designers, and software engineers to build India's premier NEET learning platform."
  },
  {
    path: "/campus",
    title: "NEETFORGE Offline Campuses & Intensive Coaching Centers | NEETFORGE",
    description: "Discover NEETFORGE physical classroom centers and intensive residential coaching campuses across Kerala featuring top faculty and dedicated mentorship.",
    canonical: "https://neetforge.in/campus",
    h1: "NEETFORGE Physical Campus Locations & Intensive Coaching Centers",
    content: "Experience offline classroom coaching and residential batches at our modern campuses in Malappuram, Kozhikode, and Thrissur."
  },
  {
    path: "/faq",
    title: "NEETFORGE FAQ — All Your NEET Prep & Subscription Questions Answered | NEETFORGE",
    description: "Frequently asked questions regarding NEETFORGE daily practice problems, NTA mock tests, AI score analysis, pro subscriptions, and platform access.",
    canonical: "https://neetforge.in/faq",
    h1: "Frequently Asked Questions on NEETFORGE & NEET 2027 Preparation",
    content: "Find quick answers to common questions about test series patterns, free tier access, subscription cancellation, and mobile app availability.",
    schema: faqSchema,
    faqs: faqs
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | NEETFORGE",
    description: "NEETFORGE privacy policy detailing student data protection, encrypted telemetry, cookie usage, and adherence to Indian digital personal data privacy regulations.",
    canonical: "https://neetforge.in/privacy-policy",
    h1: "Privacy Policy",
    content: "Your privacy and data security are our top priority. Learn how NEETFORGE collects, uses, and protects student performance telemetry."
  },
  {
    path: "/terms",
    title: "Terms of Service | NEETFORGE",
    description: "Terms and conditions governing the use of NEETFORGE web and mobile applications, subscription billing, fair practice policies, and intellectual property rights.",
    canonical: "https://neetforge.in/terms",
    h1: "Terms of Service",
    content: "Terms of service and student honor code governing participation in NEETFORGE mock tests and digital learning tools."
  }
];


// ---- content pages (blog, guides, subject hubs, chapter pages) ----
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inlineHtml = (t) =>
  esc(t)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const blocksHtml = (blocks) =>
  blocks
    .map((b) => {
      if (b.type === "h2") return `<h2>${esc(b.text)}</h2>`;
      if (b.type === "h3") return `<h3>${esc(b.text)}</h3>`;
      if (b.type === "ul") return `<ul>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join("")}</ul>`;
      if (b.type === "tip") return `<blockquote>${inlineHtml(b.text)}</blockquote>`;
      if (b.type === "table")
        return `<table><thead><tr>${b.rows[0].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${b.rows
          .slice(1)
          .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`;
      return `<p>${inlineHtml(b.text)}</p>`;
    })
    .join("\n");

const chaptersPath = path.resolve(__dirname, "../src/marketing/content/chapters.json");
const chapterData = fs.existsSync(chaptersPath) ? JSON.parse(fs.readFileSync(chaptersPath, "utf-8")) : [];
const contentPages = getAllContentPages(chapterData);
for (const page of contentPages) {
  routes.push({
    path: page.path,
    title: page.title,
    description: page.description,
    canonical: `https://neetforge.in${page.path}`,
    h1: page.h1,
    content: "",
    schema: buildPageSchema(page),
    bodyHtml:
      blocksHtml(page.blocks) +
      (page.faqs.length
        ? `<section><h2>Frequently asked questions</h2><dl>${page.faqs.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd>`).join("")}</dl></section>`
        : ""),
    lang: page.lang,
    kind: page.kind,
  });
}

// Crawlable links from the home page to the new sections.
const homeRoute = routes.find((r) => r.path === "/");
homeRoute.bodyHtml = `<nav aria-label="Explore NEET preparation resources"><h2>NEET preparation resources</h2><ul>
<li><a href="/neet-physics">NEET Physics chapters</a></li><li><a href="/neet-chemistry">NEET Chemistry chapters</a></li><li><a href="/neet-biology">NEET Biology chapters</a></li>
<li><a href="/blog">NEET preparation blog and guides</a></li><li><a href="/guide/neet-exam-pattern-marking-scheme">NEET exam pattern and marking scheme</a></li>
<li><a href="/neet-marks-calculator">NEET marks calculator</a></li></ul></nav>`;

const templatePath = path.join(distDir, "index.html");
if (!fs.existsSync(templatePath)) {
  console.error("dist/index.html not found! Run vite build first.");
  process.exit(1);
}

const template = fs.readFileSync(templatePath, "utf-8");

for (const route of routes) {
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${route.title}</title>`);
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?\/?>/i, `<link rel="canonical" href="${route.canonical}" />`);
  html = html.replace(/<meta\s+name="description"[\s\S]*?\/?>/i, `<meta name="description" content="${route.description}" />`);
  html = html.replace(/<meta\s+property="og:description"[\s\S]*?\/?>/i, `<meta property="og:description" content="${route.description}" />`);
  html = html.replace(/<meta\s+name="twitter:description"[\s\S]*?\/?>/i, `<meta name="twitter:description" content="${route.description}" />`);
  html = html.replace(/<meta\s+property="og:title"[\s\S]*?\/?>/i, `<meta property="og:title" content="${route.title}" />`);
  html = html.replace(/<meta\s+name="twitter:title"[\s\S]*?\/?>/i, `<meta name="twitter:title" content="${route.title}" />`);
  html = html.replace(/<meta\s+property="og:url"[\s\S]*?\/?>/i, `<meta property="og:url" content="${route.canonical}" />`);

  if (route.lang === "hi") html = html.replace(/<html[^>]*lang="[^"]*"/i, '<html lang="hi"');

  if (route.schema) {
    const schemaBlock = `<script type="application/ld+json" id="route-schema-jsonld">${JSON.stringify(route.schema)}</script>`;
    if (html.includes('id="route-schema-jsonld"')) {
      html = html.replace(/<script type="application\/ld\+json" id="route-schema-jsonld">[\s\S]*?<\/script>/i, schemaBlock);
    } else {
      html = html.replace("</head>", `  ${schemaBlock}\n</head>`);
    }
  }

  let semanticDom = `
    <header class="sr-only"><h1>${route.h1}</h1></header>
    <main class="sr-only">
      <p>${route.content}</p>
  `;
  if (route.faqs && route.faqs.length) {
    semanticDom += `    <section>
      <h2>Frequently Asked Questions</h2>
      <dl>
        ${route.faqs.map((f) => `<dt>${f.question}</dt><dd>${f.answer}</dd>`).join("\n        ")}
      </dl>
    </section>
  `;
  }
  if (route.bodyHtml) semanticDom += `    ${route.bodyHtml}\n`;
  semanticDom += `  </main>`;

  html = html.replace('<div id="root"></div>', `<div id="root">${semanticDom}</div>`);

  let targetFile;
  if (route.path === "/") {
    targetFile = path.join(distDir, "index.html");
  } else {
    const routeDir = path.join(distDir, route.path.replace(/^\//, ""));
    fs.mkdirSync(routeDir, { recursive: true });
    targetFile = path.join(routeDir, "index.html");
  }

  fs.writeFileSync(targetFile, html, "utf-8");
  console.log(`Pre-rendered: ${route.path} -> ${path.relative(distDir, targetFile)}`);
}

console.log("Pre-rendering complete for all canonical marketing routes.");

// Sitemap covering every prerendered route (overrides the static public/sitemap.xml in dist).
const today = new Date().toISOString().slice(0, 10);
const priorityFor = (r) => (r.path === "/" ? "1.0" : r.kind === "chapter" ? "0.6" : r.kind === "hub" || r.kind === "index" ? "0.8" : r.kind === "article" ? "0.7" : "0.8");
const skip = new Set(["/careers", "/campus"]);
const urls = routes
  .filter((r) => !skip.has(r.path))
  .map((r) => `  <url>\n    <loc>https://neetforge.in${r.path === "/" ? "/" : r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.kind === "chapter" ? "monthly" : "weekly"}</changefreq>\n    <priority>${priorityFor(r)}</priority>\n  </url>`)
  .join("\n");
fs.writeFileSync(path.join(distDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, "utf-8");
console.log(`Sitemap written with ${routes.length} URLs.`);
