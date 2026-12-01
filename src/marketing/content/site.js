// Builds every content page (blog, guides, subject hubs, chapter pages) as plain data.
// Used by the React pages and by scripts/prerender.mjs, so the HTML that crawlers fetch matches what users see.
import { articles, parseBody, articlePath, SITE, PUBLISHED } from "./articles.js";

export const SUBJECTS = {
  physics: { label: "Physics", path: "/neet-physics", blurb: "mechanics, heat, waves, electricity, magnetism, optics and modern physics" },
  chemistry: { label: "Chemistry", path: "/neet-chemistry", blurb: "physical, organic and inorganic chemistry" },
  biology: { label: "Biology", path: "/neet-biology", blurb: "Botany and Zoology: diversity, cell biology, physiology, genetics, evolution, ecology and biotechnology" },
};

const SUBJECT_TIPS = {
  physics: [
    "Read the NCERT chapter for the idea, then derive the key formulas yourself so you can rebuild them under pressure.",
    "Solve numericals in three levels: direct formula, multi-step and tricky. Write units at every step and estimate the answer's size first.",
    "Keep a one-page formula and unit sheet per chapter and review it with spaced repetition.",
  ],
  chemistry: [
    "Split the chapter into what must be memorised (facts, reactions, exceptions) and what must be practised (calculations, mechanisms).",
    "Revise reactions and periodic trends as short flashcards; practise numericals with a timer.",
    "After every test, note which sub-topic cost you marks and revisit it within three days.",
  ],
  biology: [
    "Read the NCERT chapter twice: once for flow, once to mark facts, exceptions, numbers and diagrams.",
    "Redraw diagrams from memory and turn tables into short comparison lists.",
    "Solve questions the same day and map each wrong answer to a specific NCERT line.",
  ],
};

export const chapterPath = (ch) => `${SUBJECTS[ch.subject].path}/${ch.slug}`;
const fmt = (n) => Number(n).toLocaleString("en-IN");
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

