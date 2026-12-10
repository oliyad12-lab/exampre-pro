/* ==========================================================================
   ExamPrep Pro — Complete Exam Simulator Engine (Connected to Supabase)
   ========================================================================== */

const STORAGE_KEYS = {
  BANK: "examprep_pro_bank_v1",
  HISTORY: "examprep_pro_history_v1",
  MISTAKES: "examprep_pro_mistakes_v1",
  ACTIVE: "examprep_pro_active_v1",
  PREFS: "examprep_pro_prefs_v1"
};

const SUBJECT_META = {
  Biology:     { icon: "🧬", color: "#16a34a", desc: "Cell biology, genetics, ecology, physiology & evolution" },
  Mathematics: { icon: "📐", color: "#2563eb", desc: "Algebra, calculus, trigonometry, matrices & probability" },
  Physics:     { icon: "⚡", color: "#7c3aed", desc: "Mechanics, electricity, optics, waves & modern physics" },
  Chemistry:   { icon: "🧪", color: "#d97706", desc: "Atomic structure, stoichiometry, equilibrium & organics" }
};

const REFERENCE_DATA = {
  Physics: [
    ["Uniform Acceleration", "v = u + at  |  s = ut + ½at²  |  v² = u² + 2as"],
    ["Newton's Second Law", "F = ma  |  W = mg  (g ≈ 9.8 m/s²)"],
    ["Kinetic & Potential Energy", "KE = ½mv²  |  PE = mgh"],
    ["Ohm's Law & Power", "V = IR  |  P = IV = I²R = V²/R"],
    ["Parallel Resistors", "1/R_eq = 1/R₁ + 1/R₂ + ..."],
    ["Wave Speed", "v = fλ"],
    ["Mirror / Lens Equation", "1/f = 1/u + 1/v"],
    ["Universal Gravitation", "F = G(m₁m₂)/r²"],
    ["First Law of Thermodynamics", "ΔU = Q − W"],
    ["Photoelectric Effect", "KE_max = hf − φ"]
  ],
  Mathematics: [
    ["Quadratic Formula", "x = [−b ± √(b² − 4ac)] / 2a"],
    ["Arithmetic Sequence", "a_n = a₁ + (n − 1)d"],
    ["Slope of a Line", "m = (y₂ − y₁) / (x₂ − x₁)"],
    ["2×2 Determinant", "det = ad − bc"],
    ["Power Rule (Derivative)", "d/dx (xⁿ) = n·xⁿ⁻¹"],
    ["Power Rule (Integral)", "∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C"],
    ["Trig Values (30° / 60°)", "sin(30°) = cos(60°) = ½  |  sin(60°) = √3/2"],
    ["Logarithm Identity", "log_b(bˣ) = x  |  log(ab) = log a + log b"]
  ],
  Chemistry: [
    ["Moles & Molar Mass", "n = m / M  |  N = n · N_A (6.022 × 10²³)"],
    ["pH Formula", "pH = −log₁₀[H⁺]  |  pH + pOH = 14"],
    ["Ideal Gas Law", "PV = nRT  (R = 0.0821 L·atm/mol·K)"],
    ["Boyle's Law (Const. T)", "P₁V₁ = P₂V₂"],
    ["Alkanes / Alkenes / Alkynes", "C_nH_{2n+2}  |  C_nH_{2n}  |  C_nH_{2n−2}"],
    ["Electrochemistry Memory", "AN OX (Anode = Oxidation) | RED CAT (Cathode = Reduction)"]
  ],
  Biology: [
    ["Photosynthesis", "6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂"],
    ["Cellular Respiration", "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP"],
    ["Monohybrid Heterozygote Cross", "Tt × Tt → Phenotypic 3:1 | Genotypic 1:2:1"],
    ["Central Dogma", "DNA → (Transcription) → mRNA → (Translation) → Protein"],
    ["Mitosis Sequence", "PMAT: Prophase → Metaphase → Anaphase → Telophase"]
  ]
};

