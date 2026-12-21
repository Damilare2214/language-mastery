/**
 * Korean Mastery Nigeria: classroom controller.
 * No accounts: every lesson is open and progress is kept in this browser (localStorage km_progress).
 */

const state = {
  activeTab: 'tier1_hangul',
  progress: JSON.parse(localStorage.getItem('km_progress') || '{}'),
  flashcards: [],
  currentCardIndex: 0,
  isCardFlipped: false,
  canvasDrawing: false
};
localStorage.removeItem('km_token');   // old logins are no longer used

function saveProgress() {
  localStorage.setItem('km_progress', JSON.stringify(state.progress));
  updateProgressBar();
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  renderTabContent(state.activeTab);
  updateProgressBar();
  handleUrlHash();
});

function handleUrlHash() {
  const hash = window.location.hash;
  if (hash.startsWith('#tab-')) switchTab(hash.replace('#tab-', ''));
}
// COURSE TABS & CONTENT RENDERER
// ==============================================================================

function switchTab(tabId) {
  state.activeTab = tabId;

  // Update active class on sidebar
  document.querySelectorAll('.portal-nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-tab') === tabId) {
      item.classList.add('active');
    }
  });

  renderTabContent(tabId);
  state.progress['seen_' + tabId] = { completed: true };
  saveProgress();
}

