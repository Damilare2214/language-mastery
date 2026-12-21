// Shared classroom for the language sites. Reads window.COURSE (course.js).
// No accounts: progress, flashcard boxes and the certificate name stay in this browser's localStorage.
(() => {
const C = window.COURSE, KEY = C.store, view = document.getElementById('view');
const BOX_DAYS = [0, 1, 2, 4, 8];
const PASS = 5, QN = 6;

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const S = Object.assign({ seen: {}, quiz: {}, srs: {}, last: null, name: '' }, load());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: progress lasts this visit */ } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => Math.floor(Date.now() / 864e5);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- speech ----------
let voice = null, voicesKnown = false;
const pickVoice = () => {
  const vs = speechSynthesis.getVoices(); if (vs.length) voicesKnown = true;
  const want = C.voice.toLowerCase(), base = C.lang.toLowerCase();
  voice = vs.find(v => v.lang.replace('_', '-').toLowerCase() === want) || vs.find(v => v.lang.toLowerCase().startsWith(base)) || null;
  const n = document.getElementById('voice-note'); if (n) n.hidden = !voicesKnown || !!voice;
};
const canSpeak = 'speechSynthesis' in window;
if (canSpeak) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
function say(text, rate = 0.85) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = C.voice; if (voice) u.voice = voice; u.rate = rate;
  speechSynthesis.speak(u);
}
const voiceNote = () => `<p id="voice-note" class="note" ${!canSpeak || (voicesKnown && !voice) ? '' : 'hidden'}>This device has no ${esc(C.name)} voice installed, so the words won't play aloud. On a phone, add one under the system's text-to-speech settings; Chrome on a computer usually has one.</p>`;

// ---------- data helpers ----------
const lessons = C.lessons;
const passed = id => (S.quiz[id] || 0) >= PASS;
const nPassed = () => lessons.filter(l => passed(l.id)).length;
const allWords = () => lessons.filter(l => S.seen[l.id]).flatMap(l => l.words.map(w => ({ t: w[0], h: w[1], e: w[2] })));
const dueCards = () => { const d = today(); return allWords().filter(w => { const r = S.srs[w.t]; return !r || r.d <= d; }); };
const numeral = i => `<span class="num">${C.numerals ? C.numerals[i] : i + 1}</span>`;

function wordRow(w) {
  return `<li><button class="say" data-say="${esc(w[0])}"><span class="t">${esc(w[0])}</span>${w[1] ? `<span class="h">${esc(w[1])}</span>` : ''}</button><span class="e">${esc(w[2])}</span></li>`;
}

// ---------- views ----------
function home() {
  const done = nPassed(), last = S.last != null ? lessons.findIndex(l => l.id === S.last) : -1, due = dueCards().length;
  view.innerHTML = `
  <header class="top">
    <h1>${esc(C.title)}</h1>
    <p class="lede">${esc(C.lede)}</p>
    <p class="meta">${done} of ${lessons.length} lessons passed${due && allWords().length ? ` · ${due} flashcards due` : ''}</p>
    ${last >= 0 ? `<p><a class="btn" href="#/lesson/${last}">Back to lesson ${last + 1}: ${esc(lessons[last].title)}</a></p>` : `<p><a class="btn" href="#/lesson/0">Start lesson 1</a></p>`}
  </header>
  <ol class="lessons">
    ${lessons.map((l, i) => `<li class="${passed(l.id) ? 'done' : ''}"><a href="#/lesson/${i}">${numeral(i)}<span class="lt"><b>${esc(l.title)}</b><i>${esc(l.native)}</i></span><span class="st">${passed(l.id) ? 'passed' : S.seen[l.id] ? 'started' : ''}</span></a></li>`).join('')}
  </ol>
  <section class="more">
    <p><a href="#/cards">Flashcards</a>: the words from every lesson you have opened, spaced out so the hard ones come back sooner.</p>
    <p><a href="#/cert">Certificate</a>: ${done === lessons.length ? 'ready to download.' : `pass all ${lessons.length} lesson checks and you can download one with your name on it.`}</p>
  </section>`;
}

