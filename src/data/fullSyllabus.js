// Official JAMB UTME Syllabus Topics, Sections, and Learning Objectives
import { ALL_JAMB_SUBJECTS } from './jambCatalogue.js'

export const FULL_SECTIONS = [
  // ── USE OF ENGLISH ──────────────────────────────────────────
  { id: 'eng-a', subjectId: 'english', name: 'A. Comprehension & Summary' },
  { id: 'eng-b', subjectId: 'english', name: 'B. Lexis & Structure' },
  { id: 'eng-c', subjectId: 'english', name: 'C. Oral Forms' },

  // ── MATHEMATICS ──────────────────────────────────────────────
  { id: 'mth-1', subjectId: 'maths', name: 'I. Number & Numeration' },
  { id: 'mth-2', subjectId: 'maths', name: 'II. Algebra' },
  { id: 'mth-3', subjectId: 'maths', name: 'III. Geometry & Trigonometry' },
  { id: 'mth-4', subjectId: 'maths', name: 'IV. Calculus' },
  { id: 'mth-5', subjectId: 'maths', name: 'V. Statistics & Probability' },

  // ── PHYSICS ──────────────────────────────────────────────────
  { id: 'phy-1', subjectId: 'physics', name: 'I. Measurement & Mechanics' },
  { id: 'phy-2', subjectId: 'physics', name: 'II. Fluids & Thermal Physics' },
  { id: 'phy-3', subjectId: 'physics', name: 'III. Waves, Sound & Light' },
  { id: 'phy-4', subjectId: 'physics', name: 'IV. Electricity & Magnetism' },
  { id: 'phy-5', subjectId: 'physics', name: 'V. Modern Physics & Electronics' },

  // ── CHEMISTRY ────────────────────────────────────────────────
  { id: 'chm-1', subjectId: 'chemistry', name: 'I. Matter & Stoichiometry' },
  { id: 'chm-2', subjectId: 'chemistry', name: 'II. Atomic Structure & Bonding' },
  { id: 'chm-3', subjectId: 'chemistry', name: 'III. Solutions & Environment' },
  { id: 'chm-4', subjectId: 'chemistry', name: 'IV. Acids, Bases, Salts & Redox' },
  { id: 'chm-5', subjectId: 'chemistry', name: 'V. Electrochemistry & Energetics' },
  { id: 'chm-6', subjectId: 'chemistry', name: 'VI. Kinetics & Chemical Equilibrium' },
  { id: 'chm-7', subjectId: 'chemistry', name: 'VII. Inorganic Chemistry' },
  { id: 'chm-8', subjectId: 'chemistry', name: 'VIII. Organic Chemistry & Industry' },

  // ── BIOLOGY ──────────────────────────────────────────────────
  { id: 'bio-1', subjectId: 'biology', name: 'I. Variety of Organisms' },
  { id: 'bio-2', subjectId: 'biology', name: 'II. Form and Functions' },
  { id: 'bio-3', subjectId: 'biology', name: 'III. Ecology & Adaptation' },
  { id: 'bio-4', subjectId: 'biology', name: 'IV. Heredity & Evolution' },

  // ── ECONOMICS ────────────────────────────────────────────────
  { id: 'eco-1', subjectId: 'economics', name: 'I. Principles of Economics & Price Theory' },
  { id: 'eco-2', subjectId: 'economics', name: 'II. Production, Costs & Market Structures' },
  { id: 'eco-3', subjectId: 'economics', name: 'III. National Income & Public Finance' },
  { id: 'eco-4', subjectId: 'economics', name: 'IV. Money, Banking & International Trade' },

  // ── GOVERNMENT ───────────────────────────────────────────────
  { id: 'gov-1', subjectId: 'government', name: 'I. Elements of Government & Political Concepts' },
  { id: 'gov-2', subjectId: 'government', name: 'II. Political Structures & Arms of Government' },
  { id: 'gov-3', subjectId: 'government', name: 'III. Constitutional Development in Nigeria' },
  { id: 'gov-4', subjectId: 'government', name: 'IV. Nigerian Foreign Policy & International Orgs' },

  // ── LITERATURE IN ENGLISH ────────────────────────────────────
  { id: 'lit-1', subjectId: 'literature', name: 'I. Drama & Theatrical Elements' },
  { id: 'lit-2', subjectId: 'literature', name: 'II. Prose (African & Non-African Fiction)' },
  { id: 'lit-3', subjectId: 'literature', name: 'III. Poetry & Literary Appreciation' },

  // ── COMPUTER STUDIES ─────────────────────────────────────────
  { id: 'cmp-1', subjectId: 'computer', name: 'I. Fundamentals of Computing & Hardware' },
  { id: 'cmp-2', subjectId: 'computer', name: 'II. Logic, Number Systems & Algorithms' },
  { id: 'cmp-3', subjectId: 'computer', name: 'III. Networking, Internet & Cybersecurity' },
  { id: 'cmp-4', subjectId: 'computer', name: 'IV. Databases & Information Systems' },

  // ── COMMERCE ─────────────────────────────────────────────────
  { id: 'com-1', subjectId: 'commerce', name: 'I. Trade & Commercial Activities' },
  { id: 'com-2', subjectId: 'commerce', name: 'II. Aids to Trade & Business Finance' },
  { id: 'com-3', subjectId: 'commerce', name: 'III. Consumer Protection & Business Law' },

  // ── FINANCIAL ACCOUNTING ─────────────────────────────────────
  { id: 'acc-1', subjectId: 'accounting', name: 'I. Nature of Accounting & Books of Original Entry' },
  { id: 'acc-2', subjectId: 'accounting', name: 'II. Final Accounts & Adjustments' },
  { id: 'acc-3', subjectId: 'accounting', name: 'III. Partnership & Company Accounts' },

  // ── CHRISTIAN RELIGIOUS STUDIES ──────────────────────────────
  { id: 'crs-1', subjectId: 'crs', name: 'I. Themes from Old Testament' },
  { id: 'crs-2', subjectId: 'crs', name: 'II. Synoptic Gospels & Early Church' },

  // ── AGRICULTURAL SCIENCE ─────────────────────────────────────
  { id: 'agr-1', subjectId: 'agric', name: 'I. General Agriculture & Soil Science' },
  { id: 'agr-2', subjectId: 'agric', name: 'II. Crop Production & Farm Mechanization' },
  { id: 'agr-3', subjectId: 'agric', name: 'III. Animal Science & Agricultural Economics' },
]

