// FEEN · la sede — the diploma (07/12/2026 evening, from a message of a review: «quando finisci tutto una fake laurea
// stile il contratto firmato all'inizio»; the user, among three ways: «un foglio nuovo»). At the end of the game a sheet
// like the contract of the first start (avvio.js): the twelve departments ticked, the date, the partner's signature and
// yours (the one drawn on the contract), and the stamp of FEEN. No marks and no grades (CLAUDE.md §6: «senza numeri né
// voti»), no name of whoever plays (§8), never what the product is (§3). The words are Claude's, approved by the user (07/12/2026).
// It comes after the scene of the launch (main.js, playLaunch); it is seen again from the Tu, and it hangs in the
// Direzione beside the contract (office.js, diplomaFrame). Its date is saved with the progress (main.js, persist).
import { FLOORS } from './world.js';
import { signSvg } from './avvio.js';

export const DIPLOMA = 'Diploma di fondatore';
/** Today, as it is written on paper (the contract's date, avvio.js). */
export const today = () => new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
/** «l’11 dicembre», «il 7 dicembre»: the article is elided before a day that starts with a vowel sound (me.js). */
export const onDay = (d) => `${/^(1|8|11)\b/.test(d) ? 'l’' : 'il '}${d}`;

// the partner's signature, the same as on the contract (avvio.js, PARTNER_SIGN)
const PARTNER_SIGN = '<svg class="dip-partner" viewBox="0 0 120 40" aria-hidden="true"><path d="M6 28c10-16 18-18 20-8s8 10 14-2 12-12 14 0 10 8 18-4 14-8 18 2 10 6 22-2"/></svg>';
// from the sheet in sight to the stamp: long enough to see the paper first (the contract waits for «Firmo»)
const STAMP_AT = 650;

export function makeDiploma({ sfx, buzz }) {
  const root = document.createElement('div');
  root.className = 'dip';
  root.id = 'diploma';
  root.hidden = true;
  document.body.append(root);
  let done = null;
  let under = [];
  let from = null;
  let timer = 0;

  /** The sheet, over everything. `fresh`: the first time, when the stamp lands with its sound; after, it is there. */
  function open({ who, date, fresh = false }) {
    if (done) return Promise.resolve();
    const partner = who?.partner ?? null;
    // signed with one touch on the contract: «Firmato» written, as there (avvio.js, sign-alt; me.js)
    const mine = who?.sign?.length ? signSvg(who.sign, 'dip-mine') : '<span class="dip-typed">Firmato</span>';
    root.innerHTML = `<div class="dip-box" role="dialog" aria-modal="true" aria-labelledby="dip-title">
        <div class="dip-paper">
          <div class="dip-strip" aria-hidden="true">${FLOORS.map((f) => `<i style="background:${f.color}"></i>`).join('')}</div>
          <h2 id="dip-title" tabindex="-1">${DIPLOMA}</h2>
          <p class="dip-line">A chi ha fondato questa azienda${partner ? ` con ${partner}` : ''} e l’ha portata fino al lancio, un piano alla volta.</p>
          <div class="dip-list">
            <ul class="dip-floors" aria-label="I dodici reparti, tutti fatti">
              ${FLOORS.map((f) => `<li><i style="--c:${f.deep}" aria-hidden="true"></i><span>${f.name}</span></li>`).join('')}
            </ul>
          </div>
          <p class="dip-date">${date}</p>
          <div class="dip-signs">
            <div class="dip-sign">${PARTNER_SIGN}<span>${partner ?? 'Il socio'}</span></div>
            <div class="dip-stamp" aria-hidden="true"><b>FEEN</b><small>Pronti<br />al lancio</small></div>
            <div class="dip-sign">${mine}<span>La tua firma</span></div>
          </div>
        </div>
      </div>
      <button class="pill pill-dark wide dip-go" data-act="go">Continua</button>`;
    from = document.activeElement;
    // only what is not inert already: what someone else made inert (the scene of the launch, main.js) stays so
    under = [...document.body.children].filter((c) => c !== root && !c.hidden && !c.inert);
    for (const c of under) c.inert = true;
    root.hidden = false;
    root.querySelector('h2').focus({ preventScroll: true });
    const paper = root.querySelector('.dip-paper');
    const calm = document.documentElement.hasAttribute('data-calm');
    if (!fresh || calm) {
      paper.classList.add('stamped');
      if (fresh) stamp();
    } else {
      timer = setTimeout(() => {
        paper.classList.add('stamped');
        stamp();
      }, STAMP_AT);
    }
    return new Promise((ok) => (done = ok));
  }

  // the sound and the buzz of the contract's stamp (avvio.js)
  function stamp() {
    sfx?.reward?.();
    buzz?.(25);
  }

  root.addEventListener('click', (e) => {
    if (!e.target.closest('[data-act="go"]')) return;
    sfx?.tap?.();
    close();
  });

  /** Closes the sheet if it is open (the back key, Esc, «Continua»): true when there was one. */
  function close() {
    if (!done) return false;
    clearTimeout(timer);
    for (const c of under) c.inert = false;
    under = [];
    root.hidden = true;
    root.innerHTML = '';
    from?.focus?.({ preventScroll: true });
    const ok = done;
    done = null;
    ok();
    return true;
  }

  return { open, close, isOpen: () => !!done };
}
