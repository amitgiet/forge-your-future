// Builds every content page (hubs, guides, blog posts, subject hubs, chapter pillars, clarity leaves, and Hindi pages).
// Plain ESM so both React pages and scripts/prerender.mjs produce identical content and Schema.org JSON-LD.
import { articles, parseBody, articlePath, SITE, PUBLISHED } from "./articles.js";
import { hubPages } from "./hubsAndGuides.js";
import { biologyLeaves } from "./biologyLeaves.js";
import { chemistryLeaves } from "./chemistryLeaves.js";
import { physicsLeaves } from "./physicsLeaves.js";
import { hindiLeaves } from "./hindiLeaves.js";
import {
  AUTHOR_PROFILES,
  getChapterNmcMetadata,
  SUBJECT_PRACTICAL_ADDITIONS,
} from "./syllabusData.js";

export const SUBJECTS = {
  physics: {
    label: "Physics",
    path: "/neet-physics",
    blurb: "mechanics, heat, waves, electrodynamics, optics, modern physics, and Unit 20 experimental skills",
  },
  chemistry: {
    label: "Chemistry",
    path: "/neet-chemistry",
    blurb: "physical, organic, inorganic chemistry, p-Block general trends, and Unit 20 practical chemistry",
  },
  biology: {
    label: "Biology",
    path: "/neet-biology",
    blurb: "Botany and Zoology including the 5 NMC plant families, frog/cockroach scope, genetics, physiology, biotech, and ecology",
  },
};

const DESK_BY_SUBJECT = {
  physics: { author: AUTHOR_PROFILES.physicsDesk, reviewer: AUTHOR_PROFILES.physicsReviewer },
  chemistry: { author: AUTHOR_PROFILES.chemistryDesk, reviewer: AUTHOR_PROFILES.chemistryReviewer },
  biology: { author: AUTHOR_PROFILES.biologyDesk, reviewer: AUTHOR_PROFILES.biologyReviewer },
};

const SUBJECT_TIPS = {
  physics: [
    "Bind every Physics formula to its exact validity condition and convert units (cm to m, μF to F, eV to J) before plugging numbers.",
    "Practise 3 levels daily: direct formula checks, multi-concept numericals, and Unit 20 apparatus/graph error questions.",
  ],
  chemistry: [
    "Separate reaction/colour memorisation (CFT, Salt Analysis, Named Reactions) from sign-sensitive Physical Chemistry numericals.",
    "Never spend time on the 9 deleted Chemistry chapters or individual p-Block manufacturing processes.",
  ],
  biology: [
    "Audit every NCERT line, table, diagram label, and summary box for single-word Statement and Assertion-Reason swaps.",
    "Pair New NCERT chapters with NMC additions missing from rationalised textbooks (5 plant families, cockroach, enzyme classes, dengue).",
  ],
};

export const formatTopicBadge = (tier) => {
  if (!tier) return "";
  const t = String(tier);
  if (t.includes("Tier 1")) return "NMC Syllabus Addition";
  if (t.includes("Tier 2 Top Yield")) return "High-Yield Topic";
  if (t.includes("Tier 2")) return "Core Topic";
  if (t.includes("Tier 3")) return "Quick Revision Sheet";
  if (t.includes("Tier 4")) return "Hindi + English";
  return t;
};

export const chapterPath = (ch) => `${SUBJECTS[ch.subject].path}/${ch.slug}`;
const fmt = (n) => Number(n).toLocaleString("en-IN");
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

const articleAttribution = (article) => {
  if (article.lang === "hi") {
    return { author: AUTHOR_PROFILES.bilingualDesk, reviewer: AUTHOR_PROFILES.biologyReviewer };
  }
  const cat = String(article.category || "").toLowerCase();
  if (cat.includes("physics")) return DESK_BY_SUBJECT.physics;
  if (cat.includes("chemistry")) return DESK_BY_SUBJECT.chemistry;
  return DESK_BY_SUBJECT.biology;
};