/* ==================== DEFAULT 48 ENTRANCE QUESTIONS (FALLBACK) ==================== */
const DEFAULT_QUESTIONS = [
  // ---------- BIOLOGY (12) ----------
  {
    id: "bio-1", subject: "Biology", year: 2015, topic: "Cell Biology", difficulty: "Easy",
    question: "Which organelle is primarily responsible for ATP synthesis via oxidative phosphorylation in eukaryotic cells?",
    options: ["Ribosome", "Mitochondrion", "Golgi apparatus", "Lysosome"],
    answer: 1,
    explanation: "Mitochondria carry out aerobic cellular respiration, generating the majority of cellular ATP through the electron transport chain and oxidative phosphorylation on the inner membrane.",
    reference: "Grade 11 Biology, Unit 3, p. 92"
  },
  {
    id: "bio-2", subject: "Biology", year: 2016, topic: "Genetics", difficulty: "Medium",
    question: "In a Mendelian monohybrid cross between two heterozygous tall pea plants (Tt × Tt), what is the expected phenotypic ratio of tall to short offspring?",
    options: ["1 : 1", "2 : 1", "3 : 1", "9 : 3 : 3 : 1"],
    answer: 2,
    explanation: "Crossing Tt × Tt produces genotypes TT, Tt, Tt, and tt (1:2:1). Since T is dominant over t, three offspring are tall and one is short, giving a 3:1 phenotypic ratio.",
    reference: "Grade 12 Biology, Unit 4, p. 142"
  },
  {
    id: "bio-3", subject: "Biology", year: 2017, topic: "Enzymes", difficulty: "Medium",
    question: "How does a competitive inhibitor reduce the rate of an enzyme-catalyzed reaction?",
    options: [
      "By permanently denaturing the enzyme",
      "By binding directly to the active site and blocking the substrate",
      "By binding only to an allosteric site",
      "By lowering the activation energy of the reaction"
    ],
    answer: 1,
    explanation: "Competitive inhibitors resemble the normal substrate and bind reversibly to the enzyme's active site, preventing substrate molecules from binding.",
    reference: "Grade 11 Biology, Unit 2, p. 68"
  },
  {
    id: "bio-4", subject: "Biology", year: 2018, topic: "Photosynthesis", difficulty: "Hard",
    question: "Where do the light-independent reactions (Calvin cycle) of photosynthesis take place?",
    options: ["Thylakoid lumen", "Chloroplast stroma", "Mitochondrial matrix", "Cytoplasm"],
    answer: 1,
    explanation: "Light-dependent reactions occur on the thylakoid membranes, while the Calvin cycle uses ATP and NADPH to fix CO₂ into glucose inside the chloroplast stroma.",
    reference: "Grade 11 Biology, Unit 4, p. 124"
  },
  {
    id: "bio-5", subject: "Biology", year: 2015, topic: "Ecology", difficulty: "Easy",
    question: "Which organisms occupy the first trophic level in a terrestrial food chain?",
    options: ["Primary consumers", "Decomposers", "Autotrophic producers", "Secondary consumers"],
    answer: 2,
    explanation: "Autotrophs (such as green plants and algae) convert solar energy into chemical energy, forming the base (first trophic level) of an ecosystem.",
    reference: "Grade 12 Biology, Unit 1, p. 14"
  },
  {
    id: "bio-6", subject: "Biology", year: 2016, topic: "Human Physiology", difficulty: "Medium",
    question: "Which hormone secreted by the beta cells of the pancreas lowers elevated blood glucose levels?",
    options: ["Glucagon", "Adrenaline", "Insulin", "Thyroxine"],
    answer: 2,
    explanation: "Insulin stimulates cells to take up glucose from the blood and promotes glycogen storage in the liver and muscles, reducing blood glucose levels.",
    reference: "Grade 11 Biology, Unit 5, p. 176"
  },
  {
    id: "bio-7", subject: "Biology", year: 2017, topic: "Microbiology", difficulty: "Easy",
    question: "Bacteria are classified as prokaryotes primarily because they lack:",
    options: ["Ribosomes", "Cell membrane", "Genetic material (DNA)", "A membrane-bound nucleus"],
    answer: 3,
    explanation: "Prokaryotes possess DNA, ribosomes, and a plasma membrane, but their circular DNA lies in a nucleoid region without a nuclear envelope.",
    reference: "Grade 12 Biology, Unit 2, p. 51"
  },
  {
    id: "bio-8", subject: "Biology", year: 2018, topic: "Evolution", difficulty: "Hard",
    question: "The human arm, whale flipper, and bat wing share a similar bone layout despite different functions. These are examples of:",
    options: ["Analogous structures", "Homologous structures", "Vestigial organs", "Convergent traits"],
    answer: 1,
    explanation: "Homologous structures share common anatomical origin from a shared ancestor, even when adapted for different functions through divergent evolution.",
    reference: "Grade 12 Biology, Unit 5, p. 198"
  },
  {
    id: "bio-9", subject: "Biology", year: 2015, topic: "Cell Division", difficulty: "Medium",
    question: "During which stage of mitosis do sister chromatids separate and move toward opposite poles of the cell?",
    options: ["Prophase", "Metaphase", "Anaphase", "Telophase"],
    answer: 2,
    explanation: "In anaphase, centromeres split and spindle fibers shorten, pulling sister chromatids apart to opposite poles.",
    reference: "Grade 11 Biology, Unit 3, p. 105"
  },
  {
    id: "bio-10", subject: "Biology", year: 2016, topic: "Molecular Biology", difficulty: "Hard",
    question: "Which enzyme synthesizes a complementary mRNA strand from a DNA template during transcription?",
    options: ["DNA ligase", "RNA polymerase", "DNA helicase", "Reverse transcriptase"],
    answer: 1,
    explanation: "RNA polymerase binds to the promoter region on DNA and catalyzes the synthesis of mRNA complementary to the template strand.",
    reference: "Grade 12 Biology, Unit 4, p. 158"
  },
  {
    id: "bio-11", subject: "Biology", year: 2017, topic: "Plant Biology", difficulty: "Easy",
    question: "Which vascular tissue transports water and dissolved minerals upward from roots to leaves?",
    options: ["Phloem", "Xylem", "Parenchyma", "Epidermis"],
    answer: 1,
    explanation: "Xylem vessels and tracheids conduct water and mineral ions unidirectionally upward via transpiration pull, whereas phloem transports organic nutrients.",
    reference: "Grade 11 Biology, Unit 4, p. 136"
  },
  {
    id: "bio-12", subject: "Biology", year: 2018, topic: "Immunity", difficulty: "Medium",
    question: "Which immune cells differentiate into plasma cells to secrete specific antibodies?",
    options: ["Red blood cells", "Platelets", "B-lymphocytes", "Neutrophils"],
    answer: 2,
    explanation: "Upon activation by an antigen, B-lymphocytes proliferate and differentiate into plasma cells that produce antibodies for humoral immunity.",
    reference: "Grade 12 Biology, Unit 2, p. 79"
  },

  // ---------- MATHEMATICS (12) ----------
  {
    id: "math-1", subject: "Mathematics", year: 2015, topic: "Algebra", difficulty: "Easy",
    question: "What is the solution to the linear equation 2x − 5 = 11?",
    options: ["x = 3", "x = 6", "x = 8", "x = 16"],
    answer: 2,
    explanation: "Add 5 to both sides: 2x = 16. Divide both sides by 2: x = 8.",
    reference: "Grade 11 Mathematics, Unit 1, p. 12"
  },
  {
    id: "math-2", subject: "Mathematics", year: 2016, topic: "Functions", difficulty: "Medium",
    question: "If f(x) = 3x² − 2x + 1, what is the value of f(−2)?",
    options: ["9", "13", "17", "21"],
    answer: 2,
    explanation: "Substitute x = −2: f(−2) = 3(−2)² − 2(−2) + 1 = 3(4) + 4 + 1 = 12 + 4 + 1 = 17.",
    reference: "Grade 11 Mathematics, Unit 2, p. 45"
  },
  {
    id: "math-3", subject: "Mathematics", year: 2017, topic: "Sequences", difficulty: "Medium",
    question: "Find the 10th term of the arithmetic sequence: 4, 7, 10, 13, ...",
    options: ["28", "31", "34", "37"],
    answer: 1,
    explanation: "Here a₁ = 4 and common difference d = 3. Using a_n = a₁ + (n − 1)d: a₁₀ = 4 + 9(3) = 4 + 27 = 31.",
    reference: "Grade 12 Mathematics, Unit 1, p. 18"
  },
  {
    id: "math-4", subject: "Mathematics", year: 2018, topic: "Logarithms", difficulty: "Medium",
    question: "Evaluate: log₂(32) + log₃(9)",
    options: ["5", "6", "7", "8"],
    answer: 2,
    explanation: "Since 2⁵ = 32, log₂(32) = 5. Since 3² = 9, log₃(9) = 2. Therefore, 5 + 2 = 7.",
    reference: "Grade 11 Mathematics, Unit 3, p. 88"
  },
  {
    id: "math-5", subject: "Mathematics", year: 2015, topic: "Calculus", difficulty: "Medium",
    question: "What is the first derivative f'(x) of f(x) = 4x³ − 6x + 5?",
    options: ["12x² − 6", "12x² + 5", "4x² − 6", "12x³ − 6"],
    answer: 0,
    explanation: "Apply the power rule term by term: d/dx(4x³) = 12x², d/dx(−6x) = −6, and d/dx(5) = 0, giving 12x² − 6.",
    reference: "Grade 12 Mathematics, Unit 3, p. 112"
  },
  {
    id: "math-6", subject: "Mathematics", year: 2016, topic: "Calculus", difficulty: "Hard",
    question: "Evaluate the definite integral: ∫₀² 3x² dx",
    options: ["4", "6", "8", "12"],
    answer: 2,
    explanation: "The antiderivative of 3x² is x³. Evaluating from 0 to 2 gives 2³ − 0³ = 8 − 0 = 8.",
    reference: "Grade 12 Mathematics, Unit 4, p. 165"
  },
  {
    id: "math-7", subject: "Mathematics", year: 2017, topic: "Trigonometry", difficulty: "Easy",
    question: "What is the exact value of sin(30°) + cos(60°)?",
    options: ["0", "0.5", "1", "√3"],
    answer: 2,
    explanation: "sin(30°) = 1/2 and cos(60°) = 1/2. Their sum is 1/2 + 1/2 = 1.",
    reference: "Grade 11 Mathematics, Unit 4, p. 134"
  },
  {
    id: "math-8", subject: "Mathematics", year: 2018, topic: "Matrices", difficulty: "Medium",
    question: "Calculate the determinant of the 2×2 matrix [[5, 2], [3, 4]].",
    options: ["11", "14", "20", "26"],
    answer: 1,
    explanation: "For [[a, b], [c, d]], det = ad − bc = (5)(4) − (2)(3) = 20 − 6 = 14.",
    reference: "Grade 11 Mathematics, Unit 6, p. 221"
  },
  {
    id: "math-9", subject: "Mathematics", year: 2015, topic: "Probability", difficulty: "Easy",
    question: "A fair six-sided die is rolled once. What is the probability of obtaining an even number?",
    options: ["1/6", "1/3", "1/2", "2/3"],
    answer: 2,
    explanation: "There are 3 even outcomes {2, 4, 6} out of 6 equally likely outcomes: P = 3/6 = 1/2.",
    reference: "Grade 11 Mathematics, Unit 5, p. 190"
  },
  {
    id: "math-10", subject: "Mathematics", year: 2016, topic: "Coordinate Geometry", difficulty: "Medium",
    question: "Find the slope of the straight line passing through the points (2, 3) and (6, 11).",
    options: ["1/2", "2", "3", "4"],
    answer: 1,
    explanation: "Using m = (y₂ − y₁) / (x₂ − x₁) = (11 − 3) / (6 − 2) = 8 / 4 = 2.",
    reference: "Grade 11 Mathematics, Unit 3, p. 102"
  },
  {
    id: "math-11", subject: "Mathematics", year: 2017, topic: "Limits", difficulty: "Hard",
    question: "Evaluate the limit: lim (x → 3) of (x² − 9) / (x − 3)",
    options: ["0", "3", "6", "Undefined"],
    answer: 2,
    explanation: "Factor the numerator: (x − 3)(x + 3) / (x − 3) = x + 3 for x ≠ 3. Substituting x = 3 yields 3 + 3 = 6.",
    reference: "Grade 12 Mathematics, Unit 2, p. 64"
  },
  {
    id: "math-12", subject: "Mathematics", year: 2018, topic: "Complex Numbers", difficulty: "Hard",
    question: "Simplify the product of complex conjugates: (2 + 3i)(2 − 3i)",
    options: ["−5", "4 − 9i", "13", "4 + 9i"],
    answer: 2,
    explanation: "(2 + 3i)(2 − 3i) = 2² − (3i)² = 4 − 9i². Since i² = −1, this equals 4 − 9(−1) = 4 + 9 = 13.",
    reference: "Grade 11 Mathematics, Unit 7, p. 256"
  },

  // ---------- PHYSICS (12) ----------
  {
    id: "phy-1", subject: "Physics", year: 2015, topic: "Kinematics", difficulty: "Easy",
    question: "A car starts from rest and accelerates uniformly at 3 m/s² for 4 seconds. What distance does it cover?",
    options: ["12 m", "18 m", "24 m", "48 m"],
    answer: 2,
    explanation: "Using s = ut + ½at² with u = 0, a = 3 m/s², t = 4 s: s = 0 + ½(3)(4²) = 1.5 × 16 = 24 m.",
    reference: "Grade 11 Physics, Unit 3, p. 66"
  },
  {
    id: "phy-2", subject: "Physics", year: 2016, topic: "Newton's Laws", difficulty: "Easy",
    question: "What net force is required to give a 5 kg block an acceleration of 4 m/s²?",
    options: ["1.25 N", "9 N", "20 N", "40 N"],
    answer: 2,
    explanation: "By Newton's Second Law, F = ma = 5 kg × 4 m/s² = 20 N.",
    reference: "Grade 11 Physics, Unit 4, p. 94"
  },
  {
    id: "phy-3", subject: "Physics", year: 2017, topic: "Work & Energy", difficulty: "Medium",
    question: "Calculate the kinetic energy of a 2 kg object moving at a speed of 6 m/s.",
    options: ["12 J", "24 J", "36 J", "72 J"],
    answer: 2,
    explanation: "KE = ½mv² = ½(2 kg)(6 m/s)² = 1 × 36 = 36 J.",
    reference: "Grade 11 Physics, Unit 5, p. 129"
  },
  {
    id: "phy-4", subject: "Physics", year: 2018, topic: "Electricity", difficulty: "Easy",
    question: "A steady current of 2 A flows through a resistor connected across a 12 V battery. What is its resistance?",
    options: ["0.17 Ω", "6 Ω", "10 Ω", "24 Ω"],
    answer: 1,
    explanation: "By Ohm's Law, R = V / I = 12 V / 2 A = 6 Ω.",
    reference: "Grade 12 Physics, Unit 5, p. 142"
  },
  {
    id: "phy-5", subject: "Physics", year: 2015, topic: "Circuits", difficulty: "Medium",
    question: "Two identical 6 Ω resistors are connected in parallel. What is their equivalent resistance?",
    options: ["3 Ω", "6 Ω", "9 Ω", "12 Ω"],
    answer: 0,
    explanation: "1/R_eq = 1/6 + 1/6 = 2/6 = 1/3, therefore R_eq = 3 Ω.",
    reference: "Grade 12 Physics, Unit 5, p. 151"
  },
  {
    id: "phy-6", subject: "Physics", year: 2016, topic: "Waves", difficulty: "Medium",
    question: "A transverse wave has a frequency of 50 Hz and a wavelength of 0.4 m. What is the speed of the wave?",
    options: ["12.5 m/s", "20 m/s", "50.4 m/s", "125 m/s"],
    answer: 1,
    explanation: "Wave speed v = fλ = 50 Hz × 0.4 m = 20 m/s.",
    reference: "Grade 12 Physics, Unit 2, p. 48"
  },
  {
    id: "phy-7", subject: "Physics", year: 2017, topic: "Optics", difficulty: "Medium",
    question: "An object is placed 20 cm in front of a concave mirror of focal length 10 cm. Where is the image formed?",
    options: ["10 cm in front of the mirror", "20 cm in front of the mirror", "20 cm behind the mirror", "At infinity"],
    answer: 1,
    explanation: "Using 1/f = 1/u + 1/v: 1/10 = 1/20 + 1/v → 1/v = 1/20 → v = 20 cm in front of the mirror (at the center of curvature).",
    reference: "Grade 12 Physics, Unit 3, p. 84"
  },
  {
    id: "phy-8", subject: "Physics", year: 2018, topic: "Gravitation", difficulty: "Hard",
    question: "If the distance between the centers of two masses is doubled while their masses stay constant, the gravitational force between them becomes:",
    options: ["Half as large", "One-fourth as large", "Twice as large", "Four times as large"],
    answer: 1,
    explanation: "Gravitational force follows an inverse-square law (F ∝ 1/r²). Doubling r changes the force by 1/(2²) = 1/4.",
    reference: "Grade 11 Physics, Unit 7, p. 188"
  },
  {
    id: "phy-9", subject: "Physics", year: 2015, topic: "Thermodynamics", difficulty: "Medium",
    question: "The First Law of Thermodynamics (ΔU = Q − W) is a direct expression of which fundamental principle?",
    options: ["Conservation of momentum", "Conservation of charge", "Conservation of energy", "Increase of entropy"],
    answer: 2,
    explanation: "The First Law states that heat added to a system equals the change in internal energy plus work done by the system—a direct statement of energy conservation.",
    reference: "Grade 12 Physics, Unit 1, p. 19"
  },
  {
    id: "phy-10", subject: "Physics", year: 2016, topic: "Momentum", difficulty: "Hard",
    question: "A 4 kg trolley moving at 3 m/s collides and sticks to a stationary 2 kg trolley on a frictionless track. What is their common speed after collision?",
    options: ["1.5 m/s", "2.0 m/s", "2.5 m/s", "3.0 m/s"],
    answer: 1,
    explanation: "By conservation of momentum: (4)(3) + (2)(0) = (4 + 2)v → 12 = 6v → v = 2.0 m/s.",
    reference: "Grade 11 Physics, Unit 6, p. 162"
  },
  {
    id: "phy-11", subject: "Physics", year: 2017, topic: "Electromagnetism", difficulty: "Hard",
    question: "What is the SI unit of magnetic flux density (magnetic field strength B)?",
    options: ["Weber (Wb)", "Henry (H)", "Tesla (T)", "Farad (F)"],
    answer: 2,
    explanation: "Magnetic field strength (flux density B) is measured in Teslas (1 T = 1 Wb/m² = 1 N/(A·m)).",
    reference: "Grade 12 Physics, Unit 6, p. 178"
  },
  {
    id: "phy-12", subject: "Physics", year: 2018, topic: "Modern Physics", difficulty: "Hard",
    question: "In the photoelectric effect, increasing the frequency of incident light (above threshold frequency) directly increases the:",
    options: [
      "Work function of the metal",
      "Maximum kinetic energy of emitted electrons",
      "Threshold wavelength",
      "Mass of each photoelectron"
    ],
    answer: 1,
    explanation: "From Einstein's equation KE_max = hf − φ, raising the frequency f increases photon energy hf, thereby raising the maximum kinetic energy of emitted electrons.",
    reference: "Grade 12 Physics, Unit 8, p. 232"
  },

  // ---------- CHEMISTRY (12) ----------
  {
    id: "chem-1", subject: "Chemistry", year: 2015, topic: "Atomic Structure", difficulty: "Easy",
    question: "How many protons are found in the nucleus of a neutral Carbon-12 atom (atomic number Z = 6)?",
    options: ["4", "6", "12", "18"],
    answer: 1,
    explanation: "The atomic number Z defines the number of protons in an atom's nucleus. For carbon, Z = 6.",
    reference: "Grade 11 Chemistry, Unit 1, p. 14"
  },
  {
    id: "chem-2", subject: "Chemistry", year: 2016, topic: "Periodic Table", difficulty: "Easy",
    question: "Elements in Group 17 (VIIA) of the periodic table—including F, Cl, Br, and I—are collectively called:",
    options: ["Alkali metals", "Alkaline earth metals", "Halogens", "Noble gases"],
    answer: 2,
    explanation: "Group 17 elements have 7 valence electrons and readily form salts with metals; they are known as halogens.",
    reference: "Grade 11 Chemistry, Unit 2, p. 58"
  },
  {
    id: "chem-3", subject: "Chemistry", year: 2017, topic: "Chemical Bonding", difficulty: "Medium",
    question: "What type of chemical bond is formed by the complete transfer of electrons from a metal atom to a non-metal atom?",
    options: ["Non-polar covalent bond", "Ionic bond", "Metallic bond", "Hydrogen bond"],
    answer: 1,
    explanation: "Electron transfer creates oppositely charged ions (cations and anions) held together by strong electrostatic attraction, forming an ionic bond.",
    reference: "Grade 11 Chemistry, Unit 3, p. 86"
  },
  {
    id: "chem-4", subject: "Chemistry", year: 2018, topic: "Stoichiometry", difficulty: "Medium",
    question: "What is the molar mass of sulfuric acid (H₂SO₄)? (Atomic masses: H = 1, S = 32, O = 16)",
    options: ["49 g/mol", "82 g/mol", "98 g/mol", "100 g/mol"],
    answer: 2,
    explanation: "Molar mass = 2(1) + 32 + 4(16) = 2 + 32 + 64 = 98 g/mol.",
    reference: "Grade 11 Chemistry, Unit 4, p. 119"
  },
  {
    id: "chem-5", subject: "Chemistry", year: 2015, topic: "Acids & Bases", difficulty: "Medium",
    question: "Calculate the pH of a 0.001 M (10⁻³ M) aqueous solution of the strong acid HCl.",
    options: ["1", "2", "3", "11"],
    answer: 2,
    explanation: "HCl dissociates completely, so [H⁺] = 10⁻³ M. Therefore, pH = −log₁₀(10⁻³) = 3.",
    reference: "Grade 12 Chemistry, Unit 2, p. 62"
  },
  {
    id: "chem-6", subject: "Chemistry", year: 2016, topic: "Gas Laws", difficulty: "Medium",
    question: "At constant temperature, if the pressure on a fixed mass of an ideal gas is doubled, its volume will:",
    options: ["Double", "Remain unchanged", "Decrease to half", "Quadruple"],
    answer: 2,
    explanation: "By Boyle's Law (P₁V₁ = P₂V₂), pressure and volume are inversely proportional at constant temperature, so doubling P halves V.",
    reference: "Grade 11 Chemistry, Unit 5, p. 154"
  },
  {
    id: "chem-7", subject: "Chemistry", year: 2017, topic: "Chemical Equilibrium", difficulty: "Hard",
    question: "What is the effect of adding a catalyst to a reversible chemical reaction that is already at equilibrium?",
    options: [
      "It shifts equilibrium toward products",
      "It shifts equilibrium toward reactants",
      "It increases the equilibrium constant Kc",
      "It speeds up forward and reverse reactions equally without shifting equilibrium"
    ],
    answer: 3,
    explanation: "A catalyst lowers activation energy equally for both forward and reverse paths; equilibrium is reached faster, but its position and Kc remain unchanged.",
    reference: "Grade 11 Chemistry, Unit 6, p. 196"
  },
  {
    id: "chem-8", subject: "Chemistry", year: 2018, topic: "Electrochemistry", difficulty: "Medium",
    question: "In any electrochemical cell (galvanic or electrolytic), oxidation always takes place at the:",
    options: ["Cathode", "Anode", "Salt bridge", "Electrolyte only"],
    answer: 1,
    explanation: "By definition, oxidation (loss of electrons) always occurs at the anode, while reduction (gain of electrons) always occurs at the cathode.",
    reference: "Grade 12 Chemistry, Unit 4, p. 138"
  },
  {
    id: "chem-9", subject: "Chemistry", year: 2015, topic: "Organic Chemistry", difficulty: "Easy",
    question: "What is the general molecular formula for acyclic saturated hydrocarbons (alkanes)?",
    options: ["C_nH_{2n−2}", "C_nH_{2n}", "C_nH_{2n+2}", "C_nH_n"],
    answer: 2,
    explanation: "Alkanes contain only single C–C bonds and follow the homologous series formula C_nH_{2n+2}.",
    reference: "Grade 11 Chemistry, Unit 7, p. 225"
  },
  {
    id: "chem-10", subject: "Chemistry", year: 2016, topic: "Organic Chemistry", difficulty: "Medium",
    question: "Which functional group characterizes all alcohols?",
    options: ["Carboxyl group (−COOH)", "Carbonyl group (>C=O)", "Hydroxyl group (−OH)", "Amino group (−NH₂)"],
    answer: 2,
    explanation: "Alcohols contain one or more hydroxyl (−OH) groups bonded to a saturated carbon atom.",
    reference: "Grade 12 Chemistry, Unit 6, p. 204"
  },
  {
    id: "chem-11", subject: "Chemistry", year: 2017, topic: "Thermochemistry", difficulty: "Medium",
    question: "A chemical reaction with a negative enthalpy change (ΔH < 0) is classified as:",
    options: ["Endothermic", "Exothermic", "Isothermal", "Catalytic"],
    answer: 1,
    explanation: "When ΔH < 0, the products have lower enthalpy than the reactants, meaning heat energy is released to the surroundings (exothermic).",
    reference: "Grade 12 Chemistry, Unit 3, p. 98"
  },
  {
    id: "chem-12", subject: "Chemistry", year: 2018, topic: "Redox Reactions", difficulty: "Hard",
    question: "What is the oxidation number of manganese (Mn) in potassium permanganate (KMnO₄)?",
    options: ["+2", "+4", "+6", "+7"],
    answer: 3,
    explanation: "K is +1 and each O is −2. Setting the sum to zero: (+1) + x + 4(−2) = 0 → x − 7 = 0 → x = +7.",
    reference: "Grade 12 Chemistry, Unit 4, p. 129"
  }
];