const topic = (id, subjectId, sectionId, title, scope, objectives = [], prerequisites = [], estimatedMinutes = 45) => ({
  id,
  subjectId,
  sectionId,
  title,
  scope,
  objectives: objectives.length > 0 ? objectives : [
    `Understand key concepts and principles of ${title}`,
    `Solve representative UTME questions on this topic`,
    `Identify and avoid common pitfalls and traps`,
  ],
  prerequisites,
  estimatedMinutes,
})

export const FULL_TOPICS = [
  // ── USE OF ENGLISH (15) ──────────────────────────────────────
  topic('E1', 'english', 'eng-a', 'Comprehension — description passages', 'Main idea, topic sentences, descriptive details, implied meaning', [
    'Identify main ideas in descriptive prose',
    'Deduce the meaning of contextual vocabulary',
    'Distinguish between factual descriptions and subjective figurative imagery',
  ]),
  topic('E2', 'english', 'eng-a', 'Comprehension — narration passages', 'Sequence of events, narrator perspective, character motivations, inference', [
    'Analyze chronological sequence and flashbacks',
    'Determine the author or narrator’s tone and mood',
    'Draw valid inferences from indirect clues in narrative texts',
  ]),
  topic('E3', 'english', 'eng-a', 'Comprehension — exposition passages', 'Explanation of concepts, cause-and-effect structures, scientific deductions', [
    'Identify causal relationships and analytical explanations',
    'Extract technical facts accurately without misinterpretation',
  ]),
  topic('E4', 'english', 'eng-a', 'Comprehension — argumentation & persuasion', 'Writer intent, thesis statements, counter-arguments, rhetorical devices', [
    'Distinguish between supported claims and unwarranted bias',
    'Detect rhetorical devices and persuasive logic',
  ]),
  topic('E5', 'english', 'eng-a', 'Cloze passage', '10 fill-in-the-blank questions testing grammar and vocabulary in context', [
    'Predict correct lexical items from syntactic context',
    'Demonstrate mastery of collocations and prepositions',
  ]),
  topic('E6', 'english', 'eng-a', 'Summary passage', 'Synthesis of central arguments, pruning illustrative and decorative details', [
    'Filter peripheral details from core thematic arguments',
    'Identify the most concise and accurate summary sentence',
  ]),
  topic('E7', 'english', 'eng-a', 'Approved reading text', 'Characters, themes, plot progression, and socio-cultural context of the prescribed novel', [
    'Analyze character actions, conflicts, and resolutions',
    'Interpret underlying social and cultural commentary in the text',
  ]),

  topic('E8', 'english', 'eng-b', 'Synonyms', 'Words with nearest meanings in formal and literary contexts', [
    'Select the closest synonym within the sentence’s nuanced context',
    'Distinguish denotations from contextual connotations',
  ]),
  topic('E9', 'english', 'eng-b', 'Antonyms', 'Words most opposite in meaning', [
    'Identify opposite meanings considering grammatical class and context',
    'Avoid near-opposites that distort sentence semantics',
  ]),
  topic('E10', 'english', 'eng-b', 'Homonyms, homophones & idioms', 'Idiomatic expressions, phrasal verbs, formal Standard British English conventions', [
    'Interpret figurative and idiomatic expressions correctly',
    'Distinguish confusing sound-alike and look-alike lexical pairs',
  ]),
  topic('E11', 'english', 'eng-b', 'Grammar — word classes & sentence patterns', 'Nouns, pronouns, verbs, adjectives, adverbs, prepositions, conjunctions, clause structures', [
    'Identify structural functions of clauses (nominal, adjectival, adverbial)',
    'Correct sentence fragments and dangling modifiers',
  ]),
  topic('E12', 'english', 'eng-b', 'Grammar — mood, tense, aspect & concord', 'Subject-verb agreement, subjunctive mood, conditionals, question tags', [
    'Apply proximity, accompaniment, and collective concord rules',
    'Form grammatically sound conditional sentences and tag questions',
  ]),
  topic('E13', 'english', 'eng-b', 'Punctuation & spelling', 'Apostrophe usage, hyphenation, semicolons, frequently misspelt academic words', [
    'Apply correct punctuation in complex and compound sentences',
    'Recognize standardized British English orthography',
  ]),

  topic('E14', 'english', 'eng-c', 'Vowels & consonants', 'Monophthongs, diphthongs, consonant clusters, silent letters', [
    'Identify phonetic symbols for pure vowels and glide diphthongs',
    'Locate silent consonants in commonly tested words',
  ]),
  topic('E15', 'english', 'eng-c', 'Rhymes, word stress & emphatic stress', 'Syllabic stress patterns, contrastive emphasis in spoken dialogues', [
    'Determine the primary stressed syllable in multi-syllabic words',
    'Identify which question an emphatically stressed word answers',
  ]),

  // ── MATHEMATICS (24) ─────────────────────────────────────────
  topic('M1', 'maths', 'mth-1', 'Number bases & modular arithmetic', 'Conversion between bases 2–10, fractional bases, addition/multiplication in base n, modulo equations', [
    'Convert between binary, octal, decimal, and arbitrary bases',
    'Solve linear congruences and modular arithmetic problems',
  ]),
  topic('M2', 'maths', 'mth-1', 'Fractions, decimals, approximations & percentages', 'Significant figures, decimal places, percentage error, compound interest, depreciation, ratios', [
    'Compute percentage errors in physical measurements',
    'Solve commercial problems involving compound interest and ratios',
  ]),
  topic('M3', 'maths', 'mth-1', 'Indices, logarithms & surds', 'Laws of indices, log laws, change of base, rationalization of binomial surds', [
    'Simplify expressions using laws of indices and logarithms',
    'Rationalize binomial surd denominators',
  ], ['M1']),
  topic('M4', 'maths', 'mth-1', 'Sets & Venn diagrams', 'Union, intersection, complement, universal set, cardinality, up to 3 sets with word problems', [
    'Calculate cardinal numbers of set unions and intersections',
    'Solve 3-set practical word problems with Venn diagrams',
  ]),

  topic('M5', 'maths', 'mth-2', 'Polynomials', 'Factor theorem, remainder theorem, division of polynomials, roots of cubic equations', [
    'Apply remainder theorem without long division',
    'Factorize degree-3 polynomials completely',
  ], ['M3']),
  topic('M6', 'maths', 'mth-2', 'Simultaneous equations & polynomial graphs', 'One linear and one quadratic equation, graphical determination of roots and extrema', [
    'Solve simultaneous linear-quadratic systems analytically',
    'Interpret graphical vertex and intersections',
  ], ['M5']),
  topic('M7', 'maths', 'mth-2', 'Variation', 'Direct, inverse, joint, and partial variation with constant determination', [
    'Formulate variation equations with multiple parameters',
    'Calculate the constants and solve for dependent variables',
  ]),
  topic('M8', 'maths', 'mth-2', 'Inequalities', 'Linear and quadratic inequalities in one variable, graphical representation on number lines and Cartesian planes', [
    'Solve quadratic inequalities using sign charts or graphs',
    'Determine shaded regions representing simultaneous inequalities',
  ]),
  topic('M9', 'maths', 'mth-2', 'Progression (AP & GP)', 'Arithmetic and geometric progressions, nth term, sum of n terms, sum to infinity', [
    'Calculate nth term and sum of AP and GP sequences',
    'Determine the sum to infinity of convergent geometric series',
  ]),
  topic('M10', 'maths', 'mth-2', 'Binary operations', 'Closure, commutativity, associativity, identity elements, inverse elements', [
    'Test operations for algebraic properties',
    'Find identity and inverse elements under given binary definitions',
  ]),
  topic('M11', 'maths', 'mth-2', 'Matrices & determinants', 'Addition, matrix multiplication, determinant of 2x2 and 3x3 matrices, inverse of 2x2, Cramer’s rule', [
    'Multiply compatible matrices and evaluate 3x3 determinants',
    'Find inverse of non-singular 2x2 matrices',
  ]),

  topic('M12', 'maths', 'mth-3', 'Euclidean geometry', 'Angles of polygons, circle theorems (angles in semicircle, tangent-chord, cyclic quadrilaterals)', [
    'Apply circle theorems to deduce unknown angles',
    'Solve geometric properties of regular and irregular polygons',
  ]),
  topic('M13', 'maths', 'mth-3', 'Mensuration', 'Lengths of arcs, areas of sectors and segments, surface areas and volumes of cones, pyramids, spheres', [
    'Calculate volumes and surface areas of composite solids',
    'Solve distance problems along parallels of latitude and great circles',
  ]),
  topic('M14', 'maths', 'mth-3', 'Loci', 'Locus of points equidistant from two points, intersecting lines, or fixed distance from a point', [
    'Identify geometric loci and their algebraic equations',
  ]),
  topic('M15', 'maths', 'mth-3', 'Coordinate geometry', 'Distance between points, midpoint, gradient, parallel and perpendicular line equations, intercepts', [
    'Derive equations of lines satisfying geometric conditions',
    'Calculate acute angle between intersecting lines',
  ]),
  topic('M16', 'maths', 'mth-3', 'Trigonometry', 'Trigonometric ratios, special angles (30°, 45°, 60°), sine and cosine rules, angles of elevation/depression, bearings', [
    'Apply sine and cosine rules to acute and obtuse triangles',
    'Solve three-figure bearing navigation problems',
  ]),

  topic('M17', 'maths', 'mth-4', 'Differentiation', 'Limits of functions, derivative from first principles, power rule, product, quotient, chain rules, trig derivatives', [
    'Differentiate algebraic and trigonometric expressions',
    'Apply product, quotient, and chain rules correctly',
  ], ['M5', 'M16']),
  topic('M18', 'maths', 'mth-4', 'Application of differentiation', 'Rates of change, velocity and acceleration, tangents and normals, turning points (maxima and minima)', [
    'Locate stationary points and classify as maxima, minima, or inflexion',
    'Determine equations of tangent and normal to curves',
  ], ['M17']),
  topic('M19', 'maths', 'mth-4', 'Integration', 'Indefinite and definite integrals, integration by substitution, area under algebraic and trig curves', [
    'Evaluate definite integrals with boundary limits',
    'Compute bounded areas using definite integration',
  ], ['M17']),

  topic('M20', 'maths', 'mth-5', 'Representation of data', 'Frequency distribution, histograms, frequency polygons, pie charts, bar charts, ogives', [
    'Construct and interpret frequency polygons and cumulative frequency curves',
  ]),
  topic('M21', 'maths', 'mth-5', 'Measures of location', 'Mean, median, mode for grouped and ungrouped data, estimation of median and quartiles from ogive', [
    'Calculate mean, median, and mode for grouped distributions',
    'Read percentiles, quartiles, and interquartile range from ogives',
  ]),
  topic('M22', 'maths', 'mth-5', 'Measures of dispersion', 'Range, mean deviation, variance, standard deviation for grouped and ungrouped data', [
    'Compute variance and standard deviation of discrete and continuous data',
    'Compare distributions using coefficients of variation',
  ], ['M21']),
  topic('M23', 'maths', 'mth-5', 'Permutation & combination', 'Factorial notation, arrangements of distinct and repeated objects, circular permutations, selections', [
    'Solve selection problems under conditional constraints',
    'Differentiate between permutation order and combination grouping',
  ]),
  topic('M24', 'maths', 'mth-5', 'Probability', 'Experimental vs theoretical probability, mutually exclusive and independent events, addition and multiplication rules', [
    'Calculate probabilities of combined events with and without replacement',
    'Apply binomial probability distributions to independent trials',
  ], ['M23']),

  // ── PHYSICS (41) ─────────────────────────────────────────────
  topic('P1', 'physics', 'phy-1', 'Measurements & units', 'Fundamental and derived quantities, SI units, vernier calipers, micrometer screw gauge, dimensions of physical quantities', [
    'Deduce dimensions of physical constants',
    'Read instruments with correct zero error corrections',
  ]),
  topic('P2', 'physics', 'phy-1', 'Scalars & vectors', 'Scalar and vector quantities, vector addition, resolution into orthogonal components, relative velocity', [
    'Resolve vectors into rectangular components',
    'Calculate resultant velocities and relative directions',
  ]),
  topic('P3', 'physics', 'phy-1', 'Position, distance & displacement', 'Frames of reference, coordinates, displacement-time and velocity-time graphs', [
    'Interpret slopes and areas under kinematic motion graphs',
  ]),
  topic('P4', 'physics', 'phy-1', 'Motion & Newton’s laws', 'Equations of uniformly accelerated motion, Newton’s laws, momentum conservation, projectiles, circular motion, SHM', [
    'Solve vertical and horizontal projectile motion problems',
    'Apply conservation of linear momentum to elastic/inelastic collisions',
  ], ['P1', 'P2']),
  topic('P5', 'physics', 'phy-1', 'Gravitational field', 'Newton’s law of universal gravitation, gravitational field strength, orbital and escape velocity, Kepler’s laws', [
    'Calculate gravitational forces and satellite orbital periods',
    'Deduce escape velocity formula from conservation of energy',
  ], ['P4']),
  topic('P6', 'physics', 'phy-1', 'Equilibrium of forces', 'Translational and rotational equilibrium, moment of a force, couples, conditions of stability, Lami’s theorem', [
    'Apply principle of moments to beams and suspended systems',
    'Solve three-coplanar force problems using Lami’s theorem',
  ]),
  topic('P7', 'physics', 'phy-1', 'Friction & viscosity', 'Static and dynamic friction, coefficient of friction, viscosity, Stokes’ law, terminal velocity', [
    'Solve inclined plane problems with frictional forces',
    'Describe motion of spheres in viscous fluids reaching terminal velocity',
  ]),
  topic('P8', 'physics', 'phy-1', 'Work, energy & power', 'Work done by constant and variable forces, kinetic and potential energy, conservation of mechanical energy', [
    'Calculate power output and work done against gravity/friction',
  ], ['P4']),
  topic('P9', 'physics', 'phy-1', 'Simple machines', 'Levers, pulleys, inclined planes, hydraulic press, screw, mechanical advantage, velocity ratio, efficiency', [
    'Calculate mechanical advantage, VR, and efficiency of machine systems',
  ]),
  topic('P10', 'physics', 'phy-1', 'Elasticity', 'Hooke’s law, elastic limit, yield point, Young’s modulus, work done in stretching a spring or wire', [
    'Calculate Young’s modulus and strain energy stored in deformed materials',
  ]),

  topic('P11', 'physics', 'phy-2', 'Pressure', 'Pressure in fluids, atmospheric pressure, mercury barometer, manometer, Pascal’s principle and hydraulic lift', [
    'Calculate total and gauge pressure at depths in liquids',
  ]),
  topic('P12', 'physics', 'phy-2', 'Liquids at rest & Archimedes', 'Density, relative density, upthrust, Archimedes’ principle, law of floatation, hydrometers', [
    'Determine buoyant forces and apparent loss in weight',
  ]),
  topic('P13', 'physics', 'phy-2', 'Temperature & measurement', 'Thermometric properties, liquid-in-glass, resistance, thermocouple, calibration of scales', [
    'Convert between Celsius, Kelvin, and arbitrary thermometric scales',
  ]),
  topic('P14', 'physics', 'phy-2', 'Quantity of heat', 'Specific heat capacity, heat capacity, method of mixtures, electrical method, Newton’s law of cooling', [
    'Calculate equilibrium temperatures in thermal mixture systems',
  ]),
  topic('P15', 'physics', 'phy-2', 'Change of state', 'Latent heat of fusion and vaporization, boiling vs evaporation, effect of pressure and impurities', [
    'Compute energy required for state transitions and phase changes',
  ]),
  topic('P16', 'physics', 'phy-2', 'Thermal expansion', 'Linear, superficial, and cubical expansivity, bimetallic strip, anomalous expansion of water', [
    'Solve expansion problems for rods, plates, and containers',
  ]),
  topic('P17', 'physics', 'phy-2', 'Gas laws', 'Boyle’s law, Charles’s law, Gay-Lussac’s law, general gas equation (PV/T = k), ideal gas equation', [
    'Apply combined gas laws to variable pressure/temperature scenarios',
  ]),
  topic('P18', 'physics', 'phy-2', 'Vapours & humidity', 'Saturated and unsaturated vapour pressure, dew point, relative humidity, hygrometers', [
    'Explain formation of dew, mist, and cloud condensation',
  ]),
  topic('P19', 'physics', 'phy-2', 'Structure of matter & kinetic theory', 'Brownian motion, diffusion, surface tension, capillarity, angle of contact', [
    'Explain capillary rise and surface tension phenomena using kinetic theory',
  ]),
  topic('P20', 'physics', 'phy-2', 'Heat transfer', 'Conduction, thermal conductivity, convection, black body radiation, Stefan-Boltzmann law, vacuum flask', [
    'Analyze mechanisms of thermal energy propagation in domestic/industrial setups',
  ]),

  topic('P21', 'physics', 'phy-3', 'Waves — production & propagation', 'Transverse and longitudinal waves, progressive wave equation, velocity, frequency, wavelength, wave phenomena', [
    'Calculate wave parameters from y = A sin(ωt - kx)',
    'Differentiate reflection, refraction, diffraction, and interference',
  ]),
  topic('P22', 'physics', 'phy-3', 'Propagation of sound', 'Transmission in media, speed of sound in solids/liquids/gases, echoes and sonar calculations', [
    'Solve echo ranging and depth-sounding problems',
  ]),
  topic('P23', 'physics', 'phy-3', 'Characteristics of sound', 'Pitch, loudness, timbre, vibrations in strings and pipes (open/closed), resonance, beats', [
    'Determine fundamental and harmonic frequencies in open and closed organ pipes',
  ]),
  topic('P24', 'physics', 'phy-3', 'Light energy & propagation', 'Rectilinear propagation, shadows, umbra and penumbra, lunar and solar eclipses, pinhole camera', [
    'Calculate magnification and image characteristics in pinhole cameras',
  ]),
  topic('P25', 'physics', 'phy-3', 'Reflection of light', 'Laws of reflection, plane mirrors, concave and convex mirrors, mirror formula, ray diagrams', [
    'Apply 1/f = 1/u + 1/v to curved mirrors with sign conventions',
  ]),
  topic('P26', 'physics', 'phy-3', 'Refraction of light', 'Snell’s law, refractive index, critical angle, total internal reflection, prisms, lenses, lens formula', [
    'Calculate refractive index using real and apparent depths',
    'Solve lens equations for converging and diverging thin lenses',
  ]),
  topic('P27', 'physics', 'phy-3', 'Optical instruments', 'Simple microscope, compound microscope, astronomical telescope, terrestrial camera, eye defects & correction', [
    'Determine magnifying power of microscopes and telescopes',
    'Prescribe corrective lenses for myopia, hypermetropia, and astigmatism',
  ], ['P26']),
  topic('P28', 'physics', 'phy-3', 'Dispersion & EM spectrum', 'Dispersion through triangular prism, pure spectrum, rainbow, electromagnetic spectrum wavelengths and uses', [
    'Order electromagnetic waves by frequency and energy',
  ]),

  topic('P29', 'physics', 'phy-4', 'Electrostatics', 'Electric charges, Coulomb’s inverse square law, electric field intensity, electric potential, lightning conductors', [
    'Calculate electrostatic force between point charges',
  ]),
  topic('P30', 'physics', 'phy-4', 'Capacitors', 'Parallel plate capacitor, capacitance, series and parallel combinations, energy stored in capacitor', [
    'Calculate equivalent capacitance and energy stored (1/2 CV²)',
  ]),
  topic('P31', 'physics', 'phy-4', 'Electric cells', 'Primary cells, secondary cells (lead-acid, lithium-ion), polarization and local action, internal resistance', [
    'Distinguish primary and secondary electrochemical cells',
  ]),
  topic('P32', 'physics', 'phy-4', 'Current electricity', 'Ohm’s law, resistivity and conductivity, series and parallel resistors, Kirchhoff’s laws, potentiometer, metre bridge', [
    'Analyze multi-loop electrical networks with Kirchhoff’s laws',
    'Solve resistance measurements with metre bridge and potentiometer',
  ]),
  topic('P33', 'physics', 'phy-4', 'Electrical energy & power', 'Joule’s law of heating, electrical power, kilowatt-hour commercial billing, domestic electrical wiring', [
    'Calculate electricity tariff costs for household appliances',
  ]),
  topic('P34', 'physics', 'phy-4', 'Magnets & magnetic fields', 'Magnetic properties, domain theory, Earth’s magnetic field (declination, dip, horizontal component)', [
    'Interpret terrestrial magnetic elements on navigation charts',
  ]),
  topic('P35', 'physics', 'phy-4', 'Force on conductor in magnetic field', 'F = BIL sin θ, Fleming’s left-hand rule, torque on rectangular coil, electric motor, moving coil galvanometer', [
    'Determine force magnitude and direction on current-carrying conductors',
  ]),
  topic('P36', 'physics', 'phy-4', 'Electromagnetic induction', 'Faraday’s law, Lenz’s law, eddy currents, AC and DC generators, induction coil, transformers (efficiency and turns ratio)', [
    'Solve transformer step-up/step-down problems with efficiency losses',
  ]),
  topic('P37', 'physics', 'phy-4', 'Simple A.C. circuits', 'Peak and RMS values, circuits containing R, L, C in series, inductive/capacitive reactance, impedance, resonance', [
    'Calculate resonance frequency and impedance of series RLC circuits',
  ]),
  topic('P38', 'physics', 'phy-4', 'Conduction through liquids & gases', 'Electrolytes, Faraday’s laws of electrolysis, cathode rays, discharge tubes, thermionic emission', [
    'Apply m = ZIt to electrolytic deposition problems',
  ]),

  topic('P39', 'physics', 'phy-5', 'Elementary modern physics', 'Bohr atom model, energy levels, emission and absorption spectra, photoelectric effect, X-rays, radioactivity, half-life', [
    'Calculate photon energy using E = hf',
    'Solve decay constant and half-life radioactive equations',
  ]),
  topic('P40', 'physics', 'phy-5', 'Introductory electronics', 'Semiconductor physics, intrinsic and extrinsic, p-n junction diode, rectification, transistor operation', [
    'Explain half-wave and full-wave bridge rectification',
  ]),
  topic('P41', 'physics', 'phy-5', 'Fibre optics & lasers', 'Principle of optical fibres, core/cladding total internal reflection, laser characteristics and applications', [
    'Describe conditions for signal transmission in optical waveguides',
  ]),

  // ── CHEMISTRY (18) ───────────────────────────────────────────
  topic('C1', 'chemistry', 'chm-1', 'Separation of mixtures & purification', 'Pure vs impure substances, filtration, distillation, fractional crystallization, paper chromatography', [
    'Select appropriate separation techniques for diverse mixtures',
  ]),
  topic('C2', 'chemistry', 'chm-1', 'Chemical combination & stoichiometry', 'Laws of chemical combination, mole concept, empirical and molecular formulas, percentage composition', [
    'Determine empirical and molecular formulas from analytical data',
    'Perform stoichiometric mass-to-mole calculations for balanced reactions',
  ]),

  topic('C3', 'chemistry', 'chm-2', 'Kinetic theory & gas laws in chemistry', 'Boyle, Charles, Graham’s law of diffusion, Dalton’s law of partial pressures, ideal gas equation PV = nRT', [
    'Apply Graham’s law of diffusion to gaseous mixtures',
  ]),
  topic('C4', 'chemistry', 'chm-2', 'Atomic structure & chemical bonding', 'Atomic orbitals, quantum numbers, electronic configuration, periodic trends, ionic, covalent, metallic, hydrogen bonds', [
    'Write electronic configurations of elements and ions',
    'Predict molecular shapes using VSEPR theory',
  ]),
  topic('C5', 'chemistry', 'chm-2', 'Nuclear chemistry', 'Natural radioactivity, nuclear reactions (alpha, beta, gamma emission), nuclear fission vs fusion, half-life', [
    'Balance nuclear transmutation equations',
  ]),

  topic('C6', 'chemistry', 'chm-3', 'Solubility & solutions', 'Saturated, unsaturated, and supersaturated solutions, solubility curves, Henry’s law, colloids, suspensions', [
    'Interpret solubility curves to determine mass of solute crystallized upon cooling',
  ]),
  topic('C7', 'chemistry', 'chm-3', 'Environmental pollution', 'Sources and effects of atmospheric (CO, SO2, NOx, CFCs), water, and soil pollutants, acid rain, greenhouse effect', [
    'Identify chemical reactions involved in acid rain and ozone layer depletion',
  ]),

  topic('C8', 'chemistry', 'chm-4', 'Acids, bases & salts', 'Arrhenius, Bronsted-Lowry, Lewis theories, pH scale, acid-base indicators, neutralization, volumetric analysis, salt hydrolysis', [
    'Calculate pH of strong and weak acid/base solutions',
    'Perform volumetric titration calculations',
  ]),
  topic('C9', 'chemistry', 'chm-4', 'Oxidation & reduction (Redox)', 'Oxidation state determination, oxidizing and reducing agents, balancing redox reactions, IUPAC naming of inorganic compounds', [
    'Assign oxidation numbers in complex ions',
    'Balance redox half-equations in acidic and basic media',
  ]),

  topic('C10', 'chemistry', 'chm-5', 'Electrolysis', 'Electrochemical cells, standard electrode potentials, preferential discharge of ions, Faraday’s laws, electroplating', [
    'Predict products of electrolysis at inert and active electrodes',
    'Calculate electromotive force (E° cell) of galvanic cells',
  ]),
  topic('C11', 'chemistry', 'chm-5', 'Energy changes & thermodynamics', 'Exothermic and endothermic reactions, enthalpy of formation/combustion, Hess’s law, entropy, Gibbs free energy', [
    'Calculate standard enthalpy changes using Hess’s law',
    'Determine reaction spontaneity using ΔG = ΔH - TΔS',
  ]),

  topic('C12', 'chemistry', 'chm-6', 'Rates of chemical reaction', 'Collision theory, activation energy, factors affecting reaction rate (concentration, temperature, surface area, catalyst)', [
    'Analyze reaction progress graphs and rate constants',
  ]),
  topic('C13', 'chemistry', 'chm-6', 'Chemical equilibria', 'Dynamic equilibrium, Le Chatelier’s principle, equilibrium constant (Kc and Kp), Haber and Contact processes', [
    'Predict shifts in equilibrium positions under altered conditions',
  ]),

  topic('C14', 'chemistry', 'chm-7', 'Non-metals & their compounds', 'Hydrogen, halogens, oxygen, sulfur, nitrogen, carbon and their oxides, acids, and industrial uses', [
    'Describe industrial manufacture of H2SO4, HNO3, and NH3',
  ]),
  topic('C15', 'chemistry', 'chm-7', 'Metals & their compounds', 'Alkali, alkaline earth metals, aluminum, iron, copper, extraction metallurgy, alloys and rust prevention', [
    'Detail blast furnace extraction of iron and Hall-Heroult aluminum refining',
  ]),

  topic('C16', 'chemistry', 'chm-8', 'Organic chemistry — hydrocarbons', 'Tetravalency of carbon, hybridization (sp3, sp2, sp), alkanes, alkenes, alkynes, benzene, IUPAC nomenclature', [
    'Name organic compounds using systematic IUPAC rules',
    'Differentiate chemical reactions of saturated and unsaturated hydrocarbons',
  ]),
  topic('C17', 'chemistry', 'chm-8', 'Organic chemistry — functional groups', 'Alkanols, alkanoic acids, alkanoates (esters), fats and oils, carbohydrates, proteins, polymers', [
    'Identify qualitative chemical tests for functional groups (Fehling, Tollens, Biuret)',
  ]),
  topic('C18', 'chemistry', 'chm-8', 'Chemistry & industry', 'Petroleum refining, fractional distillation of crude oil, cracking, reforming, octane rating, synthetic polymers', [
    'Explain petrochemical cracking and polymer synthesis',
  ]),

  // ── BIOLOGY (Selected Core) ──────────────────────────────────
  topic('B1', 'biology', 'bio-1', 'Living organisms & cell biology', 'Characteristics of living things, plant vs animal cells, cell organelles, cell specialization', [
    'Identify organelle functions under light and electron microscopes',
  ]),
  topic('B2', 'biology', 'bio-1', 'Classification of organisms', 'Kingdoms Monera, Protista, Fungi, Plantae, Animalia, binomial nomenclature', [
    'Classify specimens using dichotomous keys',
  ]),
  topic('B3', 'biology', 'bio-2', 'Nutrition in plants and animals', 'Autotrophic nutrition, photosynthesis light/dark reactions, heterotrophic nutrition, human digestive system', [
    'Analyze chemical equations and limiting factors of photosynthesis',
    'Trace enzymatic breakdown of macromolecules in humans',
  ]),
  topic('B4', 'biology', 'bio-2', 'Transport & circulatory systems', 'Osmosis, diffusion, plamolysis, xylem and phloem translocation, mammalian double circulation', [
    'Differentiate between active transport, diffusion, and osmosis',
  ]),
  topic('B5', 'biology', 'bio-2', 'Respiration & excretion', 'Aerobic vs anaerobic respiration, glycolysis, Krebs cycle, human respiratory and urinary systems', [
    'Explain ultrafiltration and selective reabsorption in the nephron',
  ]),
  topic('B6', 'biology', 'bio-3', 'Ecology & ecosystems', 'Food chains, food webs, ecological pyramids, nutrient cycles (carbon, nitrogen), biomes in Nigeria', [
    'Calculate energy transfer efficiencies along trophic levels',
  ]),
  topic('B7', 'biology', 'bio-4', 'Genetics, heredity & evolution', 'Mendelian genetics, monohybrid and dihybrid crosses, sex linkage, blood group inheritance, natural selection', [
    'Solve Punnett square genetics problems for ABO blood groups and sickle cell traits',
  ]),

  // ── ECONOMICS (Selected Core) ────────────────────────────────
  topic('EC1', 'economics', 'eco-1', 'Basic economic concepts', 'Scarcity, choice, scale of preference, opportunity cost, production possibility curve', [
    'Apply opportunity cost principles to consumer and governmental decisions',
  ]),
  topic('EC2', 'economics', 'eco-1', 'Theory of demand and supply', 'Laws of demand and supply, elasticities (price, income, cross), equilibrium price determination', [
    'Calculate price elasticity of demand and interpret market equilibrium shifts',
  ]),
  topic('EC3', 'economics', 'eco-2', 'Theory of production & costs', 'Division of labour, short run vs long run costs, law of diminishing returns, economies of scale', [
    'Calculate total, average, and marginal costs and revenues',
  ]),
  topic('EC4', 'economics', 'eco-3', 'National income accounting', 'GDP, GNP, NNP, methods of measuring national income, circular flow of income', [
    'Differentiate between output, income, and expenditure measurement approaches',
  ]),
  topic('EC5', 'economics', 'eco-4', 'Money, banking & inflation', 'Functions of money, central bank vs commercial banks, monetary policy tools, types and control of inflation', [
    'Analyze central bank instruments (CRR, MPR, open market operations) in controlling inflation',
  ]),

  // ── GOVERNMENT (Selected Core) ───────────────────────────────
  topic('G1', 'government', 'gov-1', 'Basic concepts in government', 'State, sovereignty, power, authority, legitimacy, rule of law, separation of powers', [
    'Distinguish between state and government, power and authority',
  ]),
  topic('G2', 'government', 'gov-2', 'Forms and arms of government', 'Unitary vs federal, parliamentary vs presidential, executive, legislature, judiciary', [
    'Compare executive-legislative relations in presidential and parliamentary models',
  ]),
  topic('G3', 'government', 'gov-3', 'Constitutional development in Nigeria', 'Clifford (1922), Richards (1946), Macpherson (1951), Lyttelton (1954), 1960 Independence, 1979 & 1999 Constitutions', [
    'Analyze features, merits, and defects of historic Nigerian constitutions',
  ]),
  topic('G4', 'government', 'gov-4', 'Nigerian foreign policy', 'Afrocentric policy, ECOWAS, African Union (AU), United Nations (UN), non-alignment movement', [
    'Examine Nigeria’s peacekeeping role and international diplomatic leadership',
  ]),

  // ── COMPUTER STUDIES (Selected Core) ─────────────────────────
  topic('CS1', 'computer', 'cmp-1', 'Evolution & architecture of computers', 'Generations of computers, Von Neumann architecture, CPU registers, input/output peripherals, storage devices', [
    'Describe the machine instruction cycle (fetch, decode, execute)',
  ]),
  topic('CS2', 'computer', 'cmp-2', 'Logic circuits & algorithms', 'Logic gates (AND, OR, NOT, NAND, NOR, XOR), truth tables, flowcharts, pseudocode', [
    'Construct truth tables and simplify Boolean logic expressions',
  ]),
  topic('CS3', 'computer', 'cmp-3', 'Networking & cybersecurity', 'LAN, WAN, network topologies, OSI 7-layer model, IP addressing, encryption, malware types', [
    'Differentiate between star, bus, ring, and mesh network topologies',
  ]),
]

export const FULL_TOPIC_MAP = Object.fromEntries(
  FULL_TOPICS.map((t) => [t.id, t])
)

export const GET_SUBJECT_TOPICS = (subjectId) =>
  FULL_TOPICS.filter((t) => t.subjectId === subjectId)

export const GET_SUBJECT_SECTIONS = (subjectId) =>
  FULL_SECTIONS.filter((s) => s.subjectId === subjectId)