export const buildLeafPage = (leaf, chapterMap, enToHiMap) => {
  const isHi = leaf.lang === "hi";
  const subj = SUBJECTS[leaf.subject] || SUBJECTS.physics;
  const parentChapters = (leaf.parentChapterSlugs || [])
    .map((slug) => chapterMap.get(`${leaf.subject}/${slug}`) || chapterMap.get(slug))
    .filter(Boolean);

  const primaryParent = parentChapters[0];
  const breadcrumbs = isHi
    ? [
        { name: "Home", path: "/" },
        { name: "NEET Hindi Medium", path: "/hi" },
        { name: leaf.h1, path: leaf.path },
      ]
    : [
        { name: "Home", path: "/" },
        { name: `NEET ${subj.label}`, path: subj.path },
        ...(primaryParent ? [{ name: primaryParent.name, path: chapterPath(primaryParent) }] : []),
        { name: leaf.h1, path: leaf.path },
      ];

  const companionPath = isHi ? leaf.englishCompanionPath || null : enToHiMap.get(leaf.path) || null;
  const enPath = isHi ? companionPath : leaf.path;
  const hiPath = isHi ? leaf.path : companionPath;
  const alternates =
    enPath && hiPath
      ? [
          { hrefLang: "en", href: `${SITE}${enPath}` },
          { hrefLang: "hi", href: `${SITE}${hiPath}` },
          { hrefLang: "x-default", href: `${SITE}${enPath}` },
        ]
      : [];

  return {
    path: leaf.path,
    kind: "leaf",
    lang: leaf.lang || "en",
    title: leaf.title,
    description: leaf.description,
    h1: leaf.h1,
    category: leaf.category,
    topicBadge: formatTopicBadge(leaf.tier),
    readMins: leaf.readMins,
    leaf,
    author: AUTHOR_PROFILES[leaf.authorKey] || DESK_BY_SUBJECT[leaf.subject]?.author || AUTHOR_PROFILES.biologyDesk,
    reviewer: AUTHOR_PROFILES[leaf.reviewerKey] || DESK_BY_SUBJECT[leaf.subject]?.reviewer || AUTHOR_PROFILES.biologyReviewer,
    parentChapters: parentChapters.map((c) => ({ name: c.name, path: chapterPath(c) })),
    companionPath,
    alternates,
    cta: leaf.cta,
    faqs: leaf.faqs || [],
    breadcrumbs,
    blocks: [],
    published: PUBLISHED,
    modified: leaf.modified || PUBLISHED,
  };
};

