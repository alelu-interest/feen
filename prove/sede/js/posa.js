// FEEN · la sede — the poses of the bulls in the whole app (08/12/2026, the user: «le pose vanno sfruttate meglio in tutta
// l'app anche tipo nei dialoghi; non voglio mai due pose uguali di fila»). Five, drawn by Camilla Ivaldi:
//   parla        explains, a hand open
//   soddisfatto  eyes shut, a calm smile
//   felice       laughs, fists up
//   confuso      a hand on the chin: thinks it over
//   interdetto   frowns, or opens the arms: «uh?»
// What a character says or does picks the pose (moodOf, and each screen's own choice); the same character never shows
// the same pose twice in a row (take: the one just shown is swapped for the nearest in meaning), and two characters
// side by side never show the same one (the screens that show more than one choose them so). Faces: `bust` (people.js
// for «parla», busts.js for the others); whole figures: `figure` (figures.js, happy.js, poses.js). What goes where, and
// why, in 1. LAVORO/revisione-ux/pose-2026-12-08/LEGGIMI.md. Undone with POSE_ON = false: every face and figure is
// «parla» again, as before 08/12/2026, but the Percorso, whose poses are its own since that morning (path.js).
import { PEOPLE } from './people.js';
import { BUSTS } from './busts.js';
import { FIGURES } from './figures.js';
import { HAPPY } from './happy.js';
import { POSES } from './poses.js';

export const POSE_ON = true;

/** The face of `name` in `pose`, for a box or a circle beside the words. */
export function bust(name, pose = 'parla') {
  return (POSE_ON && pose !== 'parla' && BUSTS[name]?.[pose]) || PEOPLE[name];
}

/** `name` whole, in `pose`: all five stand alike, the feet where «parla» has them. */
export function figure(name, pose = 'parla', always = false) {
  if ((!POSE_ON && !always) || pose === 'parla') return FIGURES[name];
  return (pose === 'felice' ? HAPPY[name] : POSES[name]?.[pose]) || FIGURES[name];
}

// the pose that stands in for one just shown: the nearest in meaning, never the same
export const STAND_IN = { parla: 'soddisfatto', soddisfatto: 'parla', felice: 'soddisfatto', confuso: 'parla', interdetto: 'confuso' };
const last = new Map();

/** The pose `want` for `name`, or its stand-in when `name` has just shown it; remembered as the last one. */
export function take(name, want) {
  if (!POSE_ON || !name) return 'parla';
  const pose = last.get(name) === want ? STAND_IN[want] : want;
  last.set(name, pose);
  return pose;
}

/** The pose `name` showed last, if any. */
export const lastOf = (name) => last.get(name) ?? null;

/** What a screen shows of its own (the Percorso, the choice): remembered, so that what comes next does not repeat it. */
export function shown(name, pose) {
  if (name) last.set(name, pose);
}

/** The pose of a line, from its words. Written so that it can also run inside the pages of the team's Cases
 *  (simula.js): no names from outside it. Questions think it over; good news laughs; a warning frowns; a reassurance
 *  smiles calmly; the rest explains. */
export function moodOf(text) {
  const t = String(text ?? '').trim();
  if (/\?\s*$/.test(t)) return 'confuso';
  if (/^(bene|benissimo|ottimo|perfetto|giusto|esatto|brav[oa]|ci siamo|fatto|complimenti|ce l['’]hai fatta|evviva)\b/i.test(t)) return 'felice';
  if (/(attenzion|occhio|attent[oa]|non bast|non torna|non regge|non ci sta|rischi|troppo|in rosso|sotto zero|aspetta)/i.test(t)) return 'interdetto';
  if (/^(lo so|capita|tranquill|nessun problema|va bene|calma|piano)\b/i.test(t)) return 'soddisfatto';
  if (/!\s*$/.test(t)) return 'felice';
  return 'parla';
}