/* ==================== APPLICATION STATE ==================== */
let questionBank = [];
let attemptHistory = [];
let mistakeBank = {}; // { questionId: { wrongCount, streak } }
let prefs = { theme: "light", font: "md", sound: true, studentName: "" };
let selectedMode = "strict";

let examState = null;
let timerInterval = null;
let qTimeInterval = null;
let audioCtx = null;
let currentNavFilter = "all";
let currentReviewFilter = "all";
let lastResultData = null;

// Calculator state
let calcExpr = "";
let calcLastAns = 0;
let calcDegMode = true;

/* ==================== SUPABASE QUESTION SYNC ==================== */
function rowToQuestion(row) {
  return {
    id: String(row.id),
    subject: row.subject || "Biology",
    source: row.source || "New Curriculum",
    year: Number(row.year) || 2018,
    topic: row.topic || "General",
    difficulty: row.difficulty || "Medium",
    question: row.question || "",
    options: [
      row.option_a || "",
      row.option_b || "",
      row.option_c || "",
      row.option_d || ""
    ],
    answer: Number(row.answer_index) || 0,
    explanation: row.explanation || "",
    reference: row.reference || ""
  };
}

function questionToRow(q) {
  const letters = ["A", "B", "C", "D"];
  const idx = Number(q.answer ?? q.answer_index ?? 0);
  const opts = Array.isArray(q.options)
    ? q.options
    : [q.option_a || "", q.option_b || "", q.option_c || "", q.option_d || ""];
  const subjPrefix = (q.subject || "q").toLowerCase().slice(0, 4);

  return {
    id: String(q.id || `${subjPrefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`),
    subject: q.subject || "Biology",
    source: q.source || "New Curriculum",
    year: Number(q.year) || 2018,
    topic: q.topic || "General",
    difficulty: q.difficulty || "Medium",
    question: q.question || "",
    option_a: opts[0] || "",
    option_b: opts[1] || "",
    option_c: opts[2] || "",
    option_d: opts[3] || "",
    answer_index: idx,
    answer_letter: letters[idx] || "A",
    answer_text: opts[idx] || "",
    explanation: q.explanation || "",
    reference: q.reference || ""
  };
}

