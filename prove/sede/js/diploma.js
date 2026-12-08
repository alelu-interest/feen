// FEEN · la sede — the diploma (07/12/2026 evening, from a message of a review: «quando finisci tutto una fake laurea
// stile il contratto firmato all'inizio»; the user, among three ways: «un foglio nuovo»). At the end of the game a sheet
// like the contract of the first start (avvio.js): the twelve departments ticked, the date, the partner's signature and
// yours (the one drawn on the contract), and the stamp of FEEN. No marks and no grades (CLAUDE.md §6: «senza numeri né
// voti»), no name of whoever plays (§8), never what the product is (§3). The words are Claude's, approved by the user (07/12/2026).
// It comes after the scene of the launch (main.js, playLaunch); it is seen again from the Tu, and it hangs in the
// Direzione beside the contract (office.js, diplomaFrame). Its date is saved with the progress (main.js, persist).
import { FLOORS } from './world.js';
import { signSvg, PARTNER_SIGN } from './avvio.js';

export const DIPLOMA = 'Diploma di fondatore';
/** Today, as it is written on paper (the contract's date, avvio.js). */
export const today = () => new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
/** «l’11 dicembre», «il 7 dicembre»: the article is elided before a day that starts with a vowel sound (me.js). */
export const onDay = (d) => `${/^(1|8|11)\b/.test(d) ? 'l’' : 'il '}${d}`;

// from the sheet in sight to the stamp: long enough to see the paper first (the contract waits for «Firmo»)
const STAMP_AT = 650;

/** `share`: draws the picture of the sheet and opens the preview of the card «Condividi» (main.js, shareDiploma).
 *  Since 08/12/2026: before, the diploma could only be kept with a screenshot (a review: «il diploma non è
 *  condivisibile, cioè non in automatico, solo screennando»). Without it, no button. */
export function makeDiploma({ sfx, buzz, share }) {
  const root = document.createElement('div');
  root.className = 'dip';
  root.id = 'diploma';
  // the whole page is the dialog, «Continua» included: outside an aria-modal box a screen reader would not reach it
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'dip-title');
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
    root.innerHTML = `<div class="dip-box">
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
            <div class="dip-sign dip-partner">${PARTNER_SIGN}<span>${partner ?? 'Il socio'}</span></div>
            <div class="dip-stamp" aria-hidden="true"><b>FEEN</b><small>Lancio</small></div>
            <div class="dip-sign">${mine}<span>La tua firma</span></div>
          </div>
        </div>
      </div>
      <div class="dip-acts">${share ? '<button class="pill pill-light" data-act="share">Condividi</button>' : ''}<button class="pill pill-dark" data-act="go">Continua</button></div>`;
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
    const b = e.target.closest('[data-act]');
    if (!b) return;
    sfx?.tap?.();
    if (b.dataset.act === 'share') share?.();
    else close();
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

// ---------- the picture to share (08/12/2026) ----------
// The sheet as it is on the screen, stamp included, drawn on a canvas of 1080 × 1350 (the 4:5 of the cards, card.js)
// with FEEN at its foot as on them. Drawn and not photographed: the page has no way to take a picture of itself, and
// the signatures are paths that a canvas draws as they are. The colours are read from the page (style.css and
// brand-interest.css), so the picture follows them.
const W = 1080;
const H = 1350;
const S = 2.2; // the sheet's own measures (style.css, .dip-*) times this: 420 px wide on the phone, 924 here
const FONT = "'Montserrat', Arial, sans-serif";

/** The path of an inline SVG (PARTNER_SIGN, signSvg) as a Path2D, with its viewBox. */
function pathOf(svg) {
  const d = svg?.match(/ d="([^"]+)"/)?.[1];
  const box = svg?.match(/viewBox="0 0 (\S+) (\S+)"/);
  return d && box ? { path: new Path2D(d), w: +box[1], h: +box[2] } : null;
}

