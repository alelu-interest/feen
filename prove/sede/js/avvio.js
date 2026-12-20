// FEEN · la sede — the first start (07/11/2026, CLAUDE.md §5): test → your type with the map → the choice of the
// character → the empty company with the partner → the contract → the first lesson → the reminders → Percorso.
// 10/11/2026, the lead review (its word is law): no welcome screens, the test explains itself; no icons on the statements, the
// statement up top and the circles in the middle; your type and the map on one screen, the map rising under it; no
// «gioco, non diagnosi»; the two characters standing free, their names under them, nothing written to say «choose»
// (until 17/11/2026: the user, in front of the screen, found «soltanto loro due», and one question went back over them).
// And everywhere less text: the screen says it, not a sentence. 10/11/2026, the user: before the first statement an
// animated opening, «Che investitore sei?» over the eight shadows (apertura; not a welcome: nothing is explained).
// The test is the team's (quiz.js); the user's choices of 07/11/2026: a touch on a circle moves on by itself, there is
// no way back to the question before, no «Rifai il test». 09/11/2026, the user: no «Salta» on the welcome, and no
// trappola screen in the reveal (it stays in the Tu and in the mentor's line of the Caso). Every step is kept
// on the phone: closing the app brings you back to the step you reached. Partner and contract texts are
// Claude's, approved by the user on 05/12/2026 (1. LAVORO/testi/testi-provvisori-2026-11-27.md).
import { QUESTIONS, SCALE, TIEBREAKS, PROFILES, score } from './quiz.js';
import { bust, figure, shown } from './posa.js';
import { FRONTS } from './fronti.js';
// the poses (08/12/2026, the user: «le pose vanno sfruttate meglio in tutta l'app… non voglio mai due pose uguali di
// fila»; posa.js): the eight faces of the opening and the eight figures of the map each in a pose, never the same as
// the one beside or under it; the two of your type, one laughing and one smiling (TYPE_POSE), and so they come into
// the choice; touched, one speaks («parla») and the other steps back smiling; the partner explains, then smiles.
const OPEN_POSE = ['felice', 'parla', 'soddisfatto', 'confuso', 'soddisfatto', 'confuso', 'felice', 'parla'];
// since 20/12/2026 the faces of the opening are seen from the front, as the app's icon (a feedback passed on by the
// user: «stesso ragionamento front vs 3/4», then «Sì, anche lì»; fronti.js, from 3. STRUMENTI/personaggi/11-fronti.py):
// one smile for all eight. false goes back to the 3/4 busts in the poses of OPEN_POSE.
const FRONT_OPEN = true;
const MAP_POSE = { 'alto-innovativo': ['felice', 'soddisfatto'], 'alto-tradizionale': ['parla', 'confuso'], 'basso-innovativo': ['confuso', 'parla'], 'basso-tradizionale': ['soddisfatto', 'felice'] };
const TYPE_POSE = ['felice', 'soddisfatto'];
const LINE_POSE = ['parla', 'soddisfatto'];
import { FLOORS } from './world.js';
import { IN_APP } from './app.js';
import { inkOn, revealY } from './kit.js';
import { TEXT as REMIND } from './avvisi.js';
import { copySoon } from './copia.js';
import { ICONS, setIcon } from './icona.js';

const KEY = 'feen-avvio';
const ORDER = ['alto-innovativo', 'alto-tradizionale', 'basso-innovativo', 'basso-tradizionale'];
// the women first in every pair (CLAUDE.md §4): the partner is «la socia» or «il socio»
const WOMEN = new Set(ORDER.map((k) => PROFILES[k].names[0]));
// what each of the eight says when touched at the choice, in their own voice (06/12/2026, the user: the choice «stile
// Pokémon», way A: the test still decides the two, and the one touched steps forward and says a line of its own). The
// two of a pair are the same type, so they say the same thing in two ways. Claude's, approved 06/12/2026:
// 1. LAVORO/testi/frasi-della-scelta.md (\u00a0 keeps «e» with the word after it). With SAYS = {} nobody speaks, as before.
export const SAYS = {
  Elizabeth: 'Una cosa nuova? Voglio provarla per prima.',
  Leopold: 'Se un’idea cambia le regole, io ci sto.',
  Cathie: 'Quando ci credo, vado fino in fondo.',
  Jordan: 'Scelgo in fretta, e\u00a0non mi tiro indietro.',
  Christine: 'Prima capisco come funziona, poi lo uso.',
  Bill: 'Due conti, una prova, e\u00a0poi si parte.',
  Jane: 'Metto da parte un po’ alla volta.',
  Warren: 'Le mode passano. Io resto.',
};
// the line in the bubble; the screen reader hears who says it, the eye sees it from the tail
const sayLine = (n) => (n && SAYS[n] ? `<span class="sr-only">${n}: </span>${SAYS[n]}` : '');
// which side «D’accordo» is on: true, the right (21/11/2026); false, the left, as it was
const AGREE_RIGHT = true;
const LABELS = ['Molto d’accordo', 'D’accordo', 'Un po’ d’accordo', 'Né d’accordo né in disaccordo', 'Un po’ in disaccordo', 'In disaccordo', 'Per niente d’accordo'];
// what the partner says in the empty company, one line per touch: two lines since 09/11/2026 (revisione UX, stanza 4),
// the partner and the launch, then the contract. Claude's, approved 05/12/2026: the product of the launch is never said.
// The player is never called by the character's name (10/11/2026, six testers out of ten: «Eccoti, Jordan!» and «Io,
// Jordan, fondo…» made them play someone else's game; Claude's choice on the user's «fai tutto»): the name stays
// with the character, the face you play with; the texts say «tu».
// The launch in bold since 20/12/2026 (the user: «Lavoriamo a un grande lancio lo enfatizzerei con un bold»): `.av-talk-line strong`.
const PARTNER = [
  (w) => `Eccoti! Sono ${w.partner}, ${w.partnerWord}. <strong>Lavoriamo a un grande lancio.</strong> Cosa lanciamo? Segreto tra soci.`,
  () => 'Prima però una firma.',
];
// the contract (09/11/2026): today's date as it is written on paper, and the partner's signature, already there
const today = () => new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
// from «Firmo» to the first lesson: the stamp lands (style.css, «partita 09/11 · B») and stays in sight (09/11/2026)
const STAMP_PAUSE = 2000;
export const PARTNER_SIGN = '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M6 28c10-16 18-18 20-8s8 10 14-2 12-12 14 0 10 8 18-4 14-8 18 2 10 6 22-2"/></svg>';

