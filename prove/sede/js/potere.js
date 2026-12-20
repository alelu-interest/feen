// FEEN · the superpower of the pregio (20/12/2026, the user: «Il pregio deve dare un superpower anche minimo in app.
// come su cluedo se uso cassandra scarlet posso vedere la carta dei giocatori in depandance»; of three roads the user
// took A, «A, una mossa»: 1. LAVORO/revisione-ux/superpotere-2026-12-20/). Every type has one move, once in a lesson,
// on a round button with the face of your character beside «Verifica» (lezione.js). From the game of the user's
// example only the method, one power for each character: no names, cards or looks (CLAUDE.md §2). None says the right
// answer; none is kept for later, counted or lost (§1): what is not used in a lesson simply is not there in the next.
// The four are as small as one another: each once, each on the question you choose. Names and lines are Claude's.
// Off everywhere with POWER_ON = false (the lesson and the Tu ask powerOf).
export const POWER_ON = true;

// keyed by quadrant (quiz.js PROFILES). `what` follows the name after «·» in the Tu and on the button for the screen
// reader; `tip`, the line that says it the first time (and, for «Ci riprovo», whenever its button is touched).
export const POWERS = {
  // «Vedi prima degli altri le occasioni che stanno nascendo»: and the ones that are not
  'alto-innovativo': {
    id: 'occhio',
    name: 'Colpo d’occhio',
    what: 'una volta a lezione spegni una risposta sbagliata.',
    tip: 'Una volta a lezione, tocca la tua faccia: una risposta sbagliata si spegne.',
  },
  // «Quando scegli, ti impegni davvero: la paura di sbagliare non ti blocca»
  'alto-tradizionale': {
    id: 'riprovo',
    name: 'Ci riprovo',
    what: 'una volta a lezione, se sbagli, rifai la domanda prima di vedere la risposta.',
    tip: 'Una volta a lezione, se sbagli, rifai la domanda prima di vedere la risposta.',
  },
  // «Usi app, strumenti e idee nuove per organizzarti meglio»
  'basso-innovativo': {
    id: 'appunti',
    name: 'Appunti',
    what: 'una volta a lezione riapri l’idea della lezione prima di rispondere.',
    tip: 'Una volta a lezione, tocca la tua faccia e rileggi l’idea della lezione prima di rispondere.',
  },
  // «Pazienza e costanza»
  'basso-tradizionale': {
    id: 'calma',
    name: 'Con calma',
    what: 'una volta a lezione rimandi una domanda in fondo, senza che conti come errore.',
    tip: 'Una volta a lezione, tocca la tua faccia: la domanda passa in fondo, senza che conti come errore.',
  },
};

/** The power of whoever plays (avvio.js whoOf), or null before the test or with POWER_ON off. */
export const powerOf = (who) => (POWER_ON && who?.quadrant ? POWERS[who.quadrant] ?? null : null);