function lesson(i) {
  const l = lessons[i]; if (!l) return home();
  S.seen[l.id] = true; S.last = l.id; save();
  view.innerHTML = `
  <p class="crumb"><a href="#/">All lessons</a></p>
  <header class="lhead">${numeral(i)}<div><h1>${esc(l.title)}</h1><p class="native">${esc(l.native)}</p></div></header>
  ${voiceNote()}
  ${l.intro.map(p => `<p>${p}</p>`).join('')}
  <h2>Words</h2>
  <p class="hint">Tap a word to hear it. The grey line is a rough English spelling of the sound.</p>
  <ul class="words">${l.words.map(wordRow).join('')}</ul>
  ${l.phrases?.length ? `<h2>Sentences</h2><ul class="words phrases">${l.phrases.map(p => wordRow([p[0], '', p[1]])).join('')}</ul>` : ''}
  ${(l.notes || []).map(n => `<h2>${esc(n[0])}</h2>${n.slice(1).map(p => `<p>${p}</p>`).join('')}`).join('')}
  ${l.ng ? `<aside class="ng"><h3>If you speak Yoruba, Igbo, Hausa or Pidgin</h3><p>${l.ng}</p></aside>` : ''}
  <nav class="next">
    <a class="btn" href="#/quiz/${i}">${passed(l.id) ? 'Retake' : 'Take'} the lesson check</a>
    ${i + 1 < lessons.length ? `<a href="#/lesson/${i + 1}">Lesson ${i + 2}: ${esc(lessons[i + 1].title)}</a>` : `<a href="#/cert">Certificate</a>`}
  </nav>`;
}

function makeQuiz(l) {
  const pool = lessons.flatMap(x => x.words);
  const ws = shuffle(l.words).slice(0, QN);
  while (ws.length < QN) ws.push(l.words[ws.length % l.words.length]);
  const others = (w, k) => shuffle(pool.filter(x => x[k] !== w[k]).map(x => x[k]).filter((v, j, a) => a.indexOf(v) === j)).slice(0, 3);
  return ws.map((w, n) => {
    const kind = n === QN - 1 && canSpeak ? 'listen' : n % 2 ? 'toTarget' : 'toEnglish';
    const ans = kind === 'toTarget' ? w[0] : kind === 'listen' ? w[2] : w[2];
    const opts = shuffle([ans, ...others(w, kind === 'toTarget' ? 0 : 2)]);
    const q = kind === 'toTarget' ? `How do you say “${esc(w[2])}”?` : kind === 'listen' ? 'Listen. What does it mean?' : `What does <b lang="${C.lang}">${esc(w[0])}</b> mean?`;
    return { kind, w, ans, opts, q };
  });
}