// The opening (10/11/2026, the user: «una schermata animata all'apertura con almeno un "che investitore sei"»): the
// title over the eight characters; then the first statement comes by itself. About 3 s and no button: a touch goes on
// at once. Only before the first answer. Since 06/12/2026 the eight faces, in colour (the user, way 2 of
// 1. LAVORO/revisione-ux/tipo-2026-12-06/): until then the eight whole figures as shadows, which with the bulls, all in
// the same pose, were eight shapes alike («fa schifo, sono tutti uguali»).
// Since 20/12/2026 it no longer goes on by itself: it stays until a touch anywhere on the screen (the user's feedback:
// «Che investitore sei non sparisce ma va avanti dopo che clicchi lo schermo»). Once the faces have had their little
// jump, «Tocca per iniziare» comes in quietly at the bottom, so the screen does not look stuck; it is a real button,
// for the keyboard and the screen reader. Back to the old way with OPEN_TIME = 2900 (and the cue goes with it).
const OPEN_TIME = 0;
const fresh = () => ({ step: 'domande', i: 0, answers: Array(QUESTIONS.length).fill(null), tie: {}, pick: null, line: 0, sign: null, avvisi: null });
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!(s && Array.isArray(s.answers) && s.answers.length === QUESTIONS.length)) return null;
    // a phone saved on the welcome (until 10/11/2026) starts from the test
    if (s.step === 'benvenuto' || s.step === 'prima') Object.assign(s, { step: 'domande', i: 0 });
    return s;
  } catch {
    return null;
  }
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// «rischio basso · tradizionale»: the «·» stays with the word before it, so a line never starts with it
const keep = (t) => t.replace(/ · /g, '\u00a0· ');

/** The result of the test as the rest of the prova needs it, or null before the choice of the character. */
export function whoOf(s) {
  if (!s?.pick) return null;
  const r = score(s.answers, s.tie);
  const p = PROFILES[r.quadrant];
  const partner = p.names.find((n) => n !== s.pick);
  return { ...r, profile: p, me: s.pick, partner, partnerWord: WOMEN.has(partner) ? 'la tua socia' : 'il tuo socio', sign: s.sign, signed: s.signed };
}

/** The little map of the four types with your point. Not used since 22/11/2026, when the Tu took the map of the reveal
 *  (stage, below; D7 of the bots): kept so that the Tu can have it back with one line (me.js, `stage(who)` →
 *  `miniMap(who)`). */
export function miniMap(who, { label = true, names = true } = {}) {
  // The names sit on the outer edge of each quadrant; your point lives in the free field of your quadrant, between
  // its names and the middle, so at any text size it never covers them (09/11/2026: at the far corners it used to
  // sit on the description). Still in proportion: the further from the middle on the map, the further from the
  // middle in the field; near the middle (an axis broken by the tie cards) it keeps a little way inside its quadrant,
  // never on the crossing (revisione UX 09/11/2026, problema 7). quiz.js stays as the team wrote it.
  const sx = who.quadrant.endsWith('tradizionale') ? 1 : -1;
  const sy = who.quadrant.startsWith('alto') ? 1 : -1;
  // the distance from the middle line, as a share of the field (style.css keeps the point whole inside it)
  const far = (v) => 12 + Math.min(1, Math.abs(v)) * 76;
  const left = sx > 0 ? far(who.x) : 100 - far(who.x);
  const top = sy > 0 ? 100 - far(who.y) : far(who.y);
  // «Tu» beside the point, on the side of the quadrant with more room
  const side = left > 50 ? ' to-left' : '';
  const you = `<i class="mm-field"><i class="mm-you${side}" style="--x:${left.toFixed(1)}%;--y:${top.toFixed(1)}%">${label ? '<span>Tu</span>' : ''}</i></i>`;
  // only the names in the quadrants: the axes around already say what each one is (10/11/2026, review: less text);
  // in the reveal not even the names (10/11/2026, the user: «elimina i nomi degli 8 personaggi qua»): your quadrant
  // and your point, the two characters come on the next screen
  const cells = ORDER.map((k) => `<div class="mm-q${k === who.quadrant ? ' me' : ''}">${names ? `<b>${keep(PROFILES[k].names.join(' · '))}</b>` : ''}${k === who.quadrant ? you : ''}</div>`).join('');
  return `<div class="mm" role="img" aria-label="La mappa dei quattro tipi: il tuo punto è nel quadrante ${who.profile.what}">
    <span class="mm-axis n">Rischio alto</span><span class="mm-axis s">Rischio basso</span>
    <span class="mm-axis w">Innovativo</span><span class="mm-axis e">Tradizionale</span>
    <div class="mm-grid">${cells}</div>
  </div>`;
}

/** The map of the four types, in the Tu (me.js): each pair in its quadrant, the two of your type lit with «Tu» over
 *  their heads, the other six a step back; the two ends of the axes that are yours in blue. No names (10/11/2026) and
 *  no point. Born for the reveal on 17/11/2026, in the Tu too since 22/11/2026 (D7 of the bots); since 06/12/2026 only
 *  in the Tu, and with the characters in their colours: as shadows the bulls were eight shapes alike (the user: «sono
 *  tutti uguali»), and what tells the pairs apart is their clothes. */