/** The words of `text` in lines no wider than `w`. */
function wrap(g, text, w) {
  const out = [];
  let cur = '';
  for (const word of text.split(/\s+/)) {
    const next = cur ? `${cur} ${word}` : word;
    if (!cur || g.measureText(next).width <= w) cur = next;
    else {
      out.push(cur);
      cur = word;
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** A signature path, fitted in a box `bw` × `bh` from its left, as the sheet shows it (an svg that keeps its shape). */
function drawSign(g, sign, x, y, bw, bh, color, width) {
  if (!sign) return;
  const k = Math.min(bw / sign.w, bh / sign.h);
  g.save();
  g.translate(x, y + (bh - sign.h * k) / 2);
  g.scale(k, k);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke(sign.path);
  g.restore();
}

/** The sheet of `who` (avvio.js, who()) given on `date`, on a canvas. */
export async function drawDiploma({ who, date }) {
  await Promise.all([document.fonts?.load(`800 56px ${FONT}`), document.fonts?.load(`600 32px ${FONT}`), document.fonts?.load(`italic 600 52px ${FONT}`)].filter(Boolean)).catch(() => {});
  const css = getComputedStyle(document.documentElement);
  const v = (name, or) => css.getPropertyValue(name).trim() || or;
  const page = v('--page', '#f4f8fd');
  const paper = v('--paper', '#ffffff');
  const ink = v('--paper-ink', '#0b0b0c');
  const ink2 = v('--paper-ink-2', '#3476a0');
  const frame = v('--blue-700', '#015488');
  const pen = v('--action', '#015488');
  const partner = who?.partner ?? null;
  const line = `A chi ha fondato questa azienda${partner ? ` con ${partner}` : ''} e l’ha portata fino al lancio, un piano alla volta.`;

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.textBaseline = 'alphabetic';

  // the measures, first, to centre the paper in the space above FEEN
  const pw = 420 * S;
  const px = (W - pw) / 2;
  const border = 6 * S;
  const pad = 22 * S;
  const inner = pw - 2 * border - 2 * pad;
  const strip = 8 * S;
  const titleSize = 25 * S;
  const lineSize = 15 * S;
  const lineStep = lineSize * 1.45;
  g.font = `500 ${lineSize}px ${FONT}`;
  const words = wrap(g, line, inner);
  const listSize = 14 * S;
  const tick = 18 * S;
  const dateSize = 13 * S;
  const signH = 40 * S;
  const stampD = 84 * S;
  const nameSize = 13 * S;
  const signsH = Math.max(stampD, signH + 9 * S + nameSize * 1.3);
  // the sheet's spaces (style.css, .dip-*), all stretched alike so the paper fills the card from the top to FEEN:
  // at the sheet's own measures it stood in the middle of a page a third empty
  const top = 70;
  const bottom = H - 170; // FEEN below this
  const fixed = 2 * border + strip + titleSize * 1.15 + words.length * lineStep + 6 * tick + dateSize * 1.2 + signsH;
  const gaps = (18 + 8 + 14 + 5 * 6 + 16 + 6 + 18) * S;
  const f = Math.min(2.2, Math.max(1, (bottom - top - fixed) / gaps));
  const sp = (px) => px * S * f; // a space of the sheet, stretched
  const rowGap = sp(6);
  const listH = 6 * tick + 5 * rowGap;
  const ph = fixed + gaps * f;
  const py = top + Math.max(0, (bottom - top - ph) / 2);

  g.fillStyle = page;
  g.fillRect(0, 0, W, H);

  // the paper, its frame in the app's blue and the twelve colours along its top
  g.save();
  g.shadowColor = 'rgba(11, 11, 12, 0.12)';
  g.shadowBlur = 40;
  g.shadowOffsetY = 12;
  g.fillStyle = frame;
  g.beginPath();
  g.roundRect(px, py, pw, ph, 8 * S);
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  g.roundRect(px + border, py + border, pw - 2 * border, ph - 2 * border, 3 * S);
  g.clip();
  g.fillStyle = paper;
  g.fillRect(px, py, pw, ph);
  const sw = (pw - 2 * border) / FLOORS.length;
  FLOORS.forEach((f, i) => {
    g.fillStyle = f.color;
    g.fillRect(px + border + i * sw, py + border, sw + 1, strip);
  });
  g.restore();

  const x = px + border + pad;
  let y = py + border + strip + sp(18);
  g.fillStyle = ink;
  g.font = `800 ${titleSize}px ${FONT}`;
  g.letterSpacing = `${-0.02 * titleSize}px`;
  g.fillText(DIPLOMA, x, y + titleSize * 0.92);
  g.letterSpacing = '0px';
  y += titleSize * 1.15 + sp(8);

  g.font = `500 ${lineSize}px ${FONT}`;
  for (const l of words) {
    g.fillText(l, x, y + lineStep * 0.72);
    y += lineStep;
  }
  y += sp(14);

  // the twelve departments, in two columns in the order of the building, each ticked in its deep colour
  const colW = (inner - 12 * S) / 2;
  g.font = `600 ${listSize}px ${FONT}`;
  FLOORS.forEach((f, i) => {
    const cx = x + (i < 6 ? 0 : colW + 12 * S);
    const cy = y + (i % 6) * (tick + rowGap);
    g.fillStyle = f.deep;
    g.beginPath();
    g.arc(cx + tick / 2, cy + tick / 2, tick / 2, 0, Math.PI * 2);
    g.fill();
    // the tick of the sheet (style.css, .dip-floors i::after): its path in a box of 24
    g.save();
    g.translate(cx, cy);
    g.scale(tick / 24, tick / 24);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3.4;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke(new Path2D('M6.5 12.5l3.5 3.5 7.5-8'));
    g.restore();
    g.fillStyle = ink;
    g.fillText(f.name, cx + tick + 8 * S, cy + tick / 2 + listSize * 0.36);
  });
  y += listH + sp(16);

  g.fillStyle = ink2;
  g.font = `600 ${dateSize}px ${FONT}`;
  g.fillText(date, x, y + dateSize * 0.95);
  y += dateSize * 1.2 + sp(6);

  // the two signatures over their lines, the stamp between them
  const gap = 10 * S;
  const col = (inner - stampD - 2 * gap) / 2;
  const names = [
    { x, name: partner ?? 'Il socio', sign: pathOf(PARTNER_SIGN), color: ink, width: 2.2 },
    { x: x + col + stampD + 2 * gap, name: 'La tua firma', sign: who?.sign?.length ? pathOf(signSvg(who.sign)) : null, color: pen, width: 7 },
  ];
  for (const s of names) {
    const bw = Math.min(col, 120 * S);
    if (s.sign) drawSign(g, s.sign, s.x, y, bw, signH, s.color, s.width);
    else {
      // signed with one touch on the contract: «Firmato», as on the sheet
      g.fillStyle = pen;
      g.font = `italic 600 ${Math.min(24 * S, col * 0.24)}px ${FONT}`;
      g.fillText('Firmato', s.x, y + signH - 4 * S);
    }
    const ly = y + signH + 4 * S;
    g.fillStyle = ink;
    g.fillRect(s.x, ly, col, 1.5 * S);
    g.font = `700 ${nameSize}px ${FONT}`;
    g.fillText(s.name, s.x, ly + 5 * S + nameSize * 0.95, col);
  }
  // the stamp, as on the sheet once it has landed: tilted, a little faded
  g.save();
  g.globalAlpha = 0.85;
  g.translate(x + col + gap + stampD / 2, y + signsH / 2);
  g.rotate((-14 * Math.PI) / 180);
  g.strokeStyle = frame;
  g.lineWidth = 3 * S;
  g.beginPath();
  g.arc(0, 0, stampD / 2 - 1.5 * S, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 1 * S;
  g.beginPath();
  g.arc(0, 0, stampD / 2 - 8 * S, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = frame;
  g.textAlign = 'center';
  g.font = `800 ${20 * S}px ${FONT}`;
  g.fillText('FEEN', 0, 2 * S);
  g.font = `800 ${10.5 * S}px ${FONT}`;
  g.letterSpacing = `${0.08 * 10.5 * S}px`;
  g.fillText('LANCIO', 0, 15 * S);
  g.letterSpacing = '0px';
  g.restore();

  // FEEN, in its blue, at the foot, as on the cards (card.js)
  g.fillStyle = frame;
  g.font = `800 56px ${FONT}`;
  g.textAlign = 'right';
  g.fillText('FEEN', W - 60, H - 72);
  g.textAlign = 'left';
  return c;
}