async function syncQuestionsFromSupabase(showNotify = false) {
  if (!window.sb) return;
  try {
    let allRows = [];
    let from = 0;
    const batchSize = 1000;

    while (true) {
      const { data, error } = await window.sb
        .from("question")
        .select("*")
        .order("id", { ascending: true })
        .range(from, from + batchSize - 1);

      if (error) {
        console.error("Supabase question fetch error:", error.message);
        if (showNotify) showToast("⚠️ Could not load questions from database.");
        return;
      }
      if (!data || data.length === 0) break;

      allRows = allRows.concat(data.map(rowToQuestion));
      if (data.length < batchSize) break;
      from += batchSize;
    }

    if (allRows.length > 0) {
      questionBank = allRows;
      saveStorage(STORAGE_KEYS.BANK, questionBank);
      renderDashboard();
      if (!document.getElementById("bankModal").classList.contains("hidden")) {
        renderBankCounts();
      }
      if (showNotify) {
        showToast(`✅ Synced ${questionBank.length} questions from database!`);
      }
    }
  } catch (err) {
    console.error("Failed to sync questions:", err);
  }
}

async function saveQuestionsToSupabase(questionsArray) {
  if (!window.sb) throw new Error("Supabase not connected");
  const rows = questionsArray.map(questionToRow);
  const { error } = await window.sb
    .from("question")
    .upsert(rows, { onConflict: "id" });
  if (error) throw error;
  return rows.map(rowToQuestion);
}

/* ==================== INITIALIZATION ==================== */
document.addEventListener("DOMContentLoaded", async () => {
  loadStorage();
  applyPrefs();
  bindEvents();
  renderDashboard();
  renderReferenceSheet("Physics");
  await syncQuestionsFromSupabase(false);
});

function loadStorage() {
  try {
    const savedBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.BANK));
    questionBank = Array.isArray(savedBank) && savedBank.length ? savedBank : cloneData(DEFAULT_QUESTIONS);
  } catch { questionBank = cloneData(DEFAULT_QUESTIONS); }

  try {
    attemptHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];
  } catch { attemptHistory = []; }

  try {
    mistakeBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.MISTAKES)) || {};
  } catch { mistakeBank = {}; }

  try {
    const savedPrefs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFS));
    if (savedPrefs) prefs = { ...prefs, ...savedPrefs };
  } catch {}
}

function saveStorage(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function applyPrefs() {
  document.documentElement.setAttribute("data-theme", prefs.theme);
  document.documentElement.setAttribute("data-font", prefs.font);
  document.getElementById("themeToggleBtn").textContent = prefs.theme === "dark" ? "☀️" : "🌙";
  document.getElementById("soundToggleBtn").textContent = prefs.sound ? "🔊" : "🔇";

  const nameInput = document.getElementById("studentNameInput");
  if (!nameInput.value) {
    nameInput.value = (window.CURRENT_STUDENT && window.CURRENT_STUDENT.full_name) || prefs.studentName || "";
  }

  document.querySelectorAll(".font-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.size === prefs.font);
  });
}

/* ==================== AUDIO ALERTS (WEB AUDIO API) ==================== */
function playBeep(freq = 880, duration = 0.16, count = 1) {
  if (!prefs.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < count; i++) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const start = audioCtx.currentTime + i * (duration + 0.08);
      osc.start(start);
      osc.stop(start + duration);
    }
  } catch {}
}