export const buildChapterPage = (ch, all, allEnLeaves = []) => {
  const subj = SUBJECTS[ch.subject];
  const d = ch.difficulty || { easy: 0, medium: 0, hard: 0 };
  const classText = ch.classLevel ? `Class ${ch.classLevel}` : "NCERT";
  const nmcMeta = getChapterNmcMetadata(ch.subject, ch.slug);
  const childLeaves = allEnLeaves.filter(
    (l) => l.subject === ch.subject && (l.parentChapterSlugs || []).includes(ch.slug)
  );
  const desk = DESK_BY_SUBJECT[ch.subject] || AUTHOR_PROFILES.biologyDesk;
  const lines = [];

  const weightTag =
    ch.pyq && ch.pyq.total >= 35
      ? "very high-weightage"
      : ch.pyq && ch.pyq.total >= 18
        ? "high-yield"
        : "core";

  lines.push(
    `**${ch.name}** is a ${weightTag} ${classText} NEET ${subj.label} chapter mapped to **${nmcMeta.nmcUnit}**. NEETFORGE organizes **${fmt(ch.questions)} NCERT-aligned MCQs** across concept drills, PYQs, and hard application traps.`
  );

  if (childLeaves.length) {
    lines.push("## High-yield concept & NCERT trap guides");
    lines.push("Revise step-by-step mechanisms, formulas, NCERT traps, worked multi-format MCQs, and active-recall flashcards for this chapter:");
    childLeaves.forEach((leaf) => lines.push(`- [${leaf.h1}](${leaf.path}) — ${formatTopicBadge(leaf.tier)}`));
  }

  if (ch.concepts.length) {
    lines.push("## NCERT & Q-Bank concept checklist");
    lines.push(`Verify every sub-topic below against your NCERT notes and [NEET 2027 Syllabus Checker](/guide/neet-deleted-and-added-syllabus):`);
    ch.concepts.forEach((c) => lines.push(`- ${c}`));
  }

  lines.push("## Practice volume and difficulty balance");
  lines.push(
    `The ${fmt(ch.questions)} practice MCQs split into **${fmt(d.easy)} easy (${pct(d.easy, ch.questions)}%)**, **${fmt(d.medium)} medium (${pct(d.medium, ch.questions)}%)**, and **${fmt(d.hard)} hard (${pct(d.hard, ch.questions)}%)**.` +
      (pct(d.easy, ch.questions) >= 55
        ? " Build speed on the direct conceptual core first, then move immediately to Statement, Assertion-Reason, and multi-concept PYQs."
        : " Expect multi-step and trap-heavy variations; pair practice sets with active spaced recall in NeuronZ.")
  );

  if (ch.pyq && ch.pyq.total >= 3 && ch.pyq.years?.length) {
    lines.push("## Tagged previous-year question trend");
    lines.push(
      `NEETFORGE carries **${ch.pyq.total} year-tagged PYQs** for ${ch.name} (${ch.pyq.years[ch.pyq.years.length - 1].year}–${ch.pyq.years[0].year}). Recent distribution:`
    );
    lines.push("| Exam Year | Tagged PYQs in Q-Bank |");
    ch.pyq.years.slice(0, 8).forEach((y) => lines.push(`| NEET ${y.year} | ${y.count} questions |`));
  }

  lines.push(`## Focused preparation routine for ${ch.name}`);
  SUBJECT_TIPS[ch.subject].forEach((t) => lines.push(`- ${t}`));
  lines.push("Check your mock execution rules in [Assertion-Reason & Statement Workflow](/guide/neet-assertion-reason-and-statement-questions) and [how to use PYQs chapter-wise](/blog/how-to-use-neet-pyqs-chapterwise).");

  const sameClass = all.filter((c) => c.subject === ch.subject && c.slug !== ch.slug && c.classLevel === ch.classLevel);
  const related = sameClass.slice(0, 5);
  if (related.length) {
    lines.push(`## Related Class ${classText.replace("Class ", "")} ${subj.label} chapters`);
    related.forEach((c) => lines.push(`- [${c.name}](${chapterPath(c)}) (${fmt(c.questions)} MCQs)`));
  }
  lines.push(`Browse all [NEET ${subj.label} chapters](${subj.path}) or estimate your mock total with the [NEET marks calculator](/neet-marks-calculator).`);

  const hasExcluded = nmcMeta.excludedSubtopics && nmcMeta.excludedSubtopics !== "None";
  const faqs = [
    {
      q: `Is any part of ${ch.name} deleted or changed in NEET 2027?`,
      a: hasExcluded
        ? `${nmcMeta.scopeNote} Excluded (do not study): ${nmcMeta.excludedSubtopics}.`
        : `${nmcMeta.scopeNote} All core subtopics listed under ${nmcMeta.nmcUnit} remain active for NEET 2027.`,
    },
    {
      q: `How many PYQs and practice questions does NEETFORGE have for ${ch.name}?`,
      a: `NEETFORGE provides ${fmt(ch.questions)} MCQs (${fmt(d.easy)} easy, ${fmt(d.medium)} medium, ${fmt(d.hard)} hard)${ch.pyq?.total ? ` including ${ch.pyq.total} year-tagged previous-year questions` : ""}.`,
    },
    ...(childLeaves.length
      ? [
          {
            q: `Which high-yield subtopics should I revise first inside ${ch.name}?`,
            a: `Focus on our structured clarity guides for this chapter: ${childLeaves.map((l) => l.h1).join("; ")}.`,
          },
        ]
      : [
          {
            q: `What is the best revision method for ${ch.name}?`,
            a: `${SUBJECT_TIPS[ch.subject][0]} Use NeuronZ spaced repetition to revisit missed MCQs before exam day.`,
          },
        ]),
  ];

  return {
    path: chapterPath(ch),
    kind: "chapter",
    lang: "en",
    title: `NEET ${subj.label} ${ch.name}: NMC Scope, PYQs & MCQs | NEETFORGE`,
    description: `${ch.name} (${nmcMeta.nmcUnit}): NMC 2027 inclusions & exclusions, ${fmt(ch.questions)} MCQs, PYQ trend, and linked topic revision guides.`,
    h1: `NEET ${subj.label}: ${ch.name}`,
    category: nmcMeta.nmcUnit,
    chapterMeta: nmcMeta,
    childLeaves: childLeaves.map((l) => ({ path: l.path, h1: l.h1, tier: formatTopicBadge(l.tier) })),
    author: desk.author,
    reviewer: desk.reviewer,
    blocks: parseBody(lines),
    faqs,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: `NEET ${subj.label}`, path: subj.path },
      { name: ch.name, path: chapterPath(ch) },
    ],
    cta: {
      label: `Practise ${ch.name} MCQs`,
      appPath: `/app/qbank/${ch.subject}/${ch.slug}`,
    },
    modified: PUBLISHED,
  };
};

