// FEEN · la sede — il Percorso, rifatto da capo il 10/11/2026 (l'utente: «la parte del percorso fa schifo… ripartiamo
// da capo, ignora tutto quello che sai, copiamola da Duolingo e Finanz»). Before it was a garden in 3D (28/10 – 10/11/2026,
// in the git of mobile/ until commit 258d96b).
// From Duolingo the method, all of it (2. FONTI/duolingo/ux-ui.md §5.1): a plain page on the colour of the app, that
// the finger scrolls like any page; for every floor a band across the top in the floor's colour, which stays up while
// its stages pass under it and is pushed away by the next floor's; the stages are round buttons with a thick lower edge,
// one under the other in a gentle zigzag; the one to do now has «Inizia» bobbing over it and a ring around; the ones
// still closed are grey; a touch opens a card in the floor's colour under the stage, with what it is and one button;
// the people wait in the room the zigzag leaves free, grey until you get there; the prizes stand on the way, bigger than
// the stages. From Finanz the short pill: every stage says its minutes («Inizia · 3 min»).
// From neither the look (CLAUDE.md §2): the colours are the palette of FEEN, the type is FEEN's, the icons are the
// lessons' own, the prizes are the real objects of the Ufficio, photographed from the 3D, the people are FEEN's.
// Made Duolingo's again on 06/12/2026 (the user: «il percorso a tappe non mi piace esteticamente… è piatto, non
// personalizzato, smorto», and, of three other ways drawn for it, «no deve essere stile Duolingo»): the stages are coins
// seen at a slant, wider than tall, on a thick edge, with the number in white; the floor's band is full colour with the
// name in white; the stage to do has a ring around it, with how much of the floor is done, and «Inizia» over it; the
// objects stand on the way on a little plinth, as Duolingo's chests; and beside the stage to do stands your toro, happy,
// which hops there from the stage you have just done. The colour of a coin is the floor's, deepened only as much as a
// white number needs (faceOf). Still FEEN's: the order from the bottom up, the numbers from 1 on, the colours, the type,
// the tori, the objects; no stars, points or days in a row.
// Up the page, as the building and as before (the user, 10/11/2026: «teniamola come prima dal basso verso l'alto»):
// floor 1 at the bottom, the floor in progress above it, and in every floor the stages climb from the first to the
// eighth; you scroll up towards the launch. Only the floor in progress and the floors done are shown (CLAUDE.md §7).
import * as THREE from 'three';
import { roundRect, inkOn, sfx } from './kit.js';
import { EGGS } from './eggs.js';
import { FLOORS } from './world.js';
import { ROOMS, stageNum, stageLabel } from './office.js';
import { FIGURES } from './figures.js';
import { HAPPY } from './happy.js';
import { figure, shown } from './posa.js';
import { IN_APP } from './app.js';

const DEG = Math.PI / 180;
const HIRES = { 2: ['Samir', 'Irene'], 5: ['Teo', 'Giada'], 8: ['Leo', 'Marta'], 10: ['Dario', 'Sofia'] };
// the partner beside the Case changes pose from floor to floor (08/12/2026, from a review: «un po' statica sta
// christine», the same «parla» on all twelve floors; the user chose «viva e diversa»): one of the four that suit a
// partner, on the floor's theme (the scams of the Treasury, the gamble of the Gaming, the payslip, crypto), never the
// same on two floors in a row. Not «felice»: that is your toro's, and the couple in one pose would look like twins
const PARTNER_POSE = [null, 'parla', 'soddisfatto', 'confuso', 'interdetto', 'soddisfatto', 'confuso', 'parla', 'interdetto', 'soddisfatto', 'parla', 'confuso', 'interdetto'];
/** A figure in a pose (posa.js): the Percorso's own, kept with POSE_ON off. */
const poseOf = (name, pose) => figure(name, pose || 'parla', true);
// until the characters are drawn (the candidates, and the mentor before the choice): a pawn in their clothes and hair
const LOOKS = {
  Elizabeth: ['#34363D', '#E2C27A'],
  Leopold: ['#34363D', '#B88A55'],
  Cathie: ['#3B414E', '#6B3F2A'],
  Jordan: ['#3B414E', '#3A2A22'],
  Christine: ['#EFE7D6', '#E2E2E6'],
  Bill: ['#EFE7D6', '#8C8C8C'],
  Jane: ['#5A6236', '#5C3A28'],
  Warren: ['#5A6236', '#ECECEC'],
};
// What the partner says when touched, beside the Case (CLAUDE.md §4: «toccandolo dice frasi sul lancio, senza mai dire
// cos'è il prodotto»). The first line says where you meet, or that the Case is done; then the lines on the launch, one
// at each touch, round and round. Claude's, approved by the user on 05/12/2026: 1. LAVORO/testi/frasi-del-socio.md
// (10/11/2026 notte; before, one line only, about the partner and not said by the partner).
const LAUNCH = [
  'Il lancio? Ci stiamo lavorando. Per ora resta tra soci.',
  'Dodici piani, poi il tetto. Il lancio si fa lassù.',
  'Ogni piano che chiudi è un pezzo del lancio. Questo posso dirtelo.',
  'Cosa lanciamo? Bella domanda. La risposta è sul tetto.',
];
let touches = 0; // how many times the partner was touched since FEEN opened: the lines go on from where they were
/** The line under the title of a stage that is not a lesson, in its card (tapStage). */
const WHAT = {
  Caso: 'Scegli tu, e vedi cosa succede all’azienda.',
  'Prova sul campo': 'L’ultima tappa: tutto il livello in una situazione.',
};
const mentorSays = (name, n, done) => () => {
  const first = done ? 'Il Caso è fatto. Il lancio si prepara un piano alla volta.' : `Ci vediamo al Caso: si decide ${n > 1 ? 'in tre' : 'insieme'}.`;
  const lines = [first, ...LAUNCH];
  return `${name ?? 'Il mentore'}: «${lines[touches++ % lines.length]}»`;
};