/* ==================== EVENT BINDINGS ==================== */
function bindEvents() {
  // Topbar controls
  document.getElementById("brandHome").addEventListener("click", () => {
    if (examState && !examState.submitted) {
      if (!confirm("Return to dashboard? Your exam progress is auto-saved and can be resumed later.")) return;
      stopTimers();
      saveActiveSession();
    }
    showView("dashboardView");
    renderDashboard();
  });

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    prefs.theme = prefs.theme === "dark" ? "light" : "dark";
    saveStorage(STORAGE_KEYS.PREFS, prefs);
    applyPrefs();
  });

  document.getElementById("soundToggleBtn").addEventListener("click", () => {
    prefs.sound = !prefs.sound;
    saveStorage(STORAGE_KEYS.PREFS, prefs);
    applyPrefs();
    showToast(prefs.sound ? "Timer sound alerts ON" : "Timer sound alerts MUTED");
  });

  document.querySelectorAll(".font-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      prefs.font = btn.dataset.size;
      saveStorage(STORAGE_KEYS.PREFS, prefs);
      applyPrefs();
    });
  });

  document.getElementById("studentNameInput").addEventListener("input", e => {
    prefs.studentName = e.target.value.trim();
    saveStorage(STORAGE_KEYS.PREFS, prefs);
  });

  // Study mode selector
  document.querySelectorAll(".mode-card").forEach(card => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".mode-card").forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      selectedMode = card.dataset.mode;
    });
  });

  // Custom timer toggle
  document.getElementById("cfgTimer").addEventListener("change", e => {
    document.getElementById("customTimerWrap").classList.toggle("hidden", e.target.value !== "custom");
  });

  // Subject cards delegation
  document.getElementById("subjectGrid").addEventListener("click", e => {
    const btn = e.target.closest("[data-start-subject]");
    if (btn) startExam(btn.dataset.startSubject);
  });

  // Special modes
  document.getElementById("startMockBtn").addEventListener("click", () => startExam("Full Mock"));
  document.getElementById("startMistakeBtn").addEventListener("click", () => startExam("Mistake Bank"));

  // Resume / Discard
  document.getElementById("resumeExamBtn").addEventListener("click", resumeSavedExam);
  document.getElementById("discardExamBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE);
    renderDashboard();
    showToast("Saved exam discarded.");
  });

  // Clear history
  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    if (!attemptHistory.length) return;
    if (!confirm("Clear local attempt history on this device? (Saved Supabase results remain in your Student Dashboard.)")) return;
    attemptHistory = [];
    saveStorage(STORAGE_KEYS.HISTORY, attemptHistory);
    renderDashboard();
    showToast("Local attempt history cleared.");
  });

  // Exam Controls
  document.getElementById("prevBtn").addEventListener("click", () => goToQuestion(examState.currentIndex - 1));
  document.getElementById("nextBtn").addEventListener("click", () => goToQuestion(examState.currentIndex + 1));
  document.getElementById("flagBtn").addEventListener("click", toggleFlag);
  document.getElementById("clearChoiceBtn").addEventListener("click", clearCurrentChoice);
  document.getElementById("submitExamBtn").addEventListener("click", () => finishExam(false));

  // Pause & Resume
  document.getElementById("pauseBtn").addEventListener("click", pauseExam);
  document.getElementById("resumeFromPauseBtn").addEventListener("click", resumeFromPause);

  // Mobile Nav
  document.getElementById("mobileNavBtn").addEventListener("click", () => {
    document.getElementById("navSidebar").classList.add("open");
  });
  document.getElementById("closeMobileNavBtn").addEventListener("click", () => {
    document.getElementById("navSidebar").classList.remove("open");
  });

  // Nav filters
  document.querySelectorAll(".nav-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentNavFilter = btn.dataset.filter;
      renderNavGrid();
    });
  });

  // In-Exam Tools
  document.getElementById("calcBtn").addEventListener("click", () => toggleModal("calcModal", true));
  document.getElementById("scratchpadBtn").addEventListener("click", () => {
    document.getElementById("scratchpadDrawer").classList.toggle("hidden");
  });
  document.getElementById("closeScratchpadBtn").addEventListener("click", () => {
    document.getElementById("scratchpadDrawer").classList.add("hidden");
  });
  document.getElementById("scratchpadText").addEventListener("input", e => {
    if (examState) {
      examState.scratchpad = e.target.value;
      saveActiveSession();
    }
  });
  document.getElementById("clearScratchpadBtn").addEventListener("click", () => {
    document.getElementById("scratchpadText").value = "";
    if (examState) { examState.scratchpad = ""; saveActiveSession(); }
  });

  document.getElementById("refSheetBtn").addEventListener("click", () => {
    if (examState && examState.mode === "strict") {
      showToast("🔒 Reference Sheet is locked during Strict Exam mode.");
      return;
    }
    toggleModal("refModal", true);
  });

  // Reference Tabs
  document.querySelectorAll("[data-reftab]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-reftab]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderReferenceSheet(btn.dataset.reftab);
    });
  });

  // Modal Close Buttons & Backdrop click
  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => toggleModal(btn.dataset.close, false));
  });
  document.querySelectorAll(".modal-backdrop").forEach(bg => {
    bg.addEventListener("click", e => {
      if (e.target === bg && bg.id !== "pauseOverlay") toggleModal(bg.id, false);
    });
  });

  // Calculator
  document.getElementById("calcDegRadBtn").addEventListener("click", e => {
    calcDegMode = !calcDegMode;
    e.target.textContent = calcDegMode ? "DEG" : "RAD";
  });
  document.getElementById("calcKeys").addEventListener("click", e => {
    const k = e.target.dataset.k;
    if (k) handleCalcKey(k);
  });

  // Bank Manager
  document.getElementById("openBankManagerBtn").addEventListener("click", () => {
    renderBankCounts();
    toggleModal("bankModal", true);
  });
  document.getElementById("addQuestionForm").addEventListener("submit", handleAddQuestion);
  document.getElementById("exportBankBtn").addEventListener("click", exportQuestionBank);
  document.getElementById("importBankInput").addEventListener("change", importQuestionBank);
  document.getElementById("resetBankBtn").addEventListener("click", async () => {
    await syncQuestionsFromSupabase(true);
  });

  // Results Actions
  document.getElementById("copySummaryBtn").addEventListener("click", copyFormattedSummary);
  document.getElementById("printResultBtn").addEventListener("click", () => window.print());
  document.getElementById("backToDashBtn").addEventListener("click", () => {
    showView("dashboardView");
    renderDashboard();
  });
  document.getElementById("retakeWrongBtn").addEventListener("click", retakeMissedQuestions);

  document.getElementById("reviewFilters").addEventListener("click", e => {
    const f = e.target.dataset.rfilter;
    if (!f) return;
    document.querySelectorAll("#reviewFilters .filter-chip").forEach(c => c.classList.remove("active"));
    e.target.classList.add("active");
    currentReviewFilter = f;
    renderReviewList();
  });

  // Focus Monitor (Strict Exam Mode)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && examState && !examState.submitted && !examState.paused && examState.mode === "strict") {
      examState.tabSwitches++;
      document.getElementById("tabSwitchCount").textContent = examState.tabSwitches;
      document.getElementById("focusWarning").classList.remove("hidden");
      saveActiveSession();
    }
  });

  // Keyboard Shortcuts inside Exam View
  document.addEventListener("keydown", e => {
    if (!examState || examState.submitted || examState.paused) return;
    if (document.getElementById("examView").classList.contains("hidden")) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;

    const key = e.key.toLowerCase();
    if (["1", "2", "3", "4"].includes(key)) selectOption(Number(key) - 1);
    else if (["a", "b", "c", "d"].includes(key)) selectOption("abcd".indexOf(key));
    else if (e.key === "ArrowRight") goToQuestion(examState.currentIndex + 1);
    else if (e.key === "ArrowLeft") goToQuestion(examState.currentIndex - 1);
    else if (key === "f") toggleFlag();
    else if (key === "c") toggleModal("calcModal", document.getElementById("calcModal").classList.contains("hidden"));
    else if (key === "n") document.getElementById("scratchpadDrawer").classList.toggle("hidden");
  });
}

