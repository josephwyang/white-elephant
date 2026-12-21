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
  unscramble: [
    'secret',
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
