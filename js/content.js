// ─────────────────────────────────────────────────────────────
//  Mini-game content. Edit freely — no other file needs to change.
// ─────────────────────────────────────────────────────────────
window.CONTENT = {

  // TRIVIA
  // Multiple choice: give `choices` and the index (0-based) of the right `answer`.
  // Free text:       give `answers` — a list of accepted answers (case, spaces and
  //                  punctuation are ignored when checking).
  trivia: [
    { q: 'Placeholder: How many sides does a hexagon have?', choices: ['5', '6', '7', '8'], answer: 1 },
    // { q: 'What is the capital of Australia?', answers: ['Canberra'] },
  ],

  // UNSCRAMBLER — plain words or short phrases. They are scrambled automatically.
  // 640 six- and seven-letter words from the old scrambler game
  unscramble: [
    'abroad', 'casual', 'around', 'couple', 'accept', 'caught', 'arrive', 'course', 'access', 'centre',
    'artist', 'covers', 'across', 'centum', 'aspect', 'create', 'acting', 'chance', 'assess', 'credit',
    'action', 'change', 'assist', 'crisis', 'active', 'charge', 'assume', 'custom', 'actual', 'choice',
    'attack', 'damage', 'advice', 'choose', 'attend', 'danger', 'advise', 'chosen', 'august', 'dealer',
    'affect', 'church', 'author', 'debate', 'afford', 'circle', 'avenue', 'decade', 'afraid', 'client',
    'backed', 'decide', 'agency', 'closed', 'barely', 'defeat', 'agenda', 'closer', 'battle', 'defend',
    'almost', 'coffee', 'beauty', 'define', 'always', 'column', 'became', 'degree', 'amount', 'combat',
    'become', 'demand', 'animal', 'coming', 'before', 'depend', 'annual', 'common', 'behalf', 'deputy',
    'answer', 'comply', 'behind', 'desert', 'anyone', 'copper', 'belief', 'design', 'anyway', 'corner',
    'belong', 'desire', 'appeal', 'costly', 'beaker', 'detail', 'appear', 'county', 'better', 'detect',
    'beyond', 'budget', 'during', 'device', 'bishop', 'burden', 'easily', 'differ', 'border', 'bureau',
    'eating', 'dinner', 'bottle', 'button', 'editor', 'direct', 'bottom', 'camera', 'effect', 'doctor',
    'bought', 'cancer', 'effort', 'dollar', 'branch', 'cactus', 'eighth', 'domain', 'breath', 'carbon',
    'either', 'double', 'bridge', 'career', 'eleven', 'driven', 'bright', 'castle', 'emerge', 'driver',
    'ability', 'backing', 'cabinet', 'absence', 'balance', 'calibre', 'academy', 'banking', 'calling', 'account',
    'barrier', 'capable', 'accused', 'battery', 'capital', 'achieve', 'bearing', 'captain', 'acquire', 'beating',
    'caption', 'address', 'because', 'capture', 'advance', 'bedroom', 'careful', 'adverse', 'believe', 'carrier',
    'advised', 'beneath', 'caution', 'adviser', 'benefit', 'ceiling', 'against', 'besides', 'central', 'airline',
    'between', 'centric', 'airport', 'billion', 'century', 'alcohol', 'binding', 'certain', 'alleged', 'brother',
    'chamber', 'already', 'brought', 'channel', 'analyst', 'burning', 'chapter', 'ancient', 'dealing', 'charity',
    'another', 'decided', 'charlie', 'anxiety', 'decline', 'charter', 'anxious', 'default', 'checked', 'anybody',
    'defence', 'chicken', 'applied', 'deficit', 'chronic', 'arrange', 'deliver', 'circuit', 'arrival', 'density',
    'classes', 'article', 'deposit', 'classic', 'assault', 'desktop', 'climate', 'assumed', 'despite', 'closing',
    'assured', 'destroy', 'closure', 'attempt', 'develop', 'clothes', 'attract', 'devoted', 'collect', 'auction',
    'diamond', 'college', 'average', 'digital', 'combine', 'eastern', 'discuss', 'comfort', 'economy', 'disease',
    'command', 'edition', 'display', 'comment', 'elderly', 'dispute', 'compact', 'element', 'distant', 'company',
    'engaged', 'diverse', 'compare', 'enhance', 'divided', 'compete', 'essence', 'drawing', 'complex', 'evening',
    'driving', 'concept', 'evident', 'dynamic', 'concern', 'exactly', 'factory', 'concert', 'examine', 'faculty',
    'conduct', 'example', 'failing', 'confirm', 'excited', 'failure', 'connect', 'exclude', 'fashion', 'consent',
    'exhibit', 'feature', 'consist', 'expense', 'federal', 'contact', 'explain', 'feeling', 'contain', 'explore',
    'fiction', 'content', 'express', 'fifteen', 'contest', 'extreme', 'filling', 'context', 'gallery', 'finance',
    'control', 'gateway', 'finding', 'convert', 'general', 'fishing', 'correct', 'genetic', 'fitness', 'council',
    'genuine', 'foreign', 'counsel', 'gigabit', 'forever', 'counter', 'greater', 'formula', 'country', 'hanging',
    'fortune', 'crucial', 'heading', 'forward', 'crystal', 'healthy', 'founder', 'culture', 'hearing', 'freedom',
    'current', 'heavily', 'further', 'cutting', 'helpful', 'illegal', 'jointly', 'helping', 'illness', 'journal',
    'herself', 'imagine', 'journey', 'highway', 'imaging', 'justice', 'himself', 'improve', 'justify', 'history',
    'include', 'keeping', 'holding', 'initial', 'killing', 'holiday', 'inquiry', 'kingdom', 'housing', 'insight',
    'kitchen', 'however', 'install', 'knowing', 'hundred', 'instant', 'machine', 'husband', 'instead', 'manager',
    'landing', 'intense', 'married', 'largely', 'interim', 'massive', 'lasting', 'involve', 'maximum', 'leading',
    'natural', 'meaning', 'learned', 'neither', 'measure', 'leisure', 'nervous', 'medical', 'liberal', 'network',
    'meeting', 'liberty', 'neutral', 'mention', 'library', 'notable', 'message', 'license', 'nothing', 'million',
    'limited', 'nowhere', 'mineral', 'listing', 'nuclear', 'minimal', 'logical', 'nursing', 'minimum', 'loyalty',
    'pacific', 'missing', 'obvious', 'package', 'mission', 'offence', 'painted', 'mistake', 'officer', 'parking',
    'mixture', 'ongoing', 'partial', 'monitor', 'opening', 'partner', 'monthly', 'operate', 'passage', 'morning',
    'opinion', 'passing', 'musical', 'optical', 'passion', 'mystery', 'organic', 'passive', 'portion', 'outcome',
    'patient', 'poverty', 'outdoor', 'pattern', 'precise', 'outlook', 'payable', 'predict', 'outside', 'payment',
    'premier', 'overall', 'penalty', 'premium', 'proudly', 'pending', 'prepare', 'project', 'pension', 'present',
    'promise', 'pealing', 'prevent', 'promote', 'perfect', 'primary', 'protect', 'perform', 'printer', 'protein',
    'perhaps', 'privacy', 'protest', 'phoenix', 'private', 'provide', 'picking', 'problem', 'publish', 'picture',
    'proceed', 'purpose', 'pioneer', 'process', 'pushing', 'plastic', 'produce', 'qualify', 'pointed', 'product',
    'quality', 'popular', 'profile', 'quarter', 'section', 'success', 'radical', 'segment', 'suggest', 'railway',
    'serious', 'summary', 'readily', 'service', 'support', 'reading', 'serving', 'suppose', 'reality', 'session',
    'supreme', 'realise', 'setting', 'surface', 'receipt', 'seventh', 'surgery', 'receive', 'several', 'surplus',
    'recover', 'shortly', 'survive', 'reflect', 'showing', 'suspect', 'regular', 'silence', 'sustain', 'related',
    'silicon', 'teacher', 'release', 'similar', 'telecom', 'remains', 'sitting', 'telling', 'removal', 'sixteen',
    'tension', 'removed', 'skilled', 'theatre', 'replace', 'smoking', 'therapy', 'request', 'society', 'thereby',
    'require', 'somehow', 'thought', 'reserve', 'someone', 'through', 'resolve', 'speaker', 'tonight', 'respect',
    'special', 'totally', 'respond', 'species', 'touched', 'restore', 'sponsor', 'towards', 'retired', 'station',
    'traffic', 'revenue', 'storage', 'trouble', 'reverse', 'strange', 'turning', 'rollout', 'stretch', 'typical',
    'routine', 'student', 'uniform', 'running', 'studied', 'unknown', 'satisfy', 'subject', 'unusual', 'science',
    'succeed', 'upgrade', 'walking', 'whether', 'upscale', 'wanting', 'willing', 'utility', 'warning', 'winning',
    'variety', 'warrant', 'without', 'various', 'wearing', 'witness', 'vehicle', 'weather', 'working', 'venture',
    'webcast', 'writing', 'version', 'website', 'written', 'veteran', 'wedding', 'western', 'victory', 'weekend',
    'whereas', 'viewing', 'welcome', 'whereby', 'village', 'welfare', 'virtual', 'violent', 'visible', 'waiting',
  ],

  // REBUS — an image (put files in assets/rebus/) plus the accepted answers.
  // You can also use { text: 'COMME   RCIAL', answers: [...] } to render text instead of an image.
  rebus: [
    { image: 'assets/rebus/commercial-break.png', answers: ['commercial break'] },
  ],

  // FEUD — prompts everyone answers. Ties play another round with a new prompt.
  feud: [
    'Name something you find in a bathroom',
    'Name something people do on New Year’s Eve',
    'Name a popular Christmas movie',
    'Name something you’d find in a junk drawer',
    'Name something people re-gift',
    'Name a food you’d see at a holiday party',
    'Name something you hang on a Christmas tree',
    'Name a reason you might be late to work',
  ],
};