function quiz(i) {
  const l = lessons[i]; if (!l) return home();
  const Q = makeQuiz(l); let k = 0, right = 0;
  const step = () => {
    if (k >= Q.length) {
      const prev = S.quiz[l.id] || 0; S.quiz[l.id] = Math.max(prev, right); save();
      const ok = right >= PASS;
      view.innerHTML = `
      <p class="crumb"><a href="#/">All lessons</a> · <a href="#/lesson/${i}">${esc(l.title)}</a></p>
      <h1>${right} out of ${Q.length}</h1>
      <p>${ok ? (nPassed() === lessons.length ? 'That was the last check. Your certificate is ready.' : 'Passed. The words from this lesson are now in your flashcards.') : `You need ${PASS} to pass. Read the lesson once more and try again; the questions change each time.`}</p>
      <nav class="next">
        ${ok ? (nPassed() === lessons.length ? `<a class="btn" href="#/cert">Get your certificate</a>` : i + 1 < lessons.length ? `<a class="btn" href="#/lesson/${i + 1}">Lesson ${i + 2}: ${esc(lessons[i + 1].title)}</a>` : `<a class="btn" href="#/">All lessons</a>`) : `<a class="btn" href="#/lesson/${i}">Back to the lesson</a>`}
        <a href="#/quiz/${i}" data-again>Try again</a>
      </nav>`;
      view.querySelector('[data-again]').onclick = e => { e.preventDefault(); quiz(i); };
      return;
    }
    const q = Q[k];
    view.innerHTML = `
    <p class="crumb"><a href="#/lesson/${i}">${esc(l.title)}</a> · question ${k + 1} of ${Q.length}</p>
    <h1 class="q">${q.q}</h1>
    ${q.kind === 'listen' ? `<p><button class="btn ghost" data-say="${esc(q.w[0])}">Play it again</button></p>` : ''}
    <ul class="opts">${q.opts.map(o => `<li><button data-o="${esc(o)}" ${q.kind === 'toTarget' ? `lang="${C.lang}"` : ''}>${esc(o)}</button></li>`).join('')}</ul>
    <p class="fb" aria-live="polite"></p>`;
    if (q.kind === 'listen') setTimeout(() => say(q.w[0]), 250);
    view.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const ok = b.dataset.o === q.ans; if (ok) right++;
      view.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === q.ans) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      say(q.w[0]);
      view.querySelector('.fb').innerHTML = `${ok ? 'Right.' : 'Not quite.'} <b lang="${C.lang}">${esc(q.w[0])}</b> means “${esc(q.w[2])}”. <button class="link" data-next>Next</button>`;
      view.querySelector('[data-next]').onclick = () => { k++; step(); };
      view.querySelector('[data-next]').focus();
    });
  };
  step();
}

function cards() {
  const words = allWords();
  if (!words.length) {
    view.innerHTML = `<p class="crumb"><a href="#/">All lessons</a></p><h1>Flashcards</h1><p>Open a lesson first. Its words land here, and the ones you miss come back sooner than the ones you know.</p><p><a class="btn" href="#/lesson/0">Lesson 1</a></p>`;
    return;
  }
  let q = shuffle(dueCards()).slice(0, 20), n = 0;
  const show = () => {
    if (!q.length) {
      const next = words.map(w => S.srs[w.t]?.d).filter(d => d > today()).sort((a, b) => a - b)[0];
      view.innerHTML = `<p class="crumb"><a href="#/">All lessons</a></p><h1>Nothing due</h1><p>${n ? `You went through ${n} cards. ` : ''}${next ? `The next cards come back ${next - today() === 1 ? 'tomorrow' : `in ${next - today()} days`}.` : ''}</p><p><a class="btn" href="#/">All lessons</a></p>`;
      return;
    }
    const w = q[0];
    view.innerHTML = `
    <p class="crumb"><a href="#/">All lessons</a> · ${q.length} left</p>
    <div class="card"><button class="front" data-say="${esc(w.t)}" lang="${C.lang}">${esc(w.t)}</button>
    <div class="back" hidden><p class="h">${esc(w.h || '')}</p><p class="e">${esc(w.e)}</p></div></div>
    <nav class="next cardnav"><button class="btn" data-show>Show the meaning</button></nav>`;
    say(w.t);
    view.querySelector('[data-show]').onclick = () => {
      view.querySelector('.back').hidden = false;
      view.querySelector('.cardnav').innerHTML = `<button class="btn ghost" data-r="0">I didn't know it</button><button class="btn" data-r="1">I knew it</button>`;
      view.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
        const r = S.srs[w.t] || { b: 0, d: 0 };
        if (b.dataset.r === '1') { r.b = Math.min(BOX_DAYS.length - 1, r.b + 1); r.d = today() + BOX_DAYS[r.b]; q.shift(); }
        else { r.b = 0; r.d = today(); q.shift(); q.splice(Math.min(2, q.length), 0, w); }
        S.srs[w.t] = r; save(); n++; show();
      });
    };
  };
  show();
}

