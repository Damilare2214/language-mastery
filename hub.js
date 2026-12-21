(() => {
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const bar = document.getElementById('bar'), hero = document.getElementById('top'), langs = $$('.lang');
const links = Object.fromEntries($$('#bar a:not(.brand)').map(a => [a.hash.slice(1), a]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- scroll: finish each picture as it comes in, and keep the language bar in step ----------
let current = null, queued = false;
function update() {
  queued = false;
  const vh = innerHeight, y = scrollY;
  let now = null;
  for (const s of langs) {
    const r = s.getBoundingClientRect();
    if (r.top <= vh * .5) now = s;
    if (r.bottom > -vh && r.top < vh * 2) s.style.setProperty('--p', calm.matches ? 1 : Math.max(0, Math.min(1, (vh * .85 - r.top) / (vh * .8))).toFixed(3));
  }
  bar.classList.toggle('on', y > hero.offsetHeight * .6);
  if (now === current) return;
  current = now;
  for (const id in links) now && id === now.id ? links[id].setAttribute('aria-current', 'true') : links[id].removeAttribute('aria-current');
  bar.className = 'bar' + (bar.classList.contains('on') ? ' on' : '') + (now ? ' ' + now.id : '');
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(now || document.documentElement).getPropertyValue('--paper').trim();
  if (now) { const a = links[now.id]; bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
calm.addEventListener('change', queue);
update();

// ---------- sound ----------
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { voices = synth.getVoices(); };
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
const norm = v => v.lang.replace('_', '-').toLowerCase();

function say(text, section) {
  const want = section.dataset.voice.toLowerCase(), note = section.querySelector('.note');
  const voice = voices.find(v => norm(v) === want) || voices.find(v => norm(v).startsWith(want.slice(0, 2)));
  note.textContent = !synth || (voices.length && !voice) ? `This device has no ${section.dataset.name} voice, so the word can’t play here. You can add one in its text-to-speech settings.` : '';
  if (!synth || note.textContent) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = section.dataset.voice; u.rate = .8; if (voice) u.voice = voice;
  synth.speak(u);
}

// No device ships an Igbo voice, so the tones are hummed: one note per syllable, high or low.
let audio = null;
function hum(pattern) {
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  audio = audio || new Ctx(); audio.resume();
  [...pattern].forEach((t, i) => {
    const at = audio.currentTime + .03 + i * .36, o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = t === 'H' ? 220 : 165;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.35, at + .04); g.gain.setValueAtTime(.35, at + .24); g.gain.linearRampToValueAtTime(0, at + .33);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + .35);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.words button'); if (!b) return;
  b.dataset.hum ? hum(b.dataset.hum) : say(b.dataset.say, b.closest('.lang'));
  b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 900);
});

// ---------- carry on where you stopped: the courses share this address, so their saved progress can be read here ----------
const some = o => !!o && Object.keys(o).length > 0;
const STARTED = {
  mandarin: ['mm_progress', p => p.id > 1],
  korean: ['km_progress', some],
  japanese: ['nn_progress', p => some(p.lessons) || some(p.quizzes)],
  igbo: ['igbo_progress', p => p.completed?.length > 0 || some(p.quizzes)],
  portuguese: ['pt_mastery_v1', p => p.last != null],
  french: ['fr_mastery_v1', p => p.last != null],
  italian: ['it_mastery_v1', p => p.last != null],
  spanish: ['es_mastery_v1', p => p.last != null],
};
function resume() {
  for (const s of langs) {
    const [key, started] = STARTED[s.id];
    let p = null; try { p = JSON.parse(localStorage.getItem(key)); } catch { /* storage blocked: treat as a new visitor */ }
    if (!p || !started(p)) continue;
    const b = s.querySelector('.btn'); b.textContent = `Continue ${s.dataset.name}`; b.href = b.dataset.resume;
  }
}
resume();
addEventListener('pageshow', e => { if (e.persisted) resume(); });
})();