export const buildChapterPage = (ch, all) => {
  const subj = SUBJECTS[ch.subject];
  const d = ch.difficulty || { easy: 0, medium: 0, hard: 0 };
  const classText = ch.classLevel ? `Class ${ch.classLevel}` : "NCERT";
  const lines = [];

  lines.push(
    `${ch.name} is a ${classText} NEET ${subj.label} chapter. NEETFORGE has ${fmt(ch.questions)} practice MCQs for it, from easy concept checks to harder application questions, so you can move from learning the chapter to testing it without switching resources.`
  );

  if (ch.concepts.length) {
    lines.push("## What to cover in this chapter");
    lines.push(`These are the concept areas the NEETFORGE question bank groups for ${ch.name}. Use them as a checklist while you read NCERT:`);
    ch.concepts.forEach((c) => lines.push(`- ${c}`));
  }

  lines.push("## Practice size and difficulty");
  lines.push(
    `The ${fmt(ch.questions)} MCQs for this chapter split into ${fmt(d.easy)} easy (${pct(d.easy, ch.questions)}%), ${fmt(d.medium)} medium (${pct(d.medium, ch.questions)}%) and ${fmt(d.hard)} hard (${pct(d.hard, ch.questions)}%).` +
      (pct(d.easy, ch.questions) >= 60
        ? " Most of the bank is easy, which is ideal for building fluency first; once your accuracy is steady, move on to previous-year and mock questions for the harder end."
        : " The bank has a healthy share of harder questions, so expect to revisit this chapter more than once.")
  );

  if (ch.pyq && ch.pyq.total >= 3) {
    const yrs = ch.pyq.years;
    const recent = yrs.slice(0, 8).map((y) => `${y.year} (${y.count})`).join(", ");
    lines.push("## Previous-year question trend");
    lines.push(
      `NEETFORGE has ${ch.pyq.total} previous-year questions from this chapter that are tagged with their exam year, spanning ${yrs[yrs.length - 1].year} to ${yrs[0].year}. Most recent years (question count in brackets): ${recent}.`
    );
    lines.push("> These counts are the questions tagged with a year in our bank, not a complete paper-by-paper record. Use them as a guide to how often the chapter is asked.");
  }

  lines.push(`## How to prepare ${ch.name}`);
  SUBJECT_TIPS[ch.subject].forEach((t) => lines.push(`- ${t}`));
  lines.push(`See the guides on [spaced repetition](/blog/spaced-repetition-for-neet-revision) and [how to use PYQs](/blog/how-to-use-neet-pyqs-chapterwise) for a revision routine.`);

  const siblings = all.filter((c) => c.subject === ch.subject && c.slug !== ch.slug);
  const sameClass = siblings.filter((c) => c.classLevel === ch.classLevel);
  const idx = all.filter((c) => c.subject === ch.subject).findIndex((c) => c.slug === ch.slug);
  const related = [...sameClass.slice(Math.max(0, idx - 2), idx + 3), ...sameClass].filter((c, i, a) => a.findIndex((x) => x.slug === c.slug) === i).slice(0, 5);
  if (related.length) {
    lines.push(`## Related ${subj.label} chapters`);
    related.forEach((c) => lines.push(`- [${c.name}](${chapterPath(c)}) (${fmt(c.questions)} MCQs)`));
  }
  lines.push(`Back to all [NEET ${subj.label} chapters](${subj.path}). Estimate your mock score with the [NEET marks calculator](/neet-marks-calculator).`);

  return {
    path: chapterPath(ch),
    kind: "chapter",
    title: `NEET ${subj.label} ${ch.name}: Concepts, Practice Questions & PYQ Trend | NEETFORGE`,
    description: `NEET ${subj.label} ${ch.name} (${classText}): concept checklist, ${fmt(ch.questions)} practice MCQs with difficulty split and previous-year trend, plus how to prepare.`,
    h1: `NEET ${subj.label}: ${ch.name}`,
    blocks: parseBody(lines),
    faqs: [
      { q: `How many practice questions are there for ${ch.name} on NEETFORGE?`, a: `NEETFORGE has ${fmt(ch.questions)} practice MCQs for ${ch.name}: ${fmt(d.easy)} easy, ${fmt(d.medium)} medium and ${fmt(d.hard)} hard.` },
      { q: `Is ${ch.name} important for NEET?`, a: `${ch.name} is part of the NCERT-based NEET ${subj.label} syllabus. ${ch.pyq && ch.pyq.total >= 3 ? `NEETFORGE has ${ch.pyq.total} year-tagged previous-year questions from it, so it has been asked repeatedly.` : "Practise it with chapter-wise questions and check the latest syllabus from the official NTA source."}` },
      { q: `How should I study ${ch.name} for NEET?`, a: SUBJECT_TIPS[ch.subject][0] + " " + SUBJECT_TIPS[ch.subject][2] },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: `NEET ${subj.label}`, path: subj.path },
      { name: ch.name, path: chapterPath(ch) },
    ],
    modified: PUBLISHED,
  };
};

export const buildHubPage = (subject, all) => {
  const subj = SUBJECTS[subject];
  const list = all.filter((c) => c.subject === subject);
  const total = list.reduce((s, c) => s + c.questions, 0);
  const lines = [];
  lines.push(
    `NEET ${subj.label} covers ${subj.blurb}. Below are ${list.length} chapter study pages with their concept checklist, difficulty split and previous-year trend. NEETFORGE has ${fmt(total)} practice MCQs across these chapters.`
  );
  for (const cls of [11, 12]) {
    const group = list.filter((c) => c.classLevel === cls);
    if (!group.length) continue;
    lines.push(`## Class ${cls} ${subj.label} chapters`);
    group.forEach((c) => lines.push(`- [${c.name}](${chapterPath(c)}): ${fmt(c.questions)} MCQs`));
  }
  lines.push("## How to use these pages");
  SUBJECT_TIPS[subject].forEach((t) => lines.push(`- ${t}`));
  lines.push("Read the [NEET exam pattern guide](/guide/neet-exam-pattern-marking-scheme) to see how this subject maps to the 720 marks, or build a timetable with the [90-day plan](/guide/neet-90-day-study-plan).");

  return {
    path: subj.path,
    kind: "hub",
    title: `NEET ${subj.label} Chapters: Chapter-wise Concepts & Practice Questions | NEETFORGE`,
    description: `Chapter-wise NEET ${subj.label} study pages: concept checklists, ${fmt(total)} practice MCQs, difficulty split and previous-year trends for ${list.length} chapters.`,
    h1: `NEET ${subj.label} Chapter-wise Study Guide`,
    blocks: parseBody(lines),
    faqs: [
      { q: `How many chapters are there in NEET ${subj.label}?`, a: `NEETFORGE organises NEET ${subj.label} into ${list.length} chapter study pages based on the NCERT Class 11 and 12 syllabus.` },
      { q: `Where can I practise chapter-wise NEET ${subj.label} questions?`, a: `Open any chapter page here for its concept list and practice size, then practise the chapter in the NEETFORGE Q-Bank.` },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: `NEET ${subj.label}`, path: subj.path },
    ],
    modified: PUBLISHED,
  };
};

