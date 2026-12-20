// FEEN · la sede — the contract, opened again (20/12/2026, the user: «Il contratto si deve poter riaprire e scaricare
// pdf condividere sui social ecc un po come quando fai lo screen su spotify»). The contract signed at the first start
// (avvio.js, contratto) opens again from the Tu (me.js) and from its frame in the Direzione (office.js), as it was
// signed: the three articles, the day, the partner's signature, yours and the stamp. Under it two things:
//   «Condividi»: a picture of it made for the stories, 1080 × 1920 (9:16), as the cards Spotify makes for a song: the
//   paper in the middle of the app's blue, you and your partner under it, FEEN at the foot. It opens in the preview of
//   the cards first (card.js, openShare), so what leaves the phone is seen before it leaves; then the phone's own sheet
//   (Instagram, WhatsApp, saving it…).
//   «Scarica PDF»: the same paper on an A4 page, to keep or print. A PDF written here, with no library and nothing from
//   the internet (CLAUDE.md §8): one page with the paper drawn as a picture in it.
// No name, age or data of whoever plays (§8): the partner's name, the day and the signature drawn on the contract, as
// on the diploma (diploma.js, drawDiploma). The words of the articles are the contract's: if they change in avvio.js
// (contratto), change them here too (ARTICLES). Undone: drop `contract = makeContract(...)` in start() of main.js and
// the contract in the Tu is a card again, the frame in the Direzione only enters the floor.
import { signSvg, PARTNER_SIGN } from './avvio.js';
import { figure } from './posa.js';

export const TITLE = 'Contratto tra soci';
/** The three articles, as avvio.js writes them on the contract to sign. */
export const ARTICLES = (partner) => [
  `Io fondo questa azienda con ${partner}.`,
  'Imparo come funzionano i soldi, una lezione alla volta.',
  'Niente scadenze: se mi fermo, l’azienda mi aspetta.',
];