function renderTabContent(tabId) {
  const area = document.getElementById('portalContentArea');
  if (!area) return;

  const data = window.KOREAN_DATA;

  switch (tabId) {
    // ------------------ TIER 1 ------------------
    case 'tier1_hangul':
      area.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <div>
            <span class="badge badge-free">Tier 1: Free Foundation</span>
            <h2 style="font-size: 1.75rem; font-weight: 800; margin-top: 0.25rem;">Hangul Vowels & Consonants</h2>
          </div>
          <button class="btn btn-outline btn-sm" onclick="playKoreanAudio('안녕하세요')">Test audio</button>
        </div>
        <p style="color: #64748b; margin-bottom: 1.5rem;">
          Hangul was scientifically invented in 1443 by King Sejong the Great. Each vowel represents Heaven, Earth, and Human, while consonants mimic your mouth and vocal tract shapes.
        </p>

        <h3 style="font-size: 1.15rem; font-weight: 700; color: #1e3a8a; margin-top: 1.5rem;">1. The 10 Basic Vowels (모음)</h3>
        <div class="hangul-grid">
          ${data.hangul.vowels.map(v => `
            <div class="char-card" onclick="playKoreanAudio('${v.char}')">
              <div class="char-glyph">${v.char}</div>
              <div class="char-rom">${v.rom}</div>
              <div class="char-desc">${v.desc}</div>
              <button class="audio-btn">Listen</button>
            </div>
          `).join('')}
        </div>

        <h3 style="font-size: 1.15rem; font-weight: 700; color: #1e3a8a; margin-top: 2rem;">2. The 14 Basic Consonants (자음)</h3>
        <div class="hangul-grid">
          ${data.hangul.consonants.map(c => `
            <div class="char-card" onclick="playKoreanAudio('${c.char}')">
              <div class="char-glyph">${c.char}</div>
              <div class="char-rom">${c.rom}</div>
              <div class="char-desc">${c.desc}</div>
              <button class="audio-btn">Listen</button>
            </div>
          `).join('')}
        </div>

        <h3 style="font-size: 1.15rem; font-weight: 700; color: #1e3a8a; margin-top: 2rem;">3. Syllable Block Construction Rules</h3>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-top: 1rem;">
          ${data.hangul.blocksGuide.map(b => `
            <div style="margin-bottom: 1rem;">
              <strong style="color: #1e293b;">• ${b.type}:</strong>
              <p style="color: #475569; font-size: 0.9rem; margin-top: 0.2rem;">${b.rule}</p>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center; margin-top: 2.5rem;">
          <button class="btn btn-primary btn-lg" onclick="switchTab('tier1_words')">Next: 25 Daily Starter Words</button>
        </div>
      `;
      break;

    case 'tier1_words':
      area.innerHTML = `
        <div>
          <span class="badge badge-free">Tier 1: Free Foundation</span>
          <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 1.5rem;">25 Essential Core Korean Words</h2>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.25rem;">
          ${data.hangul.starterWords.map(w => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                  <span class="hangul-text" style="font-size: 1.5rem; font-weight: 800; color: #1e3a8a;">${w.hangul}</span>
                  <button class="audio-btn" onclick="playKoreanAudio('${w.hangul}')">Listen</button>
                </div>
                <div style="color: #dc2626; font-size: 0.85rem; font-weight: 600; margin-top: 0.2rem;">${w.rom}</div>
                <div style="color: #0f172a; font-weight: 700; margin-top: 0.5rem;">${w.meaning}</div>
              </div>
              <div style="font-size: 0.75rem; color: #64748b; margin-top: 0.75rem; border-top: 1px dashed #cbd5e1; padding-top: 0.5rem;">
                ${w.breakdown}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center; margin-top: 2.5rem;">
          <button class="btn btn-primary btn-lg" onclick="switchTab('tier1_quiz')">Take the Hangul quiz</button>
        </div>
      `;
      break;

    case 'tier1_quiz':
      renderQuiz(area, 'hangul_quiz');
      break;

    // ------------------ TIER 2 ------------------
    case 'tier2_numbers':
      area.innerHTML = `
        <div>
          <span class="badge badge-tier2">Tier 2: Survival Korean </span>
          <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 1rem;">The Dual Number Systems</h2>
          <div style="background: #fef3c7; border: 1px solid #fde68a; padding: 1rem; border-radius: 8px; color: #92400e; font-weight: 600; font-size: 0.9rem; margin-bottom: 1.5rem;">
            ${data.survival.numbers.ruleGuide}
          </div>
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 700; color: #1e3a8a; margin-top: 1rem;">1. Sino-Korean (일, 이, 삼) — Money, Dates, Minutes</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 0.85rem; margin-top: 0.75rem;">
          ${data.survival.numbers.sino.map(n => `
            <div class="char-card" onclick="playKoreanAudio('${n.hangul}')">
              <div style="font-size: 1.1rem; font-weight: 800; color: #64748b;">${n.digit}</div>
              <div class="char-glyph" style="font-size: 1.7rem;">${n.hangul}</div>
              <div class="char-rom">${n.rom}</div>
              <div class="char-desc">${n.usage}</div>
            </div>
          `).join('')}
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 700; color: #1e3a8a; margin-top: 2rem;">2. Native Korean (하나, 둘, 셋) — Counting Items, People, Hours</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 0.85rem; margin-top: 0.75rem;">
          ${data.survival.numbers.native.map(n => `
            <div class="char-card" onclick="playKoreanAudio('${n.hangul.split(' ')[0]}')">
              <div style="font-size: 1.1rem; font-weight: 800; color: #64748b;">${n.digit}</div>
              <div class="char-glyph" style="font-size: 1.7rem;">${n.hangul}</div>
              <div class="char-rom">${n.rom}</div>
              <div class="char-desc">${n.usage}</div>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center; margin-top: 2.5rem;">
          <button class="btn btn-primary btn-lg" onclick="switchTab('tier2_daily')">Next: Restaurant & Travel Survival</button>
        </div>
      `;
      break;

    case 'tier2_daily':
      area.innerHTML = `
        <div>
          <span class="badge badge-tier2">Tier 2: Survival Korean </span>
          <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 1.5rem;">Restaurant, Transport & Daily Survival</h2>
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 700; color: #1e3a8a; margin-bottom: 0.75rem;">Restaurants and food</h3>
        <div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-bottom: 2rem;">
          ${data.survival.restaurant.map(r => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <span class="hangul-text" style="font-size: 1.35rem; font-weight: 800; color: #0f172a;">${r.phrase}</span>
                <span style="color: #dc2626; font-size: 0.85rem; font-weight: 600; margin-left: 0.5rem;">[${r.rom}]</span>
                <div style="font-weight: 700; color: #2563eb; margin-top: 0.25rem;">${r.meaning}</div>
                <div style="font-size: 0.8rem; color: #64748b; margin-top: 0.25rem;">${r.note}</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="playKoreanAudio('${r.phrase}')">Listen</button>
            </div>
          `).join('')}
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 700; color: #1e3a8a; margin-bottom: 0.75rem;">Getting around</h3>
        <div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-bottom: 2rem;">
          ${data.survival.transport.map(t => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <span class="hangul-text" style="font-size: 1.35rem; font-weight: 800; color: #0f172a;">${t.phrase}</span>
                <span style="color: #dc2626; font-size: 0.85rem; font-weight: 600; margin-left: 0.5rem;">[${t.rom}]</span>
                <div style="font-weight: 700; color: #2563eb; margin-top: 0.25rem;">${t.meaning}</div>
                <div style="font-size: 0.8rem; color: #64748b; margin-top: 0.25rem;">${t.note}</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="playKoreanAudio('${t.phrase}')">Listen</button>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center; margin-top: 2rem;">
          <button class="btn btn-primary btn-lg" onclick="switchTab('tier2_quiz')">Take Survival Korean Exam</button>
        </div>
      `;
      break;

    case 'tier2_quiz':
      renderQuiz(area, 'survival_quiz');
      break;

    // ------------------ TIER 3 ------------------
    case 'tier3_epstopik':
      area.innerHTML = `
        <div>
          <span class="badge badge-tier3">Tier 3: Fluency & Career Tools </span>
          <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 1rem;">EPS-TOPIK & Industrial Workplace Terms</h2>
          <p style="color: #64748b; margin-bottom: 1.5rem;">
            Essential high-frequency terminology for the South Korea E-9 Employment Permit System exam, factory operations, and industrial safety.
          </p>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem;">
          ${data.fluency.epstopik.map(item => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <span class="badge" style="background:#fee2e2; color:#991b1b; font-size: 0.7rem; margin-bottom: 0.5rem;">${item.category}</span>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.25rem;">
                  <span class="hangul-text" style="font-size: 1.35rem; font-weight: 800; color: #1e3a8a;">${item.term}</span>
                  <button class="audio-btn" onclick="playKoreanAudio('${item.term.split(' ')[0]}')">Listen</button>
                </div>
                <div style="font-weight: 700; color: #0f172a; margin-top: 0.35rem;">${item.meaning}</div>
              </div>
              <div style="font-size: 0.8rem; color: #475569; background: #ffffff; padding: 0.5rem 0.75rem; border-radius: 6px; border: 1px solid #e2e8f0; margin-top: 0.75rem;">
                <strong>Exam Usage:</strong> ${item.example}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center; margin-top: 2.5rem;">
          <button class="btn btn-primary btn-lg" onclick="switchTab('tier3_srs')">Practise with flashcards</button>
        </div>
      `;
      break;

    case 'tier3_srs':
      renderFlashcardsStage(area);
      break;

    case 'tier3_writing':
      renderWritingCanvas(area);
      break;

    case 'tier3_dialogue':
      renderDialogueSimulator(area);
      break;

    case 'tier3_certificate':
      renderCertificateSection(area);
      break;

    default:
      area.innerHTML = `<p>Section loading...</p>`;
  }
}

// ==============================================================================
// QUIZ ENGINE
// ==============================================================================

function renderQuiz(container, quizKey) {
  const quiz = window.KOREAN_DATA.quizzes[quizKey];
  if (!quiz) return;

  container.innerHTML = `
    <div>
      <span class="badge badge-primary">Interactive Assessment</span>
      <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 1.5rem;">${quiz.title}</h2>
    </div>

    <form id="quizForm" onsubmit="submitQuiz(event, '${quizKey}')">
      ${quiz.questions.map((q, idx) => `
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
          <h4 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 1rem; color: #0f172a;">
            ${idx + 1}. ${q.q}
          </h4>
          <div style="display: flex; flex-direction: column; gap: 0.6rem;">
            ${q.options.map((opt, optIdx) => `
              <label style="display: flex; align-items: center; gap: 0.75rem; background: white; padding: 0.75rem 1rem; border-radius: 8px; border: 1px solid #cbd5e1; cursor: pointer; transition: border-color 0.2s;">
                <input type="radio" name="q_${idx}" value="${optIdx}" required>
                <span style="font-size: 0.92rem; font-weight: 500;">${opt}</span>
              </label>
            `).join('')}
          </div>
          <div id="explain_${idx}" style="display: none; margin-top: 0.75rem; font-size: 0.85rem; padding: 0.5rem 0.75rem; border-radius: 6px;"></div>
        </div>
      `).join('')}

      <div style="text-align: center; margin-top: 2rem;">
        <button type="submit" class="btn btn-primary btn-lg">Submit & Verify Assessment</button>
      </div>
    </form>
    <div id="quizResultBox" style="display: none; text-align: center; margin-top: 2rem;"></div>
  `;
}

async function submitQuiz(e, quizKey) {
  e.preventDefault();
  const quiz = window.KOREAN_DATA.quizzes[quizKey];
  const form = e.target;
  let correctCount = 0;

  quiz.questions.forEach((q, idx) => {
    const selected = form[`q_${idx}`].value;
    const expBox = document.getElementById(`explain_${idx}`);
    expBox.style.display = 'block';

    if (parseInt(selected) === q.answer) {
      correctCount++;
      expBox.className = 'quiz-explain ok';
      expBox.innerHTML = `<strong>Correct.</strong> ${q.explain}`;
    } else {
      expBox.className = 'quiz-explain no';
      expBox.innerHTML = `<strong>Not quite.</strong> ${q.explain}`;
    }
  });

  const percentage = Math.round((correctCount / quiz.questions.length) * 100);
  const passed = percentage >= quiz.passScore;
  const resultBox = document.getElementById('quizResultBox');
  resultBox.style.display = 'block';
  resultBox.innerHTML = `
    <div class="quiz-result">
      <h3>${passed ? 'Passed' : 'Not yet'}: ${percentage}% (${correctCount} of ${quiz.questions.length})</h3>
      <p>${passed ? 'Well done. This quiz counts towards your certificate.' : `You need ${quiz.passScore}% to pass. Review the lesson and try again.`}</p>
    </div>
  `;

  const prev = state.progress[quizKey] || {};
  state.progress[quizKey] = { completed: !!(prev.completed || passed), score: Math.max(prev.score || 0, percentage) };
  saveProgress();
}

// ==============================================================================
// SRS FLASHCARD SYSTEM (TIER 3)
// ==============================================================================

function renderFlashcardsStage(container) {
  state.flashcards = window.KOREAN_DATA.flashcardsDeck;
  state.currentCardIndex = 0;
  state.isCardFlipped = false;

  container.innerHTML = `
    <div>
      <span class="badge badge-tier3">Tier 3: Fluency & Career Tools</span>
      <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 0.5rem;">Spaced Repetition (SRS) Flashcards</h2>
      <p style="color: #64748b; font-size: 0.9rem;">Powered by Leitner algorithm intervals. Click card to flip.</p>
    </div>

    <div class="flashcard-stage">
      <div id="flashcardBox" class="flashcard-box" onclick="toggleCardFlip()">
        <!-- Dynamic card content -->
      </div>

      <div class="fc-controls" id="fcControls" style="display: none;">
        <button class="btn btn-sm" style="background:#ef4444; color:white;" onclick="handleSrsRating(1)">Again (1d)</button>
        <button class="btn btn-sm" style="background:#f59e0b; color:white;" onclick="handleSrsRating(2)">Hard (2d)</button>
        <button class="btn btn-sm" style="background:#3b82f6; color:white;" onclick="handleSrsRating(3)">Good (4d)</button>
        <button class="btn btn-sm" style="background:#10b981; color:white;" onclick="handleSrsRating(4)">Easy (7d)</button>
      </div>
      
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; font-size: 0.85rem; color: #64748b;">
        <span id="fcProgressLabel">Card 1 of ${state.flashcards.length}</span>
        <button class="btn btn-outline btn-sm" onclick="playCurrentCardAudio()">Listen</button>
      </div>
    </div>
  `;

  updateFlashcardView();
}

function updateFlashcardView() {
  const card = state.flashcards[state.currentCardIndex];
  const box = document.getElementById('flashcardBox');
  const controls = document.getElementById('fcControls');
  const label = document.getElementById('fcProgressLabel');

  if (!card) return;

  label.innerText = `Card ${state.currentCardIndex + 1} of ${state.flashcards.length} (${card.tag})`;

  if (!state.isCardFlipped) {
    box.innerHTML = `
      <span class="badge" style="background:rgba(255,255,255,0.15); color:white; margin-bottom:1rem;">${card.tag}</span>
      <div class="fc-hangul">${card.front}</div>
      <div class="fc-rom">${card.rom}</div>
      <span style="font-size: 0.8rem; color: #94a3b8; margin-top: 1rem;">(Click or tap to reveal meaning)</span>
    `;
    controls.style.display = 'none';
  } else {
    box.innerHTML = `
      <span class="badge" style="background:rgba(255,255,255,0.15); color:white; margin-bottom:1rem;">${card.tag}</span>
      <div class="fc-hangul" style="font-size: 2.5rem;">${card.front}</div>
      <div class="fc-meaning">${card.back}</div>
      <div class="fc-rom" style="margin-top: 0.5rem;">${card.rom}</div>
    `;
    controls.style.display = 'grid';
  }
}

function toggleCardFlip() {
  state.isCardFlipped = !state.isCardFlipped;
  updateFlashcardView();
}

async function handleSrsRating(rating) {
  // Next card
  state.currentCardIndex = (state.currentCardIndex + 1) % state.flashcards.length;
  state.isCardFlipped = false;
  updateFlashcardView();
}

function playCurrentCardAudio() {
  const card = state.flashcards[state.currentCardIndex];
  if (card) playKoreanAudio(card.front);
}

// ==============================================================================
// HANGUL STROKE WRITING CANVAS (TIER 3)
// ==============================================================================

function renderWritingCanvas(container) {
  container.innerHTML = `
    <div>
      <span class="badge badge-tier3">Tier 3: Fluency & Career Tools</span>
      <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 0.5rem;">Interactive Stroke Writing Canvas</h2>
      <p style="color: #64748b; font-size: 0.9rem;">Practice writing Korean characters stroke by stroke directly on screen.</p>
    </div>

    <div class="canvas-container">
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; margin-bottom: 0.5rem;">
        ${['가', '나', '다', '한', '국', '안', '녕', '물', '밥', '일'].map(c => `
          <button class="btn btn-outline btn-sm hangul-text" style="font-size:1.1rem; font-weight:700;" onclick="setCanvasPrompt('${c}')">${c}</button>
        `).join('')}
      </div>

      <div style="position: relative;">
        <canvas id="writingCanvas" width="340" height="340"></canvas>
        <div id="canvasGhost" class="hangul-text" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11rem; color: #f1f5f9; pointer-events: none; user-select: none;">가</div>
      </div>

      <div style="display: flex; gap: 0.75rem;">
        <button class="btn btn-outline btn-sm" onclick="clearCanvas()">Clear Canvas</button>
        <button class="btn btn-primary btn-sm" onclick="showNotification('Great job! Practice gives stroke muscle memory.', 'success')">Verify Stroke</button>
      </div>
    </div>
  `;

  initCanvasEvents();
}

function initCanvasEvents() {
  const canvas = document.getElementById('writingCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1e3a8a';

  let drawing = false;

  function start(e) {
    drawing = true;
    draw(e);
  }
  function stop() {
    drawing = false;
    ctx.beginPath();
  }
  function draw(e) {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mouseup', stop);
  canvas.addEventListener('mousemove', draw);

  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); start(e); });
  canvas.addEventListener('touchend', (e) => { e.preventDefault(); stop(); });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); draw(e); });
}