function cert() {
  const done = nPassed(), all = done === lessons.length;
  view.innerHTML = `
  <p class="crumb"><a href="#/">All lessons</a></p>
  <h1>Certificate</h1>
  ${all ? `
    <p>You passed every lesson check. Type your name the way you want it printed. The certificate is drawn on your own device and saved as a picture.</p>
    <p><label>Your name <input id="cn" maxlength="60" value="${esc(S.name)}" autocomplete="name"></label></p>
    <p><button class="btn" id="mk">Make the certificate</button></p>
    <canvas id="cv" width="1600" height="1130" hidden></canvas>
    <p id="dl"></p>
    <p class="note">It records that you finished these beginner lessons on this site. It is not an exam result or an official qualification.</p>`
  : `<p>${done} of ${lessons.length} lesson checks passed. Pass the rest and you can print your name on a certificate here.</p>
     <ol class="lessons small">${lessons.map((l, i) => `<li class="${passed(l.id) ? 'done' : ''}"><a href="#/${passed(l.id) ? 'lesson' : 'quiz'}/${i}">${numeral(i)}<span class="lt"><b>${esc(l.title)}</b></span><span class="st">${passed(l.id) ? 'passed' : 'take the check'}</span></a></li>`).join('')}</ol>`}`;
  if (!all) return;
  view.querySelector('#mk').onclick = async () => {
    const name = view.querySelector('#cn').value.trim(); if (!name) { view.querySelector('#cn').focus(); return; }
    S.name = name; save();
    const cv = view.querySelector('#cv'); await drawCert(cv, name); cv.hidden = false;
    view.querySelector('#dl').innerHTML = `<a class="btn" download="${esc(C.lang)}-certificate.png" href="${cv.toDataURL('image/png')}">Download the picture</a>`;
  };
}

async function drawCert(cv, name) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, cs = getComputedStyle(document.documentElement);
  const v = k => cs.getPropertyValue(k).trim();
  const disp = v('--display') || 'serif', body = v('--body') || 'serif';
  try { await document.fonts.load(`600 80px ${disp}`); await document.fonts.load(`400 30px ${body}`); } catch { }
  x.fillStyle = v('--paper') || '#f4efe4'; x.fillRect(0, 0, W, H);
  x.strokeStyle = v('--accent') || '#333'; x.lineWidth = 3; x.strokeRect(60, 60, W - 120, H - 120);
  x.lineWidth = 1; x.strokeRect(76, 76, W - 152, H - 152);
  if (C.certArt) C.certArt(x, W, H);
  x.textAlign = 'center'; x.fillStyle = v('--ink') || '#222';
  x.font = `400 30px ${body}`; x.fillText(C.certLine || `${C.name} for beginners`, W / 2, 250);
  x.font = `600 96px ${disp}`; x.fillText(name, W / 2, 470, W - 260);
  x.font = `400 32px ${body}`;
  x.fillText(`finished all ${lessons.length} lessons of ${C.title}`, W / 2, 580);
  x.fillText(`and passed each lesson check.`, W / 2, 630);
  x.font = `italic 400 30px ${body}`; x.fillStyle = v('--accent') || '#333';
  x.fillText(C.certNative || '', W / 2, 740);
  x.fillStyle = v('--muted') || '#666'; x.font = `400 24px ${body}`;
  x.fillText(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '  ·  ' + location.host + location.pathname.replace(/app\.html$/, ''), W / 2, H - 150);
}

// ---------- router ----------
function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (canSpeak) speechSynthesis.cancel();
  if (h[0] === 'lesson') lesson(+h[1]);
  else if (h[0] === 'quiz') quiz(+h[1]);
  else if (h[0] === 'cards') cards();
  else if (h[0] === 'cert') cert();
  else home();
  window.scrollTo(0, 0);
  view.querySelector('h1')?.setAttribute('tabindex', '-1');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); });
addEventListener('hashchange', route);
route();
})();
