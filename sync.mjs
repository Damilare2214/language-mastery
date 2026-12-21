// Copies the eight course sites from the folders next to this one, and adjusts them to live in subfolders of one site.
// Run after changing any course:  node sync.mjs
// Every edit must match exactly once, so a change in a course that breaks an edit stops the script instead of shipping a broken page.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), DESK = dirname(HERE);

const edit = (file, pairs) => {
  const p = join(HERE, file);
  let s = readFileSync(p, 'utf8');
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${file}: expected one match, found ${n}: ${a.slice(0, 80)}`);
    s = s.replace(a, () => b);
  }
  writeFileSync(p, s);
};
const copy = (from, to, skip = []) => {
  const src = join(DESK, from), dst = join(HERE, to);
  if (!existsSync(src)) throw new Error(`missing ${src}`);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true, filter: f => {
    const r = relative(src, f.replace(/^\\\\\?\\/, '')).replaceAll('\\', '/');   // Windows may hand over \\?\ paths
    return !/^(\.|graphify-out|_redirects|_headers|netlify\.toml|robots\.txt|404\.html|CHECKPOINT\.md)/i.test(r) && !skip.includes(r);
  } });
};
const up = id => `<a href="../#${id}">Languages</a>`;

for (const [id, name] of [['french', 'French'], ['italian', 'Italian'], ['portuguese', 'Portuguese'], ['spanish', 'Spanish']]) {
  copy(`${id}-mastery`, id);
  edit(`${id}/index.html`, [['<nav><a href="app.html">Lessons</a></nav>', `<nav>${up(id)} &nbsp; <a href="app.html">Lessons</a></nav>`]]);
  edit(`${id}/app.html`, [[`${name} Mastery</a><span><a href="#/">`, `${name} Mastery</a><span>${up(id)} &nbsp; <a href="#/">`]]);
  edit(`${id}/classroom.css`, [['.bar{display:flex;', '.bar{display:flex;flex-wrap:wrap;']]);
}

const intro = (id, href) => edit(`${id}/index.html`, [
  [`<a class="enter" href="${href}">Classroom</a>`, `<span class="ways"><a class="enter" href="../#${id}">Languages</a><a class="enter" href="${href}">Classroom</a></span>`],
  ['</style>', '.ways{display:flex;gap:20px}\n</style>'],
]);

// Mandarin: the service worker is left out. It is cache-first and clears every other cache on the address, which all eight courses share.
copy('mandarin-mastery', 'mandarin', ['sw.js', 'manifest.json', 'images/icon-512.png', 'images/emeka-igbo-man.jpg']);
intro('mandarin', 'app.html');
edit('mandarin/app.html', [
  ['<link rel="manifest" href="/manifest.json">\n'.replace('\n', ''), ''],
  ['<link rel="apple-touch-icon" href="/images/', '<link rel="apple-touch-icon" href="images/'],
  ['<link rel="icon" href="/images/', '<link rel="icon" href="images/'],
  ["location.hostname.includes('netlify') ?", "!/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname) ?"],
  ["if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));", ''],
  ['<a href="#daily">Daily email</a>', `${up('mandarin')}\n  <a href="#daily">Daily email</a>`],
]);
for (const f of ['terms', 'privacy']) {
  const p = join(HERE, `mandarin/${f}.html`);
  writeFileSync(p, readFileSync(p, 'utf8').replaceAll('href="/"', 'href="index.html"').replaceAll('href="/terms.html"', 'href="terms.html"').replaceAll('href="/privacy.html"', 'href="privacy.html"'));
}

copy('korean-mastery/public', 'korean');
intro('korean', 'app.html');
edit('korean/app.html', [['<ul class="nav-links">', '<a href="../#korean" style="margin-left:auto;margin-right:24px;padding:12px 0;font-size:.92rem;color:var(--muted,#5e554b);text-decoration:none">Languages</a>\n      <ul class="nav-links">']]);   // outside the list, which phones hide

// Japanese: lesson files ship with the page, so it no longer waits for (or needs permission from) the server.
copy('nihongo-naija/frontend', 'japanese');
intro('japanese', 'app.html#/learn');
mkdirSync(join(HERE, 'japanese/data'), { recursive: true });
for (const t of [1, 2]) cpSync(join(DESK, `nihongo-naija/backend/content/tier${t}.json`), join(HERE, `japanese/data/tier${t}.json`));
edit('japanese/app.html', [
  ['const API = "";', 'const API = "https://nihongo-naija-api.onrender.com";'],
  ['S.content[t] = await api("/api/content/" + t);', 'S.content[t] = await fetch(`data/tier${t}.json`).then(r => { if(!r.ok) throw new Error("Please check your connection and try again."); return r.json(); });'],
  ['<nav class="main" id="nav"></nav>', '<a class="langs" href="../#japanese">Languages</a><nav class="main" id="nav"></nav>'],
  ['<link rel="stylesheet" href="theme.css">', '<link rel="stylesheet" href="theme.css">\n<style>.langs{color:var(--mute);text-decoration:none;font-weight:500;padding:7px 8px;font-size:15px}.langs:hover{color:var(--ink)}</style>'],
]);

// Igbo: the course is saved with the page and answers are marked in the browser, so it never waits for the server or hits its request limit.
copy('igbo-mastery/frontend', 'igbo');
intro('igbo', 'app.html#/learn');
edit('igbo/app.html', [['<a href="#/learn">Lessons</a>', '<a href="../#igbo">Languages</a>\n      <a href="#/learn">Lessons</a>']]);
const course = execFileSync('python', [join(HERE, 'igbo_data.py'), join(DESK, 'igbo-mastery/backend.py')], { encoding: 'utf8' });
const { content } = JSON.parse(course);
writeFileSync(join(HERE, 'igbo/course.json'), course);
const app = readFileSync(join(HERE, 'igbo/app.js'), 'utf8').replaceAll('\r\n', '\n');
writeFileSync(join(HERE, 'igbo/app.js'), app);
const between = (a, b) => {
  const i = app.indexOf(a), j = app.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error(`igbo/app.js: could not find ${a}`);
  return app.slice(i, j);
};
edit('igbo/app.js', [
  [between('const API_BASE =', 'const PROGRESS_KEY'), ''],
  ['come from the API;', 'come from course.json;'],
  [between('async function api(', 'let toastTimer'), String.raw`// Answers from course.json in the same shape as the server's replies (igbo-mastery/backend.py).
let course = null;
async function api(path, { body } = {}) {
  if (!course) {
    const r = await fetch("course.json");
    if (!r.ok) return { ok: false, status: r.status, data: null };
    course = await r.json();
  }
  const ok = data => ({ ok: true, status: 200, data }), missing = { ok: false, status: 404, data: { error: "Not found." } };
  const [name, id] = path.replace("/api/", "").split("/");
  if (name === "content") return ok(course.content);
  if (name === "flashcards") return ok({ cards: course.flashcards });
  if (name === "dialogues") return ok({ dialogues: course.dialogues });
  if (name === "proverbs") return ok({ proverbs: course.proverbs });
  if (name === "writing-practice" && !body) return ok({ items: course.writing });
  if (name === "writing-practice") {
    const item = course.writing.find(w => w.id === body.id);
    if (!item) return missing;
    const clean = s => s.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
    const undot = s => s.replace(/ị/g, "i").replace(/ọ/g, "o").replace(/ụ/g, "u").replace(/ṅ/g, "n");
    const given = clean(body.answer), want = clean(item.answer), answer = item.answer;
    if (given === want) return ok({ correct: true, answer, dotted: true });
    if (undot(given) === undot(want)) return ok({ correct: true, answer, dotted: false, note: "Right word! Remember the dotted letter in your final spelling." });
    return ok({ correct: false, answer });
  }
  const quiz = course.quizzes.find(q => q.id === (body ? body.quiz_id : id));
  if (!quiz) return missing;
  if (!body) return ok(quiz);
  const review = quiz.questions.map((q, i) => ({ q: q.q, given: body.answers[i], answer: q.answer, correct: body.answers[i] === q.answer, explain: q.explain }));
  const score = review.filter(r => r.correct).length, total = review.length;
  return ok({ score, total, passed: passed({ score, total }), review });
}

`],
  [' When you check a quiz or a writing exercise, your answers are sent to our server to be marked and are not stored.', ' Quizzes and writing exercises are marked on your own device.'],
]);

const stray = readdirSync(HERE, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => /^[a-z]+\/(.*\/)?(\.|CHECKPOINT|sw\.js|netlify\.toml|_redirects|.*\.(py|db|md)$)/i.test(f));
if (stray.length) throw new Error('private or unwanted files were copied: ' + stray.slice(0, 5).join(', '));
console.log(`synced 8 courses; Igbo: ${content.lessons.length} lessons, ${content.quizzes.length} quizzes`);