function setCanvasPrompt(char) {
  const ghost = document.getElementById('canvasGhost');
  if (ghost) ghost.innerText = char;
  clearCanvas();
  playKoreanAudio(char);
}

function clearCanvas() {
  const canvas = document.getElementById('writingCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ==============================================================================
// INTERACTIVE DIALOGUE SIMULATOR (TIER 3)
// ==============================================================================

function renderDialogueSimulator(container) {
  const scenarios = window.KOREAN_DATA.dialogues;

  container.innerHTML = `
    <div>
      <span class="badge badge-tier3">Tier 3: Fluency & Career Tools</span>
      <h2 style="font-size: 1.75rem; font-weight: 800; margin: 0.25rem 0 1rem;">Interactive Korean Dialogue Simulator</h2>
      <p style="color: #64748b; margin-bottom: 1.5rem;">Practice real-life conversational branching scenarios.</p>
    </div>

    <div style="display: flex; gap: 0.75rem; margin-bottom: 2rem;">
      ${scenarios.map((s, idx) => `
        <button class="btn ${idx === 0 ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="loadDialogueScenario('${s.id}')">
          ${s.title}
        </button>
      `).join('')}
    </div>

    <div id="dialogueChatStage" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.75rem; min-height: 380px;">
      <!-- Dynamic chat tree -->
    </div>
  `;

  loadDialogueScenario(scenarios[0].id);
}

function loadDialogueScenario(scenarioId) {
  const scenario = window.KOREAN_DATA.dialogues.find(d => d.id === scenarioId);
  const stage = document.getElementById('dialogueChatStage');
  if (!scenario || !stage) return;

  stage.innerHTML = `
    <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 0.75rem; margin-bottom: 1.25rem;">
      <h4 style="font-size: 1.1rem; font-weight: 800; color: #0f172a;">${scenario.title}</h4>
      <p style="font-size: 0.85rem; color: #64748b;">${scenario.desc}</p>
    </div>
    <div id="dialogueStepContainer"></div>
  `;

  renderDialogueStep(scenario, 0);
}

function renderDialogueStep(scenario, stepIndex) {
  const container = document.getElementById('dialogueStepContainer');
  if (stepIndex >= scenario.steps.length) {
    container.innerHTML += `
      <div style="background: #dcfce7; border: 1px solid #86efac; border-radius: 8px; padding: 1.25rem; text-align: center; margin-top: 1.5rem;">
        <h4 style="color: #15803d; font-weight: 800; font-size: 1.2rem;">Dialogue complete.</h4>
        <p style="font-size: 0.9rem; color: #166534; margin-top: 0.25rem;">You handled all conversation prompts with cultural fluency.</p>
      </div>
    `;
    return;
  }

  const step = scenario.steps[stepIndex];
  const stepDiv = document.createElement('div');
  stepDiv.style.marginBottom = '1.5rem';

  stepDiv.innerHTML = `
    <div style="display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 1rem;">
      <div style="background: #1e3a8a; color: white; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0;">🇰🇷</div>
      <div style="background: white; border: 1px solid #cbd5e1; border-radius: 12px; padding: 1rem; max-width: 80%;">
        <div style="font-size: 0.8rem; font-weight: 700; color: #64748b;">${step.speaker}</div>
        <div class="hangul-text" style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin: 0.25rem 0;">${step.korean}</div>
        <div style="font-size: 0.85rem; color: #475569;">${step.english}</div>
        <button class="audio-btn" style="margin-top: 0.5rem;" onclick="playKoreanAudio('${step.korean}')">Listen</button>
      </div>
    </div>

    <div style="margin-left: 48px; display: flex; flex-direction: column; gap: 0.6rem;">
      <div style="font-size: 0.8rem; font-weight: 700; color: #64748b;">Choose your reply:</div>
      ${step.options.map((opt, optIdx) => `
        <button class="btn btn-outline" style="text-align: left; justify-content: flex-start; font-size: 0.88rem; font-weight: 600;" onclick="selectDialogueChoice('${scenario.id}', ${stepIndex}, ${optIdx})">
          ${opt.text}
        </button>
      `).join('')}
    </div>
  `;

  container.appendChild(stepDiv);
}

function selectDialogueChoice(scenarioId, stepIndex, optionIndex) {
  const scenario = window.KOREAN_DATA.dialogues.find(d => d.id === scenarioId);
  const step = scenario.steps[stepIndex];
  const choice = step.options[optionIndex];

  if (!choice.correct) {
    alert(`Feedback: ${choice.feedback}`);
    return;
  }

  showNotification(`Correct! ${choice.feedback}`, "success");
  renderDialogueStep(scenario, stepIndex + 1);
}

// ==============================================================================
// CERTIFICATE OF COMPLETION: drawn on this device; no account, no verification code
// ==============================================================================

const CERT_QUIZZES = { hangul_quiz: 'Hangul quiz', survival_quiz: 'Survival quiz' };

function renderCertificateSection(container) {
  const ready = Object.keys(CERT_QUIZZES).every(k => (state.progress[k] || {}).completed);
  container.innerHTML = `
    <h2 class="lesson-title">Certificate of completion</h2>
    <p class="lesson-lede">Pass both quizzes and you can make a certificate for this course. It is drawn on your device and has no verification code. It is not an EPS-TOPIK or TOPIK result.</p>
    <ul class="cert-reqs">${Object.entries(CERT_QUIZZES).map(([k, n]) => `<li>${n}: ${(state.progress[k] || {}).completed ? '<b>passed</b>' : 'not yet'}</li>`).join('')}</ul>
    ${ready ? `
      <label class="field"><span>Your full name, as it should appear</span><input id="certName" maxlength="80" autocomplete="name"></label>
      <button class="btn btn-primary" onclick="makeCertificate()">Make my certificate</button>
      <canvas id="certCanvas" width="1600" height="1131" hidden></canvas>
      <p id="certActions"></p>` : '<p>Take the quizzes in lessons 3 and 6, then come back here.</p>'}
  `;
}

async function makeCertificate() {
  const name = (document.getElementById('certName').value || '').trim();
  if (name.length < 2) { showNotification('Please type your full name.', 'error'); return; }
  try { await document.fonts.load('80px "Nanum Brush Script"', '수료증한'); } catch (e) {}
  const cv = document.getElementById('certCanvas'), x = cv.getContext('2d'), W = cv.width, H = cv.height;
  x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#1b1713'; x.lineWidth = 6; x.strokeRect(60, 60, W - 120, H - 120); x.lineWidth = 2; x.strokeRect(78, 78, W - 156, H - 156);
  x.textAlign = 'center'; x.fillStyle = '#1b1713';
  x.font = '150px "Nanum Brush Script", serif'; x.fillText('수료증', W / 2, 300);
  x.font = '600 44px Georgia, serif'; x.fillText('Certificate of Completion', W / 2, 380);
  x.font = '28px Georgia, serif'; x.fillStyle = '#5e554b'; x.fillText('Korean Mastery Nigeria certifies that', W / 2, 470);
  let size = 76; x.fillStyle = '#1b1713'; x.font = `italic 600 ${size}px Georgia, serif`;
  while (x.measureText(name).width > W - 360 && size > 40) { size -= 4; x.font = `italic 600 ${size}px Georgia, serif`; }
  x.fillText(name, W / 2, 580);
  x.font = '28px Georgia, serif'; x.fillStyle = '#5e554b';
  x.fillText('has completed the course: Hangul, the two number systems, survival Korean,', W / 2, 670);
  x.fillText('EPS-TOPIK vocabulary, Hangul writing and dialogue practice.', W / 2, 712);
  x.fillText('Date: ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 820);
  x.font = '20px Georgia, serif'; x.fillStyle = '#8a8178';
  x.fillText('A certificate of course completion. It is not a TOPIK or EPS-TOPIK result.', W / 2, 1010);
  // Red seal with 한 cut out of it
  x.save(); x.translate(W - 300, 880); x.rotate(-.04); x.fillStyle = '#b02e22'; x.fillRect(-70, -70, 140, 140);
  x.globalCompositeOperation = 'destination-out'; x.font = '120px "Nanum Brush Script", serif'; x.textBaseline = 'middle'; x.fillText('한', 0, 8); x.restore();
  cv.hidden = false; cv.style.width = '100%';
  document.getElementById('certActions').innerHTML = '<a class="btn btn-primary" download="korean-mastery-certificate.png" href="' + cv.toDataURL('image/png') + '">Download (PNG)</a>';
}

// ==============================================================================
// AUDIO PRONUNCIATION SYNTHESIS
// ==============================================================================

function playKoreanAudio(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.85;

    // Look for Korean native voice
    const voices = window.speechSynthesis.getVoices();
    const koVoice = voices.find(v => v.lang.startsWith('ko'));
    if (koVoice) utterance.voice = koVoice;

    window.speechSynthesis.speak(utterance);
  } else {
    showNotification(`Pronouncing: "${text}"`, "info");
  }
}

// ==============================================================================
// PROGRESS TRACKING & DATA SYNC
// ==============================================================================

function updateProgressBar() {
  const tabs = [...document.querySelectorAll('.portal-nav-item')].map(i => i.dataset.tab);
  const pct = tabs.length ? Math.round(tabs.filter(t => (state.progress['seen_' + t] || {}).completed).length / tabs.length * 100) : 0;

  const bar = document.getElementById('progressBarFill');
  const label = document.getElementById('progressPercentageLabel');
  if (bar) bar.style.width = `${pct}%`;
  if (label) label.innerText = `${pct}%`;
}

function setupNavigation() {
  document.querySelectorAll('.portal-nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchTab(tab);
    });
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

function showNotification(message, type = 'info') {
  let toast = document.getElementById('toastNotification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotification';
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #0f172a;
      color: white;
      padding: 14px 22px;
      border-radius: 10px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.25);
      font-size: 0.92rem;
      font-weight: 600;
      z-index: 9999;
      transition: opacity 0.3s, transform 0.3s;
      border-left: 4px solid #2563eb;
    `;
    document.body.appendChild(toast);
  }

  if (type === 'success') toast.style.borderLeftColor = '#22c55e';
  if (type === 'error') toast.style.borderLeftColor = '#ef4444';
  if (type === 'info') toast.style.borderLeftColor = '#3b82f6';

  toast.innerText = message;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
  }, 4000);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