/** `share` and `pdf` (main.js): the picture for the stories in the preview of the cards, and the PDF to keep. */
export function makeContract({ sfx, share, pdf }) {
  const root = document.createElement('div');
  root.className = 'dip ct';
  root.id = 'contratto';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'ct-title');
  root.hidden = true;
  document.body.append(root);
  let done = null;
  let under = [];
  let from = null;

  /** The signed contract, over everything. */
  function open({ who }) {
    if (done || !who) return Promise.resolve();
    // signed with one touch at the first start: «Firmato» written on the line, as there (avvio.js, sign-alt)
    const mine = who.sign?.length ? signSvg(who.sign, 'ct-mine') : '<span class="av-sign-typed">Firmato</span>';
    root.innerHTML = `<button class="lz-x ct-x" data-act="close" aria-label="Chiudi il contratto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>
      <div class="dip-box">
        <div class="av-paper ct-paper stamped">
          <h2 id="ct-title" tabindex="-1">${TITLE}</h2>
          <ol class="av-articles">${ARTICLES(who.partner).map((a, i) => `<li><b>Art. ${i + 1}</b> ${a}</li>`).join('')}</ol>
          <p class="av-date">${who.signed ?? ''}</p>
          <div class="av-partner-sign">${PARTNER_SIGN}<span><b>${who.partner}</b></span></div>
          <div class="av-sign ct-sign">${mine}</div>
          <div class="av-sign-line"><span>La tua firma</span></div>
          <div class="av-stamp" aria-hidden="true"><b>FEEN</b><small>Soci<br />fondatori</small></div>
        </div>
      </div>
      <div class="dip-acts ct-acts"><button class="pill pill-light" data-act="pdf">Scarica PDF</button><button class="pill pill-dark" data-act="share">Condividi</button></div>`;
    // the strokes fill the box as they filled the pad they were drawn on (avvio.js, pad: x and y each from 0 to 1)
    root.querySelector('.ct-mine')?.setAttribute('preserveAspectRatio', 'none');
    from = document.activeElement;
    under = [...document.body.children].filter((c) => c !== root && !c.hidden && !c.inert);
    for (const c of under) c.inert = true;
    root.hidden = false;
    root.querySelector('h2').focus({ preventScroll: true });
    return new Promise((ok) => (done = ok));
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    sfx?.tap?.();
    if (b.dataset.act === 'share') share?.();
    else if (b.dataset.act === 'pdf') pdf?.(b);
    else close();
  });

  /** Closes the sheet if it is open (the back key, Esc, the X): true when there was one. */
  function close() {
    if (!done) return false;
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

// ---------- the paper, drawn ----------
// The contract as the screen shows it (style.css, .av-paper and what is in it), drawn on a canvas at `w` wide: its
// measures are the phone's, times w / 420. Drawn and not photographed, as the diploma (diploma.js): the page cannot take
// a picture of itself, and the signatures are paths a canvas draws as they are. Colours read from the page.
const FONT = "'Montserrat', Arial, sans-serif";
const PW = 420; // the paper on the phone, frame included
const STAMP_BOTTOM = 30; // style.css, .ct-paper .av-stamp

function colours() {
  const css = getComputedStyle(document.documentElement);
  const v = (name, or) => css.getPropertyValue(name).trim() || or;
  return {
    paper: v('--paper', '#ffffff'),
    ink: v('--paper-ink', '#0b0b0c'),
    ink2: v('--paper-ink-2', '#3476a0'),
    frame: v('--floor-1', '#e97f4f'),
    deep: v('--floor-1-deep', '#944219'),
    pen: v('--blue-600', '#015488'),
    blue: v('--blue-700', '#015488'),
  };
}

const fonts = () =>
  Promise.all([`800 52px ${FONT}`, `700 26px ${FONT}`, `500 30px ${FONT}`, `italic 600 60px ${FONT}`].map((f) => document.fonts?.load(f)).filter(Boolean)).catch(() => {});

/** The articles in lines no wider than `w`; the first line of each starts after its label, as on the paper. */
function articleLines(g, label, text, w, labelW) {
  const out = [];
  let cur = '';
  let room = w - labelW;
  for (const word of text.split(/\s+/)) {
    const next = cur ? `${cur} ${word}` : word;
    if (!cur || g.measureText(next).width <= room) cur = next;
    else {
      out.push(cur);
      cur = word;
      room = w;
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** The signature as drawn on the pad (avvio.js, signSvg: the same curves), in a box `w` × `h`. */
function signPath(sign, w, h) {
  const p = new Path2D();
  const at = ([x, y]) => [x * w, y * h];
  for (const st of sign) {
    if (!st?.length) continue;
    p.moveTo(...at(st[0]));
    for (let k = 1; k < st.length - 1; k++) {
      const q = st[k];
      const m = st[k + 1];
      const [mx, my] = at([(q[0] + m[0]) / 2, (q[1] + m[1]) / 2]);
      p.quadraticCurveTo(...at(q), mx, my);
    }
    if (st.length > 1) p.lineTo(...at(st[st.length - 1]));
    else p.lineTo(at(st[0])[0] + 0.01, at(st[0])[1]); // a dot is still a mark
  }
  return p;
}

/** Measures the paper of `who` at width `w`: its height, and a function that draws it at (x, y). */
function paper(g, who, w) {
  const S = w / PW;
  const c = colours();
  const border = 6 * S;
  const pad = 22 * S;
  const inner = w - 2 * border - 2 * pad;
  const titleSize = 26 * S;
  const artSize = 15 * S;
  const artStep = artSize * 1.45;
  const labelSize = 12 * S;
  const dateSize = 13 * S;
  const signH = 104 * S;
  const lineSize = 13 * S;

  g.font = `800 ${labelSize}px ${FONT}`;
  g.letterSpacing = `${0.04 * labelSize}px`;
  const labels = ARTICLES(who.partner).map((_, i) => `ART. ${i + 1}`);
  const labelW = labels.map((l) => g.measureText(l).width + 4 * S + artSize * 0.28);
  g.letterSpacing = '0px';
  g.font = `500 ${artSize}px ${FONT}`;
  const arts = ARTICLES(who.partner).map((a, i) => articleLines(g, labels[i], a, inner, labelW[i]));

  const h =
    border + 22 * S + titleSize * 1.1 + 12 * S + arts.reduce((s, ls) => s + ls.length * artStep + 9 * S, 0) + 3 * S + dateSize * 1.5 + 8 * S + 28 * S + 6 * S + 1.5 * S + 12 * S + signH + 6 * S + 1.5 * S + 6 * S + lineSize * 1.5 + 14 * S + border;

  function draw(x0, y0, { shadow = true } = {}) {
    // the paper in floor 1's frame (style.css, .av-paper)
    g.save();
    if (shadow) {
      g.shadowColor = 'rgba(11, 11, 12, 0.28)';
      g.shadowBlur = 36 * S;
      g.shadowOffsetY = 10 * S;
    }
    g.fillStyle = c.frame;
    g.beginPath();
    g.roundRect(x0, y0, w, h, 8 * S);
    g.fill();
    g.restore();
    g.fillStyle = c.paper;
    g.beginPath();
    g.roundRect(x0 + border, y0 + border, w - 2 * border, h - 2 * border, 3 * S);
    g.fill();

    const x = x0 + border + pad;
    let y = y0 + border + 22 * S;
    g.textBaseline = 'alphabetic';
    g.fillStyle = c.ink;
    g.font = `800 ${titleSize}px ${FONT}`;
    g.letterSpacing = `${-0.02 * titleSize}px`;
    g.fillText(TITLE, x, y + titleSize * 0.9);
    g.letterSpacing = '0px';
    y += titleSize * 1.1 + 12 * S;

    arts.forEach((ls, i) => {
      ls.forEach((l, k) => {
        const base = y + artStep * 0.7;
        let lx = x;
        if (k === 0) {
          g.fillStyle = c.deep;
          g.font = `800 ${labelSize}px ${FONT}`;
          g.letterSpacing = `${0.04 * labelSize}px`;
          g.fillText(labels[i], x, base);
          g.letterSpacing = '0px';
          lx = x + labelW[i];
        }
        g.fillStyle = c.ink;
        g.font = `500 ${artSize}px ${FONT}`;
        g.fillText(l, lx, base);
        y += artStep;
      });
      y += 9 * S;
    });
    y += 3 * S;

    g.fillStyle = c.ink2;
    g.font = `600 ${dateSize}px ${FONT}`;
    g.fillText(who.signed ?? '', x, y + dateSize * 1.1);
    y += dateSize * 1.5 + 8 * S;

    // the partner's signature, already there, and the name beside it
    const ps = PARTNER_SIGN.match(/ d="([^"]+)"/)?.[1];
    if (ps) {
      g.save();
      g.translate(x, y);
      g.scale((84 / 120) * S, (28 / 40) * S);
      g.strokeStyle = c.ink;
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.stroke(new Path2D(ps));
      g.restore();
    }
    g.fillStyle = c.ink;
    g.font = `700 ${lineSize}px ${FONT}`;
    g.fillText(who.partner, x + 94 * S, y + 14 * S + lineSize * 0.36);
    y += 28 * S + 6 * S;
    g.fillRect(x, y, inner, 1.5 * S);
    y += 1.5 * S + 12 * S;

    // your signature, in the pen's blue, as it was drawn; or «Firmato», written, if you signed with one touch
    if (who.sign?.length) {
      g.save();
      g.translate(x, y);
      g.strokeStyle = c.pen;
      g.lineWidth = 2.6 * S;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.stroke(signPath(who.sign, inner, signH));
      g.restore();
    } else {
      g.fillStyle = c.pen;
      g.font = `italic 600 ${30 * S}px ${FONT}`;
      g.fillText('Firmato', x + 18 * S, y + signH / 2 + 30 * S * 0.35);
    }
    y += signH + 6 * S;
    g.fillStyle = c.ink;
    g.fillRect(x, y, inner, 1.5 * S);
    y += 1.5 * S + 6 * S;
    g.font = `700 ${lineSize}px ${FONT}`;
    g.fillText('La tua firma', x, y + lineSize * 1.1);

    // the stamp, landed: tilted, a little faded (style.css, .av-stamp)
    const d = 104 * S;
    g.save();
    g.globalAlpha = 0.85;
    g.translate(x0 + w - border - 18 * S - d / 2, y0 + h - border - STAMP_BOTTOM * S - d / 2);
    g.rotate((-14 * Math.PI) / 180);
    g.strokeStyle = c.deep;
    g.lineWidth = 3 * S;
    g.beginPath();
    g.arc(0, 0, d / 2 - 1.5 * S, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = c.deep;
    g.textAlign = 'center';
    g.font = `800 ${26 * S}px ${FONT}`;
    g.letterSpacing = `${-0.02 * 26 * S}px`;
    g.fillText('FEEN', 0, -2 * S);
    g.font = `800 ${12 * S}px ${FONT}`;
    g.letterSpacing = `${0.06 * 12 * S}px`;
    g.fillText('SOCI', 0, 15 * S);
    g.fillText('FONDATORI', 0, 28.5 * S);
    g.letterSpacing = '0px';
    g.textAlign = 'left';
    g.restore();
  }
  return { h, draw };
}

const load = (src) =>
  new Promise((ok) => {
    if (!src) return ok(null);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });

/** The picture for the stories: 1080 × 1920. The paper in the middle of the app's blue, you and your partner under
 *  it (never in the same pose, posa.js), FEEN at the foot. What is drawn stays inside the part of a story that the
 *  apps leave free (about 250 px at the top and at the foot). */
export async function drawContract({ who }) {
  await fonts();
  const W = 1080;
  const H = 1920;
  const c = colours();
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  // the app's blue, a little deeper towards the foot
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, c.blue);
  bg.addColorStop(1, '#012f4d');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const pw = 900;
  const p = paper(g, who, pw);
  const [me, partner] = await Promise.all([load(figure(who.me, 'felice', true)), load(figure(who.partner, 'soddisfatto', true))]);
  const figH = 370;
  const total = p.h + 20 + figH + 56 + 50;
  const top = Math.max(230, (H - total) / 2);
  p.draw((W - pw) / 2, top);

  // the two of you, standing side by side under the paper, close, as on the choice of the character (avvio.js, scelta)
  const fy = top + p.h + 20;
  const slot = 330;
  [
    [me, W / 2 - slot + 20],
    [partner, W / 2 - 20],
  ].forEach(([img, sx]) => {
    if (!img) return;
    const k = Math.min(slot / img.width, figH / img.height);
    const dw = img.width * k;
    const dh = img.height * k;
    g.drawImage(img, sx + (slot - dw) / 2, fy + figH - dh, dw, dh);
  });

  // FEEN, in white, at the foot
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.font = `800 64px ${FONT}`;
  g.letterSpacing = '-1px';
  g.fillText('FEEN', W / 2, fy + figH + 56 + 46);
  g.letterSpacing = '0px';
  g.textAlign = 'left';
  return cv;
}

// ---------- the PDF ----------
// An A4 page (595.28 × 841.89 points) at about 200 dots per inch: the paper in the middle of a white page, FEEN at the
// foot in its blue. Written by hand as PDF 1.4: a catalogue, one page, the picture as a JPEG (DCTDecode, which every
// reader opens), the few words that put it on the page. About 300 KB.
const A4 = [595.28, 841.89];

/** The A4 page as a canvas. */
async function drawPage({ who }) {
  await fonts();
  const W = 1654;
  const H = 2339;
  const c = colours();
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; // a JPEG has no transparency: the page is white on purpose
  g.fillRect(0, 0, W, H);
  const pw = 1180;
  const p = paper(g, who, pw);
  p.draw((W - pw) / 2, Math.max(180, (H - p.h) / 2 - 120), { shadow: false });
  g.fillStyle = c.blue;
  g.textAlign = 'center';
  g.font = `800 72px ${FONT}`;
  g.fillText('FEEN', W / 2, H - 170);
  g.textAlign = 'left';
  return cv;
}

const ascii = (s) => Uint8Array.from(s, (ch) => ch.charCodeAt(0) & 0xff);

/** One page with one JPEG across it, as the bytes of a PDF. */
function pdfOf(jpeg, w, h, title) {
  const parts = [];
  const offsets = [];
  let size = 0;
  const put = (x) => {
    const b = typeof x === 'string' ? ascii(x) : x;
    parts.push(b);
    size += b.length;
  };
  const obj = (n, body) => {
    offsets[n] = size;
    put(`${n} 0 obj\n`);
    for (const b of [].concat(body)) put(b);
    put('\nendobj\n');
  };
  const draw = `q ${A4[0]} 0 0 ${A4[1]} 0 0 cm /Im0 Do Q`;
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4[0]} ${A4[1]}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, [`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream']);
  obj(5, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  obj(6, `<< /Title (${title}) /Producer (FEEN) >>`);
  const xref = size;
  put(`xref\n0 7\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6].map((n) => `${String(offsets[n]).padStart(10, '0')} 00000 n \n`).join('')}`);
  put(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(size);
  let at = 0;
  for (const b of parts) {
    out.set(b, at);
    at += b.length;
  }
  return out;
}

/** The contract of `who` as a PDF: its bytes and the same in base64, for the app (sede-screen.tsx, share.ts). */
export async function contractPdf({ who }) {
  const cv = await drawPage({ who });
  const b64 = cv.toDataURL('image/jpeg', 0.9).split(',')[1];
  const jpeg = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
  const bytes = pdfOf(jpeg, cv.width, cv.height, TITLE);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { bytes, data: btoa(bin) };
}

// ---------- after a screenshot (20/12/2026) ----------
// The user, after the contract could be shared: «Sì, aggiungilo», the offer Spotify makes when you take a screenshot of
// a song. In the app the phone says a screenshot was taken (sede-screen.tsx, expo-screen-capture, window.feenScreenshot
// in main.js); while the contract or the diploma is open, a banner comes down from the top: one line and «Condividi»,
// which opens the picture made to be shared. It goes by itself after a few seconds, or with its ×. Inside the sheet, so
// a screen reader reaches it (the sheet is the dialog); `role="status"` says it once. On a site there is no screenshot to
// hear: nothing changes there.
const SNAP_FOR = 7000;

/** The banner, in `host` (the open sheet): `line` says what, `act` shares it. */
export function offerShare(host, { line, act, sfx }) {
  if (!host || host.hidden) return;
  host.querySelector('.snap')?.remove();
  const bar = document.createElement('div');
  bar.className = 'snap';
  bar.setAttribute('role', 'status');
  bar.innerHTML = `<p>${line}</p><button class="pill pill-dark" data-snap="share">Condividi</button><button class="snap-x" data-snap="x" aria-label="Non ora"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>`;
  host.append(bar);
  const gone = () => {
    clearTimeout(timer);
    bar.classList.add('out');
    setTimeout(() => bar.remove(), 250);
  };
  const timer = setTimeout(gone, SNAP_FOR);
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-snap]');
    if (!b) return;
    e.stopPropagation(); // the sheet's own buttons listen on the sheet
    sfx?.tap?.();
    gone();
    if (b.dataset.snap === 'share') act?.();
  });
}

/** A file to the phone (in the app, through the bridge of sede-screen.tsx: its share sheet) or, on a site, to the
 *  phone's sheet where there is one and a touch screen, otherwise downloaded: a computer downloads a PDF. */
export async function sendFile({ bytes, data, name, mime, title, toast, saved }) {
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ condividi: { data, name, title } }));
    return;
  }
  const blob = new Blob([bytes], { type: mime });
  const file = typeof File === 'function' ? new File([blob], name, { type: mime }) : null;
  if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast?.(saved);
}