/* ==================== DASHBOARD RENDERING ==================== */
function renderDashboard() {
  const savedActive = getSavedActiveSession();
  const resumeBanner = document.getElementById("resumeBanner");
  if (savedActive && !savedActive.submitted) {
    const answered = Object.keys(savedActive.answers).length;
    const timeText = savedActive.totalSeconds > 0 ? `${formatTime(savedActive.remainingSeconds)} left` : "Untimed";
    document.getElementById("resumeDetails").textContent =
      `${savedActive.title} (${capitalize(savedActive.mode)}) • ${answered}/${savedActive.questions.length} answered • ${timeText}`;
    resumeBanner.classList.remove("hidden");
  } else {
    resumeBanner.classList.add("hidden");
  }

  const activeMistakeIds = Object.keys(mistakeBank).filter(id => questionBank.some(q => q.id === id));
  document.getElementById("mistakeCountBadge").textContent = activeMistakeIds.length;
  document.getElementById("startMistakeBtn").disabled = activeMistakeIds.length === 0;
  document.getElementById("totalBankSummary").textContent = `${questionBank.length} Total Questions Ready`;

  const grid = document.getElementById("subjectGrid");
  grid.innerHTML = Object.entries(SUBJECT_META).map(([subj, meta]) => {
    const qs = questionBank.filter(q => q.subject === subj);
    const topics = new Set(qs.map(q => q.topic)).size;
    const attempts = attemptHistory.filter(h => h.subject === subj);
    const best = attempts.length ? Math.max(...attempts.map(a => a.percent)) + "%" : "—";
    const avg = attempts.length
      ? Math.round(attempts.reduce((s, a) => s + a.percent, 0) / attempts.length) + "%"
      : "—";

    return `
      <div class="subject-card" style="--accent:${meta.color}">
        <div>
          <div class="subj-top">
            <span class="subj-icon">${meta.icon}</span>
            <span class="pill">${qs.length} Qs • ${topics} Topics</span>
          </div>
          <div class="subj-title">${subj}</div>
          <p class="muted">${meta.desc}</p>
        </div>
        <div class="subj-stats">
          <div><span>Personal Best</span><strong>${best}</strong></div>
          <div><span>Avg Accuracy</span><strong>${avg}</strong></div>
        </div>
        <button class="btn btn-primary" data-start-subject="${subj}">Start ${subj}</button>
      </div>
    `;
  }).join("");

  const hc = document.getElementById("historyContainer");
  if (!attemptHistory.length) {
    hc.innerHTML = `<p class="muted">No exams completed yet. Pick a subject above to start practicing!</p>`;
    return;
  }

  hc.innerHTML = `
    <div class="history-table-wrap">
      <table class="history-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Subject</th>
            <th>Mode</th>
            <th>Score</th>
            <th>Accuracy</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          ${attemptHistory.slice(0, 15).map(h => `
            <tr>
              <td>${escapeHtml(h.date)}</td>
              <td><strong>${escapeHtml(h.subject)}</strong></td>
              <td><span class="pill">${escapeHtml(capitalize(h.mode))}</span></td>
              <td>${h.correct}/${h.total}</td>
              <td><strong class="${h.percent >= 70 ? 'text-success' : h.percent >= 50 ? '' : 'text-danger'}">${h.percent}%</strong></td>
              <td>${formatTime(h.timeTaken)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ==================== START & PREPARE EXAM ==================== */
function startExam(source, customQuestions = null) {
  const diffFilter = document.getElementById("cfgDifficulty").value;
  const yearFilter = document.getElementById("cfgYear").value;
  const countFilter = document.getElementById("cfgCount").value;
  const shuffleQ = document.getElementById("cfgShuffleQ").checked;
  const shuffleOpt = document.getElementById("cfgShuffleOpt").checked;

  let pool = [];
  if (customQuestions) {
    pool = cloneData(customQuestions);
  } else if (source === "Full Mock") {
    const subjects = Object.keys(SUBJECT_META);
    const targetTotal = countFilter === "all" ? questionBank.length : Number(countFilter);
    const perSubj = Math.max(1, Math.ceil(targetTotal / subjects.length));
    subjects.forEach(s => {
      let subPool = filterPool(questionBank.filter(q => q.subject === s), diffFilter, yearFilter);
      if (shuffleQ) subPool = shuffleArray(subPool);
      pool.push(...subPool.slice(0, perSubj));
    });
    if (shuffleQ) pool = shuffleArray(pool);
    if (countFilter !== "all") pool = pool.slice(0, targetTotal);
  } else if (source === "Mistake Bank") {
    const ids = Object.keys(mistakeBank);
    pool = questionBank.filter(q => ids.includes(q.id));
    if (shuffleQ) pool = shuffleArray(pool);
  } else {
    pool = filterPool(questionBank.filter(q => q.subject === source), diffFilter, yearFilter);
    if (shuffleQ) pool = shuffleArray(pool);
    if (countFilter !== "all") pool = pool.slice(0, Number(countFilter));
  }

  if (!pool.length) {
    showToast("No questions match your current filters. Try widening Year or Difficulty.");
    return;
  }

  const prepared = pool.map(q => {
    const copy = cloneData(q);
    if (shuffleOpt) {
      const indexed = copy.options.map((text, idx) => ({ text, isCorrect: idx === copy.answer }));
      const shuffled = shuffleArray(indexed);
      copy.options = shuffled.map(i => i.text);
      copy.answer = shuffled.findIndex(i => i.isCorrect);
    }
    return copy;
  });

  let mins = 0;
  if (selectedMode !== "flash") {
    const timerVal = document.getElementById("cfgTimer").value;
    mins = timerVal === "custom" ? Math.max(1, Number(document.getElementById("cfgCustomTimer").value) || 15) : Number(timerVal);
  }

  const activeName =
    (window.CURRENT_STUDENT && window.CURRENT_STUDENT.full_name) ||
    document.getElementById("studentNameInput").value.trim() ||
    prefs.studentName ||
    "Student";

  examState = {
    title: source,
    mode: selectedMode,
    studentName: activeName,
    questions: prepared,
    currentIndex: 0,
    answers: {},
    flagged: {},
    eliminated: {},
    timeSpent: {},
    totalSeconds: mins * 60,
    remainingSeconds: mins * 60,
    elapsedSeconds: 0,
    tabSwitches: 0,
    paused: false,
    submitted: false,
    warned5Min: false,
    warned2Min: false,
    scratchpad: ""
  };

  saveActiveSession();
  enterExamView();
}

function filterPool(list, diff, year) {
  return list.filter(q =>
    (diff === "all" || q.difficulty === diff) &&
    (year === "all" || String(q.year) === String(year))
  );
}

function resumeSavedExam() {
  const saved = getSavedActiveSession();
  if (!saved) return;
  examState = saved;
  examState.paused = false;
  enterExamView();
  showToast("Resumed your saved exam.");
}

function enterExamView() {
  showView("examView");
  document.getElementById("examSubjectBadge").textContent = examState.title;
  document.getElementById("examModeBadge").textContent =
    examState.mode === "strict" ? "🛡️ Strict Exam" : examState.mode === "practice" ? "💡 Guided Practice" : "⚡ Flash Review";

  const refBtn = document.getElementById("refSheetBtn");
  refBtn.textContent = examState.mode === "strict" ? "🔒 Formula" : "📐 Formula";

  document.getElementById("scratchpadText").value = examState.scratchpad || "";
  document.getElementById("focusWarning").classList.toggle("hidden", examState.tabSwitches === 0);
  document.getElementById("tabSwitchCount").textContent = examState.tabSwitches;

  updateTimerUI();
  renderQuestion();
  renderNavGrid();
  startTimers();
}

/* ==================== TIMERS ==================== */
function startTimers() {
  stopTimers();

  timerInterval = setInterval(() => {
    if (!examState || examState.paused || examState.submitted) return;
    examState.elapsedSeconds++;

    if (examState.totalSeconds > 0) {
      examState.remainingSeconds = Math.max(0, examState.remainingSeconds - 1);
      updateTimerUI();

      if (examState.remainingSeconds === 300 && !examState.warned5Min) {
        examState.warned5Min = true;
        playBeep(660, 0.18, 2);
        showToast("⏳ 5 minutes remaining!");
      }
      if (examState.remainingSeconds === 120 && !examState.warned2Min) {
        examState.warned2Min = true;
        playBeep(880, 0.2, 3);
        showToast("⚠️ 2 minutes remaining!");
      }
      if (examState.remainingSeconds === 0) {
        playBeep(520, 0.35, 3);
        finishExam(true);
        return;
      }
    } else {
      updateTimerUI();
    }

    if (examState.elapsedSeconds % 5 === 0) saveActiveSession();
  }, 1000);

  qTimeInterval = setInterval(() => {
    if (!examState || examState.paused || examState.submitted) return;
    const idx = examState.currentIndex;
    examState.timeSpent[idx] = (examState.timeSpent[idx] || 0) + 1;
    document.getElementById("qTimeSpent").textContent = `${examState.timeSpent[idx]}s`;
  }, 1000);
}

function stopTimers() {
  clearInterval(timerInterval);
  clearInterval(qTimeInterval);
}

function updateTimerUI() {
  const box = document.getElementById("timerBox");
  const display = document.getElementById("timerDisplay");
  box.classList.remove("warn-amber", "warn-red");

  if (examState.totalSeconds > 0) {
    display.textContent = formatTime(examState.remainingSeconds);
    if (examState.remainingSeconds <= 120) box.classList.add("warn-red");
    else if (examState.remainingSeconds <= 300) box.classList.add("warn-amber");
  } else {
    display.textContent = formatTime(examState.elapsedSeconds);
  }
}

function pauseExam() {
  if (!examState) return;
  examState.paused = true;
  saveActiveSession();
  toggleModal("pauseOverlay", true);
}

function resumeFromPause() {
  if (!examState) return;
  examState.paused = false;
  toggleModal("pauseOverlay", false);
}

/* ==================== RENDER QUESTION & INTERACTIONS ==================== */
function renderQuestion() {
  const idx = examState.currentIndex;
  const q = examState.questions[idx];
  const total = examState.questions.length;
  const userAns = examState.answers[idx];
  const eliminated = examState.eliminated[idx] || [];
  const isFlash = examState.mode === "flash";
  const isPracticeAnswered = examState.mode === "practice" && userAns !== undefined;

  document.getElementById("examProgressText").textContent = `Q ${idx + 1} / ${total}`;
  const progressNumerator = isFlash ? idx + 1 : Object.keys(examState.answers).length;
  document.getElementById("examProgressBar").style.width = `${Math.round((progressNumerator / total) * 100)}%`;

  document.getElementById("qTopicTag").textContent = `${q.subject} • ${q.topic}`;
  document.getElementById("qDifficultyTag").textContent = q.difficulty;
  document.getElementById("qYearTag").textContent = q.year;
  document.getElementById("qTimeSpent").textContent = `${examState.timeSpent[idx] || 0}s`;

  const flagBtn = document.getElementById("flagBtn");
  flagBtn.textContent = examState.flagged[idx] ? "🚩 Flagged" : "🚩 Flag";
  flagBtn.classList.toggle("btn-warning", !!examState.flagged[idx]);
  flagBtn.classList.toggle("btn-outline", !examState.flagged[idx]);

  document.getElementById("questionText").textContent = `${idx + 1}. ${q.question}`;

  const letters = ["A", "B", "C", "D"];
  const optionsEl = document.getElementById("optionsList");
  optionsEl.innerHTML = "";

  q.options.forEach((optText, optIdx) => {
    const item = document.createElement("div");
    item.className = "option-item";

    if (eliminated.includes(optIdx)) item.classList.add("eliminated");

    if (isFlash) {
      if (optIdx === q.answer) item.classList.add("correct");
    } else if (isPracticeAnswered) {
      if (optIdx === q.answer) item.classList.add("correct");
      else if (optIdx === userAns) item.classList.add("wrong");
    } else if (userAns === optIdx) {
      item.classList.add("selected");
    }

    item.innerHTML = `
      <div class="opt-main">
        <span class="opt-letter">${letters[optIdx]}</span>
        <span class="opt-text">${escapeHtml(optText)}</span>
      </div>
      <button type="button" class="elim-btn" title="Strike out option">✕</button>
    `;

    item.addEventListener("click", e => {
      if (e.target.classList.contains("elim-btn")) {
        e.stopPropagation();
        toggleEliminate(optIdx);
        return;
      }
      selectOption(optIdx);
    });

    item.addEventListener("contextmenu", e => {
      e.preventDefault();
      toggleEliminate(optIdx);
    });

    optionsEl.appendChild(item);
  });

  const fbBox = document.getElementById("instantFeedback");
  if (isFlash || isPracticeAnswered) {
    const isCorrect = isFlash || userAns === q.answer;
    fbBox.className = `feedback-box ${isFlash ? "" : isCorrect ? "fb-correct" : "fb-wrong"}`;
    fbBox.innerHTML = `
      <strong>${isFlash ? "📖 Solution" : isCorrect ? "✅ Correct!" : `❌ Incorrect — Correct answer: ${letters[q.answer]}`}</strong>
      <p style="margin-top:6px;">${escapeHtml(q.explanation)}</p>
      ${q.reference ? `<p class="muted" style="margin-top:4px;">📚 Ref: ${escapeHtml(q.reference)}</p>` : ""}
    `;
  } else {
    fbBox.className = "feedback-box hidden";
  }

  document.getElementById("prevBtn").disabled = idx === 0;
  document.getElementById("nextBtn").textContent = idx === total - 1 ? "Review & Finish ✓" : "Next →";
  renderNavGrid();
}

function selectOption(optIdx) {
  if (!examState || examState.submitted) return;
  const idx = examState.currentIndex;
  if (examState.mode === "flash") return;
  if (examState.mode === "practice" && examState.answers[idx] !== undefined) return;

  examState.answers[idx] = optIdx;
  saveActiveSession();
  renderQuestion();
}

function toggleEliminate(optIdx) {
  const idx = examState.currentIndex;
  const arr = examState.eliminated[idx] || [];
  const pos = arr.indexOf(optIdx);
  if (pos >= 0) arr.splice(pos, 1);
  else arr.push(optIdx);
  examState.eliminated[idx] = arr;
  saveActiveSession();
  renderQuestion();
}

function clearCurrentChoice() {
  const idx = examState.currentIndex;
  if (examState.mode === "practice" && examState.answers[idx] !== undefined) {
    showToast("Choices are locked after checking in Guided Practice.");
    return;
  }
  delete examState.answers[idx];
  saveActiveSession();
  renderQuestion();
}

function toggleFlag() {
  const idx = examState.currentIndex;
  if (examState.flagged[idx]) delete examState.flagged[idx];
  else examState.flagged[idx] = true;
  saveActiveSession();
  renderQuestion();
}

function goToQuestion(targetIdx) {
  if (!examState) return;
  if (targetIdx >= examState.questions.length) {
    finishExam(false);
    return;
  }
  if (targetIdx < 0) return;
  examState.currentIndex = targetIdx;
  saveActiveSession();
  renderQuestion();
  document.getElementById("navSidebar").classList.remove("open");
}

function renderNavGrid() {
  const grid = document.getElementById("navGrid");
  grid.innerHTML = "";

  examState.questions.forEach((_, idx) => {
    const answered = examState.answers[idx] !== undefined;
    const flagged = !!examState.flagged[idx];

    if (currentNavFilter === "unanswered" && answered) return;
    if (currentNavFilter === "flagged" && !flagged) return;

    const btn = document.createElement("button");
    btn.className = "nav-num";
    if (idx === examState.currentIndex) btn.classList.add("current");
    else if (answered) btn.classList.add("answered");
    if (flagged) btn.classList.add("flagged");
    btn.textContent = idx + 1;
    btn.addEventListener("click", () => goToQuestion(idx));
    grid.appendChild(btn);
  });
}

/* ==================== SUBMIT & SERVER-SIDE GRADING ==================== */
async function finishExam(autoSubmitted = false) {
  if (!examState || examState.submitted) return;

  const unanswered = examState.questions.length - Object.keys(examState.answers).length;
  if (!autoSubmitted && examState.mode !== "flash") {
    const msg = unanswered > 0
      ? `You still have ${unanswered} unanswered question(s). Submit exam now?`
      : "Submit your exam to save your official score and view your analytics report?";
    if (!confirm(msg)) return;
  }

  stopTimers();
  examState.submitted = true;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE);
  document.getElementById("scratchpadDrawer").classList.add("hidden");

  const submitBtn = document.getElementById("submitExamBtn");
  const prevBtnText = submitBtn ? submitBtn.textContent : "Finish";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
  }

  // Send raw answers to Supabase for secure server-side grading if available
  let serverResult = null;
  const gradedMap = {};

  if (examState.mode !== "flash" && window.ExamBackend && typeof window.ExamBackend.submitToServer === "function") {
    try {
      const dbSubject = examState.title === "Full Mock" ? "Full Mock Exam" : examState.title;
      const answersPayload = examState.questions.map((q, idx) => {
        const ansIdx = examState.answers[idx];
        return {
          question_id: q.id,
          selected_answer: ansIdx !== undefined ? q.options[ansIdx] : null
        };
      });

      serverResult = await window.ExamBackend.submitToServer({
        subject: dbSubject,
        timeTakenSeconds: examState.elapsedSeconds,
        answers: answersPayload
      });

      if (serverResult && Array.isArray(serverResult.breakdown)) {
        serverResult.breakdown.forEach(item => {
          gradedMap[item.question_id] = item;
        });
      }
    } catch (err) {
      console.error("Supabase submission failed:", err);
    }
  }

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = prevBtnText;
  }

  let correct = 0, wrong = 0, skipped = 0;
  const topicStats = {};
  let fastCorrectTime = [], wrongTime = [];

  examState.questions.forEach((q, idx) => {
    const ans = examState.answers[idx];
    const spent = examState.timeSpent[idx] || 0;
    const tKey = `${q.subject}: ${q.topic}`;
    if (!topicStats[tKey]) topicStats[tKey] = { correct: 0, total: 0 };
    topicStats[tKey].total++;

    const serverItem = gradedMap[q.id];
    const isCorrect = serverItem ? !!serverItem.is_correct : (ans !== undefined && ans === q.answer);

    if (ans === undefined) {
      skipped++;
      if (examState.mode !== "flash") registerMistake(q.id);
    } else if (isCorrect) {
      correct++;
      topicStats[tKey].correct++;
      fastCorrectTime.push(spent);
      registerCorrect(q.id);
    } else {
      wrong++;
      wrongTime.push(spent);
      registerMistake(q.id);
    }
  });

  saveStorage(STORAGE_KEYS.MISTAKES, mistakeBank);

  const total = serverResult ? Number(serverResult.total_questions) : examState.questions.length;
  if (serverResult) {
    correct = Number(serverResult.correct_answers);
    if (Array.isArray(serverResult.breakdown)) {
      skipped = serverResult.breakdown.filter(b => !b.selected_answer).length;
      wrong = serverResult.breakdown.filter(b => b.selected_answer && !b.is_correct).length;
    }
  }

  const percent = examState.mode === "flash"
    ? 100
    : serverResult
      ? Math.round(Number(serverResult.percentage))
      : Math.round((correct / total) * 100);

  const avgSec = Math.round(examState.elapsedSeconds / Math.max(1, total));

  if (examState.mode !== "flash") {
    attemptHistory.unshift({
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      subject: examState.title,
      mode: examState.mode,
      correct,
      wrong,
      skipped,
      total,
      percent,
      timeTaken: examState.elapsedSeconds
    });
    attemptHistory = attemptHistory.slice(0, 50);
    saveStorage(STORAGE_KEYS.HISTORY, attemptHistory);
  }

  lastResultData = {
    ...examState,
    correct,
    wrong,
    skipped,
    total,
    percent,
    avgSec,
    topicStats,
    fastCorrectTime,
    wrongTime,
    autoSubmitted,
    serverVerified: !!serverResult
  };

  renderResults();
  showView("resultsView");
  if (autoSubmitted) showToast("⏱ Time is up! Your exam was automatically submitted.");
}

