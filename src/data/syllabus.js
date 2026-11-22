// JAMB 2027 UTME syllabus — 98 topic blocks
// Source: JAMB IBASS official syllabus (2026 edition; 2027 not yet published)

export const SUBJECTS = [
  {
    id: 'english',
    name: 'Use of English',
    short: 'ENG',
    accent: 'indigo',
    dot: 'bg-indigo-400',
    text: 'text-indigo-300',
    ring: 'ring-indigo-400/40',
    soft: 'bg-indigo-500/10',
  },
  {
    id: 'maths',
    name: 'Mathematics',
    short: 'MTH',
    accent: 'emerald',
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    ring: 'ring-emerald-400/40',
    soft: 'bg-emerald-500/10',
  },
  {
    id: 'physics',
    name: 'Physics',
    short: 'PHY',
    accent: 'sky',
    dot: 'bg-sky-400',
    text: 'text-sky-300',
    ring: 'ring-sky-400/40',
    soft: 'bg-sky-500/10',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    short: 'CHM',
    accent: 'amber',
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    ring: 'ring-amber-400/40',
    soft: 'bg-amber-500/10',
  },
]

export const SECTIONS = [
  // English
  { id: 'eng-a', subjectId: 'english', name: 'A. Comprehension & Summary' },
  { id: 'eng-b', subjectId: 'english', name: 'B. Lexis & Structure' },
  { id: 'eng-c', subjectId: 'english', name: 'C. Oral Forms' },

  // Maths
  { id: 'mth-1', subjectId: 'maths', name: 'I. Number & Numeration' },
  { id: 'mth-2', subjectId: 'maths', name: 'II. Algebra' },
  { id: 'mth-3', subjectId: 'maths', name: 'III. Geometry & Trigonometry' },
  { id: 'mth-4', subjectId: 'maths', name: 'IV. Calculus' },
  { id: 'mth-5', subjectId: 'maths', name: 'V. Statistics' },

  // Physics
  { id: 'phy-1', subjectId: 'physics', name: 'I. Measurement & Mechanics' },
  { id: 'phy-2', subjectId: 'physics', name: 'II. Fluids & Thermal Physics' },
  { id: 'phy-3', subjectId: 'physics', name: 'III. Waves, Sound & Light' },
  { id: 'phy-4', subjectId: 'physics', name: 'IV. Electricity & Magnetism' },
  { id: 'phy-5', subjectId: 'physics', name: 'V. Modern Physics' },

  // Chemistry
  { id: 'chm-1', subjectId: 'chemistry', name: 'I. Matter & Stoichiometry' },
  { id: 'chm-2', subjectId: 'chemistry', name: 'II. Atomic Structure & Bonding' },
  { id: 'chm-3', subjectId: 'chemistry', name: 'III. Solutions & Environment' },
  { id: 'chm-4', subjectId: 'chemistry', name: 'IV. Acids, Bases, Salts & Redox' },
  { id: 'chm-5', subjectId: 'chemistry', name: 'V. Electrochemistry & Energetics' },
  { id: 'chm-6', subjectId: 'chemistry', name: 'VI. Kinetics & Equilibrium' },
  { id: 'chm-7', subjectId: 'chemistry', name: 'VII. Inorganic Chemistry' },
  { id: 'chm-8', subjectId: 'chemistry', name: 'VIII. Organic Chemistry & Industry' },
]

const t = (id, subjectId, sectionId, title, scope) => ({ id, subjectId, sectionId, title, scope })

