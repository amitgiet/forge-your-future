// "Is <topic> in the NEET 2027 syllabus?" answers for the Deleted & Added Syllabus guide.
// Questions mirror real Search Console queries; answers are derived from NMC_2027_CHECKER_ITEMS and the
// chapter scope notes in syllabusData.js, so updating that data updates these answers.
import { NMC_2027_CHECKER_ITEMS } from "./syllabusData.js";

const findItem = (match) => {
  const item = NMC_2027_CHECKER_ITEMS.find((i) => i.topic.includes(match));
  if (!item) throw new Error(`syllabusFaqs: no checker item matches "${match}"`);
  return item;
};

const answerFromItem = (item) => {
  if (item.status === "Deleted") return `No. It is not in the NEET 2027 syllabus (${item.ncertStatus}). ${item.actionNote}`;
  return `Yes. It is in the NMC NEET UG 2027 syllabus (${item.unit}). NCERT status: ${item.ncertStatus}. ${item.actionNote}`;
};

const fromItem = (q, match) => ({ q, a: answerFromItem(findItem(match)) });

export const SYLLABUS_LOOKUP_FAQS = [
  // Physics
  fromItem("Are logic gates in the NEET 2027 syllabus?", "Logic Gates"),
  fromItem("Is the transistor in the NEET 2027 syllabus?", "Transistors"),
  fromItem("Is the Carnot engine (heat engine, refrigerator) in the NEET 2027 syllabus?", "Heat Engines"),
  fromItem("Is the potentiometer in the NEET 2027 syllabus?", "Potentiometer"),
  fromItem("Is radioactivity in the NEET 2027 syllabus?", "Radioactivity"),
  fromItem("Is the Doppler effect deleted for NEET 2027?", "Doppler"),
  fromItem("Is Archimedes' principle in the NEET 2027 syllabus?", "Archimedes"),
  fromItem("Are Brewster's law and Malus's law deleted for NEET 2027?", "Brewster"),
  fromItem("Is the metre bridge in the NEET 2027 syllabus?", "Metre Bridge"),
  {
    q: "Is the Wheatstone bridge deleted for NEET 2027?",
    a: "No. The Wheatstone bridge stays in NMC Unit 12 (Current Electricity) together with Kirchhoff's laws and the Metre Bridge. Only the potentiometer and the carbon resistor colour code are excluded.",
  },
  {
    q: "Is single-slit diffraction deleted for NEET 2027?",
    a: "No. NMC Unit 16 (Wave Optics) covers Huygens' principle, YDSE, single-slit diffraction and polarisation (Brewster's law, Malus's law). Resolving power is the part that is excluded.",
  },
  {
    q: "Is Poisson's ratio in the NEET 2027 syllabus?",
    a: "No. Poisson's ratio is excluded from NMC Unit 7. Study Hooke's law, Young's modulus, bulk modulus and modulus of rigidity instead.",
  },
  {
    q: "Is Reynolds number in the NEET 2027 syllabus?",
    a: "No. Reynolds number is excluded. Pascal's law, Archimedes' principle, viscosity, Stokes' law, terminal velocity, Bernoulli's theorem, surface energy and capillary rise remain in NMC Unit 7.",
  },
  {
    q: "Is Newton's law of cooling deleted for NEET 2027?",
    a: "Yes, it is excluded, along with the Stefan-Boltzmann law, Wien's displacement law and the blackbody spectrum. Thermal expansion, specific heat, calorimetry, latent heat and the basic modes of heat transfer remain.",
  },
  {
    q: "Is the cyclotron in the NEET 2027 syllabus?",
    a: "No. The cyclotron and toroid are excluded. Biot-Savart law, Ampere's law, Lorentz force, torque on a current loop and the moving coil galvanometer remain in NMC Unit 13.",
  },
  // Chemistry
  fromItem("Is salt analysis in the NEET 2027 syllabus?", "Salt Analysis"),
  fromItem("Is titration in the NEET 2027 syllabus?", "Titrations"),
  fromItem("Is p-block removed from NEET 2027?", "p-Block General Trends"),
  fromItem("Are individual p-block compounds and manufacturing processes in NEET 2027?", "p-Block Individual Compounds"),
  // Biology
  fromItem("Are frog and cockroach in the NEET 2027 syllabus?", "Cockroach"),
  fromItem("Is earthworm in the NEET 2027 syllabus?", "Earthworm"),
  fromItem("Are taxonomical aids in the NEET 2027 syllabus?", "Taxonomic Aids"),
  fromItem("Are the human eye and ear in the NEET 2027 syllabus?", "Human Eye"),
  fromItem("Are dengue and chikungunya in the NEET 2027 syllabus?", "Dengue"),
];