export function stage(who, { touch = false } = {}) {
  const [risk, style] = who.quadrant.split('-');
  // in the Tu every one of the eight can be touched, to meet them (20/12/2026, the user: «dal political compass poi posso
  // anche curiosare gli altri personaggi»; me.js peekCard): a button with the name, which opens their card
  const fig = (n, pose, what) =>
    touch
      ? `<button type="button" class="st-fig" data-peek="${n}" aria-haspopup="dialog" aria-label="${n}, ${what}${n === who.me ? ': tu' : ''}"><img src="${figure(n, pose)}" alt="" /></button>`
      : `<i class="st-fig"><img src="${figure(n, pose)}" alt="" /></i>`;
  const pairs = ORDER.map((q) => {
    const me = q === who.quadrant;
    return `<div class="st-pair${me ? ' me' : ''}">${PROFILES[q].names.map((n, j) => fig(n, MAP_POSE[q][j], PROFILES[q].what)).join('')}${me ? '<b class="st-you" aria-hidden="true">Tu</b>' : ''}</div>`;
  }).join('');
  const axis = (side, text, on) => `<span class="st-axis ${side}${on ? ' on' : ''}" aria-hidden="true">${text}</span>`;
  // data-me: your row, the upper or the lower one, is the one with the room for «Tu» (style.css, --st-shift)
  return `<div class="av-stage${touch ? ' st-touch' : ''}" data-me="${risk === 'alto' ? 'n' : 's'}" role="${touch ? 'group' : 'img'}" aria-label="La mappa dei quattro tipi: in alto chi rischia di più, a sinistra chi innova. Il tuo è ${who.profile.what}">
    ${axis('n', 'Rischio alto', risk === 'alto')}${axis('s', 'Rischio basso', risk === 'basso')}
    ${axis('w', 'Innovativo', style === 'innovativo')}${axis('e', 'Tradizionale', style === 'tradizionale')}
    <div class="st-grid">${pairs}</div>
  </div>`;
}
/** Your type (06/12/2026, the user: way B of 1. LAVORO/revisione-ux/tipo-2026-12-06/): only the two of your type,
 *  large, in their colours, on a light; under them your quadrant small, and its two words. The map with the other six
 *  is in the Tu. Until then the map of the eight shadows (stage), which with the bulls were eight shapes alike. */
function typeStage(who) {
  const cells = ORDER.map((q) => `<i${q === who.quadrant ? ' class="on"' : ''}></i>`).join('');
  return `<div class="av-type">
    <div class="tp-pair" aria-hidden="true">${who.profile.names.map((n, j) => `<i class="tp-fig"><img src="${figure(n, TYPE_POSE[j])}" alt="" /></i>`).join('')}</div>
    <p class="tp-tag"><span class="tp-mini" aria-hidden="true">${cells}</span>${keep(who.profile.what)}</p>
  </div>`;
}
// when the two have landed and their light is on (style.css, tp-light): the sound and the buzz of the reward land there
const PICK_AT = 1000;
// the two of your type, from the screen of the type to the figures of the choice
const FLY = 520;

/** The signature as drawn, in a box of 0..1: the Tu shows it under the contract. */
export function signSvg(sign, cls = '') {
  if (!sign?.length) return '';
  // the same curves as the pad draws (avvio.js, pad)
  const pt = ([x, y]) => `${(x * 300).toFixed(1)} ${(y * 100).toFixed(1)}`;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = sign
    .map((st) => `M${pt(st[0])}` + st.slice(1, -1).map((q, k) => `Q${pt(q)} ${pt(mid(q, st[k + 2]))}`).join('') + (st.length > 1 ? `L${pt(st[st.length - 1])}` : ''))
    .join('');
  return `<svg class="${cls}" viewBox="0 0 300 100" aria-hidden="true"><path d="${d}"/></svg>`;
}