export const buildHubPage = (subject, all, allEnLeaves = []) => {
  const subj = SUBJECTS[subject];
  const list = all.filter((c) => c.subject === subject);
  const subjectLeaves = allEnLeaves.filter((l) => l.subject === subject);
  const practicalAdditions = SUBJECT_PRACTICAL_ADDITIONS[subject] || [];
  const total = list.reduce((s, c) => s + c.questions, 0);
  const desk = DESK_BY_SUBJECT[subject];
  const lines = [];

  lines.push(
    `NEET ${subj.label} covers ${subj.blurb}. Browse all **${list.length} chapter guides (${fmt(total)} MCQs)** alongside **${subjectLeaves.length} focused topic revision guides** aligned to the NMC NEET UG 2027 syllabus.`
  );
  lines.push(
    "> Check [NEET 2027 Deleted & Added Syllabus Checker](/guide/neet-deleted-and-added-syllabus) and [NMC Topics Not in New NCERT](/guide/neet-nmc-syllabus-topics-not-in-ncert) so you cover every NMC addition cleanly."
  );

  if (practicalAdditions.length) {
    lines.push("## NMC Unit 20 practical skills (Missing in New NCERT textbooks)");
    practicalAdditions.forEach((p) => lines.push(`- [${p.title}](${p.path}) — ${p.summary}`));
  }

  if (subjectLeaves.length) {
    lines.push(`## High-yield NEET ${subj.label} topic revision guides (${subjectLeaves.length} guides)`);
    subjectLeaves.forEach((leaf) => lines.push(`- [${leaf.h1}](${leaf.path}) — ${formatTopicBadge(leaf.tier)}`));
  }

  for (const cls of [11, 12]) {
    const group = list.filter((c) => c.classLevel === cls);
    if (!group.length) continue;
    lines.push(`## Class ${cls} ${subj.label} chapters`);
    group.forEach((c) => lines.push(`- [${c.name}](${chapterPath(c)}): ${fmt(c.questions)} MCQs`));
  }

  lines.push("## Cross-subject NEET 2027 hubs");
  lines.push("- [NEET 2027 Hindi Medium Bilingual Notes (/hi)](/hi)");
  lines.push("- [Thermodynamics Sign Convention: Physics vs Chemistry](/guide/thermodynamics-sign-convention-physics-vs-chemistry)");
  lines.push("- [Assertion-Reason & Statement Questions Workflow](/guide/neet-assertion-reason-and-statement-questions)");

  return {
    path: subj.path,
    kind: "hub",
    lang: "en",
    title: `NEET ${subj.label} Chapters & Subtopic Notes (2027 NMC Syllabus) | NEETFORGE`,
    description: `Complete NEET 2027 ${subj.label} study hub: ${list.length} NCERT chapter guides (${fmt(total)} MCQs), ${subjectLeaves.length} topic revision guides, NCERT traps, and Unit 20 guides.`,
    h1: `NEET ${subj.label} Syllabus, Chapters & High-Yield Revision Guides`,
    author: desk.author,
    reviewer: desk.reviewer,
    blocks: parseBody(lines),
    faqs: [
      {
        q: `Are NMC Unit 20 and NCERT-cut topics included in the NEET ${subj.label} hub?`,
        a: `Yes. Every ${subj.label} chapter guide flags excluded NCERT topics while linking directly to our dedicated NMC syllabus additions and ${subjectLeaves.length} topic revision guides.`,
      },
      {
        q: `How many practice MCQs are available across NEET ${subj.label}?`,
        a: `NEETFORGE provides ${fmt(total)} chapter-tagged ${subj.label} practice MCQs inside the Q-Bank alongside 344+ NTA-pattern full-length and part tests.`,
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: `NEET ${subj.label}`, path: subj.path },
    ],
    cta: {
      label: `Open ${subj.label} Q-Bank`,
      appPath: `/app/qbank/${subject}`,
    },
    modified: PUBLISHED,
  };
};

