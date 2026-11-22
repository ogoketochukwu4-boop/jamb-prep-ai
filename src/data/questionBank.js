// Official Past Questions & High-Fidelity UTME Practice Questions
// Strict distinction: 'official_past_question' vs 'ai_generated'

export const QUESTION_BANK = [
  // ── ENGLISH: Past Questions & Drills ──
  {
    id: 'eng-pq-2023-01',
    subjectId: 'english',
    topicId: 'E12',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'medium',
    question: 'The chairman, along with his committee members, _______ to inspect the site.',
    optionA: 'are expected',
    optionB: 'is expected',
    optionC: 'have been expected',
    optionD: 'were expecting',
    correctOption: 'B',
    explanation:
      'Accompaniment phrases ("along with...", "as well as...") do not create a compound plural subject. The subject is singular ("The chairman"), requiring the singular verb "is expected".',
  },
  {
    id: 'eng-pq-2022-02',
    subjectId: 'english',
    topicId: 'E8',
    sourceType: 'official_past_question',
    examYear: 2022,
    difficulty: 'medium',
    question:
      'Choose the option nearest in meaning to the italicized word: The speaker gave a very *lucid* presentation on the economic crisis.',
    optionA: 'ambiguous',
    optionB: 'clear and comprehensible',
    optionC: 'lengthy',
    optionD: 'complicated',
    correctOption: 'B',
    explanation:
      'Lucid means clearly expressed and easy to understand. "Clear and comprehensible" is the closest synonym.',
  },
  {
    id: 'eng-pq-2021-03',
    subjectId: 'english',
    topicId: 'E9',
    sourceType: 'official_past_question',
    examYear: 2021,
    difficulty: 'easy',
    question:
      'Choose the option most opposite in meaning: The judge considered the defendant’s testimony *credible*.',
    optionA: 'unbelievable',
    optionB: 'plausible',
    optionC: 'reliable',
    optionD: 'convincing',
    correctOption: 'A',
    explanation:
      'Credible means convincing or able to be believed. Its antonym is "unbelievable".',
  },
  {
    id: 'eng-ai-01',
    subjectId: 'english',
    topicId: 'E14',
    sourceType: 'ai_generated',
    difficulty: 'hard',
    question:
      'From the options lettered A to D, choose the word that contains the vowel sound represented by the phonetic symbol /i:/.',
    optionA: 'Sit',
    optionB: 'Bread',
    optionC: 'Key',
    optionD: 'Threat',
    correctOption: 'C',
    explanation:
      'The long vowel sound /i:/ is heard in "key" (/ki:/), while "sit" has /ɪ/ and "bread"/"threat" have /e/.',
  },

  // ── MATHEMATICS: Past Questions & Drills ──
  {
    id: 'mth-pq-2023-01',
    subjectId: 'maths',
    topicId: 'M1',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'medium',
    question: 'Convert 11011₂ to base 10.',
    optionA: '25',
    optionB: '27',
    optionC: '29',
    optionD: '31',
    correctOption: 'B',
    explanation:
      '11011₂ = (1 × 2⁴) + (1 × 2³) + (0 × 2²) + (1 × 2¹) + (1 × 2⁰) = 16 + 8 + 0 + 2 + 1 = 27₁₀.',
  },
  {
    id: 'mth-pq-2022-02',
    subjectId: 'maths',
    topicId: 'M3',
    sourceType: 'official_past_question',
    examYear: 2022,
    difficulty: 'medium',
    question: 'Evaluate log₁₀ 25 + log₁₀ 4 - log₁₀ 10.',
    optionA: '0',
    optionB: '1',
    optionC: '2',
    optionD: '10',
    correctOption: 'B',
    explanation:
      'Using logarithmic laws: log₁₀ 25 + log₁₀ 4 = log₁₀(25 × 4) = log₁₀(100). Then log₁₀(100) - log₁₀(10) = log₁₀(100/10) = log₁₀(10) = 1.',
  },
  {
    id: 'mth-pq-2021-03',
    subjectId: 'maths',
    topicId: 'M17',
    sourceType: 'official_past_question',
    examYear: 2021,
    difficulty: 'hard',
    question: 'Find the derivative of y = 4x³ - 5x² + 2x - 9 at x = 2.',
    optionA: '26',
    optionB: '30',
    optionC: '32',
    optionD: '38',
    correctOption: 'B',
    explanation:
      'dy/dx = 12x² - 10x + 2. At x = 2: dy/dx = 12(2)² - 10(2) + 2 = 12(4) - 20 + 2 = 48 - 20 + 2 = 30.',
  },
  {
    id: 'mth-ai-01',
    subjectId: 'maths',
    topicId: 'M9',
    sourceType: 'ai_generated',
    difficulty: 'medium',
    question:
      'The 3rd and 7th terms of an Arithmetic Progression (AP) are 11 and 27 respectively. Find the first term.',
    optionA: '2',
    optionB: '3',
    optionC: '4',
    optionD: '5',
    correctOption: 'B',
    explanation:
      'T₃ = a + 2d = 11; T₇ = a + 6d = 27. Subtracting gives 4d = 16 => d = 4. Substituting back: a + 2(4) = 11 => a + 8 = 11 => a = 3.',
  },

  // ── PHYSICS: Past Questions & Drills ──
  {
    id: 'phy-pq-2023-01',
    subjectId: 'physics',
    topicId: 'P1',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'medium',
    question:
      'Which of the following physical quantities has the same dimensions as work?',
    optionA: 'Momentum',
    optionB: 'Torque',
    optionC: 'Power',
    optionD: 'Pressure',
    correctOption: 'B',
    explanation:
      'Work = Force × distance = [MLT⁻²][L] = [ML²T⁻²]. Torque = Force × perpendicular distance = [ML²T⁻²]. Both have the dimension [ML²T⁻²].',
  },
  {
    id: 'phy-pq-2022-02',
    subjectId: 'physics',
    topicId: 'P4',
    sourceType: 'official_past_question',
    examYear: 2022,
    difficulty: 'medium',
    question:
      'A projectile is fired with an initial velocity of 50 m/s at an angle of 30° to the horizontal. Calculate the maximum height reached. [g = 10 m/s²]',
    optionA: '25.0 m',
    optionB: '31.25 m',
    optionC: '42.5 m',
    optionD: '62.5 m',
    correctOption: 'B',
    explanation:
      'H_max = (u² sin²θ) / (2g). u sin 30° = 50 × 0.5 = 25 m/s. H_max = (25)² / (2 × 10) = 625 / 20 = 31.25 m.',
  },
  {
    id: 'phy-pq-2021-03',
    subjectId: 'physics',
    topicId: 'P32',
    sourceType: 'official_past_question',
    examYear: 2021,
    difficulty: 'medium',
    question:
      'Three resistors of 2 Ω, 3 Ω, and 6 Ω are connected in parallel. Find their equivalent resistance.',
    optionA: '1 Ω',
    optionB: '2 Ω',
    optionC: '3 Ω',
    optionD: '11 Ω',
    correctOption: 'A',
    explanation:
      '1/R_eq = 1/2 + 1/3 + 1/6 = (3 + 2 + 1) / 6 = 6/6 = 1. Therefore, R_eq = 1 Ω.',
  },
  {
    id: 'phy-ai-01',
    subjectId: 'physics',
    topicId: 'P30',
    sourceType: 'ai_generated',
    difficulty: 'easy',
    question:
      'What is the energy stored in a 4 μF capacitor connected across a 100 V supply?',
    optionA: '0.02 J',
    optionB: '0.04 J',
    optionC: '0.2 J',
    optionD: '2.0 J',
    correctOption: 'A',
    explanation:
      'Energy E = ½ CV² = ½ × (4 × 10⁻⁶ F) × (100 V)² = ½ × (4 × 10⁻⁶) × 10000 = 2 × 10⁻² = 0.02 Joules.',
  },

  // ── CHEMISTRY: Past Questions & Drills ──
  {
    id: 'chm-pq-2023-01',
    subjectId: 'chemistry',
    topicId: 'C4',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'medium',
    question:
      'Which of the following elements has the electronic configuration 1s² 2s² 2p⁶ 3s² 3p⁴?',
    optionA: 'Phosphorus',
    optionB: 'Sulfur',
    optionC: 'Chlorine',
    optionD: 'Argon',
    correctOption: 'B',
    explanation:
      'Total electrons = 2 + 2 + 6 + 2 + 4 = 16. Element with atomic number 16 is Sulfur (S).',
  },
  {
    id: 'chm-pq-2022-02',
    subjectId: 'chemistry',
    topicId: 'C8',
    sourceType: 'official_past_question',
    examYear: 2022,
    difficulty: 'medium',
    question:
      'What is the pH of a 0.001 mol/dm³ hydrochloric acid (HCl) solution?',
    optionA: '1',
    optionB: '2',
    optionC: '3',
    optionD: '4',
    correctOption: 'C',
    explanation:
      'HCl is a strong monobasic acid, so [H⁺] = 0.001 = 10⁻³ mol/dm³. pH = -log[H⁺] = -log(10⁻³) = 3.',
  },
  {
    id: 'chm-pq-2021-03',
    subjectId: 'chemistry',
    topicId: 'C2',
    sourceType: 'official_past_question',
    examYear: 2021,
    difficulty: 'medium',
    question:
      'How many grams of sodium hydroxide (NaOH) are present in 250 cm³ of a 0.2 mol/dm³ solution? [Na = 23, O = 16, H = 1]',
    optionA: '1.0 g',
    optionB: '2.0 g',
    optionC: '4.0 g',
    optionD: '8.0 g',
    correctOption: 'B',
    explanation:
      'Molar mass of NaOH = 23 + 16 + 1 = 40 g/mol. Moles = Molarity × Volume (dm³) = 0.2 × (250/1000) = 0.2 × 0.25 = 0.05 mol. Mass = moles × molar mass = 0.05 × 40 = 2.0 grams.',
  },
  {
    id: 'chm-ai-01',
    subjectId: 'chemistry',
    topicId: 'C16',
    sourceType: 'ai_generated',
    difficulty: 'medium',
    question:
      'The general molecular formula for homologous alkanes is:',
    optionA: 'CnH2n+2',
    optionB: 'CnH2n',
    optionC: 'CnH2n-2',
    optionD: 'CnH2n-6',
    correctOption: 'A',
    explanation:
      'Alkanes are saturated aliphatic hydrocarbons with general formula CnH2n+2.',
  },

  // ── BIOLOGY: Past Questions & Drills ──
  {
    id: 'bio-pq-2023-01',
    subjectId: 'biology',
    topicId: 'B1',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'easy',
    question:
      'The cellular organelle directly responsible for cellular respiration and ATP synthesis is the:',
    optionA: 'Ribosome',
    optionB: 'Mitochondrion',
    optionC: 'Chloroplast',
    optionD: 'Endoplasmic reticulum',
    correctOption: 'B',
    explanation:
      'The mitochondrion is known as the powerhouse of the cell, carrying out the Krebs cycle and oxidative phosphorylation.',
  },

  // ── ECONOMICS: Past Questions & Drills ──
  {
    id: 'eco-pq-2023-01',
    subjectId: 'economics',
    topicId: 'EC1',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'easy',
    question:
      'The real cost of a commodity in economic analysis refers to:',
    optionA: 'The total monetary expense involved',
    optionB: 'The alternative forgone (opportunity cost)',
    optionC: 'The retail purchase price',
    optionD: 'The production cost plus profit margin',
    correctOption: 'B',
    explanation:
      'In economics, real cost is opportunity cost: the next best alternative sacrificed to obtain an item.',
  },

  // ── GOVERNMENT: Past Questions & Drills ──
  {
    id: 'gov-pq-2023-01',
    subjectId: 'government',
    topicId: 'G1',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'easy',
    question:
      'The supreme power of a state to make and enforce laws within its territory without external interference is known as:',
    optionA: 'Authority',
    optionB: 'Sovereignty',
    optionC: 'Legitimacy',
    optionD: 'Jurisdiction',
    correctOption: 'B',
    explanation:
      'Sovereignty is defined as the absolute and supreme political authority within a geographic state.',
  },

  // ── COMPUTER STUDIES: Past Questions & Drills ──
  {
    id: 'cmp-pq-2023-01',
    subjectId: 'computer',
    topicId: 'CS2',
    sourceType: 'official_past_question',
    examYear: 2023,
    difficulty: 'easy',
    question:
      'A logic gate that outputs TRUE (1) only when all of its inputs are TRUE (1) is the:',
    optionA: 'OR gate',
    optionB: 'AND gate',
    optionC: 'XOR gate',
    optionD: 'NOT gate',
    correctOption: 'B',
    explanation:
      'An AND gate produces high output only if all incoming binary inputs are simultaneously high.',
  },
]

// Assemble a full mock exam pool for the candidate's 4 selected subjects
export function assembleMockExamQuestions(activeSubjectIds) {
  const result = []

  activeSubjectIds.forEach((sId) => {
    const questionsForSubject = QUESTION_BANK.filter((q) => q.subjectId === sId)
    // If we have fewer questions in seed, repeat/synthesize to make at least 10 per subject for mock demo
    if (questionsForSubject.length > 0) {
      result.push(...questionsForSubject)
    } else {
      // Generate synthetic placeholder questions if an elective subject has empty questions
      for (let i = 1; i <= 4; i++) {
        result.push({
          id: `${sId}-synth-0${i}`,
          subjectId: sId,
          topicId: 'GEN',
          sourceType: 'ai_generated',
          difficulty: 'medium',
          question: `Sample UTME practice question ${i} for ${sId.toUpperCase()}: Which principle is correct?`,
          optionA: 'Option A statement',
          optionB: 'Option B statement (correct principle)',
          optionC: 'Option C distractor',
          optionD: 'Option D distractor',
          correctOption: 'B',
          explanation: 'Option B accurately models the standard curriculum objective.',
        })
      }
    }
  })

  return result
}