export const buildBlogIndexPage = () => {
  const lines = [
    "Practical, evergreen guidance for NEET UG preparation: exam pattern, study plans, revision, mock-test analysis and subject strategy. Pick a topic below.",
    "## Guides",
  ];
  articles.filter((a) => a.type === "guide").forEach((a) => lines.push(`- [${a.title}](${articlePath(a)})`));
  lines.push("## Blog");
  articles.filter((a) => a.type === "blog" && a.lang !== "hi").forEach((a) => lines.push(`- [${a.title}](${articlePath(a)})`));
  lines.push("## हिंदी में");
  articles.filter((a) => a.lang === "hi").forEach((a) => lines.push(`- [${a.title}](${articlePath(a)})`));
  lines.push("## Subject chapter pages");
  Object.values(SUBJECTS).forEach((s) => lines.push(`- [NEET ${s.label} chapters](${s.path})`));
  lines.push("- [Free NEET marks calculator](/neet-marks-calculator)");
  return {
    path: "/blog",
    kind: "index",
    title: "NEET Preparation Blog & Guides: Strategy, Study Plans, Revision | NEETFORGE",
    description: "NEET UG preparation guides and articles: exam pattern, negative marking strategy, study plans, mock analysis, spaced repetition and subject-wise tips.",
    h1: "NEET Preparation Blog & Guides",
    blocks: parseBody(lines),
    faqs: [],
    breadcrumbs: [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }],
    modified: PUBLISHED,
  };
};

export const buildArticlePage = (a) => ({
  path: articlePath(a),
  kind: "article",
  lang: a.lang || "en",
  title: `${a.title} | NEETFORGE`,
  description: a.description,
  h1: a.title,
  category: a.category,
  readMins: a.readMins,
  blocks: parseBody(a.body),
  faqs: a.faqs || [],
  breadcrumbs: [
    { name: "Home", path: "/" },
    { name: a.type === "guide" ? "Guides" : "Blog", path: "/blog" },
    { name: a.title, path: articlePath(a) },
  ],
  published: PUBLISHED,
  modified: PUBLISHED,
});

export const getAllContentPages = (chapters) => {
  const pages = [buildBlogIndexPage(), ...articles.map(buildArticlePage)];
  Object.keys(SUBJECTS).forEach((s) => pages.push(buildHubPage(s, chapters)));
  chapters.forEach((c) => pages.push(buildChapterPage(c, chapters)));
  return pages;
};

// Schema.org JSON-LD for a content page.
export const buildPageSchema = (page) => {
  const url = `${SITE}${page.path}`;
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: page.breadcrumbs.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, item: `${SITE}${b.path === "/" ? "" : b.path}` })),
    },
  ];
  if (page.kind === "article") {
    graph.push({
      "@type": "Article",
      headline: page.h1,
      description: page.description,
      inLanguage: page.lang,
      datePublished: page.published,
      dateModified: page.modified,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "NEETFORGE", url: SITE },
      publisher: { "@type": "Organization", name: "NEETFORGE", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/apple-touch-icon.png` } },
      image: `${SITE}/og-image.png`,
    });
  } else {
    graph.push({ "@type": "WebPage", name: page.h1, description: page.description, url, dateModified: page.modified });
  }
  if (page.faqs && page.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
};