function registerMistake(qId) {
  if (!mistakeBank[qId]) mistakeBank[qId] = { wrongCount: 1, streak: 0 };
  else { mistakeBank[qId].wrongCount++; mistakeBank[qId].streak = 0; }
}

function registerCorrect(qId) {
  if (!mistakeBank[qId]) return;
  mistakeBank[qId].streak++;
  if (mistakeBank[qId].streak >= 2) delete mistakeBank[qId];
}

function renderResults() {
  const r = lastResultData;
  const isFlash = r.mode === "flash";
  const grade = isFlash ? "Reviewed" : r.percent >= 90 ? "A+" : r.percent >= 80 ? "A" : r.percent >= 70 ? "B" : r.percent >= 60 ? "C" : r.percent >= 50 ? "D" : "F";

  document.getElementById("resultPercent").textContent = isFlash ? `${r.total} Qs` : `${r.percent}%`;
  document.getElementById("resultGrade").textContent = isFlash ? "Flash Review" : `Grade ${grade}`;

  const circle = document.getElementById("scoreRingCircle");
  const circumference = 2 * Math.PI * 52;
  circle.style.stroke = isFlash || r.percent >= 70 ? "var(--success)" : r.percent >= 50 ? "var(--warning)" : "var(--danger)";
  circle.style.strokeDashoffset = circumference;
  requestAnimationFrame(() => {
    circle.style.strokeDashoffset = circumference * (1 - r.percent / 100);
  });

  document.getElementById("resultMetaBadges").innerHTML = `
    <span class="badge badge-primary">${escapeHtml(r.title)}</span>
    <span class="badge badge-neutral">${escapeHtml(capitalize(r.mode))} Mode</span>
    ${r.serverVerified ? `<span class="badge badge-success">✓ Server Verified & Saved</span>` : ""}
    ${r.autoSubmitted ? `<span class="badge badge-danger">Auto-Submitted</span>` : ""}
  `;

  document.getElementById("resultHeadline").textContent = isFlash
    ? `Flash Review Complete, ${r.studentName}!`
    : r.percent >= 80 ? `Outstanding work, ${r.studentName}!`
    : r.percent >= 60 ? `Good effort, ${r.studentName}!`
    : `Keep practicing, ${r.studentName}!`;

  document.getElementById("resultSubline").textContent = isFlash
    ? `You reviewed ${r.total} questions with solutions and textbook references.`
    : `You scored ${r.correct} out of ${r.total} questions (${r.percent}%). Missed questions were automatically saved to your Mistake Bank.`;

  document.getElementById("statCorrect").textContent = r.correct;
  document.getElementById("statWrong").textContent = r.wrong;
  document.getElementById("statSkipped").textContent = r.skipped;
  document.getElementById("statTime").textContent = formatTime(r.elapsedSeconds);
  document.getElementById("statAvgTime").textContent = `${r.avgSec}s`;

  const focusWrap = document.getElementById("statFocusWrap");
  focusWrap.classList.toggle("hidden", r.mode !== "strict");
  document.getElementById("statFocus").textContent = r.tabSwitches;

  document.getElementById("retakeWrongBtn").disabled = isFlash || (r.wrong + r.skipped) === 0;

  const topicBox = document.getElementById("topicBreakdownList");
  topicBox.innerHTML = Object.entries(r.topicStats).map(([topic, st]) => {
    const pct = Math.round((st.correct / st.total) * 100);
    const color = pct >= 70 ? "var(--success)" : pct >= 50 ? "var(--warning)" : "var(--danger)";
    return `
      <div>
        <div class="topic-row-head">
          <span>${escapeHtml(topic)}</span>
          <strong>${st.correct}/${st.total} (${pct}%)</strong>
        </div>
        <div class="topic-bar">
          <div class="topic-bar-fill" style="width:${pct}%; background:${color}"></div>
        </div>
      </div>
    `;
  }).join("");

  const avgCorrect = r.fastCorrectTime.length ? Math.round(r.fastCorrectTime.reduce((a, b) => a + b, 0) / r.fastCorrectTime.length) : 0;
  const avgWrong = r.wrongTime.length ? Math.round(r.wrongTime.reduce((a, b) => a + b, 0) / r.wrongTime.length) : 0;
  const pacingAdvice = isFlash
    ? "Switch to Strict Exam or Guided Practice mode to test your recall under timed conditions."
    : avgWrong > avgCorrect + 10
    ? "You spent noticeably longer on missed questions — flag tough items early and return after securing easy points."
    : avgWrong > 0 && avgWrong < 8
    ? "Several wrong answers were chosen very quickly (under 8s). Slow down slightly to check distractors."
    : "Your pacing was well balanced across both correct and challenging questions.";

  const weakestTopic = Object.entries(r.topicStats)
    .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))[0];

  document.getElementById("speedInsightBox").innerHTML = `
    <div class="insight-item"><strong>Avg time on correct answers:</strong> ${avgCorrect}s</div>
    <div class="insight-item"><strong>Avg time on incorrect answers:</strong> ${avgWrong}s</div>
    <div class="insight-item"><strong>Pacing Advice:</strong> ${pacingAdvice}</div>
    ${!isFlash && weakestTopic ? `<div class="insight-item"><strong>Priority Revision Topic:</strong> ${escapeHtml(weakestTopic[0])} (${Math.round((weakestTopic[1].correct / weakestTopic[1].total) * 100)}%)</div>` : ""}
  `;

  currentReviewFilter = "all";
  document.querySelectorAll("#reviewFilters .filter-chip").forEach(c => c.classList.toggle("active", c.dataset.rfilter === "all"));
  renderReviewList();
}

