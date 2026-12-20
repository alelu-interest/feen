// FEEN · la sede — Tu (28/10/2026): your character, the contract you signed, the milestones as a diary, the
// settings (CLAUDE.md §7). Since 07/11/2026 the character is the one of the test of the first start (avvio.js).
import { ROOMS } from './office.js';
import { FLOORS } from './world.js';
import { inkOn, motion, buzz, revealY } from './kit.js';
import { TROPHIES, emblem } from './trophies.js';
import { PEOPLE } from './people.js';
import { bust, figure } from './posa.js';
import { stage, signSvg, SAYS } from './avvio.js';
import { PROFILES } from './quiz.js';
import { reminders } from './avvisi.js';
import { canIcon, iconNow, onIcon, setIcon } from './icona.js';
import { IN_APP } from './app.js';
import { DIPLOMA, onDay } from './diploma.js';
import { powerOf } from './potere.js';

const cap = (t) => t[0].toUpperCase() + t.slice(1);
const ofFloor = (f) => f.the.replace(/^la /, 'della ').replace(/^il /, 'del '); // «della Tesoreria», «del piano dei Soci»

// the four quadrants (CLAUDE.md §4): risk up, innovative on the left
const TYPES = [
  ['Elizabeth', 'Leopold', 'rischio alto, innovativo'],
  ['Cathie', 'Jordan', 'rischio alto, tradizionale'],
  ['Christine', 'Bill', 'rischio basso, innovativo'],
  ['Jane', 'Warren', 'rischio basso, tradizionale'],
];
// the quadrants in the order of the map: up left, up right, down left, down right
const QUADS = ['alto-innovativo', 'alto-tradizionale', 'basso-innovativo', 'basso-tradizionale'];
// under the map of the Tu, until one of the eight is touched (20/12/2026)
const PEEK_HINT = '<p class="peek-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.7-2.3L4.6 15a1.6 1.6 0 0 1 2.4-2.1L9 15"/></svg>Tocca un personaggio per conoscerlo.</p>';
// who joins the team, and when (CLAUDE.md §4)
const HIRED = { 2: 'il primo collega', 5: 'il secondo collega', 8: 'il terzo collega', 10: 'il quarto collega' };