export function makeAvvio(api) {
  const root = document.getElementById('avvio');
  let s = load();
  let lock = false;
  let opened = false; // the opening played (or was skipped) in this session
  let openT = 0;
  let sayRO = null; // keeps the bubble of the choice on the head of the one picked (sayOn)
  let smoothF = 0;
  let pickT = 0; // the reward of the reveal, when your pair stays lit
  let flight = null; // where the two of your type stood on the screen of the type, for the choice that follows
  const calm = () => document.documentElement.hasAttribute('data-calm');

  /** Calls back when the screen moves smoothly (four frames in a row under 40 ms), or after 6 s of frames: on a slow
   *  phone still busy building the sede the opening waits to be seen instead of running out its clock (10/11/2026 sera;
   *  on the Mac the screen is free after about 0.2 s, so there it starts at once). */
  const whenSmooth = (cb) => {
    cancelAnimationFrame(smoothF);
    let t0 = 0;
    let last = 0;
    let calm = 0;
    const step = (now) => {
      if (!t0) t0 = last = now;
      calm = now - last < 40 ? calm + 1 : 0;
      last = now;
      if (calm >= 4 || now - t0 > 6000) return cb();
      smoothF = requestAnimationFrame(step);
    };
    smoothF = requestAnimationFrame(step);
  };

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
      copySoon(); // the app's file follows (copia.js)
    } catch {
      /* private window: the first start still works, it is only not kept */
    }
  };
  const go = (step, extra = {}) => {
    Object.assign(s, { step }, extra);
    save();
    show();
  };

  function screen(cls, html) {
    clearTimeout(openT);
    clearTimeout(pickT);
    cancelAnimationFrame(smoothF);
    root.className = `avvio ${cls}`;
    root.innerHTML = html;
    root.scrollTop = 0;
    const h = root.querySelector('h1, h2');
    h?.setAttribute('tabindex', '-1');
    h?.focus({ preventScroll: true });
  }

  // ---------- the screens ----------
  /** «Che investitore sei?» over the eight faces; a touch, then the first statement (OPEN_TIME). */
  function apertura() {
    // the eight faces in two rows of four, each pair side by side: high risk on top, innovative on the left, as on the
    // map; --k is the order they pop in, --c the column, for the little jump that runs from left to right
    const faces = ORDER.flatMap((q, i) => PROFILES[q].names.map((n, j) => `<i class="av-head" style="--k:${i * 2 + j};--c:${(i % 2) * 2 + j}"><img src="${(FRONT_OPEN && FRONTS[n]) || bust(n, OPEN_POSE[i * 2 + j])}" alt="" /></i>`)).join('');
    const cue = OPEN_TIME ? '' : '<button class="av-start" data-act="start">Tocca per iniziare</button>';
    screen('av-open', `<h1>Che investitore sei?</h1><div class="av-heads" aria-hidden="true">${faces}</div>${cue}`);
    // the faces, the title (and, until 20/12/2026, the clock) start together, once the phone can show them (av-go)
    whenSmooth(() => {
      if (!root.classList.contains('av-open')) return;
      root.classList.add('av-go');
      if (OPEN_TIME) openT = setTimeout(leaveOpen, OPEN_TIME);
    });
  }
  /** The opening fades up and away, then the first statement. */
  function leaveOpen() {
    if (root.classList.contains('av-open-out')) return;
    clearTimeout(openT);
    root.classList.add('av-open-out');
    openT = setTimeout(endOpen, 230);
  }
  function endOpen() {
    clearTimeout(openT);
    opened = true;
    question();
  }

  // One statement back (19/11/2026, from a tester: «non si può tornare indietro, quindi anche per un misclick te lo
  // accolli»; the user: «fai te»). A touch on a circle goes on by itself, so a touch gone wrong could not be put
  // right, and the type is only done again with «Ricomincia da capo». One quiet word under the circles, from the
  // second statement on: the statement before comes back with its answer still lit. No «Avanti»: going on is what a
  // touch on a circle does. It hangs under the circles without taking room, so they stay where they are. Until
  // 19/11/2026 there was no way back (the user's choice of 07/11/2026). Since 20/12/2026 it sits at the bottom left
  // of the screen, not under the circles (a feedback passed on by the user: «"indietro" va messo in basso a sx non
  // sotto i puntini»); still out of the flow, so the circles have not moved.
  const BACK = '<button class="av-back" data-act="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>Indietro</button>';
  const canBack = () => !root.hidden && !lock && ((s?.step === 'domande' && s.i > 0) || s?.step === 'spareggio');
  function stepBack() {
    if (!canBack()) return false;
    // from the extra question, back to the last statement: answered again, it decides again whether one is needed
    if (s.step === 'spareggio') go('domande', { i: QUESTIONS.length - 1, tie: {} });
    else go('domande', { i: s.i - 1 });
    return true;
  }

  function question() {
    if (!opened && s.i === 0 && s.answers.every((a) => a === null)) return apertura();
    const q = QUESTIONS[s.i];
    const pips = QUESTIONS.map((_, k) => `<i class="${k < s.i ? 'on' : k === s.i ? 'now' : ''}"></i>`).join('');
    // «In disaccordo» on the left, «D’accordo» on the right (21/11/2026, from a tester: «dovrebbero essere invertite
    // accordo e disaccordo»): the scale reads like a cursor, from less to more, and no longer has the order of the
    // test FEEN took the method from. Each circle keeps its value, its size and its colour: only the side changes.
    const order = SCALE.values.map((v, k) => [v, k]);
    if (AGREE_RIGHT) order.reverse();
    const dots = order
      .map(([v, k]) => `<button class="av-dot d${k}" data-val="${v}" aria-label="${LABELS[k]}" aria-pressed="${s.answers[s.i] === v}"></button>`)
      .join('');
    const ends = [`<span class="yes">${SCALE.left}</span>`, `<span class="no">${SCALE.right}</span>`];
    if (AGREE_RIGHT) ends.reverse();
    // the statement up top, the circles in the middle of the screen (10/11/2026, review)
    screen(
      'av-page av-test',
      `<div class="av-progress" aria-hidden="true"><div class="av-pips">${pips}</div><span>${s.i + 1} / ${QUESTIONS.length}</span></div>
      <h2 class="av-q" aria-label="Domanda ${s.i + 1} di ${QUESTIONS.length}. ${q.text}">${q.text}</h2>
      <div class="av-mid">
        <div class="av-scale" role="group" aria-label="Quanto sei d’accordo">
          <div class="av-dots">${dots}</div>
          <div class="av-ends" aria-hidden="true">${ends.join('')}</div>
        </div>
      </div>
      ${s.i > 0 ? BACK : ''}`,
    );
    questionRoom(root.querySelector('.av-q'));
  }

  /** Every statement keeps the room of the tallest of the twelve, so the circles stay where they are from the first
   *  to the last (11/11/2026: they sat under the text, and went up and down by 31 px with its lines, under a finger
   *  that answers in rhythm). Measured on this phone, at its width and its text size, and again when either changes. */
  let roomKey = '';
  let roomH = 0;
  function questionRoom(h2) {
    if (!h2) return;
    const key = `${h2.clientWidth}|${getComputedStyle(h2).fontSize}|${document.fonts?.status ?? ''}`;
    if (key !== roomKey) {
      const probe = h2.cloneNode(false);
      probe.removeAttribute('aria-label');
      probe.setAttribute('aria-hidden', 'true');
      Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', minHeight: '0', width: `${h2.clientWidth}px` });
      h2.parentNode.appendChild(probe);
      roomH = 0;
      for (const q of QUESTIONS) {
        probe.innerHTML = q.text;
        roomH = Math.max(roomH, probe.offsetHeight);
      }
      probe.remove();
      roomKey = key;
    }
    h2.style.minHeight = `${roomH}px`;
  }
  // the first statement can come before the app's typeface, or before the phone's text size (app.js, setFontScale,
  // which says «resize»): measured again once they are there, and when the phone turns
  document.fonts?.ready?.then(() => questionRoom(root.querySelector('.av-q')));
  window.addEventListener('resize', () => questionRoom(root.querySelector('.av-q')));

  /** One more question when an axis ends in the middle. In the frame of the twelve statements (11/11/2026): the bar
   *  stays, full, with «Ancora una» where the count was; the question stands where the statements stood; the two
   *  answers sit where the circles were, under the thumb that has just answered. Before, the bar went, the question
   *  came 18 px higher and the answers stood at the top of the screen. */
  function tie() {
    const axis = score(s.answers, s.tie).ask[0];
    // closed between the answer and the next screen (the answer is saved at the touch): nothing left to ask
    if (!axis) return go('pregio');
    const t = TIEBREAKS[axis];
    const pips = QUESTIONS.map(() => '<i class="on"></i>').join('');
    screen(
      'av-page av-test av-tie',
      `<div class="av-progress" aria-hidden="true"><div class="av-pips">${pips}</div><span>Ancora una</span></div>
      <h2 class="av-q" aria-label="Ancora una. ${t.text}">${t.text}</h2>
      <div class="av-mid">
        <div class="av-choice-box"><div class="av-choice">${t.options.map((o) => `<button data-axis="${axis}" data-side="${o.side}" aria-pressed="false">${o.text}</button>`).join('')}</div></div>
      </div>
      ${BACK}`,
    );
    questionRoom(root.querySelector('.av-q'));
  }

  /** Your type, on one screen (10/11/2026, review: «molto più lean»): the motto, the pregio and, since 06/12/2026, the
   *  two of your type, large (typeStage): the opening showed the eight faces, here two of them answer. */
  function pregio() {
    const who = whoOf({ ...s, pick: '-' });
    const p = who.profile;
    screen(
      'av-page av-reveal av-tada',
      // the opening asked «Che investitore sei?»: the answer says what it is the type of (11/11/2026)
      `<p class="av-eyebrow">Il tuo tipo di investitore</p>
      <h1>${p.motto}</h1>
      <p class="av-good">${p.pregio}</p>
      ${typeStage(who)}
      <button class="pill pill-dark wide" data-act="next">Avanti</button>`,
    );
    // the reveal is a moment, not a page: it comes in a piece at a time, and the sound and the buzz of a reward land
    // when the two of your type stand on their light (with reduced motion they are just there)
    pickT = setTimeout(
      () => {
        api.sfx.reward?.();
        api.buzz(25);
      },
      calm() ? 0 : PICK_AT,
    );
  }

  /** The two versions of your type, standing free: a touch brings one forward, the button says who you play with.
   *  Over them one question, in the user's words (17/11/2026: «non c'è più scegli chi dei due ti rappresenta, ci sono
   *  soltanto loro due»; from 10/11 to then nothing was written here, on the review's word: the screen alone did not say it). */
  /** The pose of `n` in the choice: as on the screen of the type until one is touched; then the one touched speaks and
   *  the other, the partner, steps back with a smile. */
  function pickPose(n, names) {
    if (!s.pick) return TYPE_POSE[names.indexOf(n)];
    return n === s.pick ? 'parla' : 'soddisfatto';
  }
  /** The two figures of the choice, from the boxes they had (`before`) to where the touch has put them: each one
   *  starts as it was on the screen and settles, turning around the middle of its feet (.av-figure, transform-origin). */
  function patron(before) {
    root.querySelectorAll('.av-figure').forEach((f, k) => {
      const a = before[k];
      if (!a?.width || !f.animate) return;
      f.getAnimations().forEach((x) => x.cancel());
      f.style.transition = 'none';
      const end = getComputedStyle(f).transform;
      const scale = end === 'none' ? 1 : new DOMMatrix(end).a;
      const b = f.getBoundingClientRect();
      const run = f.animate(
        [
          { transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.bottom - b.bottom}px) scale(${(a.width / b.width) * scale})` },
          { transform: end },
        ],
        { duration: 420, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' },
      );
      const done = () => (f.style.transition = '');
      run.onfinish = done;
      run.oncancel = done;
    });
  }
  /** Once one is picked, the bubble sits on its head: out of its row (which keeps its height, so nothing else moves),
   *  its bottom 10 px over the top of the picture of the one in front (20/12/2026). */
  function sayOn() {
    const say = root.querySelector('.av-say');
    const img = root.querySelector('.av-person[aria-pressed="true"] .av-figure img');
    if (!say || !img) return;
    // measured on the layout (topIn), not on the screen: the figures may still be moving (patron) and the bubble popping
    const place = () => {
      if (!root.classList.contains('av-pick') || !img.isConnected) return sayRO?.disconnect();
      const people = say.offsetParent;
      say.style.setProperty('--say-top', `${Math.round(topIn(img) - topIn(people) - say.offsetHeight - 10)}px`);
    };
    // and again whenever the picture, the bubble or the letters change size (a picture decoded late, the fonts
    // arriving, the phone turned): measured once at the start, on a fresh page, it could land far from the head
    sayRO?.disconnect();
    sayRO = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null;
    // both pictures: the one behind, decoded late, can make the row taller and move the one in front down
    root.querySelectorAll('.av-person img').forEach((el) => sayRO?.observe(el));
    sayRO?.observe(say);
    document.fonts?.ready.then(place);
    place();
  }
  /** The two figures as tall as the screen lets them, so «Gioco con …» stays on it (20/12/2026: on an iPhone SE with
   *  the text at 1.35 the page scrolled by 16–38 px, the button half under the edge, more or less with the pose of each
   *  bull). Measured with the figures at their own size; if the page is taller than the screen, both are capped by what
   *  is over, never under FIG_MIN (then the page scrolls, as before). Again when a picture arrives (the poses change at
   *  the touch), when the letters or the text size arrive, and when the phone turns. Once one is picked its line sits
   *  on its head (sayOn): where that would bring the bubble onto the question (a narrow phone, big text, a line on three
   *  rows), the one in front is made smaller by as much, so its head comes down; its feet stay, and the one behind,
   *  taller, keeps the row as it is. */
  const FIG_MIN = 200;
  const FRONT_MIN = 160; // the one in front, under its bubble: smaller than this, the bubble may touch the question
  const SAY_GAP = 6; // between the question and the bubble
  const topIn = (el) => {
    let y = 0;
    for (let e = el; e && e !== root; e = e.offsetParent) y += e.offsetTop;
    return y;
  };
  function fitPick() {
    const people = root.querySelector('.av-people');
    if (!root.classList.contains('av-pick') || !people) return;
    people.style.removeProperty('--pick-h');
    people.style.removeProperty('--front-h');
    // on the layout, from the button down: scrollHeight also counts the button and the line coming up from 8 px lower
    // (av-in, rise), which on a phone with room capped the two for nothing
    const btn = root.querySelector('[data-act="pick"]');
    const over = topIn(btn) + btn.offsetHeight + parseFloat(getComputedStyle(root).paddingBottom) - root.clientHeight;
    const tall = Math.max(...[...people.querySelectorAll('.av-figure img')].map((i) => i.offsetHeight));
    if (over > 0 && tall > FIG_MIN) people.style.setProperty('--pick-h', `${Math.max(FIG_MIN, tall - over)}px`);
    if (!root.classList.contains('said')) return;
    const front = people.querySelector('.av-person[aria-pressed="true"] .av-figure img');
    const say = people.querySelector('.av-say');
    const h1 = root.querySelector('h1');
    if (!front?.offsetHeight || !say || !h1) return;
    const clash = topIn(h1) + h1.offsetHeight + SAY_GAP - (topIn(front) - say.offsetHeight - 10);
    if (clash > 0) people.style.setProperty('--front-h', `${Math.max(FRONT_MIN, front.offsetHeight - clash)}px`);
  }
  document.fonts?.ready?.then(fitPick);
  document.fonts?.addEventListener?.('loadingdone', fitPick); // ready can come before the letters have started
  window.addEventListener('resize', fitPick);
  function scelta() {
    const p = whoOf({ ...s, pick: '-' }).profile;
    // coming from the screen of the type, the two move from where they stood into their places here (06/12/2026)
    const from = flight;
    flight = null;
    // «la tua socia» under a woman, «il tuo socio» under a man, as the partner is called everywhere else (whoOf,
    // partnerWord): until 05/12/2026 it said «il tuo socio» under the women too
    const role = (n) => (WOMEN.has(n) ? 'la tua socia' : 'il tuo socio');
    // under the name of the one picked, in grey, who the other one becomes: «Bill», and under it «Christine diventerà
    // la tua socia» (20/12/2026, a feedback passed on by the user: «così uno lo legge insieme a quando legge Bill»).
    // Until then «la tua socia» stood under the other one, who stepped back beside you.
    const other = (n) => p.names.find((x) => x !== n);
    const cards = p.names
      .map(
        (n) =>
          `<button class="av-person" data-pick="${n}" aria-pressed="${s.pick === n}" aria-label="${s.pick && s.pick !== n ? `${n}, ${role(n)}` : n}"><span class="av-figure"><img src="${figure(n, pickPose(n, p.names))}" alt="" /></span><b>${n}</b><small class="av-role" aria-hidden="true">${other(n)} diventerà ${role(other(n))}</small></button>`,
      )
      .join('');
    // the line of the one touched comes in a bubble over the two heads, with its tail towards who says it
    // (06/12/2026, way A); last in the row, so the figures stay the first and the second (style.css, .av-say)
    screen(
      `av-page av-pick${s.pick ? ' picked' : ''}${s.pick && SAYS[s.pick] ? ' said' : ''}${from ? ' av-flown' : ''}`,
      `<h1>Chi dei due ti rappresenta?</h1>
      <div class="av-people">${cards}<p class="av-say" data-side="${p.names.indexOf(s.pick) + 1}" role="status">${sayLine(s.pick)}</p></div>
      <button class="pill pill-dark wide" data-act="pick">${s.pick ? `Gioco con ${s.pick}` : ''}</button>`,
    );
    root.querySelectorAll('.av-figure img').forEach((img) => img.addEventListener('load', fitPick));
    fitPick();
    if (s.pick) sayOn();
    // the two stay the same two: each starts where it stood on the screen of the type, as large as it was there, and
    // settles into its place here, turning around the middle of its feet (.av-figure, transform-origin). The pictures
    // are the ones just shown, so they have their size at once; if not, they wait to be decoded. Until 06/12/2026 two
    // shadows walked here from the map and took their colours on the figures.
    if (from) {
      root.querySelectorAll('.av-figure').forEach((f, k) => {
        const a = from[k];
        const img = f.querySelector('img');
        if (!a?.width || !f.animate) return;
        const fly = () => {
          if (!img.offsetWidth) return;
          const b = img.getBoundingClientRect();
          f.animate(
            [{ transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.bottom - b.bottom}px) scale(${a.width / b.width})` }, { transform: 'none' }],
            { duration: FLY, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' },
          );
        };
        if (img.complete && img.offsetWidth) fly();
        else img.decode().catch(() => {}).then(fly);
      });
    }
  }

  function azienda() {
    const who = whoOf(s);
    // a phone saved on a line of the old four keeps going from the last one
    const line = Math.min(s.line, PARTNER.length - 1);
    const last = line === PARTNER.length - 1;
    screen(
      'av-scene',
      `<div class="av-talk">
        <span class="av-face"><img src="${bust(who.partner, LINE_POSE[line])}" alt="" /></span>
        <div class="av-talk-body">
          <b>${who.partner}</b>
          <p class="av-talk-line" tabindex="-1">${PARTNER[line](who)}</p>
        </div>
        <button class="pill pill-dark wide" data-act="line">${last ? 'Vediamo il contratto' : 'Avanti'}</button>
      </div>`,
    );
    shown(who.partner, LINE_POSE[line]); // what comes next (the first lesson) does not start in the same pose
    // no title on this screen: the screen reader starts from the partner's line, at every line
    root.querySelector('.av-talk-line').focus({ preventScroll: true });
  }

  function contratto() {
    const who = whoOf(s);
    screen(
      'av-page av-contract',
      `<div class="av-paper">
        <h1>Contratto tra soci</h1>
        <ol class="av-articles">
          <li><b>Art. 1</b> Io fondo questa azienda con ${who.partner}.</li>
          <li><b>Art. 2</b> Imparo come funzionano i soldi, una lezione alla volta.</li>
          <li><b>Art. 3</b> Niente scadenze: se mi fermo, l’azienda mi aspetta.</li>
        </ol>
        <p class="av-date">${today()}</p>
        <div class="av-partner-sign">${PARTNER_SIGN}<span><b>${who.partner}</b></span></div>
        <div class="av-sign"><canvas id="av-pad" aria-hidden="true"></canvas><span class="av-sign-hint">Firma qui col dito</span></div>
        <div class="av-sign-line"><span>La tua firma</span><button class="av-redo" data-act="redo">Rifai</button></div>
        <div class="av-stamp" aria-hidden="true"><b>FEEN</b><small>Soci<br />fondatori</small></div>
      </div>
      <div class="av-fill"></div>
      <button class="pill pill-dark wide" data-act="sign" disabled>Firmo</button>
      <button class="av-alt" data-act="sign-alt">Firmo con un tocco</button>`,
    );
    pad();
  }

  function avvisi() {
    screen(
      'av-page av-remind',
      // the reminder as it will arrive (revisione della grafica, 10/11/2026 notte): FEEN's notification, in place of a
      // bell on a white card. The notification comes with the app's icon, which since the choice is your character's
      // face (icona.js, 22/11/2026). Since 22/11/2026 without the big clock over it (the user, D9 of the bots: it looked
      // like the button to choose the time, which is the line below): the only 18:00 is the one to touch
      `<div class="av-lock" aria-hidden="true">
        <div class="av-notif">
          <img class="av-notif-icon" src="${ICONS[s.pick] ?? ICONS.Jane}" alt="" />
          <div><p class="av-notif-head"><b>${REMIND.title}</b><span class="av-notif-when">ora</span></p><p class="av-notif-body">${REMIND.body}</p></div>
        </div>
      </div>
      <h1>Vuoi un promemoria?</h1>
      <p class="av-lead">Uno al giorno al massimo, mai se hai già fatto lezione.</p>
      <label class="av-time"><span>Ogni giorno alle</span><input type="time" id="av-time" value="18:00" step="900" /></label>
      <div class="av-fill"></div>
      <button class="pill pill-dark wide" data-act="remind">Attiva i promemoria</button>
      <button class="pill pill-light wide" data-act="no-remind">Non ora</button>`,
    );
  }

  // ---------- the signature pad: a stroke really drawn, «Firmo» lights up once it is long enough ----------
  function pad() {
    const cv = document.getElementById('av-pad');
    const btn = root.querySelector('[data-act="sign"]');
    const ctx = cv.getContext('2d');
    let strokes = [];
    let length = 0;
    let cur = null;
    const fit = () => {
      const r = cv.getBoundingClientRect();
      const k = Math.min(3, window.devicePixelRatio || 1);
      cv.width = r.width * k;
      cv.height = r.height * k;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      draw();
    };
    const draw = () => {
      const r = cv.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      ctx.strokeStyle = '#015488'; // the app's blue, like a pen (as the contract in the Tu)
      ctx.lineWidth = 2.6;
      ctx.lineCap = ctx.lineJoin = 'round';
      // curves through the midpoints, like a pen, not straight segments (10/11/2026, a tester: «spezzati come un grafico»)
      for (const st of strokes) {
        const p = st.map(([x, y]) => [x * r.width, y * r.height]);
        ctx.beginPath();
        ctx.moveTo(...p[0]);
        for (let k = 1; k < p.length - 1; k++) ctx.quadraticCurveTo(p[k][0], p[k][1], (p[k][0] + p[k + 1][0]) / 2, (p[k][1] + p[k + 1][1]) / 2);
        if (p.length > 1) ctx.lineTo(...p[p.length - 1]);
        ctx.stroke();
      }
    };
    const at = (e) => {
      const r = cv.getBoundingClientRect();
      return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
    };
    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId);
      cur = [at(e)];
      strokes.push(cur);
      root.querySelector('.av-sign').classList.add('drawn');
      root.classList.add('av-inked'); // you are drawing: «Firmo con un tocco» steps aside (16/11/2026)
    });
    cv.addEventListener('pointermove', (e) => {
      if (!cur) return;
      const p = at(e);
      const q = cur[cur.length - 1];
      const r = cv.getBoundingClientRect();
      const d = Math.hypot((p[0] - q[0]) * r.width, (p[1] - q[1]) * r.height);
      if (d < 2) return;
      length += d;
      cur.push(p);
      draw();
      btn.disabled = length < 140;
    });
    const end = () => (cur = null);
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    root.querySelector('[data-act="redo"]').onclick = () => {
      api.sfx.tap();
      strokes = [];
      length = 0;
      btn.disabled = true;
      root.querySelector('.av-sign').classList.remove('drawn');
      root.classList.remove('av-inked');
      draw();
    };
    pad.take = () => strokes.filter((st) => st.length > 1).map((st) => st.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]));
    requestAnimationFrame(fit);
  }

  // ---------- the steps that happen in the sede ----------
  async function lezione() {
    screen('av-off', '');
    // left with the X: the lesson goes on from where it was when you want (CLAUDE.md §6), and meanwhile the sede is
    // under the finger
    if ((await api.firstLesson()) === false) return looking();
    go('avvisi');
  }
  /** Leaving the first lesson with the X (17/11/2026, a review: «non posso uscire dalle domande e vedere la mia
   *  azienda»): until the first lesson is done there is no bar and no Ufficio, so whoever left it could only start it
   *  again. Here the sede is under the finger as in the Ufficio (scroll, zoom, into the floor, the stands say what
   *  arrives), and of the first start only the button that starts the lesson stays, at the bottom. Since 22/11/2026
   *  the X comes straight here: the page in between («Ti aspetta quando vuoi», with «Guarda la tua azienda») is gone,
   *  because it was almost empty and on the iPhone there was no way back to it from the sede (D5 and D10 of the bots;
   *  «Vuoi uscire?» already says that the lesson starts again). Not a step: the app closed here opens again on the
   *  lesson. */
  function looking() {
    api.toSede();
    // left half way it goes on from there (lezione.js, 07/12/2026), and the button says so
    const label = api.paused?.() ? 'Riprendi la lezione' : 'Inizia la lezione · 3 min';
    screen('av-look', `<h2 class="sr-only">La tua azienda</h2><button class="pill pill-dark wide" data-act="lesson-again">${label}</button>`);
  }

  // what lies under the screens is out of reach of the finger, the keyboard and the screen reader
  const BEHIND = ['.top', '#a11y', '#btn-back', '.bottom', '#path', '#me'];
  const reach = (on) => BEHIND.forEach((sel) => (document.querySelector(sel).inert = !on));

  function show() {
    document.body.dataset.avvio = s.step;
    root.hidden = false;
    reach(s.step === 'lezione');
    lock = false;
    if (s.step === 'azienda') api.toSede();
    // a phone saved on the old trappola or map screens (until 10/11/2026) goes on from your type, which has the map
    const f = { domande: question, spareggio: tie, pregio, trappola: pregio, mappa: pregio, scelta, azienda, contratto, lezione, avvisi }[s.step];
    if (f) return f();
    finish();
  }

  function finish() {
    root.hidden = true;
    root.innerHTML = '';
    delete document.body.dataset.avvio;
    reach(true);
    api.done();
  }

  // ---------- touches ----------
  root.addEventListener('click', (e) => {
    // a touch anywhere during the opening: the first statement (since 20/12/2026 the only way on, OPEN_TIME)
    if (root.classList.contains('av-open')) {
      api.sfx.tap();
      api.buzz(10);
      return leaveOpen();
    }
    const b = e.target.closest('button');
    if (!b || b.disabled || lock) return;
    const act = b.dataset.act;
    if (b.dataset.val !== undefined) {
      // a touch on a circle is the answer: it shows, and the next statement comes by itself
      lock = true;
      api.sfx.tap();
      api.buzz(10);
      s.answers[s.i] = Number(b.dataset.val);
      for (const d of root.querySelectorAll('.av-dot')) d.setAttribute('aria-pressed', String(d === b));
      save();
      // the circle taken stays in sight a moment before the next statement (10/11/2026, a tester: at 260 ms they could
      // not see which one they had touched)
      setTimeout(() => {
        if (s.i < QUESTIONS.length - 1) return go('domande', { i: s.i + 1 });
        go(score(s.answers).ask.length ? 'spareggio' : 'pregio', { tie: {} });
      }, 420);
      return;
    }
    api.sfx.tap();
    if (act === 'back') return stepBack();
    if (b.dataset.side) {
      // the answer taken shows a moment, as a circle of the test does, and meanwhile a second touch does nothing
      // (11/11/2026: the screen changed at once, and when two of these come in a row their answers stand in the same
      // place, so a double touch answered both)
      lock = true;
      api.buzz(10);
      b.setAttribute('aria-pressed', 'true');
      s.tie[b.dataset.axis] = Number(b.dataset.side);
      save();
      setTimeout(() => go(score(s.answers, s.tie).ask.length ? 'spareggio' : 'pregio'), 420);
      return;
    }
    if (b.dataset.pick) {
      // the one touched steps forward, the other steps back, the button comes up with the name (no re-render: the
      // figures keep their place and their breathing). Since 20/12/2026 the one touched goes to the middle and the
      // other stands behind it, much larger and in shadow, almost a background, as a patron saint (the feedback: «farlo
      // diventare quasi uno "sfondo"»): the two move there from where they were (FLIP: measured before and after the
      // change, then each played back from its old place to its new one)
      const before = [...root.querySelectorAll('.av-figure')].map((f) => f.getBoundingClientRect());
      s.pick = b.dataset.pick;
      save();
      const names = [...root.querySelectorAll('.av-person')].map((x) => x.dataset.pick);
      for (const x of root.querySelectorAll('.av-person')) {
        x.querySelector('.av-figure img').src = figure(x.dataset.pick, pickPose(x.dataset.pick, names));
        x.setAttribute('aria-pressed', String(x === b));
        // who is not picked becomes the partner, and says so under the name (the user, 22/11/2026, D3 of the bots:
        // whoever did not read thought the choice had gone wrong when the other one came on as the partner)
        x.setAttribute('aria-label', x === b ? x.dataset.pick : `${x.dataset.pick}, ${WOMEN.has(x.dataset.pick) ? 'la tua socia' : 'il tuo socio'}`);
      }
      // the line first, in the bubble over the heads (06/12/2026, way A; touching the other one, the other speaks), so
      // that the bubble has its size when it is brought down onto the head of the one picked (sayOn), measured before
      // the two start moving (patron)
      const say = root.querySelector('.av-say');
      const speaks = say && SAYS[s.pick];
      if (speaks) {
        say.dataset.side = String([...root.querySelectorAll('.av-person')].indexOf(b) + 1);
        say.innerHTML = sayLine(s.pick);
      }
      root.classList.add('picked');
      if (speaks) {
        // the bubble pops again at every touch, so a second touch on the other one is seen to change who speaks
        say.classList.remove('speak');
        void say.offsetWidth;
        say.classList.add('speak');
        root.classList.add('said');
        sayOn();
      }
      fitPick(); // the new poses can be taller, the bubble can reach the question: before the two move (patron)
      if (!calm()) patron(before);
      root.querySelector('[data-act="pick"]').textContent = `Gioco con ${s.pick}`;
      return;
    }
    if (act === 'lesson-again') return show();
    if (act === 'next') {
      // where the two of your type stand: the choice starts them from there (scelta)
      flight = calm() ? null : [...root.querySelectorAll('.tp-fig img')].map((el) => el.getBoundingClientRect());
      return go('scelta');
    }
    if (act === 'pick') {
      if (!s.pick) return;
      // the app's icon becomes this face (22/11/2026, the user): the touch that chooses is the touch Apple asks for,
      // and iOS says it in its own box while the partner comes on
      setIcon(s.pick);
      return go('azienda', { line: 0 });
    }
    if (act === 'line') {
      if (s.line < PARTNER.length - 1) return go('azienda', { line: s.line + 1 });
      return go('contratto');
    }
    if (act === 'sign' || act === 'sign-alt') {
      // the stamp lands on the paper, then the first lesson (09/11/2026, the user: «migliora il contratto»)
      const sign = act === 'sign' ? pad.take() : null;
      if (act === 'sign-alt') {
        // signed with one touch: «Firmato» goes on the line, written, instead of an empty pad under the stamp
        const box = root.querySelector('.av-sign');
        box?.classList.add('drawn', 'typed');
        box?.insertAdjacentHTML('beforeend', '<span class="av-sign-typed">Firmato</span>');
      }
      root.querySelector('.av-paper')?.classList.add('stamped');
      root.classList.add('av-signed'); // «Rifai» and «Firmo con un tocco» go: the contract is signed
      // and the button says so, instead of looking switched off as if something had gone wrong (10/11/2026, a tester)
      const done = root.querySelector('[data-act="sign"]');
      if (done) done.textContent = 'Firmato';
      root.querySelectorAll('[data-act]').forEach((x) => (x.disabled = true));
      // the stamp in sight, even when the page had scrolled down to «Firmo» (a short phone, large text): up and down
      // only, because scrollIntoView slid the paper to the left (20/12/2026, kit.js revealY)
      revealY(root.querySelector('.av-stamp'), { calm: document.documentElement.hasAttribute('data-calm') });
      api.sfx.reward?.();
      api.buzz(25);
      // signed is signed: the step is saved now, not when the stamp has finished (10/11/2026, a tester's game: closing the
      // app during the 2 s of the stamp meant signing again). The stamp is the show.
      Object.assign(s, { step: 'lezione', sign, signed: today() });
      save();
      // the moment you become partners stays on screen long enough to read the stamp (partita 09/11/2026, punto 7:
      // with 0.9 s in all it hardly showed); with reduced motion the stamp is just there, the pause is the same
      return setTimeout(show, STAMP_PAUSE);
    }
    if (act === 'remind' || act === 'no-remind') {
      const time = root.querySelector('#av-time')?.value || '18:00';
      // the phone asks its permission here, after the first lesson; the app schedules (main.js remind, avvisi.js)
      api.remind(act === 'remind' ? time : false);
      return go('fatto', { avvisi: act === 'remind' ? time : false });
    }
  });

  return {
    /** True once the first start is over: the prova opens on the Percorso. */
    done: () => s?.step === 'fatto',
    /** Back to the step reached, or to the test on a phone that never opened FEEN. */
    resume() {
      if (!s) s = fresh();
      // a lesson cut in half goes on from where it was (CLAUDE.md §6, lezione.js)
      show();
    },
    /** «Ricomincia da capo» and DEMO: everything goes, the test comes back. */
    restart() {
      s = fresh();
      setIcon(null); // back to the test, back to the white icon (icona.js)
      opened = false; // starting again from the test starts again from the opening
      save();
      show();
    },
    who: () => whoOf(s),
    /** The back key in the test (main.js back): one statement back; false when there is none to go back to. */
    back: stepBack,
    /** True while the sede is under the finger after leaving the first lesson: there the back key works (main.js back). */
    looking: () => !root.hidden && root.classList.contains('av-look'),
  };
}
