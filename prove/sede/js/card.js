// FEEN · la sede — the card «Condividi» (CLAUDE.md §7, «Card da condividere»; built 07/12/2026, from a review: «una
// scheda di fine piano da stampare o condividere»; the user: «fai tutto quello che dice [la review]»). One picture: the
// room of the level (since 07/12/2026 evening; the launch: the building as it is now), a line on what was reached, the
// lessons of the level, your character and FEEN. No name, no
// age, nothing about who plays (CLAUDE.md §7, §8). It opens as a preview first, so what leaves the phone is seen before
// it leaves; then the phone's own share sheet (in the app, through the bridge of sede-screen.tsx; on a site that can,
// navigator.share), or the picture saved, to keep or print.

const W = 1080;
const H = 1350;
const PAGE = '#f5f9fd';
const INK = '#0b0b0c';
const BLUE = '#015488';
const TITLE = "'Montserrat', Arial, sans-serif";

const load = (src) =>
  new Promise((ok) => {
    if (!src) return ok(null);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });

function rounded(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** The words of `text` in lines no wider than `w`, at most `max`; the last one ends with «…» if some are left over. */
function lines(g, text, w, max) {
  const out = [];
  let cur = '';
  const words = text.split(/\s+/);
  for (let k = 0; k < words.length; k++) {
    const next = cur ? `${cur} ${words[k]}` : words[k];
    if (g.measureText(next).width <= w || !cur) cur = next;
    else {
      out.push(cur);
      cur = words[k];
      if (out.length === max) {
        let last = out[max - 1];
        while (last && g.measureText(`${last}…`).width > w) last = last.replace(/\s*\S+$/, '');
        out[max - 1] = `${last}…`;
        return out;
      }
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** The picture, on a canvas of 1080 × 1350 (the 4:5 of a post). `figure` is your character, whole; `lessons` the
 *  titles of the level's lessons.
 *  - A level (main.js, shareFloor) gives `room`, its room seen from inside: since 07/12/2026 evening every card shows
 *    its own room, on a page of its colour (the twelve had the same building cut the same way, a review: «sono tutte
 *    uguali»; the user, among three ways: «A, la stanza»). Back to the building: `photo: buildingPhoto()` in
 *    shareFloor instead of `room`.
 *  - The launch (main.js, shareLaunch, 07/12/2026 evening) gives `photo`, the building from outside with the stage on
 *    top, and says the twelve floors instead of the lessons: `kicker`, `list`, `foot` and `dots` (one colour a row)
 *    change only the words and the dots. */
export async function drawCard({ n, info, photo, room, figure, lessons, kicker, list, foot, dots }) {
  await Promise.all([document.fonts?.load(`800 72px ${TITLE}`), document.fonts?.load(`600 28px ${TITLE}`)].filter(Boolean)).catch(() => {});
  const [pic, fig] = await Promise.all([load(room ?? photo), load(figure)]);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = room ? info.light : PAGE;
  g.fillRect(0, 0, W, H);

  // the band of the level, in its deep colour (white reads on every one of the twelve), as the band of the Percorso
  rounded(g, 60, 60, W - 120, 200, 44);
  g.fillStyle = info.deep;
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.86)';
  g.font = `800 28px ${TITLE}`;
  g.letterSpacing = '3px';
  g.fillText(kicker ?? `LIVELLO ${n} · ${info.name.toUpperCase()}`, 104, 128);
  g.letterSpacing = '0px';
  g.fillStyle = '#ffffff';
  // the title whole, a step smaller when it is long («La Pianificazione è pronta» was cut with «…» at 64 px)
  let size = 64;
  g.font = `800 ${size}px ${TITLE}`;
  while (g.measureText(info.ready).width > W - 208 && size > 44) g.font = `800 ${(size -= 2)}px ${TITLE}`;
  g.fillText(lines(g, info.ready, W - 208, 1)[0], 104, 212);

  if (room) roomCard(g, { info, pic, fig, lessons, list });
  else buildingCard(g, { info, pic, fig, lessons, list, dots });

  // FEEN, in its blue, at the foot
  g.fillStyle = BLUE;
  g.font = `800 56px ${TITLE}`;
  g.textAlign = 'right';
  g.fillText('FEEN', W - 60, H - 72);
  g.textAlign = 'left';
  g.fillStyle = '#4a5468';
  g.font = `600 26px ${TITLE}`;
  g.fillText(foot ?? `Livello ${n} di 12, verso il grande lancio`, 60, H - 84);
  return c;
}

/** The room of the level across the card, your character under it on the left, the lessons beside it: all six,
 *  a step smaller when their titles are long. */
function roomCard(g, { info, pic, fig, lessons, list }) {
  const px = 60;
  const py = 290;
  const pw = W - 120;
  const ph = 450;
  g.save();
  rounded(g, px, py, pw, ph, 36);
  g.clip();
  g.fillStyle = PAGE;
  g.fillRect(px, py, pw, ph);
  if (pic) {
    const k = Math.max(pw / pic.width, ph / pic.height);
    const dw = pic.width * k;
    const dh = pic.height * k;
    g.drawImage(pic, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
  }
  g.restore();

  const top = py + ph + 28; // where the lower half starts
  const bottom = H - 136; // above FEEN and the line at the foot
  const lx = 400; // where the lessons start
  // your character, whole, standing on the left
  const fx = 50;
  const fw = lx - 20 - fx;
  if (fig) {
    const k = Math.min(fw / fig.width, (bottom - top) / fig.height);
    const dw = fig.width * k;
    const dh = fig.height * k;
    g.drawImage(fig, fx + (fw - dw) / 2, bottom - dh, dw, dh);
  }
  // the lessons, by their titles: the biggest size at which all of them stand (26 px on the twelve levels of today)
  const lw = W - 60 - lx;
  const head = top + 40;
  let size = 26;
  let rows;
  for (; size >= 21; size--) {
    g.font = `600 ${size}px ${TITLE}`;
    rows = lessons.map((t) => lines(g, t, lw - 26, 2));
    const step = Math.round(size * 1.27);
    const gap = Math.round(size * 0.5);
    const need = rows.reduce((h, ls) => h + gap + ls.length * step, 22);
    if (head + need <= bottom) break;
  }
  size = Math.max(size, 21);
  const step = Math.round(size * 1.27);
  const gap = Math.round(size * 0.5);
  g.fillStyle = info.deep;
  g.font = `800 30px ${TITLE}`;
  g.fillText(list ?? 'Cosa ho imparato', lx, head);
  g.font = `600 ${size}px ${TITLE}`;
  let y = head + 22;
  for (const ls of rows) {
    if (y + gap + ls.length * step > bottom) break;
    y += gap;
    g.fillStyle = info.deep; // the light colour of some levels was hardly seen on their page (1.9 : 1 on the Tesoreria)
    g.beginPath();
    g.arc(lx + 7, y + step * 0.6, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = INK;
    for (const l of ls) {
      y += step;
      g.fillText(l, lx + 26, y);
    }
  }
}

/** The building from outside, as tall as the phone shows it, on the left; your character and the list on the right
 *  (the card of the launch; every card until 07/12/2026 evening). */
function buildingCard(g, { info, pic, fig, lessons, list, dots }) {
  // the building, as tall as the phone shows it: cut to the frame, keeping its lower part, where the sede stands
  const px = 60;
  const py = 290;
  const pw = 520;
  const ph = 900;
  g.save();
  rounded(g, px, py, pw, ph, 36);
  g.clip();
  g.fillStyle = info.light;
  g.fillRect(px, py, pw, ph);
  if (pic) {
    const k = Math.max(pw / pic.width, ph / pic.height);
    const dw = pic.width * k;
    const dh = pic.height * k;
    g.drawImage(pic, px + (pw - dw) / 2, py + (ph - dh) * 0.7, dw, dh);
  }
  g.restore();

  // your character, whole, standing on the right
  const fx = 610;
  const fw = 410;
  const fh = 320;
  if (fig) {
    const k = Math.min(fw / fig.width, fh / fig.height);
    const dw = fig.width * k;
    const dh = fig.height * k;
    g.drawImage(fig, fx + (fw - dw) / 2, py + fh - dh, dw, dh);
  }

  // what the level was about: its lessons, by their titles
  let y = py + fh + 60;
  g.fillStyle = info.deep;
  g.font = `800 30px ${TITLE}`;
  g.fillText(list ?? 'Cosa ho imparato', fx, y);
  y += 22;
  // twelve rows for the launch: a little closer, so they all stand
  const gap = dots ? 7 : 14;
  const step = dots ? 31 : 33;
  g.font = `600 ${dots ? 25 : 26}px ${TITLE}`;
  for (const [i, t] of lessons.entries()) {
    const ls = lines(g, t, fw - 26, 2);
    if (y + ls.length * step + gap > py + ph) break;
    y += gap;
    g.fillStyle = dots?.[i] ?? info.color;
    g.beginPath();
    g.arc(fx + 7, y + 20, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = INK;
    for (const l of ls) {
      y += step;
      g.fillText(l, fx + 26, y);
    }
  }
}

const toBlob = (c) => new Promise((ok) => c.toBlob(ok, 'image/png'));

/** The preview, over everything, with «Condividi» and «Chiudi». Resolves when it closes. */
/** `tall`: a picture for the stories (9:16, the contract, contratto.js, 20/12/2026), shown as tall as there is room for
 *  and only as wide as it is, without the bars of the 4:5 box. */
export function openShare(canvas, { name, title, alt = 'La card da condividere, con il tuo personaggio e FEEN. Niente nome né dati.', toast, sfx, tall = false }) {
  const url = canvas.toDataURL('image/png');
  const app = !!window.ReactNativeWebView;
  const file = typeof File === 'function' ? new File([], name, { type: 'image/png' }) : null;
  const canShare = app || !!(file && navigator.canShare?.({ files: [file] }));
  const veil = document.createElement('div');
  veil.className = 'share-veil';
  veil.innerHTML = `<div class="share-box" role="dialog" aria-modal="true" aria-labelledby="share-title">
      <h3 id="share-title" tabindex="-1">${title}</h3>
      <img class="share-pic${tall ? ' tall' : ''}" src="${url}" alt="${alt}" />
      <div class="share-acts"><button class="pill pill-light" data-act="close">Chiudi</button><button class="pill pill-dark" data-act="share">${canShare ? 'Condividi' : 'Salva l’immagine'}</button></div>
    </div>`;
  const from = document.activeElement;
  // only what is not inert already: what the diploma or the scene of the launch made inert stays so when this closes
  const under = [...document.body.children].filter((c) => c !== veil && !c.hidden && !c.inert);
  document.body.append(veil);
  for (const c of under) c.inert = true;
  veil.querySelector('h3').focus({ preventScroll: true });
  return new Promise((done) => {
    const close = () => {
      for (const c of under) c.inert = false;
      veil.remove();
      from?.focus?.({ preventScroll: true });
      openShare.close = null;
      done();
    };
    openShare.close = close;
    veil.addEventListener('click', async (e) => {
      if (e.target === veil) return close();
      const b = e.target.closest('button');
      if (!b) return;
      sfx?.tap();
      if (b.dataset.act === 'close') return close();
      if (app) {
        // the app writes it in a file and opens the phone's share sheet (sede-screen.tsx, share.ts)
        window.ReactNativeWebView.postMessage(JSON.stringify({ condividi: { data: url.split(',')[1], name, title } }));
        return;
      }
      const blob = await toBlob(canvas);
      const pic = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare?.({ files: [pic] })) {
        try {
          await navigator.share({ files: [pic], title });
          return close();
        } catch (err) {
          if (err?.name === 'AbortError') return; // the sheet closed without sharing: the preview stays
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast?.('Immagine salvata.');
    });
  });
}
/** Closes the preview if it is open (the back key, Esc): true when there was one. */
export function closeShare() {
  if (!openShare.close) return false;
  openShare.close();
  return true;
}