export const TOPICS = [
  // ── ENGLISH (15) ─────────────────────────────────────────────
  t('E1', 'english', 'eng-a', 'Comprehension — description passages', 'main idea, topic sentences, implied meaning'),
  t('E2', 'english', 'eng-a', 'Comprehension — narration passages', 'sequence, narrator attitude, inference'),
  t('E3', 'english', 'eng-a', 'Comprehension — exposition passages', 'explanation, cause and effect, deduction'),
  t('E4', 'english', 'eng-a', 'Comprehension — argumentation / persuasion', 'writer intent, mood, attitude, opinion'),
  t('E5', 'english', 'eng-a', 'Cloze passage', '10 questions — grammar and vocabulary in context'),
  t('E6', 'english', 'eng-a', 'Summary passage', 'synthesis of ideas, combining points into a whole'),
  t('E7', 'english', 'eng-a', 'Approved reading text', '2027 text not yet announced — last was The Lekki Headmaster'),

  t('E8', 'english', 'eng-b', 'Synonyms', 'similar meanings in context'),
  t('E9', 'english', 'eng-b', 'Antonyms', 'opposite meanings in context'),
  t('E10', 'english', 'eng-b', 'Homonyms & idioms', 'formal, Standard British English idioms'),
  t('E11', 'english', 'eng-b', 'Grammar — word classes & sentence patterns', 'clause types, sentence structure'),
  t('E12', 'english', 'eng-b', 'Grammar — mood, tense, aspect, concord, degree, tags', 'agreement, question tags, comparatives'),
  t('E13', 'english', 'eng-b', 'Punctuation & spelling', 'mechanics of written English'),

  t('E14', 'english', 'eng-c', 'Vowels & consonants', 'monophthongs, diphthongs, clusters'),
  t('E15', 'english', 'eng-c', 'Rhymes, word stress & emphatic stress', 'homophones, syllabic stress, intonation'),

  // ── MATHEMATICS (24) ─────────────────────────────────────────
  t('M1', 'maths', 'mth-1', 'Number bases & modular arithmetic', 'bases 2–10, fractional parts, modulo'),
  t('M2', 'maths', 'mth-1', 'Fractions, decimals, approximations & percentages', 's.f., d.p., % error, interest, ratio, VAT'),
  t('M3', 'maths', 'mth-1', 'Indices, logarithms & surds', 'laws, equations, change of base, rationalising'),
  t('M4', 'maths', 'mth-1', 'Sets & Venn diagrams', 'types, algebra of sets, up to 3 sets'),

  t('M5', 'maths', 'mth-2', 'Polynomials', 'factor & remainder theorems, degree ≤ 3'),
  t('M6', 'maths', 'mth-2', 'Simultaneous equations & polynomial graphs', 'one linear + one quadratic, max/min'),
  t('M7', 'maths', 'mth-2', 'Variation', 'direct, inverse, joint, partial'),
  t('M8', 'maths', 'mth-2', 'Inequalities', 'linear analytical & graphical, quadratic'),
  t('M9', 'maths', 'mth-2', 'Progression', 'AP, GP, nth term, sum to infinity'),
  t('M10', 'maths', 'mth-2', 'Binary operations', 'closure, identity, inverse elements'),
  t('M11', 'maths', 'mth-2', 'Matrices & determinants', 'up to 3×3, inverse of 2×2'),

  t('M12', 'maths', 'mth-3', 'Euclidean geometry', 'circle theorems, cyclic quadrilaterals, construction'),
  t('M13', 'maths', 'mth-3', 'Mensuration', 'areas, volumes, arcs, sectors, longitude & latitude'),
  t('M14', 'maths', 'mth-3', 'Loci', 'parallel lines, bisectors, circles'),
  t('M15', 'maths', 'mth-3', 'Coordinate geometry', 'gradient, distance, line equations'),
  t('M16', 'maths', 'mth-3', 'Trigonometry', 'ratios, special angles, bearings, sine & cosine rules'),

  t('M17', 'maths', 'mth-4', 'Differentiation', 'limits, algebraic & simple trig functions'),
  t('M18', 'maths', 'mth-4', 'Application of differentiation', 'rate of change, maxima & minima'),
  t('M19', 'maths', 'mth-4', 'Integration', 'algebraic & trig, area under curve'),

  t('M20', 'maths', 'mth-5', 'Representation of data', 'frequency distribution, histogram, pie chart'),
  t('M21', 'maths', 'mth-5', 'Measures of location', 'mean, mode, median, ogive, quartiles'),
  t('M22', 'maths', 'mth-5', 'Measures of dispersion', 'range, mean deviation, variance, standard deviation'),
  t('M23', 'maths', 'mth-5', 'Permutation & combination', 'linear, circular, repeated objects'),
  t('M24', 'maths', 'mth-5', 'Probability', 'experimental, addition & multiplication'),

  // ── PHYSICS (41) ─────────────────────────────────────────────
  t('P1', 'physics', 'phy-1', 'Measurements & units', 'fundamental/derived, vernier, micrometer, dimensions'),
  t('P2', 'physics', 'phy-1', 'Scalars & vectors', 'relative velocity, resolution of vectors'),
  t('P3', 'physics', 'phy-1', 'Position, distance & displacement', 'frames of reference, coordinates'),
  t('P4', 'physics', 'phy-1', 'Motion', "Newton's laws, momentum, projectiles, circular motion, SHM"),
  t('P5', 'physics', 'phy-1', 'Gravitational field', 'universal gravitation, g, escape velocity'),
  t('P6', 'physics', 'phy-1', 'Equilibrium of forces', "Lami's theorem, moments, couples, stability"),
  t('P7', 'physics', 'phy-1', 'Friction', 'static/dynamic, coefficient, viscosity, terminal velocity'),
  t('P8', 'physics', 'phy-1', 'Work, energy & power', 'conservation, energy sources, solar, nuclear'),
  t('P9', 'physics', 'phy-1', 'Simple machines', 'mechanical advantage, velocity ratio, efficiency'),
  t('P10', 'physics', 'phy-1', 'Elasticity', "Hooke's law, Young's modulus, elastic limit"),

  t('P11', 'physics', 'phy-2', 'Pressure', 'atmospheric, barometer, P = ρgh, Pascal'),
  t('P12', 'physics', 'phy-2', 'Liquids at rest', 'density, upthrust, Archimedes, floatation'),
  t('P13', 'physics', 'phy-2', 'Temperature & its measurement', 'thermometric properties, Celsius/Kelvin'),
  t('P14', 'physics', 'phy-2', 'Quantity of heat', 'heat capacity, method of mixtures, cooling'),
  t('P15', 'physics', 'phy-2', 'Change of state', 'latent heat, fusion, vaporisation'),
  t('P16', 'physics', 'phy-2', 'Thermal expansion', 'linear/area/volume expansivity, anomalous water'),
  t('P17', 'physics', 'phy-2', 'Gas laws', 'Boyle, Charles, general & ideal gas equation'),
  t('P18', 'physics', 'phy-2', 'Vapours & humidity', 'SVP, dew point, relative humidity, hygrometers'),
  t('P19', 'physics', 'phy-2', 'Structure of matter & kinetic theory', 'Brownian motion, diffusion, surface tension'),
  t('P20', 'physics', 'phy-2', 'Heat transfer', 'conduction, convection, radiation, thermos flask'),

  t('P21', 'physics', 'phy-3', 'Waves — production & propagation', 'V = fλ, progressive wave, Doppler, polarisation'),
  t('P22', 'physics', 'phy-3', 'Propagation of sound', 'speed in media, echoes, reverberation'),
  t('P23', 'physics', 'phy-3', 'Characteristics of sound', 'pitch, quality, loudness, harmonics, resonance'),
  t('P24', 'physics', 'phy-3', 'Light energy — sources & propagation', 'shadows, eclipse, pinhole camera'),
  t('P25', 'physics', 'phy-3', 'Reflection of light', 'mirrors, ray diagrams, mirror formula'),
  t('P26', 'physics', 'phy-3', 'Refraction of light', 'Snell, refractive index, TIR, lenses, prism'),
  t('P27', 'physics', 'phy-3', 'Optical instruments', 'microscope, telescope, camera, eye defects'),
  t('P28', 'physics', 'phy-3', 'Dispersion & EM spectrum', 'prism, colour mixing, rainbow, spectrum uses'),

  t('P29', 'physics', 'phy-4', 'Electrostatics', "charging, Coulomb's law, field, potential"),
  t('P30', 'physics', 'phy-4', 'Capacitors', 'parallel plate, C = εA/d, series/parallel, energy'),
  t('P31', 'physics', 'phy-4', 'Electric cells', 'voltaic, Leclanché, lead-acid, Li-ion, efficiency'),
  t('P32', 'physics', 'phy-4', 'Current electricity', 'emf, internal resistance, Ohm, Kirchhoff, metre bridge'),
  t('P33', 'physics', 'phy-4', 'Electrical energy & power', 'commercial unit, transmission, house wiring'),
  t('P34', 'physics', 'phy-4', 'Magnets & magnetic fields', 'field patterns, earth field, dip & declination'),
  t('P35', 'physics', 'phy-4', 'Force on a current-carrying conductor', 'F = BIL, parallel conductors, moving charge'),
  t('P36', 'physics', 'phy-4', 'Electromagnetic induction', 'Faraday, Lenz, generators, transformers'),
  t('P37', 'physics', 'phy-4', 'Simple A.C. circuits', 'r.m.s., reactance, RLC, impedance, resonance'),
  t('P38', 'physics', 'phy-4', 'Conduction through liquids & gases', 'electrolysis, Faraday, electroplating'),

  t('P39', 'physics', 'phy-5', 'Elementary modern physics', 'Bohr, radioactivity, photoelectric, X-rays, half-life'),
  t('P40', 'physics', 'phy-5', 'Introductory electronics', 'semiconductors, diodes, rectification, transistors'),
  t('P41', 'physics', 'phy-5', 'Fibre optics & lasers', 'optical fibre principle, applications, laser types'),

  // ── CHEMISTRY (18) ───────────────────────────────────────────
  t('C1', 'chemistry', 'chm-1', 'Separation of mixtures & purification', 'distillation, chromatography, crystallisation'),
  t('C2', 'chemistry', 'chm-1', 'Chemical combination', 'laws of proportion, mole concept, stoichiometry'),

  t('C3', 'chemistry', 'chm-2', 'Kinetic theory of matter & gas laws', 'Boyle, Charles, Graham, Dalton, PV = nRT'),
  t('C4', 'chemistry', 'chm-2', 'Atomic structure & bonding', 'quantum numbers, periodicity, bond types, shapes'),
  t('C5', 'chemistry', 'chm-2', 'Nuclear chemistry', 'radioactivity, radiation types, nuclear equations'),

  t('C6', 'chemistry', 'chm-3', 'Solubility', 'saturated solutions, curves, colloids & suspensions'),
  t('C7', 'chemistry', 'chm-3', 'Environmental pollution', 'air, water, soil pollutants and their effects'),

  t('C8', 'chemistry', 'chm-4', 'Acids, bases & salts', 'pH, buffers, titration, hydrolysis, salt types'),
  t('C9', 'chemistry', 'chm-4', 'Oxidation & reduction', 'redox, oxidation numbers, IUPAC nomenclature'),

  t('C10', 'chemistry', 'chm-5', 'Electrolysis', "Faraday's laws, discharge of ions, electrochemical series"),
  t('C11', 'chemistry', 'chm-5', 'Energy changes', 'ΔH, endothermic/exothermic, entropy, ΔG'),

  t('C12', 'chemistry', 'chm-6', 'Rates of chemical reaction', 'temperature, concentration, catalyst, activation energy'),
  t('C13', 'chemistry', 'chm-6', 'Chemical equilibria', 'Le Chatelier, equilibrium constant, industry'),

  t('C14', 'chemistry', 'chm-7', 'Non-metals & their compounds', 'H, halogens, O, S, N, C and their compounds'),
  t('C15', 'chemistry', 'chm-7', 'Metals & their compounds', 'Na, Ca, Al, Sn, transition metals, Fe, Cu, alloys'),

  t('C16', 'chemistry', 'chm-8', 'Organic compounds', 'alkanes to polymers, tests and reactions'),
  t('C17', 'chemistry', 'chm-8', 'Chemistry & industry', 'industry types, raw materials, biotechnology'),
  t('C18', 'chemistry', 'chm-8', 'Astronomical chemistry', 'solar system, earth composition'),
]

export const SUBJECT_TOPICS = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, TOPICS.filter((t) => t.subjectId === s.id)]),
)

export const SECTION_TOPICS = Object.fromEntries(
  SECTIONS.map((s) => [s.id, TOPICS.filter((t) => t.sectionId === s.id)]),
)

export const SUBJECT_BY_ID = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]))
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]))

export const TOTAL_TOPICS = TOPICS.length