export const buildBlogIndexPage = (allEnLeaves = [], allHiLeaves = []) => {
  const bioLeaves = allEnLeaves.filter((l) => l.subject === "biology");
  const chemLeaves = allEnLeaves.filter((l) => l.subject === "chemistry");
  const phyLeaves = allEnLeaves.filter((l) => l.subject === "physics");

  const lines = [
    `Explore **${hubPages.length} essential NEET 2027 hubs**, **${allEnLeaves.length} topic revision guides**, **${allHiLeaves.length} bilingual Hindi + English pages**, and **${articles.length} strategy guides & articles** verified by the NEETFORGE Editorial & SME Review Desk.`,
    "## NEET 2027 Syllabus & Exam Strategy Hubs",
  ];
  hubPages.forEach((h) => lines.push(`- [${h.h1}](${h.path})`));

  lines.push(`## Biology revision guides & NCERT traps (${bioLeaves.length} pages)`);
  bioLeaves.forEach((l) => lines.push(`- [${l.h1}](${l.path}) — ${formatTopicBadge(l.tier)}`));

  lines.push(`## Chemistry revision guides & Practical Unit 20 (${chemLeaves.length} pages)`);
  chemLeaves.forEach((l) => lines.push(`- [${l.h1}](${l.path}) — ${formatTopicBadge(l.tier)}`));

  lines.push(`## Physics revision guides & Unit 20 Experiments (${phyLeaves.length} pages)`);
  phyLeaves.forEach((l) => lines.push(`- [${l.h1}](${l.path}) — ${formatTopicBadge(l.tier)}`));

  lines.push(`## हिंदी + English द्विभाषी नोट्स (${allHiLeaves.length} pages)`);
  allHiLeaves.forEach((l) => lines.push(`- [${l.h1}](${l.path})`));

  lines.push("## Exam pattern & study plan guides");
  articles.filter((a) => a.type === "guide").forEach((a) => lines.push(`- [${a.title}](${articlePath(a)})`));
  lines.push("## Strategy & subject blog");
  articles.filter((a) => a.type === "blog" && a.lang !== "hi").forEach((a) => lines.push(`- [${a.title}](${articlePath(a)})`));
  lines.push("## हिंदी में रणनीति लेख (Hindi articles)");
  articles.filter((a) => a.lang === "hi").forEach((a) => lines.push(`- [${a.title}](${articlePath(a)})`));
  lines.push("## Subject chapter pillars & tools");
  lines.push("- [NEET Biology 32 Chapter Pillars](/neet-biology)");
  lines.push("- [NEET Chemistry 21 Chapter Pillars](/neet-chemistry)");
  lines.push("- [NEET Physics 27 Chapter Pillars](/neet-physics)");
  lines.push("- [Free NEET marks calculator (+4 / -1 out of 720)](/neet-marks-calculator)");

  return {
    path: "/blog",
    kind: "index",
    lang: "en",
    title: "NEET 2027 Guides, Syllabus Checker & Subtopic Notes | NEETFORGE",
    description: "NEET UG 2027 preparation library: NMC deleted vs added syllabus checker, Unit 20 practicals, 5 plant families, VSEPR, pBR322, bilingual EN/HI notes, and mock strategy.",
    h1: "NEET 2027 Preparation Library, Guides & Clarity Notes",
    blocks: parseBody(lines),
    faqs: [],
    breadcrumbs: [{ name: "Home", path: "/" }, { name: "Blog & Guides", path: "/blog" }],
    modified: PUBLISHED,
  };
};

export const buildArticlePage = (a) => {
  const attr = articleAttribution(a);
  return {
    path: articlePath(a),
    kind: "article",
    lang: a.lang || "en",
    title: `${a.title} | NEETFORGE`,
    description: a.description,
    h1: a.h1 || a.title,
    category: a.category,
    readMins: a.readMins,
    author: attr.author,
    reviewer: attr.reviewer,
    blocks: parseBody(a.body),
    faqs: a.faqs || [],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: a.type === "guide" ? "Guides" : "Blog", path: "/blog" },
      { name: a.title, path: articlePath(a) },
    ],
    published: PUBLISHED,
    modified: PUBLISHED,
  };
};