export function makeMe(api) {
  const body = document.getElementById('me-body');
  // the settings live in main.js, saved with the progress (salva.js, 07/11/2026)
  const settings = api.settings;
  let privacyOpen = false;
  let mapOpen = false;

  function character() {
    const who = api.who();
    if (who) return yours(who);
    // before the first start is over (never, in the prova): the two versions of each type side by side
    const cells = TYPES.map(
      ([a, b, what]) => `<div class="quad">
        <div class="quad-people" aria-hidden="true"><img src="${PEOPLE[a]}" alt="" /><img src="${bust(b, 'soddisfatto')}" alt="" /></div>
        <b>${a} e ${b}</b><span>${cap(what)}</span>
      </div>`,
    ).join('');
    return `<section class="me-card">
      <h2>Il tuo personaggio</h2>
      <p class="me-note">Il tuo personaggio arriva con il test del primo avvio: il tipo, il pregio, la trappola e il punto sulla mappa.</p>
      <div class="map" aria-label="La mappa dei quattro tipi: in alto chi rischia di più, a sinistra chi innova">
        <span class="axis axis-y">più rischio →</span>
        <span class="axis axis-x">← innovativo · tradizionale →</span>
        <div class="quads">${cells}</div>
      </div>
    </section>`;
  }

  /** Your character, from the test of the first start (07/11/2026, CLAUDE.md §7). Since 10/11/2026 (review: «la pagina tu
   *  è troppo lunga… il personaggio diamogli aria in png non in quadrato»): the whole figure, free, beside its name and
   *  motto; the pregio and the trappola in a line each; the map opens from the type, under it; the partner in a line. */
  function yours(who) {
    const p = who.profile;
    // what the pregio gives in the lessons (potere.js, 20/12/2026), under it
    const power = powerOf(who);
    // the two lessons can be on the same floor (Christine and Bill: both at Pianificazione): its name once
    // «ed» before a word that starts with e (Marketing ed Esteri, 16/11/2026)
    const where = [...new Set(p.floors.map((f) => FLOORS[f.n - 1].name))].reduce((a, b) => `${a} ${/^e/i.test(b) ? 'ed' : 'e'} ${b}`);
    return `<section class="me-card me-who">
      <div class="who-hero">
        <span class="who-figure"><img src="${figure(who.me, 'soddisfatto')}" alt="" /></span>
        <div class="who-name">
          <h2>${who.me}</h2>
          <p class="who-motto">${p.motto}</p>
          <span class="who-chip"><span class="who-quad" aria-hidden="true">${QUADS.map((q) => `<i${q === who.quadrant ? ' class="on"' : ''}></i>`).join('')}</span><span>${cap(p.what).split(', ').map((w, i, a) => `<span class="nw">${w}${i < a.length - 1 ? ',' : ''}</span>`).join(' ')}</span></span>
        </div>
      </div>
      <button class="who-open" data-act="map" aria-expanded="${mapOpen}" aria-controls="who-map">
        <span class="who-mini" aria-hidden="true">${QUADS.map((q) => `<span class="mq${q === who.quadrant ? ' on' : ''}">${PROFILES[q].names.map((n) => `<img src="${bust(n)}" alt="" />`).join('')}</span>`).join('')}</span>
        <span class="who-open-t"><b>La mappa degli investitori</b><span>Scopri gli altri sette</span></span>
        <svg class="who-open-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div class="who-map" id="who-map"${mapOpen ? '' : ' hidden'}>${stage(who, { touch: !!api.peek })}${api.peek ? PEEK_HINT : ''}</div>
      <dl class="who-traits">
        <div class="good"><dt>Pregio</dt><dd>${p.pregio}</dd></div>
        ${power ? `<div class="power"><dt>Potere</dt><dd><b>${power.name}</b>: ${power.what}</dd></div>` : ''}
        <div class="trap"><dt>Occhio a</dt><dd>${p.trappola} <span>Ne parliamo a ${where}.</span></dd></div>
      </dl>
      <div class="who-partner">
        <span class="who-face"><img src="${bust(who.partner, 'parla')}" alt="" /></span>
        <div><b>${who.partner}</b><span>${cap(who.partnerWord)}</span></div>
      </div>
    </section>`;
  }

  /** One of the eight, touched on the map (20/12/2026, the user: «Enfatizziamo il fatto che si possa espandere il
   *  political compass che è figo che ci sia. Dal political compass poi posso anche curiosare gli altri personaggi»): in
   *  a sheet from below, as a trophy's (main.js openPeek), the figure, the type and the name, the line they say at the
   *  choice (avvio.js SAYS), and the pregio, the potere and «Occhio a» of their type. Claude's choices, to be confirmed
   *  looking at them; undone with `peek: null` in makeMe's api (main.js): the map is still, as before. */
  function peekCard(who, name) {
    const q = QUADS.find((k) => PROFILES[k].names.includes(name));
    const t = PROFILES[q];
    const power = powerOf({ quadrant: q });
    const tag = name === who.me ? 'Sei tu' : name === who.partner ? cap(who.partnerWord) : '';
    return `<div class="peek-top">
        <span class="peek-fig"><img src="${figure(name)}" alt="" /></span>
        <div class="peek-head">
          <p class="card-eyebrow">${cap(t.what)}</p>
          <h2 id="peek-title" tabindex="-1">${name}</h2>
          ${tag ? `<span class="peek-you">${tag}</span>` : ''}
          ${SAYS[name] ? `<p class="peek-say"><span class="sr-only">${name} dice: </span>${SAYS[name]}</p>` : ''}
        </div>
      </div>
      <dl class="who-traits peek-traits">
        <div class="good"><dt>Pregio</dt><dd>${t.pregio}</dd></div>
        ${power ? `<div class="power"><dt>Potere</dt><dd><b>${power.name}</b>: ${power.what}</dd></div>` : ''}
        <div class="trap"><dt>Occhio a</dt><dd>${t.trappola}</dd></div>
      </dl>`;
  }

  // the arrow at the end of the rows that open a sheet (contract, diploma; 20/12/2026): without it the contract looked
  // like a card to read, not something to touch
  const GO = '<svg class="row-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function contract() {
    const who = api.who();
    // signed with one touch (avvio.js, sign-alt): «Firmato» written, as on the contract, not a squiggle you never drew
    const typed = '<svg class="contract-name" viewBox="0 0 120 40"><text x="60" y="28" text-anchor="middle">Firmato</text></svg>';
    const drawn = who?.sign?.length ? signSvg(who.sign, 'contract-sign') : who ? typed : '<svg viewBox="0 0 120 40"><path d="M6 28c10-16 18-18 20-8s8 10 14-2 12-12 14 0 10 8 18-4 14-8 18 2 10 6 22-2"/></svg>';
    // «l’11 novembre», «il 7 dicembre» (diploma.js, onDay)
    const when = who?.signed ? onDay(who.signed) : 'al primo avvio';
    const paper = `<span class="contract-paper" aria-hidden="true">
        <i></i><i></i><i style="width:70%"></i>
        ${drawn}
        ${who ? '<b class="contract-stamp">FEEN</b>' : ''}
      </span>`;
    if (!who?.signed) {
      return `<section class="me-card contract">
        ${paper}
        <div>
          <h2>Contratto tra soci</h2>
          <p class="me-note">${who ? `Con ${who.partner}, firmato ${when}.` : `Firmato ${when}.`}</p>
        </div>
      </section>`;
    }
    // signed: a touch opens it again, to share it or keep it as a PDF (20/12/2026, contratto.js), as the diploma under it
    return `<button class="me-card contract dip-row" data-contract>
      ${paper}
      <span><span class="dip-row-title">Contratto tra soci</span><span class="me-note">Con ${who.partner}, firmato ${when}.</span></span>
      ${GO}
    </button>`;
  }

  /** The diploma, once given (diploma.js, 07/12/2026 evening): under the contract, the same card, a landscape paper;
   *  a touch opens the sheet again. */
  function diplomaCard() {
    const when = api.launched?.() && api.diploma?.date();
    if (!when) return '';
    const who = api.who();
    const k = 100 / FLOORS.length;
    const strip = `linear-gradient(to right, ${FLOORS.map((f, i) => `${f.color} ${i * k}% ${(i + 1) * k}%`).join(', ')})`;
    return `<button class="me-card dip-row" data-diploma>
      <span class="dip-thumb" style="--strip:${strip}" aria-hidden="true"><i></i><i></i><i style="width:70%"></i><b>FEEN</b></span>
      <span><span class="dip-row-title">${DIPLOMA}</span><span class="me-note">${who ? `Con ${who.partner}, ${onDay(when)}.` : `${cap(onDay(when))}.`}</span></span>
      ${GO}
    </button>`;
  }

  /** The Traguardi, in two groups (28/10/2026, the user: «raggrupperei i traguardi… tipo i traguardi di FIFA»): the
   *  trophies, with a name and a line of their own, and under them the diary of what happened. No counters. */
  function milestones() {
    // a grid of emblems with their names (10/11/2026, review: the Tu too long): a touch tells what it is (toast)
    const card = (t) => {
      const on = api.trophies.has(t.id);
      const name = on || !t.secret ? t.name : 'Segreto';
      const style = on && t.color ? ` style="--c:${t.color};--on-c:${inkOn(t.color)}"` : '';
      return `<li><button class="trophy${on ? ' on' : ''}" data-trophy="${t.id}"${style} aria-label="${t.secret && !on ? 'Traguardo segreto' : `${name}${t.secret ? ', segreto' : ''}${on ? ', preso' : ''}`}"><span class="trophy-emblem">${emblem(on || !t.secret ? t.id : 'segreto')}</span><b>${name.replace(/(\S+-\S+)/g, '<span class="nw">$1</span>')}</b></button></li>`;
    };
    // the three secrets in a row of their own, under «Segreti», on dark medals with a glint (20/12/2026, the user:
    // «Enfatizziamo i tre traguardi segreti», strada A of three; before, they closed the grid looking like the others)
    const secret = TROPHIES.filter((t) => t.secret);
    return `<section class="me-card"><h2>Traguardi</h2>
      <ul class="trophies">${TROPHIES.filter((t) => !t.secret).map(card).join('')}</ul>
      <h3 class="trophies-secret-h">Segreti</h3>
      <ul class="trophies trophies-secret">${secret.map(card).join('')}</ul>
      ${diary()}
    </section>`;
  }

  /** The diary of what happened, in the order it happened. */
  function diary() {
    const rows = [['Hai firmato il contratto tra soci', 'Il primo giorno nell’azienda', null]];
    for (let n = 1; n <= api.state.floor; n++) {
      // the floors by name, «Livello 2» as its level: no «Piano 2» (review, 10/11/2026)
      // in the app the interview is not built yet (CLAUDE.md §7): the diary says only what happened (07/12/2026, from a
      // review: «Alcuni segnaposto ancora presenti», four «Hai assunto…» for interviews nobody had)
      if (HIRED[n] && !IN_APP) rows.push([`Hai assunto ${HIRED[n]}`, `Il colloquio ${ofFloor(FLOORS[n - 1])}`, null]);
      if (api.earnedOn(n) === 8) rows.push([FLOORS[n - 1].ready, `Livello ${n}`, api.canShare?.(n) ? n : null, FLOORS[n - 1].color]);
    }
    // the launch, with its scene and its card since 07/12/2026 evening (lancio.js, main.js shareLaunch): you and the
    // partner, nobody else until the interviews are built («Sul tetto, con tutto il team» told of a day that never came)
    if (api.launched?.()) rows.push(['Il grande lancio', `Sul tetto, con ${api.who()?.partner ?? 'il tuo socio'}`, 'lancio']);
    const items = rows
      .reverse()
      .map(([title, sub, share, color]) => {
        const dot = color ? `<i style="background:${color}"></i>` : '<i></i>';
        // «Condividi» opens the card of that floor, as it is now (07/12/2026, card.js; every finished floor, main.js SHARE_ALL)
        const btn = share ? `<button class="share" data-share="${share}">Condividi</button>` : '';
        return `<li>${dot}<div><b>${title}</b><span>${sub}</span></div>${btn}</li>`;
      })
      .join('');
    return `<ol class="diary">${items}</ol>`;
  }

  function settingsCard() {
    // the whole row is the switch, at least 52 px high (09/11/2026, revisione UX, stanza 10: the switch alone was 30)
    const row = (key, label, on, note = '') =>
      `<li><button class="set-row" role="switch" aria-checked="${on}" data-set="${key}" aria-label="${label}"${note ? ` aria-describedby="set-${key}"` : ''}><span class="set-text"><b>${label}</b>${note ? `<span id="set-${key}">${note}</span>` : ''}</span><span class="switch" aria-hidden="true"><i></i></span></button></li>`;
    return `<section class="me-card">
      <h2>Impostazioni</h2>
      <ul class="settings">
        ${row('avvisi', 'Avvisi', settings.avvisi, `Uno al giorno al massimo, alle ${reminders.time}`)}
        <li class="time-row"${settings.avvisi ? '' : ' hidden'}><label class="set-time"><span>Ora del promemoria</span><input type="time" id="set-ora" value="${reminders.time}" step="900" /></label></li>
        ${row('suoni', 'Suoni', api.sound.on)}
        ${row('vibrazione', 'Vibrazione', settings.vibrazione)}
        ${row('movimento', 'Movimento ridotto', motion.calm, 'Meno animazioni e voli più brevi')}
        ${iconRow(row)}
        <li class="privacy-row"><button class="link" data-act="privacy" aria-expanded="${privacyOpen}" aria-controls="privacy">Informazioni e privacy<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${privacy()}</li>
        <li class="wipe-row"><button class="link danger" data-act="wipe" aria-expanded="false" aria-controls="wipe-ask">Ricomincia da capo</button>
          <div class="wipe-ask" id="wipe-ask" role="group" aria-labelledby="wipe-q" hidden>
            <p id="wipe-q">Cancelli l’azienda, il personaggio, la firma e i traguardi, e riparti dal test. Non si torna indietro.</p>
            ${wipeName()}
            <button class="pill pill-light wide" data-act="wipe-no">Annulla</button>
            <button class="pill pill-danger wide" data-act="wipe-yes"${api.who()?.me ? ' disabled' : ''}>Cancella tutto</button>
          </div></li>
      </ul>
    </section>`;
  }

  /** «Ricomincia da capo» wants your character's name typed out (20/12/2026, the user: «quando clicchi cancella app fai
   *  scrivere il nome del personaggio (es. Bill) a tastiera per verificare che non abbiano missclickato»): «Cancella
   *  tutto» stays grey until the name is there, in any case and with spaces round it. With no character yet (the test
   *  not done) there is no name to ask for, and the button works as before. Back to before: return '' here. */
  function wipeName() {
    const name = api.who()?.me;
    if (!name) return '';
    return `<label class="wipe-name" for="wipe-name">Per confermare, scrivi <b>${name}</b></label>
            <input class="wipe-input" id="wipe-name" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" data-name="${name}" />`;
  }
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const named = (input) => !!input && plain(input.value) === plain(input.dataset.name);

  /** The app's icon with your character's face, or white (icona.js, 22/11/2026): Apple wants a way back to the first
   *  icon in the settings. Only in the app, once the character is chosen; the switch shows what the phone has. */
  function iconRow(row) {
    const who = api.who();
    if (!canIcon() || !who) return '';
    return row('icona', `Icona con ${who.me}`, iconNow() !== null, 'Spenta, l’icona di FEEN torna bianca');
  }

  /** What FEEN keeps and what it does not (cubotto 9.8, 09/11/2026; CLAUDE.md §1 and §8): open under its row. */
  function privacy() {
    return `<div class="privacy" id="privacy"${privacyOpen ? '' : ' hidden'}>
      <p><b>Niente account.</b> FEEN non ti chiede nome, email, età o password.</p>
      <p><b>Tutto resta qui.</b> Progressi, personaggio e firma stanno su questo telefono. Nessun dato esce: FEEN non ha un server e non raccoglie statistiche su chi gioca.</p>
      <p><b>Il backup.</b> La tua azienda vive su questo telefono, e nel suo backup se è acceso. Il backup va al tuo iCloud o al tuo account Google, mai a FEEN.</p>
      <p><b>Niente pubblicità né acquisti.</b> Nell’app non si compra niente e nessuno ti mostra annunci.</p>
      <p><b>Open source.</b> Il codice è libero (licenza MIT); lezioni, testi e disegni sono in CC BY-SA 4.0; i caratteri in SIL OFL 1.1. Si trova su GitHub: alelu-interest/feen.</p>
      <p>«Ricomincia da capo», qui sotto, cancella tutto quello che FEEN ha salvato.</p>
    </div>`;
  }

  function render() {
    body.innerHTML = character() + contract() + diplomaCard() + milestones() + settingsCard();
    // the floor you are on by its name, no number on a square (10/11/2026, review)
    const top = FLOORS[api.state.floor - 1];
    document.getElementById('me-sub').innerHTML = `<span class="me-dot" style="background:${top.color}"></span>${top.name}`;
  }

  // the time of the reminders, chosen again from here (10/11/2026, a tester: after the first start it stayed at 18:00 for
  // good, while «l'orario lo sceglie il ragazzo», CLAUDE.md §5)
  body.addEventListener('change', (e) => {
    if (e.target.id !== 'set-ora' || !e.target.value) return;
    reminders.time = e.target.value;
    const note = body.querySelector('#set-avvisi');
    if (note) note.textContent = `Uno al giorno al massimo, alle ${reminders.time}`;
    api.persist();
    api.toast(`Promemoria alle ${reminders.time}.`);
  });

  body.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    api.sfx.tap();
    if (t.dataset.share === 'lancio') return api.shareLaunch?.();
    if (t.dataset.share) return api.share?.(Number(t.dataset.share));
    if (t.hasAttribute('data-diploma')) return api.diploma?.open();
    if (t.hasAttribute('data-contract')) return api.contract?.open();
    if (t.dataset.set === 'icona') {
      // the phone keeps it, not the save (icona.js); iOS says the change in its own box
      const on = iconNow() === null;
      setIcon(on ? api.who()?.me : null);
      t.setAttribute('aria-checked', String(iconNow() !== null));
      return;
    }
    if (t.dataset.set) {
      const key = t.dataset.set;
      if (key === 'suoni') api.toggleSound();
      // reduced motion starts from the phone's (settings.movimento null): the first touch turns over what you see
      else if (key === 'movimento') settings.movimento = !motion.calm;
      else settings[key] = !settings[key];
      // vibration and motion act at once (main.js applySettings → kit.js)
      api.applySettings();
      const on = key === 'suoni' ? api.sound.on : key === 'movimento' ? motion.calm : settings[key];
      t.setAttribute('aria-checked', String(on));
      api.persist();
      if (key === 'vibrazione' && on) buzz(15);
      if (key === 'avvisi') {
        body.querySelector('.time-row').hidden = !on;
        api.toast(on ? `Avvisi accesi: alle ${reminders.time}, mai se oggi hai già fatto una lezione.` : 'Avvisi spenti. Si riaccendono da qui.');
      }
      return;
    }
    // a trophy opens its card from below (main.js openTrophy, 20/12/2026): until then a toast at the top of the screen
    if (t.dataset.trophy) return api.openTrophy(t.dataset.trophy, t);
    if (t.dataset.act === 'map') {
      mapOpen = !mapOpen;
      t.setAttribute('aria-expanded', String(mapOpen));
      const map = body.querySelector('#who-map');
      map.hidden = !mapOpen;
      // the map opens under the row: on a phone most of it is under the fold, and it is brought up
      if (mapOpen) requestAnimationFrame(() => revealY(map.querySelector('.av-stage')));
      return;
    }
    if (t.dataset.peek) {
      const who = api.who();
      if (!who || !api.peek) return;
      // the one touched hops, then its card comes up
      t.classList.remove('hop');
      void t.offsetWidth;
      t.classList.add('hop');
      api.peek(peekCard(who, t.dataset.peek));
      return;
    }
    if (t.dataset.act === 'privacy') {
      privacyOpen = !privacyOpen;
      t.setAttribute('aria-expanded', String(privacyOpen));
      body.querySelector('#privacy').hidden = !privacyOpen;
      return;
    }
    // «Ricomincia da capo» (10/11/2026, the ten testers): the second touch used to confirm in the same spot as the
    // first, so a double tap wiped the whole company, and the question went away by itself after 4 s with no way to
    // say no. Now the first touch opens a question under the row that waits for an answer: «Annulla» where the finger
    // already is, «Cancella tutto» under it, and the tap guard of app.js between them.
    const ask = body.querySelector('#wipe-ask');
    const wipeBtn = body.querySelector('[data-act="wipe"]');
    if (t.dataset.act === 'wipe' || t.dataset.act === 'wipe-no') {
      const open = t.dataset.act === 'wipe' && ask.hidden;
      ask.hidden = !open;
      wipeBtn.setAttribute('aria-expanded', String(open));
      const typed = ask.querySelector('#wipe-name');
      if (typed && !open) {
        typed.value = ''; // closed, the name goes: next time it is typed again
        ask.querySelector('[data-act="wipe-yes"]').disabled = true;
      }
      if (open) ask.querySelector('[data-act="wipe-no"]').focus({ preventScroll: true });
      else wipeBtn.focus({ preventScroll: true });
      if (open) revealY(ask); // up and down only (kit.js revealY: scrollIntoView also scrolls sideways)
      return;
    }
    // as in the app: everything goes, back to the welcome, the test and the choice of the character
    if (t.dataset.act === 'wipe-yes' && (named(ask.querySelector('#wipe-name')) || !api.who()?.me)) api.wipe();
  });

  // the name typed for «Ricomincia da capo» lights «Cancella tutto» up; Invio on the keyboard confirms, once it is right
  body.addEventListener('input', (e) => {
    if (e.target.id !== 'wipe-name') return;
    body.querySelector('[data-act="wipe-yes"]').disabled = !named(e.target);
  });
  body.addEventListener('keydown', (e) => {
    if (e.target.id !== 'wipe-name' || e.key !== 'Enter') return;
    e.preventDefault();
    if (named(e.target)) api.wipe();
  });

  // the phone's answer: if it could not change the icon, the switch goes back to the one it has
  onIcon((name) => body.querySelector('[data-set="icona"]')?.setAttribute('aria-checked', String(name !== null)));

  return { render };
}