// ---------- the icons of the lessons (28/10/2026, after the user's try on the iPhone: «le icone vanno migliorate») ----
// Every lesson shows the icon of what it is about, on a small plate standing on its stand, instead of a painted number:
// the way says at a glance what comes, and no two stretches look the same. Drawn in a 24-unit box, like the icons of
// the interface: bold lines, no detail under the size of a finger's glance.
const line = (g, ...p) => {
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]);
  g.stroke();
};
const ring = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
};
const dot = (g, x, y, r = 1.3) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const rrect = (g, x, y, w, h, r) => {
  roundRect(g, x, y, w, h, r);
  g.stroke();
};
const glyph = (g, t, x, y, size) => {
  g.font = `800 ${size}px "Montserrat"`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y);
};
const axes = (g) => line(g, 4, 3.5, 4, 20, 20.5, 20);
const ICONS = {
  banconota: (g) => (rrect(g, 2.5, 6.5, 19, 11, 1.5), ring(g, 12, 12, 3)),
  bivio: (g) => (line(g, 12, 21, 12, 13, 6, 5), line(g, 12, 13, 18, 5), line(g, 6, 9.5, 6, 5, 10.5, 5), line(g, 18, 9.5, 18, 5, 13.5, 5)),
  torta: (g) => (ring(g, 12, 12, 8.5), line(g, 12, 3.5, 12, 20.5), line(g, 12, 12, 3.9, 9.4)),
  bilancia: (g) => {
    line(g, 12, 4, 12, 20);
    line(g, 7, 20, 17, 20);
    line(g, 4, 7, 20, 7);
    for (const x of [4, 20]) {
      line(g, x - 2.5, 13, x, 7, x + 2.5, 13);
      g.beginPath();
      g.moveTo(x - 3, 13);
      g.quadraticCurveTo(x, 17, x + 3, 13);
      g.closePath();
      g.stroke();
    }
  },
  deposito: (g) => (line(g, 4, 14.5, 4, 20, 20, 20, 20, 14.5), line(g, 12, 3, 12, 15), line(g, 8, 11, 12, 15, 16, 11)),
  banca: (g) => (line(g, 3, 9, 12, 3.5, 21, 9, 3, 9), line(g, 6.5, 11.5, 6.5, 17), line(g, 12, 11.5, 12, 17), line(g, 17.5, 11.5, 17.5, 17), line(g, 3, 20, 21, 20)),
  carta: (g) => (rrect(g, 2.5, 5.5, 19, 13, 2), line(g, 2.5, 9.5, 21.5, 9.5), line(g, 5.5, 15, 10, 15)),
  gemma: (g) => (line(g, 7, 4.5, 17, 4.5, 21, 9.5, 12, 20.5, 3, 9.5, 7, 4.5), line(g, 3, 9.5, 21, 9.5), line(g, 9, 9.5, 12, 20.5, 15, 9.5)),
  telefono: (g) => (rrect(g, 6.5, 2.5, 11, 19, 2.2), line(g, 12, 6.5, 12, 11.5), dot(g, 12, 15, 1.4)),
  lucchetto: (g) => {
    rrect(g, 5, 10.5, 14, 10, 1.5);
    g.beginPath();
    g.moveTo(8, 10.5);
    g.lineTo(8, 7.5);
    g.arc(12, 7.5, 4, Math.PI, 0);
    g.lineTo(16, 10.5);
    g.stroke();
    dot(g, 12, 15.5, 1.5);
  },
  dado: (g) => (rrect(g, 4, 4, 16, 16, 3), dot(g, 8.5, 8.5, 1.6), dot(g, 12, 12, 1.6), dot(g, 15.5, 15.5, 1.6)),
  percento: (g) => (line(g, 18, 4.5, 6, 19.5), ring(g, 7.5, 7, 2.6), ring(g, 16.5, 17, 2.6)),
  cassa: (g) => (rrect(g, 3.5, 10, 17, 10.5, 1), line(g, 3, 10, 5, 5.5, 19, 5.5, 21, 10), rrect(g, 10.5, 8.5, 3, 3.5, 0.6)),
  raddoppio: (g) => glyph(g, '×2', 12, 13, 15),
  moneta: (g) => (ring(g, 12, 12, 8.5), glyph(g, '€', 12, 12.5, 11)),
  clessidra: (g) => (line(g, 6, 3.5, 18, 3.5), line(g, 6, 20.5, 18, 20.5), line(g, 7.5, 3.5, 7.5, 6, 12, 12, 7.5, 18, 7.5, 20.5), line(g, 16.5, 3.5, 16.5, 6, 12, 12, 16.5, 18, 16.5, 20.5)),
  occhio: (g) => {
    g.beginPath();
    g.moveTo(2.5, 12);
    g.quadraticCurveTo(12, 3, 21.5, 12);
    g.quadraticCurveTo(12, 21, 2.5, 12);
    g.stroke();
    ring(g, 12, 12, 3.2);
  },
  megafono: (g) => (line(g, 3.5, 9.5, 8, 9.5, 17, 4.5, 17, 19.5, 8, 14.5, 3.5, 14.5, 3.5, 9.5), line(g, 8, 9.5, 8, 14.5), line(g, 9, 14.5, 10.5, 19.5), line(g, 20, 9.5, 21.5, 8.5), line(g, 20, 14.5, 21.5, 15.5)),
  scudo: (g) => {
    g.beginPath();
    g.moveTo(12, 3);
    g.lineTo(20, 6);
    g.lineTo(20, 11.5);
    g.quadraticCurveTo(20, 18, 12, 21);
    g.quadraticCurveTo(4, 18, 4, 11.5);
    g.lineTo(4, 6);
    g.closePath();
    g.stroke();
    line(g, 8.5, 12, 11, 14.5, 15.5, 9.5);
  },
  foglia: (g) => {
    g.beginPath();
    g.moveTo(4.5, 19.5);
    g.quadraticCurveTo(4.5, 4.5, 20, 4);
    g.quadraticCurveTo(19.5, 19.5, 4.5, 19.5);
    g.stroke();
    line(g, 4.5, 19.5, 14, 10);
  },
  curva: (g) => {
    axes(g);
    g.beginPath();
    g.moveTo(5.5, 18);
    g.quadraticCurveTo(15.5, 17.5, 19.5, 4.5);
    g.stroke();
  },
  orologio: (g) => (ring(g, 12, 12, 8.5), line(g, 12, 6.5, 12, 12, 16, 14.5)),
  cassaforte: (g) => (rrect(g, 3.5, 4, 17, 15, 1.5), ring(g, 12, 11.5, 3.6), line(g, 12, 11.5, 14.2, 9.3), line(g, 6.5, 19, 6.5, 21), line(g, 17.5, 19, 17.5, 21)),
  ombrello: (g) => {
    g.beginPath();
    g.moveTo(2.5, 12);
    g.quadraticCurveTo(12, 0, 21.5, 12);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(12, 12);
    g.lineTo(12, 18.5);
    g.arc(10, 18.5, 2, 0, Math.PI);
    g.stroke();
  },
  calendario: (g) => (rrect(g, 3.5, 5, 17, 15.5, 1.5), line(g, 3.5, 9.5, 20.5, 9.5), line(g, 8, 3, 8, 7), line(g, 16, 3, 16, 7), dot(g, 8, 13.5), dot(g, 12, 13.5), dot(g, 16, 13.5), dot(g, 8, 17)),
  foglio: (g) => (line(g, 5.5, 2.5, 14, 2.5, 18.5, 7, 18.5, 21.5, 5.5, 21.5, 5.5, 2.5), line(g, 14, 2.5, 14, 7, 18.5, 7), line(g, 8.5, 11.5, 15.5, 11.5), line(g, 8.5, 15, 15.5, 15), line(g, 8.5, 18.5, 12.5, 18.5)),
  scalini: (g) => line(g, 3, 20.5, 8, 20.5, 8, 15.5, 13, 15.5, 13, 10.5, 18, 10.5, 18, 5.5, 21.5, 5.5),
  valigetta: (g) => (rrect(g, 3, 8, 18, 12.5, 1.5), line(g, 9, 8, 9, 5, 15, 5, 15, 8), line(g, 3, 13, 21, 13)),
  libro: (g) => {
    line(g, 12, 6, 12, 20);
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(12, 6);
      g.quadraticCurveTo(12 + s * 5, 3.5, 12 + s * 9.5, 5);
      g.lineTo(12 + s * 9.5, 18.5);
      g.quadraticCurveTo(12 + s * 5, 17, 12, 20);
      g.stroke();
    }
  },
  persone: (g) => {
    ring(g, 8.5, 8, 3);
    ring(g, 16.5, 9.5, 2.5);
    g.beginPath();
    g.moveTo(3, 20);
    g.quadraticCurveTo(3, 13, 8.5, 13);
    g.quadraticCurveTo(14, 13, 14, 20);
    g.moveTo(15.5, 14);
    g.quadraticCurveTo(21, 13.5, 21, 20);
    g.stroke();
  },
  aereo: (g) => (line(g, 2.5, 11.5, 21.5, 3.5, 15, 20.5, 11, 13.5, 2.5, 11.5), line(g, 11, 13.5, 21.5, 3.5)),
  tocco: (g) => {
    line(g, 2, 9, 12, 4.5, 22, 9, 12, 13.5, 2, 9);
    g.beginPath();
    g.moveTo(6.5, 11);
    g.lineTo(6.5, 16);
    g.quadraticCurveTo(12, 19.5, 17.5, 16);
    g.lineTo(17.5, 11);
    g.stroke();
    line(g, 21.5, 9, 21.5, 14.5);
  },
  carrello: (g) => (line(g, 2, 4, 5, 4, 7.5, 15, 19, 15, 21, 7.5, 6, 7.5), ring(g, 9, 19, 1.7), ring(g, 17, 19, 1.7)),
  chiave: (g) => (ring(g, 7.5, 12, 4.5), line(g, 12, 12, 21.5, 12), line(g, 17.5, 12, 17.5, 15.5), line(g, 20.5, 12, 20.5, 14.5)),
  casa: (g) => (line(g, 3, 11, 12, 3.5, 21, 11), line(g, 5.5, 9, 5.5, 20.5, 18.5, 20.5, 18.5, 9), line(g, 10, 20.5, 10, 14.5, 14, 14.5, 14, 20.5)),
  pila: (g) => (rrect(g, 4.5, 15.5, 14, 5, 2.4), rrect(g, 6, 10.2, 14, 5, 2.4), rrect(g, 5, 4.9, 14, 5, 2.4)),
  altalena: (g) => (line(g, 2.5, 8.5, 21.5, 15), line(g, 12, 12, 8.5, 20, 15.5, 20, 12, 12), line(g, 4, 3.5, 4, 6), line(g, 20, 18, 20, 20.5)),
  grafico: (g) => (axes(g), line(g, 6.5, 16, 10.5, 11.5, 14, 14, 19.5, 6.5), line(g, 15.5, 6.5, 19.5, 6.5, 19.5, 10.5)),
  zigzag: (g) => (axes(g), line(g, 6, 14, 9.5, 7.5, 13, 15, 16.5, 6, 20.5, 12)),
  cesto: (g) => {
    line(g, 2.5, 10, 21.5, 10);
    line(g, 4, 10, 6, 20, 18, 20, 20, 10);
    g.beginPath();
    g.moveTo(7, 10);
    g.quadraticCurveTo(12, 1.5, 17, 10);
    g.stroke();
    line(g, 9.5, 10, 10.3, 20);
    line(g, 14.5, 10, 13.7, 20);
  },
  frecce: (g) => (line(g, 8, 20.5, 8, 4), line(g, 4, 8, 8, 4, 12, 8), line(g, 16, 3.5, 16, 20), line(g, 12, 16, 16, 20, 20, 16)),
  sacco: (g) => {
    g.beginPath();
    g.moveTo(8.5, 4.5);
    g.lineTo(15.5, 4.5);
    g.lineTo(13.5, 8.5);
    g.quadraticCurveTo(21, 12, 20, 17.5);
    g.quadraticCurveTo(19, 21, 12, 21);
    g.quadraticCurveTo(5, 21, 4, 17.5);
    g.quadraticCurveTo(3, 12, 10.5, 8.5);
    g.closePath();
    g.stroke();
    glyph(g, '€', 12, 15.5, 8);
  },
  cartellino: (g) => (line(g, 2.5, 12, 9.5, 4.5, 21, 4.5, 21, 19.5, 9.5, 19.5, 2.5, 12), ring(g, 9, 12, 1.7)),
  cerchi: (g) => (ring(g, 8.8, 9.5, 5.5), ring(g, 15.2, 9.5, 5.5), ring(g, 12, 15, 5.5)),
  cambio: (g) => (line(g, 4, 8.5, 19.5, 8.5), line(g, 16, 5, 19.5, 8.5, 16, 12), line(g, 20, 15.5, 4.5, 15.5), line(g, 8, 12, 4.5, 15.5, 8, 19)),
  goccia: (g) => {
    g.beginPath();
    g.moveTo(12, 2.5);
    g.bezierCurveTo(16, 9, 19, 12, 19, 15);
    g.bezierCurveTo(19, 19, 15.5, 21.5, 12, 21.5);
    g.bezierCurveTo(8.5, 21.5, 5, 19, 5, 15);
    g.bezierCurveTo(5, 12, 8, 9, 12, 2.5);
    g.stroke();
  },
  esagono: (g) => {
    for (const r of [9, 4.5]) {
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 3;
        g[k ? 'lineTo' : 'moveTo'](12 + r * Math.cos(a), 12 + r * Math.sin(a));
      }
      g.stroke();
    }
  },
  crollo: (g) => (axes(g), line(g, 6.5, 13, 10, 9, 13, 11, 15.5, 6, 19.5, 17.5), line(g, 19.5, 13.5, 19.5, 17.5, 15.5, 17.5)),
};
// the icon of each lesson without an object, floor by floor: lessons 2, 3, 4, 5, 6 (lesson 1 carries its object)
const LESSON_ICONS = {
  1: ['banconota', 'bivio', 'torta', 'bilancia', 'deposito'],
  2: ['banca', 'carta', 'gemma', 'telefono', 'lucchetto'],
  3: ['dado', 'percento', 'cassa', 'raddoppio', 'moneta'],
  4: ['clessidra', 'occhio', 'megafono', 'scudo', 'foglia'],
  5: ['curva', 'orologio', 'cassaforte', 'ombrello', 'calendario'],
  6: ['foglio', 'scalini', 'deposito', 'valigetta', 'clessidra'],
  7: ['libro', 'persone', 'aereo', 'tocco', 'calendario'],
  8: ['percento', 'carrello', 'chiave', 'casa', 'pila'],
  9: ['foglio', 'bilancia', 'banca', 'altalena', 'scudo'],
  10: ['moneta', 'grafico', 'zigzag', 'cesto', 'frecce'],
  11: ['sacco', 'cesto', 'cartellino', 'foglia', 'cerchi'],
  12: ['cambio', 'goccia', 'altalena', 'esagono', 'crollo'],
};
// two arrows round a circle, the sign of going over something again; drawn for FEEN in the 24-unit box of the icons
const DAILY_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 9A8 8 0 0 0 5.2 7.4"/><path d="M4.5 3.8v4h4"/><path d="M4.5 15a8 8 0 0 0 14.3 1.6"/><path d="M19.5 20.2v-4h-4"/></svg>`;
const iconOf = (n, lesson) => LESSON_ICONS[n]?.[lesson - 2] ?? 'foglio';