export const buildHubEntry = (hub) => ({
  ...hub,
  author: hub.authorProfile || AUTHOR_PROFILES.biologyDesk,
  reviewer: hub.reviewerProfile || AUTHOR_PROFILES.biologyReviewer,
  faqs: hub.faqs || [],
  published: PUBLISHED,
  modified: PUBLISHED,
});

export const getAllContentPages = (chapters) => {
  const chapterMap = new Map();
  chapters.forEach((c) => {
    chapterMap.set(`${c.subject}/${c.slug}`, c);
    if (!chapterMap.has(c.slug)) chapterMap.set(c.slug, c);
  });

  const enLeaves = [...biologyLeaves, ...chemistryLeaves, ...physicsLeaves];
  const enToHiMap = new Map();
  hindiLeaves.forEach((h) => {
    if (h.englishCompanionPath) enToHiMap.set(h.englishCompanionPath, h.path);
  });

  const pages = [
    buildBlogIndexPage(enLeaves, hindiLeaves),
    ...hubPages.map(buildHubEntry),
    ...articles.map(buildArticlePage),
  ];

  Object.keys(SUBJECTS).forEach((s) => pages.push(buildHubPage(s, chapters, enLeaves)));
  chapters.forEach((c) => pages.push(buildChapterPage(c, chapters, enLeaves)));
  enLeaves.forEach((l) => pages.push(buildLeafPage(l, chapterMap, enToHiMap)));
  hindiLeaves.forEach((l) => pages.push(buildLeafPage(l, chapterMap, enToHiMap)));

  return pages;
};

// Dec 2026 Schema.org JSON-LD: BreadcrumbList + Article (with Author/Reviewer) + Education Q&A Flashcards on leaves ONLY.
// Deprecated FAQPage, PracticeProblem, Course, and LearningVideo schemas are omitted intentionally.
export const buildPageSchema = (page) => {
  const url = `${SITE}${page.path}`;
  const authorNode = page.author
    ? { "@type": "Organization", name: page.author.name, url: page.author.url }
    : { "@type": "Organization", name: "NEETFORGE Editorial Desk", url: `${SITE}/about#editorial-board` };

  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: page.breadcrumbs.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: `${SITE}${b.path === "/" ? "" : b.path}`,
      })),
    },
  ];

  if (page.kind === "article" || page.kind === "leaf") {
    graph.push({
      "@type": "Article",
      headline: page.h1,
      description: page.description,
      inLanguage: page.lang || "en",
      datePublished: page.published || PUBLISHED,
      dateModified: page.modified || PUBLISHED,
      mainEntityOfPage: url,
      author: authorNode,
      ...(page.reviewer
        ? {
            reviewedBy: {
              "@type": "Organization",
              name: page.reviewer.name,
              url: page.reviewer.url,
            },
          }
        : {}),
      publisher: {
        "@type": "Organization",
        name: "NEETFORGE",
        url: SITE,
        logo: { "@type": "ImageObject", url: `${SITE}/apple-touch-icon.png` },
      },
      image: `${SITE}/og-image.png`,
    });
  } else {
    graph.push({
      "@type": "WebPage",
      name: page.h1,
      description: page.description,
      inLanguage: page.lang || "en",
      url,
      dateModified: page.modified || PUBLISHED,
    });
  }

  if (page.kind === "leaf" && page.leaf?.flashcards?.length) {
    graph.push({
      "@type": "Quiz",
      about: { "@type": "Thing", name: page.h1 },
      educationalAlignment: [
        {
          "@type": "AlignmentObject",
          alignmentType: "educationalSubject",
          targetName: page.leaf.educationalSubject,
        },
        {
          "@type": "AlignmentObject",
          alignmentType: "educationalLevel",
          targetName: page.leaf.educationalLevel || "NEET UG",
        },
      ],
      hasPart: page.leaf.flashcards.map((fc) => ({
        "@type": "Question",
        eduQuestionType: "Flashcard",
        text: fc.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: fc.a,
        },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
};