function renderReviewList() {
  const r = lastResultData;
  const letters = ["A", "B", "C", "D"];
  const listEl = document.getElementById("reviewList");

  const items = r.questions.map((q, idx) => {
    const ans = r.answers[idx];
    const status = ans === undefined ? "unanswered" : ans === q.answer ? "correct" : "incorrect";
    const flagged = !!r.flagged[idx];
    return { q, idx, ans, status, flagged };
  }).filter(item => {
    if (currentReviewFilter === "all") return true;
    if (currentReviewFilter === "flagged") return item.flagged;
    return item.status === currentReviewFilter;
  });

  if (!items.length) {
    listEl.innerHTML = `<p class="muted">No questions match this filter.</p>`;
    return;
  }

  listEl.innerHTML = items.map(({ q, idx, ans, status, flagged }) => `
    <div class="review-card ${status === "correct" ? "rc-correct" : status === "incorrect" ? "rc-wrong" : "rc-skipped"}">
      <div class="question-meta-row" style="margin-bottom:8px;">
        <div class="q-tags">
          <strong>Q${idx + 1}</strong>
          <span class="pill">${escapeHtml(q.subject)} • ${escapeHtml(q.topic)}</span>
          <span class="pill">${q.difficulty}</span>
          ${flagged ? `<span class="pill pill-amber">🚩 Flagged</span>` : ""}
        </div>
        <span class="muted">⏱ ${r.timeSpent[idx] || 0}s</span>
      </div>
      <p><strong>${escapeHtml(q.question)}</strong></p>
      <div class="review-opts">
        ${q.options.map((opt, oIdx) => {
          let cls = "review-opt";
          let tag = "";
          if (oIdx === q.answer) { cls += " ro-correct"; tag = " ✓ Correct"; }
          else if (oIdx === ans) { cls += " ro-wrong"; tag = " ✕ Your Answer"; }
          return `<div class="${cls}"><strong>${letters[oIdx]}.</strong> ${escapeHtml(opt)}<span>${tag}</span></div>`;
        }).join("")}
      </div>
      <div class="review-expl">
        <strong>Explanation:</strong> ${escapeHtml(q.explanation)}
        ${q.reference ? `<div class="muted" style="margin-top:4px;">📚 Reference: ${escapeHtml(q.reference)}</div>` : ""}
      </div>
    </div>
  `).join("");
}

function retakeMissedQuestions() {
  if (!lastResultData) return;
  const missed = lastResultData.questions.filter((q, idx) => lastResultData.answers[idx] !== q.answer);
  if (!missed.length) return;
  startExam(`${lastResultData.title} (Retry Missed)`, missed);
}

function copyFormattedSummary() {
  if (!lastResultData) return;
  const r = lastResultData;
  const text = [
    `🎓 ExamPrep Pro Result`,
    `👤 Student: ${r.studentName}`,
    `📘 Exam: ${r.title} (${capitalize(r.mode)} Mode)`,
    `🏆 Score: ${r.correct}/${r.total} (${r.percent}%)`,
    `✅ Correct: ${r.correct} | ❌ Wrong: ${r.wrong} | ⏭ Skipped: ${r.skipped}`,
    `⏱ Time: ${formatTime(r.elapsedSeconds)} (Avg ${r.avgSec}s/Q)`,
    r.mode === "strict" ? `🛡️ Tab Switches: ${r.tabSwitches}` : ""
  ].filter(Boolean).join("\n");

  navigator.clipboard?.writeText(text)
    .then(() => showToast("📋 Summary copied! Ready to paste in Telegram or WhatsApp."))
    .catch(() => showToast("Copy failed — please copy manually."));
}

/* ==================== SCIENTIFIC CALCULATOR ==================== */
function handleCalcKey(k) {
  const display = document.getElementById("calcDisplay");
  const history = document.getElementById("calcHistory");

  if (k === "CLR") {
    calcExpr = "";
    history.textContent = "";
    display.value = "0";
    return;
  }
  if (k === "BACK") {
    calcExpr = calcExpr.slice(0, -1);
    display.value = calcExpr || "0";
    return;
  }
  if (k === "ANS") {
    calcExpr += String(calcLastAns);
    display.value = calcExpr;
    return;
  }
  if (k === "=") {
    if (!calcExpr) return;
    try {
      const result = evaluateMathExpression(calcExpr);
      if (!Number.isFinite(result)) throw new Error("Math Error");
      const rounded = Math.round(result * 1e10) / 1e10;
      history.textContent = `${calcExpr} =`;
      calcLastAns = rounded;
      calcExpr = String(rounded);
      display.value = calcExpr;
    } catch {
      display.value = "Error";
      calcExpr = "";
    }
    return;
  }

  calcExpr += k;
  display.value = calcExpr;
}

function evaluateMathExpression(raw) {
  const toRad = x => (calcDegMode ? (x * Math.PI) / 180 : x);
  let expr = raw
    .replace(/(\d)(PI|\(|sin|cos|tan|log|ln|sqrt)/g, "$1*$2")
    .replace(/(\))(\d|\(|PI)/g, "$1*$2")
    .replace(/PI/g, "Math.PI")
    .replace(/\^/g, "**")
    .replace(/sqrt\(/g, "Math.sqrt(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/sin\(/g, "__sin(")
    .replace(/cos\(/g, "__cos(")
    .replace(/tan\(/g, "__tan(");

  if (!/^[0-9+\-*/().,\s_a-zA-Z]+$/.test(expr)) throw new Error("Invalid chars");
  const fn = new Function("__sin", "__cos", "__tan", `"use strict"; return (${expr});`);
  return fn(x => Math.sin(toRad(x)), x => Math.cos(toRad(x)), x => Math.tan(toRad(x)));
}

/* ==================== REFERENCE SHEET & BANK MANAGER ==================== */
function renderReferenceSheet(subject) {
  const items = REFERENCE_DATA[subject] || [];
  document.getElementById("refContent").innerHTML = items.map(([label, formula]) => `
    <div class="ref-item">
      <strong>${escapeHtml(label)}</strong>
      <span class="ref-formula">${escapeHtml(formula)}</span>
    </div>
  `).join("");
}

function renderBankCounts() {
  const countsEl = document.getElementById("bankCountsRow");
  const totalBadge = `<span class="badge badge-primary">Total: ${questionBank.length}</span>`;
  const subjBadges = Object.keys(SUBJECT_META).map(s => {
    const count = questionBank.filter(q => q.subject === s).length;
    return `<span class="pill">${s}: ${count}</span>`;
  }).join("");
  countsEl.innerHTML = totalBadge + subjBadges;
}

async function handleAddQuestion(e) {
  e.preventDefault();
  const subj = document.getElementById("nqSubject").value;
  const newQ = {
    id: `${subj.toLowerCase().slice(0, 4)}-${Date.now()}`,
    subject: subj,
    source: "New Curriculum",
    topic: document.getElementById("nqTopic").value.trim(),
    difficulty: document.getElementById("nqDifficulty").value,
    year: Number(document.getElementById("nqYear").value),
    question: document.getElementById("nqText").value.trim(),
    options: [
      document.getElementById("nqOpt0").value.trim(),
      document.getElementById("nqOpt1").value.trim(),
      document.getElementById("nqOpt2").value.trim(),
      document.getElementById("nqOpt3").value.trim()
    ],
    answer: Number(document.getElementById("nqAnswer").value),
    explanation: document.getElementById("nqExpl").value.trim(),
    reference: document.getElementById("nqRef").value.trim()
  };

  try {
    const saved = await saveQuestionsToSupabase([newQ]);
    questionBank.push(saved[0]);
    saveStorage(STORAGE_KEYS.BANK, questionBank);
    e.target.reset();
    renderBankCounts();
    renderDashboard();
    showToast(`✅ Saved to database! All phones & desktops updated (${questionBank.length} total).`);
  } catch (err) {
    console.error("Save question error:", err);
    showToast("❌ Could not save to database. Make sure you are signed in as Admin.");
  }
}

function exportQuestionBank() {
  const blob = new Blob([JSON.stringify(questionBank, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "examprep_question_bank.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("⬇ Exported question bank JSON.");
}

function importQuestionBank(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported) || !imported.length || !imported[0].question) {
        throw new Error("Invalid format");
      }
      await saveQuestionsToSupabase(imported);
      await syncQuestionsFromSupabase(false);
      renderBankCounts();
      renderDashboard();
      showToast(`✅ Saved ${imported.length} questions to database! Visible on all phones.`);
    } catch (err) {
      console.error("Import error:", err);
      showToast("❌ Import failed. Check JSON format or Admin sign-in.");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
}

/* ==================== UTILITIES ==================== */
function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function showView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  document.getElementById(viewId).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleModal(id, show) {
  document.getElementById(id).classList.toggle("hidden", !show);
}

function saveActiveSession() {
  if (examState && !examState.submitted) saveStorage(STORAGE_KEYS.ACTIVE, examState);
}

function getSavedActiveSession() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)); }
  catch { return null; }
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2800);
}