// ---------- the measures of the way (on a 390 px phone; the zigzag follows the width) ----------
// A stage is a coin seen at a slant, as Duolingo's (2. FONTI/duolingo/ux-ui.md §5.1): wider than tall, on a thick edge
// that the finger presses down (06/12/2026; before, a round button 70 px on a 7 px edge)
const NODE_W = 72;
const NODE_H = 58;
const LIP = 9;
// a stage that brings an object: the object standing on a little plinth of the floor's colour, as the chests on
// Duolingo's way, bigger than the coins
const PRIZE_W = 100;
const PRIZE_H = 104;
const GAP = 22; // from the foot of one stage to the top of the next
// the ring around the stage to do stands out of it by this much on every side
const RING_OUT = 13;
// more room over the stage to do now, for «Inizia» over its ring: it grows with the phone's text size
const ROOM_NEXT = 50;
const TOP = 34; // from the floor's band to its first stage
const BOTTOM = 40;
// your toro beside the stage to do, and the partner beside the Caso: as tall as each other
const ME_H = 120;
const ME_W = Math.round(ME_H * 0.77); // the widest of the eight happy tori is 0.76 of its height
const FIG_H = 120;
const FIG_W = Math.round(FIG_H * 0.9); // the eight tori that speak are up to 0.9 of their height
const EGG = 76;
const fontScale = () => Number(document.documentElement.style.getPropertyValue('--fs')) || 1;

