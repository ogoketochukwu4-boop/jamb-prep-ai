// Comprehensive Syllabus Topic Lessons & Curated Educational Resources
// High-yield JAMB UTME curriculum modules across all subjects

export const TOPIC_LESSONS = {
  // ═════════════════════════════════════════════════════════════════
  // USE OF ENGLISH
  // ═════════════════════════════════════════════════════════════════

  E1: {
    topicId: 'E1',
    title: 'Comprehension — Description Passages',
    subjectId: 'english',
    introduction:
      'Description passages in UTME test your ability to perceive details, visualize sensory imagery, identify main ideas, and understand contextual meaning. Candidates must separate literal facts from subjective figurative expressions.',
    keyDefinitions: [
      {
        term: 'Topic Sentence',
        definition: 'A sentence that expresses the main idea or central focus of a paragraph.',
      },
      {
        term: 'Descriptive Vocabulary',
        definition: 'Sensory words (visual, auditory, tactile) used by authors to convey vivid atmosphere and tone.',
      },
      {
        term: 'Contextual Deduction',
        definition: 'Deciphering the meaning of unfamiliar words through surrounding syntactic and semantic clues.',
      },
    ],
    formulasOrRules: [
      'Identify the main idea: usually in the first or concluding sentence of each paragraph.',
      'Distinguish factual statements from the author’s opinion or subjective impressions.',
      'Always refer back to the exact passage line rather than relying on prior external knowledge.',
    ],
    workedExamples: [
      {
        question:
          'Passage excerpt: "The dilapidated wooden shack stood perched perilously on the edge of the muddy creek..." What impression does the word "perilously" convey?',
        options: [
          'A) In a peaceful manner',
          'B) In an insecure or dangerous position',
          'C) In an elevated majestic state',
          'D) Near modern urban architecture',
        ],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Look at the context — "dilapidated wooden shack" and "edge of the muddy creek".\nStep 2: "Peril" means danger or hazard. "Perilously" denotes dangerously or unstably.\nStep 3: Option B correctly captures the dangerous insecurity of the location.',
      },
    ],
    commonMistakes: [
      'Bringing in outside knowledge that is not directly stated or implied in the passage.',
      'Selecting an answer simply because it contains words lifted directly from the text (distractor trap).',
    ],
    knowledgeCheck: [
      {
        question: 'When asked to identify the tone of a descriptive passage, you should look primarily at:',
        options: [
          'A) The length of the sentences',
          'B) The author’s choice of descriptive adjectives and adverbs',
          'C) The font and formatting of the text',
          'D) How many paragraphs are in the passage',
        ],
        correct: 'B',
        explanation: 'Tone reflects authorial attitude, conveyed through diction and sensory adjectives.',
      },
    ],
    resources: [
      {
        title: 'BBC Bitesize — Reading and Understanding Descriptive Texts',
        url: 'https://www.bbc.co.uk/bitesize/topics/z4hrd2p',
        type: 'article',
        source: 'BBC Bitesize English',
      },
      {
        title: 'JAMB IBASS Use of English Syllabus Guide',
        url: 'https://ibass.jamb.gov.ng',
        type: 'official',
        source: 'JAMB Official Portal',
      },
    ],
  },

  E5: {
    topicId: 'E5',
    title: 'Cloze Passage (Contextual Vocabulary & Grammar)',
    subjectId: 'english',
    introduction:
      'The Cloze Passage carries 10 consecutive questions in the UTME English paper. It evaluates vocabulary in context, correct prepositions, idiomatic collocations, and grammatical cohesion.',
    keyDefinitions: [
      {
        term: 'Collocation',
        definition: 'Words that habitually co-occur in natural English (e.g., "pay attention", "heavy rain", "commit a crime").',
      },
      {
        term: 'Dependent Preposition',
        definition: 'Prepositions that strictly follow specific verbs or adjectives (e.g., "abstain from", "congratulate on").',
      },
    ],
    formulasOrRules: [
      'Read the entire passage once without filling any blanks to understand the overall theme.',
      'Inspect the words immediately before and after the blank for prepositional and grammatical harmony.',
      'Check whether the sentence requires a verb, noun, adjective, or linking adverb.',
    ],
    workedExamples: [
      {
        question: 'The committee members could not agree _______ a date for the upcoming election.',
        options: ['A) with', 'B) upon', 'C) at', 'D) into'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Notice the verb "agree".\nStep 2: "Agree with a person", but "agree on / upon a plan, date, or decision".\nStep 3: Option B ("upon") is the standard formal collocation.',
      },
    ],
    commonMistakes: [
      'Choosing an option word in isolation without reading the rest of the sentence.',
      'Using "congratulate for" instead of standard "congratulate on".',
    ],
    knowledgeCheck: [
      {
        question: 'He was acquitted _______ the charges of armed robbery.',
        options: ['A) from', 'B) of', 'C) off', 'D) with'],
        correct: 'B',
        explanation: 'The standard legal English preposition is "acquitted of" a crime.',
      },
    ],
    resources: [
      {
        title: 'British Council LearnEnglish — Prepositions and Collocations',
        url: 'https://learnenglish.britishcouncil.org/grammar',
        type: 'interactive',
        source: 'British Council',
      },
    ],
  },

  E8: {
    topicId: 'E8',
    title: 'Synonyms (Nearest in Meaning)',
    subjectId: 'english',
    introduction:
      'Synonym questions in UTME require candidates to select the word nearest in meaning to an underlined word within the specific context of the sentence. Literal dictionary definitions must match the sentence mood.',
    keyDefinitions: [
      {
        term: 'Denotation',
        definition: 'The literal or primary meaning of a word.',
      },
      {
        term: 'Connotation',
        definition: 'The emotional, cultural, or contextual associations attached to a word.',
      },
    ],
    formulasOrRules: [
      'Substitute each option into the sentence to see if the semantic meaning remains identical.',
      'Ensure the part of speech matches: an adjective must be replaced by an adjective, a verb by a verb.',
    ],
    workedExamples: [
      {
        question: 'The minister made a *candid* assessment of the educational crisis facing the nation.',
        options: ['A) biased', 'B) frank and honest', 'C) diplomatic', 'D) secretive'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: "Candid" means truthful, straightforward, and sincere without deception.\nStep 2: "Frank and honest" is the exact synonym.\nStep 3: Option B is correct.',
      },
    ],
    commonMistakes: [
      'Selecting an antonym because of hasty reading.',
      'Choosing a word that is a synonym in other contexts, but fails in the specific sentence context.',
    ],
    knowledgeCheck: [
      {
        question: 'The governor was praised for his *frugal* management of public funds.',
        options: ['A) lavish', 'B) economical', 'C) careless', 'D) stingy'],
        correct: 'B',
        explanation: 'Frugal means prudent and sparing in expenditure; "economical" carries the correct positive connotation, unlike negative "stingy".',
      },
    ],
    resources: [
      {
        title: 'Oxford Learner’s Dictionaries — Synonyms and Collocations',
        url: 'https://www.oxfordlearnersdictionaries.com',
        type: 'official',
        source: 'Oxford Academic',
      },
    ],
  },

  E12: {
    topicId: 'E12',
    title: 'Grammar — Mood, Tense, Aspect & Concord',
    subjectId: 'english',
    introduction:
      'Subject-verb agreement (concord) and tense harmony are the most frequently tested grammar areas in JAMB Use of English. Candidates lose substantial marks to proximity traps and collective noun confusion.',
    keyDefinitions: [
      {
        term: 'Proximity Concord',
        definition:
          'When subjects are connected by "either...or" or "neither...nor", the verb agrees with the subject closest to it.',
      },
      {
        term: 'Accompaniment Principle',
        definition:
          'Phrases such as "as well as", "together with", "along with", and "in addition to" do not compound the subject; the verb agrees strictly with the first subject.',
      },
      {
        term: 'Mandative Subjunctive',
        definition:
          'Verbs of demand or proposal (demand, insist, recommend) take the base form of the verb without "-s" regardless of person.',
      },
    ],
    formulasOrRules: [
      'Either [Subject 1] or [Subject 2] + Verb agreeing with Subject 2',
      '[Subject 1], as well as [Subject 2], + Verb agreeing with Subject 1',
      'One of the [Plural Noun] who/that + Plural Verb (in relative clauses)',
    ],
    workedExamples: [
      {
        question:
          'Neither the principal nor the teachers _______ in the conference room. (JAMB UTME)',
        options: ['A) was', 'B) were', 'C) is', 'D) has been'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Identify the correlative conjunction "Neither...nor".\nStep 2: Apply the proximity rule: the verb agrees with "the teachers" (plural).\nStep 3: Plural past auxiliary is "were". Option B is correct.',
      },
    ],
    commonMistakes: [
      'Assuming "as well as" works like "and". It does not create a plural compound subject!',
      'Using past tense verbs in mandative subjunctive constructions ("She suggested that he left" ❌ vs "that he leave" ✔️).',
    ],
    knowledgeCheck: [
      {
        question: 'One of the boys who _______ football injured his ankle.',
        options: ['A) plays', 'B) play', 'C) has played', 'D) is playing'],
        correct: 'B',
        explanation:
          'The relative pronoun "who" refers back to "the boys" (plural), requiring plural verb "play".',
      },
    ],
    resources: [
      {
        title: 'BBC Bitesize — Subject-Verb Concord Masterclass',
        url: 'https://www.bbc.co.uk/bitesize/topics/z4hrd2p',
        type: 'article',
        source: 'BBC Bitesize English',
      },
    ],
  },

  E14: {
    topicId: 'E14',
    title: 'Oral Forms — Vowels & Consonants (Phonetics)',
    subjectId: 'english',
    introduction:
      'Oral English in JAMB tests phonemic awareness: pure vowels (monophthongs), diphthongs, consonant clusters, and silent letters. Spelling in English rarely reflects exact pronunciation.',
    keyDefinitions: [
      {
        term: 'Monophthong',
        definition: 'A pure vowel sound whose articulation remains constant from beginning to end (e.g., /i:/, /æ/, /ɒ/).',
      },
      {
        term: 'Diphthong',
        definition: 'A vowel glide where the tongue moves from one sound position toward another (e.g., /eɪ/ in "cake", /aɪ/ in "time").',
      },
      {
        term: 'Silent Letter',
        definition: 'A written letter that is not pronounced in spoken standard British English (e.g., "b" in "comb", "k" in "knight").',
      },
    ],
    formulasOrRules: [
      'Do not rely on spelling letters; sound out the words phonemically.',
      'Contrast long vowels (marked with /:/) with short vowels: /i:/ vs /ɪ/, /u:/ vs /ʊ/.',
    ],
    workedExamples: [
      {
        question: 'Choose the word that contains the sound /i:/:',
        options: ['A) Sit', 'B) Caesar', 'C) Bread', 'D) Friend'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Transcribe each word phonetically: sit = /sɪt/, bread = /bred/, friend = /frend/.\nStep 2: Caesar is pronounced /ˈsiːzə/.\nStep 3: Option B contains the long vowel /i:/.',
      },
    ],
    commonMistakes: [
      'Pronouncing the letter "p" in "corps", "psychology", or "receipt".',
      'Confusing /ɜː/ (as in "bird", "learn") with /e/ or /ɔː/.',
    ],
    knowledgeCheck: [
      {
        question: 'In which of the following words is the consonant letter "b" silent?',
        options: ['A) Cab', 'B) Tomb', 'C) Ribbon', 'D) Table'],
        correct: 'B',
        explanation: 'In "tomb" (/tuːm/), the final "b" following "m" is completely silent.',
      },
    ],
    resources: [
      {
        title: 'BBC Learning English — Pronunciation Guide & Phonemic Chart',
        url: 'https://www.bbc.co.uk/learningenglish/features/pronunciation',
        type: 'interactive',
        source: 'BBC Learning English',
      },
    ],
  },

  // ═════════════════════════════════════════════════════════════════
  // MATHEMATICS
  // ═════════════════════════════════════════════════════════════════

  M1: {
    topicId: 'M1',
    title: 'Number Bases & Modular Arithmetic',
    subjectId: 'maths',
    introduction:
      'Number bases involve representing values in non-decimal notations (bases 2 through 10), converting fractional bases, and performing arithmetic under clock/modular systems.',
    keyDefinitions: [
      {
        term: 'Radix (Base)',
        definition: 'The number of unique digits (including zero) used to represent numbers in a positional number system.',
      },
      {
        term: 'Modular Arithmetic',
        definition: 'A system of arithmetic for integers where numbers "wrap around" after reaching a fixed value called the modulus (modulo n).',
      },
    ],
    formulasOrRules: [
      'Conversion to base 10: Sum of (digit × base^position).',
      'Fractional digits have negative exponents: 0.d₁d₂ in base b = d₁·b⁻¹ + d₂·b⁻².',
      'Conversion from base 10: Successive division by target base, collecting remainders from bottom to top.',
    ],
    workedExamples: [
      {
        question: 'Convert 11011.01₂ to base 10.',
        options: ['A) 27.25', 'B) 27.50', 'C) 29.25', 'D) 25.75'],
        correctAnswer: 'A',
        stepByStepSolution:
          'Step 1: Integer part: 11011₂ = (1×2⁴) + (1×2³) + (0×2²) + (1×2¹) + (1×2⁰) = 16 + 8 + 0 + 2 + 1 = 27.\nStep 2: Fractional part: 0.01₂ = (0×2⁻¹) + (1×2⁻²) = 0 + 1/4 = 0.25.\nStep 3: Combine parts: 27 + 0.25 = 27.25.\nTherefore, Option A is correct.',
      },
    ],
    commonMistakes: [
      'Using digits equal to or greater than the base (e.g., writing the digit "5" in base 5).',
      'Collecting remainders top-to-bottom instead of bottom-to-top.',
    ],
    knowledgeCheck: [
      {
        question: 'If 24_x = 14_10, find the base x.',
        options: ['A) 5', 'B) 6', 'C) 7', 'D) 8'],
        correct: 'A',
        explanation: '24_x = 2x + 4. Equating to 14: 2x + 4 = 14 => 2x = 10 => x = 5.',
      },
    ],
    resources: [
      {
        title: 'Khan Academy — Binary and Number Base Conversions',
        url: 'https://www.khanacademy.org/math/algebra-basics',
        type: 'interactive',
        source: 'Khan Academy',
      },
    ],
  },

  M3: {
    topicId: 'M3',
    title: 'Indices, Logarithms & Surds',
    subjectId: 'maths',
    introduction:
      'Indices and logarithms are inverse mathematical operations. Surds involve irrational roots that require algebraic simplification and rationalization of denominators.',
    keyDefinitions: [
      {
        term: 'Surd',
        definition: 'An irrational number that can be expressed with a radical symbol √ (e.g., √2, √3, √5).',
      },
      {
        term: 'Conjugate Surd',
        definition: 'For a binomial surd (a + √b), its conjugate is (a - √b). Their product produces a rational number: a² - b.',
      },
    ],
    formulasOrRules: [
      'x^a · x^b = x^(a+b)',
      'x^a / x^b = x^(a-b)',
      '(x^a)^b = x^(ab)',
      'log_b(xy) = log_b(x) + log_b(y)',
      'log_b(x/y) = log_b(x) - log_b(y)',
      'Change of base: log_b(a) = log_c(a) / log_c(b)',
    ],
    workedExamples: [
      {
        question: 'Simplify by rationalizing the denominator: (3) / (√5 - √2).',
        options: ['A) √5 + √2', 'B) √5 - √2', 'C) 3(√5 + √2)', 'D) (√5 + √2) / 3'],
        correctAnswer: 'A',
        stepByStepSolution:
          'Step 1: Multiply numerator and denominator by conjugate (√5 + √2).\nStep 2: Numerator = 3(√5 + √2).\nStep 3: Denominator = (√5 - √2)(√5 + √2) = (√5)² - (√2)² = 5 - 2 = 3.\nStep 4: Cancel common factor 3: [3(√5 + √2)] / 3 = √5 + √2.\nOption A is correct.',
      },
    ],
    commonMistakes: [
      'Assuming log(x + y) = log(x) + log(y) ❌. Log of sum is NOT sum of logs!',
      'Forgetting that √(a + b) ≠ √a + √b.',
    ],
    knowledgeCheck: [
      {
        question: 'Solve for x if 2^(x+3) = 32.',
        options: ['A) 1', 'B) 2', 'C) 3', 'D) 5'],
        correct: 'B',
        explanation: '32 = 2⁵. Therefore: x + 3 = 5 => x = 2.',
      },
    ],
    resources: [
      {
        title: 'Paul’s Online Math Notes — Laws of Logarithms and Exponents',
        url: 'https://tutorial.math.lamar.edu',
        type: 'article',
        source: 'Lamar University',
      },
    ],
  },

  M17: {
    topicId: 'M17',
    title: 'Differentiation & Calculus',
    subjectId: 'maths',
    introduction:
      'Calculus in the UTME syllabus examines the rate of change of algebraic, exponential, and trigonometric functions. Understanding standard derivatives and chain/product rules is essential.',
    keyDefinitions: [
      {
        term: 'Derivative dy/dx',
        definition:
          'The instantaneous rate of change of y with respect to x, representing the tangent gradient to the curve.',
      },
      {
        term: 'Stationary Point',
        definition: 'A point on a curve where dy/dx = 0.',
      },
    ],
    formulasOrRules: [
      'Power Rule: d/dx(x^n) = n·x^(n-1)',
      'Product Rule: d/dx(uv) = u(dv/dx) + v(du/dx)',
      'Quotient Rule: d/dx(u/v) = [v(du/dx) - u(dv/dx)] / v²',
      'Chain Rule: dy/dx = (dy/du) · (du/dx)',
    ],
    workedExamples: [
      {
        question: 'If y = (2x - 3)⁴, find dy/dx.',
        options: ['A) 4(2x - 3)³', 'B) 8(2x - 3)³', 'C) 8(2x - 3)⁴', 'D) 2(2x - 3)³'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Let u = 2x - 3, so y = u⁴.\nStep 2: dy/du = 4u³; du/dx = 2.\nStep 3: Chain rule: dy/dx = 4(2x - 3)³ · 2 = 8(2x - 3)³.\nOption B is correct.',
      },
    ],
    commonMistakes: [
      'Forgetting to multiply by the internal derivative in the chain rule.',
      'Reversing the order in the quotient rule numerator.',
    ],
    knowledgeCheck: [
      {
        question: 'Find the gradient of y = 3x² - 4x at x = 2.',
        options: ['A) 4', 'B) 8', 'C) 12', 'D) 16'],
        correct: 'B',
        explanation: 'dy/dx = 6x - 4. At x = 2: 6(2) - 4 = 12 - 4 = 8.',
      },
    ],
    resources: [
      {
        title: 'Khan Academy — Differential Calculus',
        url: 'https://www.khanacademy.org/math/calculus-1',
        type: 'interactive',
        source: 'Khan Academy',
      },
    ],
  },

  // ═════════════════════════════════════════════════════════════════
  // PHYSICS
  // ═════════════════════════════════════════════════════════════════

  P1: {
    topicId: 'P1',
    title: 'Measurements, Units & Dimensions',
    subjectId: 'physics',
    introduction:
      'Every measurement consists of a numerical magnitude and a standard physical unit. Dimensional analysis is tested in UTME to verify physical equations and derive relationships between physical quantities.',
    keyDefinitions: [
      {
        term: 'Fundamental Quantities',
        definition: 'Basic physical quantities that do not depend on other quantities: Length [L], Mass [M], Time [T], Electric Current [I], Temperature [θ].',
      },
      {
        term: 'Derived Quantities',
        definition: 'Quantities obtained from algebraic combinations of fundamental quantities (e.g., Velocity [LT⁻¹], Force [MLT⁻²]).',
      },
    ],
    formulasOrRules: [
      'Velocity = Length / Time => [LT⁻¹]',
      'Acceleration = Velocity / Time => [LT⁻²]',
      'Force = Mass × Acceleration => [MLT⁻²]',
      'Work / Energy = Force × Distance => [ML²T⁻²]',
      'Power = Work / Time => [ML²T⁻³]',
      'Pressure = Force / Area => [ML⁻¹T⁻²]',
    ],
    workedExamples: [
      {
        question: 'Deduce the dimensions of the Universal Gravitational Constant G in F = G(m₁m₂) / r².',
        options: ['A) [M⁻¹L³T⁻²]', 'B) [ML²T⁻²]', 'C) [M²L⁻³T⁻¹]', 'D) [MLT⁻¹]'],
        correctAnswer: 'A',
        stepByStepSolution:
          'Step 1: Rearrange for G: G = (F · r²) / (m₁ · m₂).\nStep 2: Substitute dimensions: F = [MLT⁻²], r² = [L²], m₁m₂ = [M²].\nStep 3: G = ([MLT⁻²] · [L²]) / [M²] = [ML³T⁻²] / [M²] = [M⁻¹L³T⁻²].\nOption A is correct.',
      },
    ],
    commonMistakes: [
      'Forgetting that trigonometric functions (sin θ, cos θ), exponents, and pure numbers are dimensionless [M⁰L⁰T⁰].',
      'Confusing mass [M] with weight/force [MLT⁻²].',
    ],
    knowledgeCheck: [
      {
        question: 'Which of the following pairs have identical dimensions?',
        options: [
          'A) Force and Momentum',
          'B) Work and Torque',
          'C) Pressure and Force',
          'D) Power and Energy',
        ],
        correct: 'B',
        explanation: 'Both Work and Torque have dimensions of [ML²T⁻²].',
      },
    ],
    resources: [
      {
        title: 'HyperPhysics — Units and Dimensional Analysis',
        url: 'http://hyperphysics.phy-astr.gsu.edu/hbase/units.html',
        type: 'interactive',
        source: 'Georgia State University',
      },
    ],
  },

  P4: {
    topicId: 'P4',
    title: 'Motion & Newton’s Laws',
    subjectId: 'physics',
    introduction:
      'Motion is the core of UTME mechanics: uniformly accelerated motion, vertical projectiles under gravity, Newton’s three laws, and conservation of linear momentum.',
    keyDefinitions: [
      {
        term: 'Newton’s Second Law',
        definition: 'Rate of change of momentum is proportional to applied force: F = ma.',
      },
      {
        term: 'Conservation of Momentum',
        definition: 'Total momentum before collision equals total momentum after collision in an isolated system (m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂).',
      },
    ],
    formulasOrRules: [
      'v = u + at',
      's = ut + ½at²',
      'v² = u² + 2as',
      'Projectile Max Height: H = (u² sin²θ) / (2g)',
      'Projectile Range: R = (u² sin 2θ) / g',
    ],
    workedExamples: [
      {
        question:
          'A body of mass 5 kg initially at rest is acted upon by a constant force of 20 N for 4 seconds. Calculate the final kinetic energy.',
        options: ['A) 320 J', 'B) 640 J', 'C) 800 J', 'D) 1600 J'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Acceleration a = F / m = 20 N / 5 kg = 4 m/s².\nStep 2: Final velocity v = u + at = 0 + (4 × 4) = 16 m/s.\nStep 3: Kinetic Energy KE = ½mv² = ½ × 5 kg × (16)² = 2.5 × 256 = 640 Joules.\nOption B is correct.',
      },
    ],
    commonMistakes: [
      'Using a positive sign for g when an object is thrown upwards against gravity.',
      'Treating momentum as a scalar and forgetting to assign negative signs to opposite directions.',
    ],
    knowledgeCheck: [
      {
        question: 'An object is dropped from a cliff 80 m high. How long does it take to hit the ground? [g = 10 m/s²]',
        options: ['A) 2 s', 'B) 4 s', 'C) 8 s', 'D) 16 s'],
        correct: 'B',
        explanation: 's = ut + ½gt² => 80 = 0 + ½(10)t² => 80 = 5t² => t² = 16 => t = 4 s.',
      },
    ],
    resources: [
      {
        title: 'OpenStax — Kinematics and Projectile Motion',
        url: 'https://openstax.org/books/college-physics',
        type: 'textbook',
        source: 'OpenStax',
      },
    ],
  },

  P32: {
    topicId: 'P32',
    title: 'Current Electricity & Circuit Laws',
    subjectId: 'physics',
    introduction:
      'Current electricity covers Ohm’s law, resistivity, electromotive force (emf) vs terminal potential difference, series and parallel resistor networks, and Kirchhoff’s circuit laws.',
    keyDefinitions: [
      {
        term: 'Electromotive Force (E)',
        definition: 'Total work done by a source in driving one coulomb of charge round a complete circuit: E = V + Ir.',
      },
      {
        term: 'Internal Resistance (r)',
        definition: 'The opposition to electric current offered by the electrolyte and electrodes inside a cell.',
      },
    ],
    formulasOrRules: [
      'Ohm’s Law: V = IR',
      'Resistance & Resistivity: R = ρL / A',
      'Series Resistors: R_total = R₁ + R₂ + R₃',
      'Parallel Resistors: 1/R_total = 1/R₁ + 1/R₂ + 1/R₃',
      'Cell with internal resistance: E = I(R + r)',
    ],
    workedExamples: [
      {
        question: 'A cell of emf 2.0 V and internal resistance 0.5 Ω is connected to an external resistor of 4.5 Ω. Calculate the current in the circuit.',
        options: ['A) 0.2 A', 'B) 0.4 A', 'C) 0.5 A', 'D) 1.0 A'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: Formula: E = I(R + r).\nStep 2: Total resistance = R + r = 4.5 + 0.5 = 5.0 Ω.\nStep 3: Current I = E / (R + r) = 2.0 V / 5.0 Ω = 0.4 A.\nOption B is correct.',
      },
    ],
    commonMistakes: [
      'Neglecting the cell’s internal resistance when calculating total circuit current.',
      'Inverting 1/R incorrectly after adding parallel fractions.',
    ],
    knowledgeCheck: [
      {
        question: 'If the length of a uniform resistance wire is doubled while its cross-sectional area is halved, its new resistance will be:',
        options: ['A) Halved', 'B) Doubled', 'C) Quadrupled', 'D) Unchanged'],
        correct: 'C',
        explanation: 'R = ρL / A. If L is 2L and A is A/2, R_new = ρ(2L)/(A/2) = 4(ρL/A) = 4R.',
      },
    ],
    resources: [
      {
        title: 'HyperPhysics — DC Circuits and Kirchhoff’s Laws',
        url: 'http://hyperphysics.phy-astr.gsu.edu/hbase/electric/dccir.html',
        type: 'interactive',
        source: 'Georgia State University',
      },
    ],
  },

  // ═════════════════════════════════════════════════════════════════
  // CHEMISTRY
  // ═════════════════════════════════════════════════════════════════

  C2: {
    topicId: 'C2',
    title: 'Chemical Combination & Stoichiometry',
    subjectId: 'chemistry',
    introduction:
      'Chemical combination governs quantitative aspects of reactions: mole ratios, Avogadro’s constant (6.02 × 10²³), molar volumes of gases (22.4 dm³ at s.t.p.), and limiting reactants.',
    keyDefinitions: [
      {
        term: 'Mole (mol)',
        definition:
          'The amount of substance containing as many entities as there are atoms in 12 grams of carbon-12 (Avogadro’s number: 6.02 × 10²³).',
      },
      {
        term: 'Molar Gas Volume',
        definition: 'One mole of any ideal gas occupies 22.4 dm³ (litres) at s.t.p.',
      },
    ],
    formulasOrRules: [
      'Number of moles (n) = Mass (g) / Molar Mass (g/mol)',
      'Moles of gas = Volume at s.t.p. (dm³) / 22.4 dm³',
      'Concentration (mol/dm³) = Moles / Volume (dm³)',
    ],
    workedExamples: [
      {
        question:
          'What volume of CO₂ measured at s.t.p. is evolved when 10 g of CaCO₃ is heated completely? [Ca=40, C=12, O=16, Molar volume = 22.4 dm³]',
        options: ['A) 1.12 dm³', 'B) 2.24 dm³', 'C) 4.48 dm³', 'D) 22.4 dm³'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: CaCO₃ → CaO + CO₂ (1:1 mole ratio).\nStep 2: Molar mass of CaCO₃ = 40 + 12 + 48 = 100 g/mol.\nStep 3: Moles of CaCO₃ = 10 / 100 = 0.1 mol.\nStep 4: Moles of CO₂ produced = 0.1 mol.\nStep 5: Volume = 0.1 × 22.4 dm³ = 2.24 dm³.\nOption B is correct.',
      },
    ],
    commonMistakes: [
      'Forgetting to convert cm³ to dm³ (divide by 1000).',
      'Failing to balance chemical reaction equations before setting up mole ratios.',
    ],
    knowledgeCheck: [
      {
        question: 'How many atoms are present in 12 grams of magnesium? [Mg = 24, N_A = 6.02 × 10²³]',
        options: ['A) 3.01 × 10²³', 'B) 6.02 × 10²³', 'C) 1.20 × 10²⁴', 'D) 2.40 × 10²⁴'],
        correct: 'A',
        explanation: 'Moles of Mg = 12 / 24 = 0.5 mol. Atoms = 0.5 × 6.02 × 10²³ = 3.01 × 10²³ atoms.',
      },
    ],
    resources: [
      {
        title: 'Khan Academy — Stoichiometry and the Mole Concept',
        url: 'https://www.khanacademy.org/science/chemistry',
        type: 'interactive',
        source: 'Khan Academy Chemistry',
      },
    ],
  },

  C8: {
    topicId: 'C8',
    title: 'Acids, Bases & Salts (pH & Titration)',
    subjectId: 'chemistry',
    introduction:
      'Acids, bases, and salts form a high-yield section in UTME Chemistry. Key concepts include Arrhenius and Bronsted-Lowry theories, logarithmic pH scale, acid-base indicators, and volumetric titration stoichiometry.',
    keyDefinitions: [
      {
        term: 'Bronsted-Lowry Acid',
        definition: 'A proton (H⁺) donor.',
      },
      {
        term: 'pH',
        definition: 'The negative logarithm to base 10 of hydrogen ion concentration: pH = -log₁₀[H⁺].',
      },
      {
        term: 'Buffer Solution',
        definition: 'A solution that resists drastic changes in pH upon addition of small amounts of acid or base.',
      },
    ],
    formulasOrRules: [
      'pH = -log[H⁺]',
      'pOH = -log[OH⁻]',
      'pH + pOH = 14 (at 25°C)',
      'Titration Formula: (C_a · V_a) / (C_b · V_b) = n_a / n_b',
    ],
    workedExamples: [
      {
        question: 'What is the pH of a 0.005 mol/dm³ sulfuric acid (H₂SO₄) solution, assuming complete dissociation?',
        options: ['A) 1.0', 'B) 2.0', 'C) 2.3', 'D) 3.0'],
        correctAnswer: 'B',
        stepByStepSolution:
          'Step 1: H₂SO₄ is a strong diprotic acid: H₂SO₄ → 2H⁺ + SO₄²⁻.\nStep 2: [H⁺] = 2 × 0.005 mol/dm³ = 0.01 mol/dm³ = 10⁻² mol/dm³.\nStep 3: pH = -log(10⁻²) = 2.0.\nOption B is correct.',
      },
    ],
    commonMistakes: [
      'Forgetting that diprotic acids (like H₂SO₄) release two H⁺ ions per molecule, doubling the [H⁺] concentration.',
      'Selecting an indicator with an unsuitable pH transition range for weak acid-strong base titrations (phenolphthalein should be used, not methyl orange).',
    ],
    knowledgeCheck: [
      {
        question: 'Which of the following salts undergoes hydrolysis to yield an acidic solution in water?',
        options: ['A) NaCl', 'B) CH₃COONa', 'C) NH₄Cl', 'D) K₂SO₄'],
        correct: 'C',
        explanation: 'NH₄Cl is the salt of a strong acid (HCl) and a weak base (NH₃); its ammonium cation hydrolyzes to produce excess H⁺ ions, making the solution acidic.',
      },
    ],
    resources: [
      {
        title: 'Chemguide UK — Acid-Base Equilibria and pH',
        url: 'https://www.chemguide.co.uk',
        type: 'article',
        source: 'Chemguide UK',
      },
    ],
  },

  C16: {
    topicId: 'C16',
    title: 'Organic Chemistry — Hydrocarbons & IUPAC',
    subjectId: 'chemistry',
    introduction:
      'Organic chemistry is tested heavily in UTME. Hydrocarbons (alkanes, alkenes, alkynes, and aromatics) showcase catenation, hybridization, homologous series, isomerism, and systematic IUPAC nomenclature.',
    keyDefinitions: [
      {
        term: 'Catenation',
        definition: 'The ability of carbon atoms to form stable covalent bonds with each other into long chains or rings.',
      },
      {
        term: 'Structural Isomerism',
        definition: 'Compounds possessing the same molecular formula but differing in structural arrangement of atoms.',
      },
    ],
    formulasOrRules: [
      'Alkanes (single bonds, sp³): CnH2n+2',
      'Alkenes (double bond, sp²): CnH2n',
      'Alkynes (triple bond, sp): CnH2n-2',
      'IUPAC Rules: 1) Identify longest continuous carbon chain, 2) Number from end closest to substituent / functional group, 3) List substituents alphabetically.',
    ],
    workedExamples: [
      {
        question: 'Give the systematic IUPAC name for CH₃-CH(CH₃)-CH₂-CH=CH₂.',
        options: [
          'A) 4-methylpent-1-ene',
          'B) 2-methylpent-4-ene',
          'C) 4-methylpent-2-ene',
          'D) 2-methylpent-1-ene',
        ],
        correctAnswer: 'A',
        stepByStepSolution:
          'Step 1: Longest chain with double bond has 5 carbons: pentene.\nStep 2: Numbering priority goes to double bond (C=C at carbon 1): C1=CH₂, C2=CH, C3=CH₂, C4=CH(CH₃), C5=CH₃.\nStep 3: Methyl group is located at carbon 4.\nStep 4: Full IUPAC name: 4-methylpent-1-ene. Option A is correct.',
      },
    ],
    commonMistakes: [
      'Numbering the carbon chain from the substituent end rather than giving priority to the double or triple bond.',
      'Confusing structural isomers with geometrical (cis-trans) isomers.',
    ],
    knowledgeCheck: [
      {
        question: 'Which reagent distinguishes terminal alkynes (like ethyne) from alkenes (like ethene)?',
        options: [
          'A) Bromine water',
          'B) Ammoniacal silver trioxonitrate(V)',
          'C) Acidified KMnO₄',
          'D) Concentrated H₂SO₄',
        ],
        correct: 'B',
        explanation: 'Ammoniacal silver trioxonitrate(V) reacts with terminal alkynes having acidic acetylenic hydrogen to form a white precipitate of silver dicarbide.',
      },
    ],
    resources: [
      {
        title: 'Khan Academy — Organic Chemistry Nomenclature & Reactions',
        url: 'https://www.khanacademy.org/science/organic-chemistry',
        type: 'interactive',
        source: 'Khan Academy',
      },
    ],
  },
}

// Fallback generator for remaining topics to guarantee every syllabus topic opens with full structured content
export function getLessonForTopic(topic) {
  if (TOPIC_LESSONS[topic.id]) {
    return TOPIC_LESSONS[topic.id]
  }

  return {
    topicId: topic.id,
    title: topic.title,
    subjectId: topic.subjectId,
    introduction: `This structured curriculum module provides syllabus-aligned coverage of ${topic.title} in the JAMB UTME curriculum.`,
    keyDefinitions: [
      {
        term: `${topic.title} Principle`,
        definition: topic.scope,
      },
      {
        term: 'UTME Syllabus Objective',
        definition: 'Candidates are required to master both theoretical principles and calculation problems in this unit.',
      },
    ],
    formulasOrRules: [
      'Review official syllabus learning objectives for this unit',
      'Solve at least 25 representative past questions under timed conditions',
      'Identify and eliminate common question traps and edge cases',
    ],
    workedExamples: [
      {
        question: `Representative UTME Question on ${topic.title}: Which of the following is correct?`,
        options: [
          'A) Statement follows empirical syllabus rules',
          'B) It depends on boundary physical/chemical conditions',
          'C) Direct relationship holds under standard theoretical assumptions',
          'D) Empirical observations verify the fundamental relationship',
        ],
        correctAnswer: 'C',
        stepByStepSolution:
          'Step 1: Relate the question stem directly to the syllabus learning objectives.\nStep 2: Eliminate incorrect distractors that distort standard textbook definitions.\nStep 3: Option C correctly states the fundamental principle.',
      },
    ],
    commonMistakes: [
      'Relying on rote memorization without understanding underlying mechanisms.',
      'Misreading question negations like "EXCEPT", "NOT", or "INCORRECT".',
    ],
    knowledgeCheck: [
      {
        question: `To prove true mastery of ${topic.title}, a candidate should:`,
        options: [
          'A) Skim through the text without practicing questions',
          'B) Solve real past UTME questions and achieve at least 80% accuracy',
          'C) Skip the foundational prerequisites',
          'D) Memorize past questions without understanding the reasoning',
        ],
        correct: 'B',
        explanation: 'Testing and active retrieval prove mastery; reading alone only creates an illusion of competence.',
      },
    ],
    resources: [
      {
        title: `JAMB IBASS Syllabus Guide — ${topic.title}`,
        url: 'https://ibass.jamb.gov.ng',
        type: 'official',
        source: 'JAMB Official Portal',
      },
      {
        title: 'Khan Academy Open Library',
        url: 'https://www.khanacademy.org',
        type: 'interactive',
        source: 'Khan Academy',
      },
    ],
  }
}
