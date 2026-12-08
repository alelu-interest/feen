// FEEN · la sede — the launch (CLAUDE.md §7, «Il lancio»), a first scene (07/12/2026 evening, from a review: «Alcuni
// segnaposto ancora presenti», the last one being the launch, promised and never there; the user: «Scena minima del
// lancio»). After the last floor the camera goes up to the roof (main.js, the preset «roof»): the stage, the product
// under its cloth with a warm light behind it, never shown (§3). In front of it you and the partner; the partner says
// two lines, then «Condividi» and «Continua». Nobody else on the stage: the colleagues come with the interviews, which
// are not built yet (§4); the benches stay empty, as the whole building is. It cannot go wrong, and nothing is asked.
// The lines are Claude's, approved by the user (07/12/2026 evening). Played again from the stage on the roof, or from the launch in the Percorso.
import { figure } from './posa.js';

// the poses (08/12/2026, posa.js): at the first line the partner speaks and you smile; at the second, the launch, the
// partner smiles at the secret and you laugh. Never the same pose twice in a row, never the two in the same one
const POSE = [
  { partner: 'parla', me: 'soddisfatto' },
  { partner: 'soddisfatto', me: 'felice' },
];

// never what the product is (§3, §12.10); nothing about who plays, male or female, and never their character's name (§4)
export const LINES = [
  'Ci siamo. Dodici piani fa avevamo una scrivania e un contratto da firmare.',
  'Cosa c’è sotto il telo resta tra soci. Quello che lo regge l’hai costruito tu, un piano alla volta.',
];

export function makeLaunch({ sfx, buzz }) {
  const root = document.createElement('div');
  root.className = 'lancio';
  root.id = 'lancio';
  root.hidden = true;
  document.body.append(root);
  let resolve = null;
  let step = 0;
  let opts = null;

  function draw() {
    const { who } = opts;
    const last = step === LINES.length - 1;
    root.innerHTML = `<div class="lancio-box" role="dialog" aria-modal="true" aria-labelledby="lancio-who">
        <div class="lancio-say">
          <b id="lancio-who">${who.partner}</b>
          <p tabindex="-1">${LINES[step]}</p>
        </div>
        <div class="lancio-two" aria-hidden="true">
          <img class="lancio-partner" src="${figure(who.partner, POSE[step].partner)}" alt="" draggable="false" />
          <img class="lancio-me" src="${figure(who.me, POSE[step].me)}" alt="" draggable="false" />
        </div>
        <div class="lancio-acts">
          ${last ? '<button class="pill pill-light" data-act="share">Condividi</button><button class="pill pill-dark" data-act="go">Continua</button>' : '<button class="pill pill-dark wide" data-act="next">Avanti</button>'}
        </div>
      </div>`;
    root.querySelector('.lancio-say p').focus({ preventScroll: true });
  }

  root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    sfx.tap();
    if (act === 'next') {
      step++;
      root.classList.add('said');
      draw();
      // the second line is the launch itself: the party of the end of a floor, once more (main.js)
      if (step === LINES.length - 1) opts.party?.();
    }
    if (act === 'share') opts.share?.();
    if (act === 'go') close();
  });

  function close() {
    if (root.hidden) return false;
    root.hidden = true;
    root.innerHTML = '';
    root.classList.remove('said');
    const r = resolve;
    resolve = null;
    r?.();
    return true;
  }

  return {
    /** The scene, until «Continua» (or the back key). `o`: { who, share, party }. Plate, bar and what is behind
     *  are put aside by main.js (playLaunch, body[data-lancio]), from the flight up to the roof to the way back. */
    play(o) {
      opts = o;
      step = 0;
      root.hidden = false;
      draw();
      buzz?.(30);
      return new Promise((r) => (resolve = r));
    },
    open: () => !root.hidden,
    close,
  };
}