// ---------- the colour of a coin: the floor's, deepened only as much as a white number needs ----------
const hexRgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lumOf = (c) => {
  const [r, g, b] = c.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const mixRgb = (a, b, t) => a.map((v, k) => Math.round(v * (1 - t) + b[k] * t));
const toHex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
/** The floor's colour moved toward its dark shade until white reads on it at `ratio`: 3:1 is the measure of a big
 *  number and of a title (WCAG 1.4.3), and the Direzione's orange moves a tenth of the way, the Finanza's indigo not at
 *  all; 4.5:1 is the measure of small text, for the card under a stage. */
function faceOf(color, deep, ratio = 3) {
  const a = hexRgb(color);
  const b = hexRgb(deep);
  let t = 0;
  while (t < 1 && 1.05 / (lumOf(mixRgb(a, b, t)) + 0.05) < ratio) t += 0.01;
  return mixRgb(a, b, Math.min(1, t));
}

/** A box standing on `foot`, centred on x (x from the middle of the way, as the stages); and whether two boxes meet. */
const box = (x, foot, w, h) => ({ l: x - w / 2, r: x + w / 2, t: foot - h, b: foot });
const meet = (a, b, pad = 0) => a.l < b.r + pad && b.l < a.r + pad && a.t < b.b + pad && b.t < a.b + pad;

// the icons, drawn once in black and used as masks: the page gives them their colour (light and dark theme)
const maskCache = new Map();
function iconMask(name) {
  if (!maskCache.has(name)) {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    g.scale(96 / 32, 96 / 32);
    g.translate(4, 4);
    g.strokeStyle = g.fillStyle = '#000';
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    (ICONS[name] ?? MORE[name] ?? ICONS.foglio)(g);
    maskCache.set(name, c.toDataURL());
  }
  return maskCache.get(name);
}
// two more, for the stages that are not lessons when they bring no object, and for the launch
const MORE = {
  dialogo: (g) => {
    roundRect(g, 2.5, 4, 13, 9.5, 3);
    g.stroke();
    roundRect(g, 8.5, 10.5, 13, 9.5, 3);
    g.stroke();
  },
  bandiera: (g) => (line(g, 6, 21, 6, 3.5), line(g, 6, 4.5, 18.5, 4.5, 15.5, 8.5, 18.5, 12.5, 6, 12.5)),
  telo: (g) => (line(g, 12, 3.5, 19.5, 18.5, 4.5, 18.5, 12, 3.5), line(g, 3, 20.5, 21, 20.5)),
};

/** The pawn of a person not drawn yet, in their clothes and hair. */
const pawn = (suit, hair) =>
  `<svg viewBox="0 0 60 96" aria-hidden="true"><ellipse cx="30" cy="90" rx="20" ry="4.5" fill="rgba(20,33,61,.12)"/><path d="M17 88c0-22 5-40 13-40s13 18 13 40z" fill="${suit}"/><circle cx="30" cy="34" r="12" fill="#E7C6A5"/><path d="M18 33a12 12 0 0 1 24 0c-4-5-9-7-12-7s-8 2-12 7z" fill="${hair}"/></svg>`;

export function makePath(api) {
  const { renderer, state, earnedOn, built, LIGHT } = api;
  const root = document.getElementById('path');
  const layer = document.getElementById('path-list');
  const sub = document.getElementById('path-sub');

  // ---------- the photos of the prizes: the real objects of the Ufficio, taken once from the 3D ----------
  const shots = new Map();
  const shotScene = new THREE.Scene();
  shotScene.add(new THREE.HemisphereLight(LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemi * 1.1));
  const key = new THREE.DirectionalLight(LIGHT.sunCol, LIGHT.sun * 0.9);
  key.position.set(-3, 6, 7);
  const rim = new THREE.DirectionalLight('#BFD9FF', LIGHT.fill);
  rim.position.set(5, 3, 2);
  shotScene.add(key, rim);
  const shotCam = new THREE.PerspectiveCamera(24, 1, 0.05, 200);
  const SHOT = 224;
  /** A photo of `obj` on a clear ground, as a picture for the page; null if the phone cannot take it. */
  function photo(id, obj, [tilt, turn] = [0, 0]) {
    if (shots.has(id)) return shots.get(id);
    let url = null;
    // in colour, also when it is still in black and white in its room (office.js, tintable, 05/12/2026): the circle
    // of a stage not yours yet makes it grey on its own (.pn--locked .pn-obj)
    const tint = obj.userData.tint;
    const was = tint?.value;
    if (tint) tint.value = 1;
    try {
      const o = obj.clone(true);
      o.position.set(0, 0, 0);
      o.rotation.set(tilt, turn, 0);
      o.scale.set(1, 1, 1);
      o.traverse((m) => (m.visible = true));
      shotScene.add(o);
      o.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(o);
      const sphere = bb.getBoundingSphere(new THREE.Sphere());
      const c = sphere.center;
      const dist = (sphere.radius / Math.sin((shotCam.fov / 2) * DEG)) * 0.98;
      const el = 14 * DEG;
      shotCam.position.set(c.x, c.y + Math.sin(el) * dist, c.z + Math.cos(el) * dist);
      shotCam.lookAt(c);
      shotCam.updateProjectionMatrix();
      const rt = new THREE.WebGLRenderTarget(SHOT, SHOT, { samples: 4 });
      rt.texture.colorSpace = THREE.SRGBColorSpace;
      const was = { target: renderer.getRenderTarget(), color: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha() };
      renderer.setRenderTarget(rt);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(shotScene, shotCam);
      const px = new Uint8Array(SHOT * SHOT * 4);
      renderer.readRenderTargetPixels(rt, 0, 0, SHOT, SHOT, px);
      renderer.setRenderTarget(was.target);
      renderer.setClearColor(was.color, was.alpha);
      rt.dispose();
      shotScene.remove(o);
      // upside down, and with the colours of the edges multiplied by their cover: turned the right way, and back
      const cv = document.createElement('canvas');
      cv.width = cv.height = SHOT;
      const g = cv.getContext('2d');
      const img = g.createImageData(SHOT, SHOT);
      for (let y = 0; y < SHOT; y++) {
        for (let x = 0; x < SHOT; x++) {
          const s = ((SHOT - 1 - y) * SHOT + x) * 4;
          const d = (y * SHOT + x) * 4;
          const a = px[s + 3];
          const k = a > 0 && a < 255 ? 255 / a : 1;
          img.data[d] = Math.min(255, px[s] * k);
          img.data[d + 1] = Math.min(255, px[s + 1] * k);
          img.data[d + 2] = Math.min(255, px[s + 2] * k);
          img.data[d + 3] = a;
        }
      }
      g.putImageData(img, 0, 0);
      url = cv.toDataURL('image/png');
    } catch {
      url = null;
    } finally {
      if (tint) tint.value = was;
    }
    shots.set(id, url);
    return url;
  }
  const eggs = new Map(); // the surprise of each floor, made once: its answer comes from it
  const eggOf = (n) => {
    if (!eggs.has(n) && EGGS[n]) eggs.set(n, EGGS[n].make(FLOORS[n - 1].color));
    return eggs.get(n) ?? null;
  };

  // ---------- the state of the game ----------
  const stateOf = (n, i) => {
    const e = earnedOn(n);
    return i < e ? 'done' : i === e && n === state.floor ? 'next' : 'locked';
  };
  const launched = () => state.floor === FLOORS.length && earnedOn(state.floor) === 8;
  // the way is built again when a stage is done, and when you or the partner change («Ricomincia da capo», a new
  // choice): your toro stands on it
  // the stage to do now half done or not changes «Inizia» into «Riprendi» (07/12/2026)
  const signature = () =>
    `${state.floor}:${earnedOn(state.floor)}:${api.who?.()?.me ?? ''}:${api.who?.()?.partner ?? ''}:${launched()}:${!!api.paused?.(state.floor, earnedOn(state.floor))}`;
  let builtFor = '';
  let last = null; // floor and stage of the last build: the stage just opened arrives with a little jump

  const el = (tag, cls, html = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };
  const setColours = (e, color, deep, light) => {
    e.style.setProperty('--c', color);
    e.style.setProperty('--c-deep', deep);
    e.style.setProperty('--c-light', light);
    e.style.setProperty('--on-c', inkOn(color));
    // the coins and the band (06/12/2026): the colour a white number reads on, and its edge, halfway to the dark shade
    const face = faceOf(color, deep);
    e.style.setProperty('--c-face', toHex(face));
    e.style.setProperty('--c-lip', toHex(mixRgb(face, hexRgb(deep), 0.45)));
    // and the card under a stage, of the same colour as the coins: deep enough for its small white text
    const card = faceOf(color, deep, 4.5);
    e.style.setProperty('--c-card', toHex(card));
    e.style.setProperty('--c-card-lip', toHex(mixRgb(card, hexRgb(deep), 0.5)));
  };

  // the card under a stage, one at a time
  const pop = el('div', 'pop');
  pop.hidden = true;
  let popFor = null;
  // The card of a floor's lowest stage ends under its way, in the room the page keeps for the bar: the button of
  // stage 1 opened behind the bar, out of reach (11/11/2026). While that card is open its way makes room for it
  // (tapStage), and gives it back when the card closes, after the page has come down.
  let roomOf = null;
  let roomT = 0;
  const giveBack = () => {
    clearTimeout(roomT);
    if (roomOf) roomOf.style.minHeight = '';
    roomOf = null;
  };

  function build() {
    closePop();
    giveBack();
    layer.replaceChildren();
    const top = state.floor;
    const fresh = last && last.n === top && last.e + 1 === earnedOn(top);
    const count = launched() ? FLOORS.length + 1 : top;
    const parts = [];
    for (let n = 1; n <= count; n++) parts.push(n <= FLOORS.length ? floor(n, fresh) : launchFloor());
    // in the app, the floor after the one just finished may not be in the app yet (main.js, comingSoon; cubotto 7.8):
    // over the finished floor a grey card says so, honest and without a date. Floor 1 stays there to review.
    if (top < FLOORS.length && earnedOn(top) === 8 && api.soon?.(top + 1)) {
      const info = FLOORS[top];
      const card = el('div', 'pf-soon', `<span class="pf-soon-lock" aria-hidden="true"></span><span class="pf-soon-name">${info.name}</span><span class="pf-soon-note">In costruzione: la gru ci lavora, apre con il prossimo aggiornamento di FEEN.</span>`);
      card.setAttribute('role', 'note');
      setColours(card, info.color, info.deep, info.light);
      parts.push(card);
    }
    // from the bottom up: the page is read from its end, floor 1 last
    layer.append(...parts.reverse());
    last = { n: top, e: earnedOn(top) };
    builtFor = signature();
  }

  /** A floor: its band, then its eight stages in a zigzag, your toro beside the stage to do, the partner and the
   *  surprise in the room the zigzag leaves. */
  function floor(n, fresh) {
    const info = FLOORS[n - 1];
    const list = ROOMS[n].stages;
    const e = earnedOn(n);
    const sec = el('section', 'pf');
    sec.setAttribute('aria-label', info.name);
    setColours(sec, info.color, info.deep, info.light);
    const head = el(
      'header',
      'pf-head',
      `<span class="pf-label">Livello ${n}</span><span class="pf-name">${info.name}</span><span class="pf-pips" aria-label="${e} tappe fatte su 8">${[...Array(8)]
        .map((_, k) => `<i class="${k < e ? 'on' : ''}"></i>`)
        .join('')}</span>`,
    );
    // the «Ripasso del giorno» is not on the band any more since the evening of 07/12/2026: below, `daily`
    sec.append(head);
    const track = el('div', 'pf-track');
    sec.append(track);
    // the zigzag: a wave across the middle, one stage in eight back in the middle; the floor above carries it on.
    // Laid out from the top of the page down, so from the eighth stage to the first: the first is at the bottom
    // wider since the evening of 10/11/2026 (the user: «dai più sinuosità alle curve del percorso»): about 100 px each side
    const width = Math.min(root.clientWidth || window.innerWidth, 560);
    const swing = Math.min(112, Math.max(60, (width - 32) * 0.29));
    const half = (layer.clientWidth || width - 32) / 2; // the people stay inside it
    const fs = fontScale();
    let y = TOP;
    const at = [];
    const blocks = []; // what a person must not stand on: the stages, the ring and «Inizia» of the stage to do
    let next = -1;
    for (const i of [7, 6, 5, 4, 3, 2, 1, 0]) {
      const st = stateOf(n, i);
      const s = list[i];
      const slot = built.get(n)?.office?.slotOf(i);
      const prize = slot ? photo(`${n}:${i}`, slot.obj, slot.place.pose) : null;
      const w = prize ? PRIZE_W : NODE_W;
      const h = prize ? PRIZE_H : NODE_H + LIP;
      const ring = st === 'next' ? Math.max(w, h) + RING_OUT * 2 : 0; // the ring's width: round, around the whole stage
      const out = ring ? (ring - h) / 2 : 0; // how far it stands over and under the stage
      if (st === 'next') y += ROOM_NEXT * fs + out;
      const x = -Math.sin((i * Math.PI) / 4) * swing;
      const b = el('button', `pn pn--${st}${prize ? ' pn--prize' : ''}`);
      b.style.left = `calc(50% + ${x}px)`;
      b.style.top = `${y}px`;
      // the number of the stage, from 1 on and never back to 1: floor 1 is 1–8, floor 2 is 9–16… (the user,
      // 10/11/2026 sera: «leva le icone nelle palle e metti i numeri da 1 a infinito»); a prize keeps its object, with
      // the number on the front of its plinth
      const num = stageNum(n, i);
      const face = el('span', 'pn-face');
      if (prize) {
        const img = el('img', 'pn-obj');
        img.src = prize;
        img.alt = '';
        img.draggable = false;
        b.append(face, img, el('span', 'pn-badge', String(num)));
      } else {
        face.append(el('span', `pn-num${num > 99 ? ' long' : ''}`, String(num)));
        b.append(face);
      }
      // the ring of the stage to do, as Duolingo's: a light track, and on it, in the floor's colour, how much of the
      // floor is done (none at its first stage)
      if (ring) {
        const r = ring / 2 - 3.5;
        const len = 2 * Math.PI * r;
        const done = e / 8;
        const svg = `<svg class="pn-ring" width="${ring}" height="${ring}" viewBox="0 0 ${ring} ${ring}" style="left:${(w - ring) / 2}px;top:${(h - ring) / 2}px" aria-hidden="true"><circle class="pn-ring-track" cx="${ring / 2}" cy="${ring / 2}" r="${r}"/>${
          done ? `<circle class="pn-ring-done" cx="${ring / 2}" cy="${ring / 2}" r="${r}" stroke-dasharray="${(len * done).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 ${ring / 2} ${ring / 2})"/>` : ''
        }</svg>`;
        b.insertAdjacentHTML('afterbegin', svg);
      }
      const soon = api.soon?.(n);
      const what = st === 'done' ? 'fatta' : st === 'next' ? (soon ? 'in arrivo con il prossimo aggiornamento' : 'da fare adesso') : 'non ancora aperta';
      b.setAttribute('aria-label', `${stageLabel(n, i)}: ${s.title}, ${what}${s.object ? `. Porta ${s.object.toLowerCase()}` : ''}`);
      b.setAttribute('aria-expanded', 'false');
      const below = y + h + out; // read now: `y` goes on growing with the stages after this one
      b.onclick = (ev) => {
        ev.stopPropagation();
        tapStage(b, n, i, st, x, below);
      };
      if (fresh && n === state.floor) {
        if (st === 'next') b.classList.add('arrive');
        if (i === earnedOn(n) - 1) b.classList.add('won');
      }
      track.append(b);
      blocks.push(box(x, y + h, w, h));
      // «Inizia» over the stage to do now, over its ring: it starts it at once (a touch on the stage opens its card)
      if (st === 'next') {
        next = i;
        blocks.push(box(x, y + h + out, ring, ring));
        // a lesson left half way says so: it goes on from where it was (lezione.js, 07/12/2026)
        const again = !soon && api.paused?.(n, i);
        const go = el('button', 'pn-start', soon ? 'In arrivo' : again ? 'Riprendi' : 'Inizia');
        go.style.left = `calc(50% + ${x}px)`;
        go.style.top = `${y - out - 8}px`; // its tail touches the ring
        go.setAttribute('aria-label', `${stageLabel(n, i)}: ${s.title}. ${soon ? 'In arrivo con il prossimo aggiornamento' : again ? 'Riprendi da dove eri' : 'Inizia, 3 minuti'}`);
        go.onclick = (ev) => {
          ev.stopPropagation();
          start(n);
        };
        track.append(go);
        blocks.push(box(x, y - out - 8, 116 * fs, 52 * fs));
      }
      at[i] = { x, y, w, h };
      y += h + out + GAP;
    }
    track.style.height = `${y - GAP + BOTTOM}px`;

    /** Where a figure w × h stands beside stage k, its feet on the line of the stage's foot: on the side the way
     *  leaves free (away from the stage above, that its head would touch), clear of the stages, of «Inizia» and of
     *  `more`; on the other side if there is no room; null if there is none on either side. */
    const fit = (x, w) => Math.max(-half + w / 2 + 2, Math.min(half - w / 2 - 2, x));
    function beside(k, w, h, more = []) {
      const s = at[k];
      const foot = s.y + s.h;
      const up = at[k + 1];
      const first = (up && -Math.sign(up.x)) || -Math.sign(s.x) || 1;
      const all = [...blocks, ...more];
      for (const side of [first, -first]) {
        let x = s.x + side * (s.w / 2 + 14 + w / 2);
        for (let t = 0; t < 5; t++) {
          const spot = box(fit(x, w), foot, w, h);
          const hit = all.find((o) => meet(spot, o, 6));
          if (!hit) return { x: fit(x, w), foot };
          x = side > 0 ? hit.r + 8 + w / 2 : hit.l - 8 - w / 2;
          if (Math.abs(x) > half - w / 2 - 2) break;
        }
      }
      return null;
    }
    /** As beside, but always somewhere: where it would stand if nothing else were there. */
    const near = (k, w, h, more) => beside(k, w, h, more) ?? beside(k, w, h) ?? { x: fit(at[k].x + (at[k].x > 0 ? -1 : 1) * (at[k].w / 2 + 14 + w / 2), w), foot: at[k].y + at[k].h };
    const taken = []; // the people already placed

    // you, beside the stage to do (06/12/2026: «non personalizzato»): your toro, happy, the one you chose after the
    // test; when you have just done a stage it hops there from the one before. Only on the floor you are playing.
    const who = api.who?.();
    if (next >= 0 && who?.me && HAPPY[who.me]) {
      const spot = near(next, ME_W, ME_H);
      const me = el('div', 'pme');
      me.setAttribute('aria-hidden', 'true'); // the stage and «Inizia» say it all; this is you, waiting
      me.style.left = `calc(50% + ${spot.x}px)`;
      me.style.top = `${spot.foot}px`;
      const hop = el('div', 'pme-hop');
      const img = el('img', 'pme-body');
      img.src = HAPPY[who.me];
      img.alt = '';
      img.draggable = false;
      hop.append(img);
      me.append(hop);
      me.onclick = (ev) => {
        ev.stopPropagation();
        if (state.busy || calm()) return;
        sfx.tap();
        hop.animate([{ transform: 'none' }, { transform: 'translateY(-28px) scale(1.03, 0.97)', offset: 0.4 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
      };
      track.append(me);
      taken.push(box(spot.x, spot.foot, ME_W, ME_H));
      // from the stage just done to this one, in one hop (no hop with «Movimento ridotto»: it is simply there)
      if (fresh && n === state.floor && next > 0 && at[next - 1] && !calm()) {
        const from = near(next - 1, ME_W, ME_H);
        const dx = from.x - spot.x;
        const dy = from.foot - spot.foot;
        hop.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(0.96, 1.04)`, offset: 0.5 },
            { transform: 'translate(0, 0) scale(1.06, 0.94)', offset: 0.88 },
            { transform: 'none' },
          ],
          { duration: 820, delay: 420, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' },
        );
      }
    }

    // the partner waits beside the Case, on the side the zigzag leaves free (CLAUDE.md §7), grey until you get there;
    // when the Case is the stage to do and you stand beside it, there is no room for two: beside the stage over it
    const partner = who?.partner ?? null;
    const reached = e >= 3;
    const says = mentorSays(partner, n, e > 3);
    const fig = person(partner, reached, says, who?.partnerWord ?? 'il mentore', true, null, null, PARTNER_POSE[n]);
    // the floor you are on: the lesson that starts from here does not open with the partner in the same pose (posa.js)
    if (next >= 0) shown(partner, PARTNER_POSE[n]);
    const spot = beside(3, FIG_W, FIG_H, taken) ?? beside(4, FIG_W, FIG_H, taken) ?? beside(2, FIG_W, FIG_H, taken) ?? near(3, FIG_W, FIG_H);
    fig.style.left = `calc(50% + ${spot.x}px)`;
    fig.style.top = `${spot.foot}px`;
    track.append(fig);
    taken.push(box(spot.x, spot.foot, FIG_W, FIG_H));
    // the two candidates of an interview, beside the first stage of their floor. Not in the app, until the interview
    // is built (compito C7): there the floors open on their lessons, and the line would promise what does not come
    // (17/11/2026)
    const hire = IN_APP ? null : HIRES[n];
    if (hire) {
      const say = `Il colloquio: prima della prima lezione scegli tra ${hire[0]} e ${hire[1]}.`;
      hire.forEach((name, k) => {
        const p = person(name, true, say, `il colloquio, ${info.name}`, false, info.color, k ? '#C9A06A' : '#3B2A22');
        p.classList.add('pfig--small');
        p.style.left = `calc(50% + ${swing * (0.78 + k * 0.5)}px)`;
        p.style.top = `${at[0].y + at[0].h - 6}px`;
        track.append(p);
      });
    }
    // the floor's surprise, on the other side (eggs.js): it answers when touched. Between stages 5 and 6 on the left,
    // as before; if you or the partner stand there, against the edge, or between 1 and 2 on the right
    const egg = eggOf(n);
    const pic = egg ? photo(`egg${n}`, egg.g, [0, 0.45]) : null;
    if (egg && pic) {
      const foot = (a, c) => (at[a].y + at[a].h + at[c].y + at[c].h) / 2;
      const tries = [
        [-swing * 0.95, foot(5, 6)],
        [-half, foot(5, 6)], // against the left edge, when you stand where it was
        [swing * 0.95, foot(1, 2)],
        [-swing * 0.95, foot(6, 7)],
      ].map(([x, f]) => [fit(x, EGG), f]);
      const free = tries.find(([x, f]) => ![...blocks, ...taken].some((o) => meet(box(x, f, EGG, EGG), o, 4)));
      const [ex, ef] = free ?? tries[0];
      const b = el('button', `pegg${e >= 5 ? '' : ' off'}`);
      const img = el('img');
      img.src = pic;
      img.alt = '';
      img.draggable = false;
      b.append(img);
      b.style.left = `calc(50% + ${ex}px)`;
      b.style.top = `${ef}px`;
      b.setAttribute('aria-label', 'Una sorpresa');
      b.onclick = (ev) => {
        ev.stopPropagation();
        tapEgg(b, n, egg);
      };
      track.append(b);
    }
    return sec;
  }

  /** After the last floor: the launch, on the roof. The product stays covered (CLAUDE.md §3). */
  function launchFloor() {
    const sec = el('section', 'pf pf--launch');
    setColours(sec, '#FFC93C', '#654A00', '#FFF5DC');
    sec.append(el('header', 'pf-head', '<span class="pf-label">Il tetto</span><span class="pf-name">Il lancio</span>'));
    const track = el('div', 'pf-track');
    const b = el('button', 'pn pn--done pn--launch');
    b.style.left = '50%';
    b.style.top = `${TOP}px`;
    const face = el('span', 'pn-face');
    const m = el('span', 'pn-icon');
    m.style.setProperty('--icon', `url(${iconMask('telo')})`);
    face.append(m);
    b.append(face);
    b.setAttribute('aria-label', 'Il lancio, sul tetto');
    b.onclick = (ev) => {
      ev.stopPropagation();
      sfx.tap();
      api.trophy?.('telo');
      // the scene of the launch, again (main.js, playLaunch, 07/12/2026 evening)
      if (api.launch) api.launch();
      else api.toast(api.roofSays());
    };
    track.append(b);
    track.style.height = `${TOP + 88 + LIP + BOTTOM}px`; // .pn--launch: a bigger coin, 104 × 88
    sec.append(track);
    return sec;
  }

  /** A person beside the way: drawn if there is a drawing, a pawn if not; grey until you get there. */
  function person(name, reached, say, role, mentor, suit, hair, pose) {
    const b = el('button', `pfig${reached ? '' : ' off'}`);
    let img = null;
    let hop = null;
    let back = 0;
    if (name && FIGURES[name]) {
      img = el('img');
      img.src = poseOf(name, pose);
      img.alt = '';
      img.draggable = false;
      hop = el('span', 'pfig-hop');
      hop.append(img);
      b.append(hop);
      // the partner breathes once you have got there, as your toro does (08/12/2026); grey, it waits still
      if (mentor && reached) b.classList.add('alive');
    } else {
      const [s, h] = suit ? [suit, hair] : (LOOKS[name] ?? ['#2F3A4A', '#5A3A2A']);
      b.innerHTML = pawn(s, h);
    }
    b.setAttribute('aria-label', `${name ?? 'Il mentore'}, ${role}`);
    b.onclick = (ev) => {
      ev.stopPropagation();
      if (state.busy) return;
      sfx.tap();
      // the trophy after the partner's words, not together with them (22/11/2026, from the album: the line at the
      // top and the trophy in the middle of the page came at once, and four readers saw two notices to read)
      if (mentor) setTimeout(() => api.trophy?.('mentore'), 1800);
      const line = typeof say === 'function' ? say() : say; // the partner has more than one line (mentorSays)
      api.toast(line);
      // touched, the partner hops as your toro does and speaks in «parla» while the line is up, then goes back to the
      // floor's pose (08/12/2026); no hop with «Movimento ridotto», the pose still changes. On a floor where the partner
      // already stands in «parla», the line comes laughing: never the same pose twice in a row (posa.js)
      if (mentor && img) {
        if (!calm()) hop.animate([{ transform: 'none' }, { transform: 'translateY(-22px) scale(1.03, 0.97)', offset: 0.4 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
        if (pose) {
          img.src = poseOf(name, pose === 'parla' ? 'felice' : 'parla');
          clearTimeout(back);
          back = setTimeout(() => (img.src = poseOf(name, pose)), Math.max(4000, 2000 + String(line).length * 75)); // as long as the toast (main.js)
        }
      }
    };
    return b;
  }

  // ---------- the touches ----------
  function start(n) {
    if (state.busy) return;
    closePop();
    if (api.soon?.(n)) return api.toast(`Questo piano è in costruzione: apre con il prossimo aggiornamento di FEEN.`);
    api.play();
  }

  /** A stage: its card opens under it, in the floor's colour, with one button (a second touch closes it). */
  function tapStage(b, n, i, st, x, below) {
    if (state.busy) return;
    sfx.tap();
    if (popFor === b) return closePop();
    closePop();
    const s = ROOMS[n].stages[i];
    const list = ROOMS[n].stages;
    pop.className = `pop pop--${st}`;
    pop.style.top = `${below + 14}px`;
    pop.style.setProperty('--tip', `${x}px`);
    pop.innerHTML = `<span class="pop-tag">${stageLabel(n, i)}</span><span class="pop-title">${s.title}</span>`;
    // what a Caso and a Prova sul campo are, in one line, until you have played them (the user, 22/11/2026, D2 of the
    // bots: nobody said what a «Caso» is; provisional lines, Claude's)
    const what = st !== 'done' && WHAT[s.tag];
    if (what) pop.append(el('span', 'pop-what', what));
    if (st === 'locked') {
      const before = list[i - 1]?.title;
      pop.append(el('span', 'pop-note', before ? `Si apre dopo «${before}».`.replace('««', '«').replace('»»', '»') : 'Si apre con il piano.'));
    } else {
      const go = el('button', 'pop-go');
      if (st === 'next') {
        go.textContent = api.soon?.(n) ? 'In arrivo' : api.paused?.(n, i) ? 'Riprendi da dove eri' : 'Inizia · 3 min';
        go.onclick = (ev) => {
          ev.stopPropagation();
          start(n);
        };
      } else {
        const again = api.canReview?.(n, i);
        // a lesson comes back short, 5 exercises; a Caso and a Prova sul campo are played again whole (16/11/2026)
        const whole = s.tag === 'Caso' || s.tag === 'Prova sul campo';
        go.textContent = again ? (api.reviewing?.(n, i) ? 'Riprendi il ripasso' : `Ripassa · ${whole ? 3 : 2} min`) : 'Guarda la scheda';
        go.onclick = (ev) => {
          ev.stopPropagation();
          if (state.busy) return;
          closePop();
          if (again) api.review(n, i);
          else api.openStage(n, i);
        };
      }
      pop.append(go);
    }
    pop.hidden = false;
    const track = b.closest('.pf-track');
    track.append(pop);
    b.setAttribute('aria-expanded', 'true');
    popFor = b;
    // the card stays whole on the screen: if it falls under the bar, the page moves up to show it
    requestAnimationFrame(() => {
      if (popFor !== b) return; // closed again in the meantime
      // where the card ends in its way: its layout box, not its picture, which is still growing (pop-in)
      const end = pop.offsetTop + pop.offsetHeight;
      clearTimeout(roomT);
      if (roomOf && roomOf !== track) roomOf.style.minHeight = '';
      roomOf = track;
      track.style.minHeight = `${end + 8}px`; // more than the way only under its lowest stage
      const bar = document.querySelector('.tabs')?.getBoundingClientRect().top || window.innerHeight;
      const over = track.getBoundingClientRect().top + end + 32 - bar; // 32: clear of the fade over the bar (it was 16)
      if (over > 0) root.scrollBy({ top: over, behavior: calm() ? 'auto' : 'smooth' });
      pop.querySelector('button')?.focus({ preventScroll: true });
    });
  }
  function closePop() {
    if (!popFor) return;
    popFor.setAttribute('aria-expanded', 'false');
    popFor = null;
    pop.hidden = true;
    pop.remove();
    // the room made for the card: if the page stands in it, it comes down first, then the room goes (a page that
    // lost its end under the finger would jump)
    const track = roomOf;
    if (!track) return;
    const extra = track.offsetHeight - parseFloat(track.style.height);
    const rest = root.scrollHeight - extra - root.clientHeight; // the end of the page without that room
    if (extra > 0 && root.scrollTop > rest + 1 && !calm()) {
      root.scrollTo({ top: Math.max(0, rest), behavior: 'smooth' });
      clearTimeout(roomT);
      roomT = setTimeout(giveBack, 320);
    } else giveBack();
  }
  root.addEventListener('click', (ev) => {
    if (!ev.target.closest('.pop')) closePop();
  });

  function tapEgg(b, n, egg) {
    if (state.busy || b.classList.contains('shake')) return;
    const r = egg.react();
    sfx.tap();
    if (r.roll || r.plink) setTimeout(() => sfx.land(), (r.plink ?? 0.85) * 1000);
    b.classList.add('shake');
    setTimeout(() => b.classList.remove('shake'), 700);
    api.toast(r.say);
    api.trophy?.('egg', n);
    if (r.roll === 6) setTimeout(() => api.trophy?.('sei'), 1000);
  }
  const calm = () => document.documentElement.hasAttribute('data-calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the «Ripasso del giorno» ----------
  // 07/12/2026, from a review: «Ripasso del giorno: 3 domande dalle risposte sbagliate» (the user: «fai tutto quello che
  // dice [la review]»). Three answers wrong at the first go, from every lesson done, the same three all day; no counter,
  // no reminder, nothing lost if you never touch it (CLAUDE.md §1); main.js, daily. In the afternoon it was on the band
  // of the floor you are on; the same evening the review said «non è legata a quel livello specifico», and it is a
  // button of the Percorso: low on the right, over the bar, staying there while the way scrolls, white with the app's
  // blue and not in the colour of a floor (style.css, .pf-daily). Only while there is something to see again.
  const daily = el('button', 'pf-daily', `${DAILY_ICON}<span>Ripasso</span>`);
  daily.type = 'button';
  daily.hidden = true;
  daily.setAttribute('aria-label', 'Ripasso del giorno: tre domande che non tornavano');
  daily.onclick = (ev) => {
    ev.stopPropagation();
    if (state.busy) return;
    closePop();
    sfx.tap();
    api.daily.play();
  };
  // before the way in the page, though it stands low on the screen: the keyboard and the screen reader find it at once,
  // not after the 8 stages of every floor
  root.insertBefore(daily, layer);

  // ---------- what main.js calls ----------
  function render() {
    daily.hidden = !((api.daily?.count() ?? 0) > 0);
    if (signature() !== builtFor) build();
    const info = FLOORS[state.floor - 1];
    sub.textContent = `${info.name} · ${earnedOn(state.floor)} di 8`;
  }
  /** The stage to do now, a little over the middle of the screen. With nothing left to do (the floor finished and the
   *  next one not in the app yet, or after the launch) the top of the way, where the news is: the card of the floor that
   *  is coming, the launch (11/11/2026: it opened at the bottom, on stages 1–6, since the way goes up the page; the
   *  «last stage» it looked for was the last of the page, the first of the way). */
  function scrollToNext() {
    const b = layer.querySelector('.pn--next');
    if (!b) return void (root.scrollTop = 0);
    const r = b.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    root.scrollTop += r.top - box.top - root.clientHeight * 0.46;
  }
  window.addEventListener('resize', () => {
    builtFor = '';
    if (!root.hidden) render();
  });
  /** The photo of the object stage i of floor n brings, as on its circle; null without an object, or when the phone
   *  cannot take it. The card of the stage shows it in its line (main.js openCard, 22/11/2026). */
  const photoOf = (n, i) => {
    const slot = built.get(n)?.office?.slotOf(i);
    return slot ? photo(`${n}:${i}`, slot.obj, slot.place.pose) : null;
  };
  return { render, scrollToNext, photoOf, step: () => {}, rebuild: () => (builtFor = '') };
}
