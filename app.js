(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const STORAGE_KEY = 'a-little-universe-kitten-ai-quest-v1';
  const FULL_BUDGET_SECONDS = 90 * 60;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const shuffle = items => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const formatTime = seconds => {
    const safe = Math.max(0, Math.floor(seconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
  };
  const defaultState = () => ({
    screen: 'home',
    selectedIds: DATA.modules.map(module => module.id),
    routeIds: [], currentIndex: 0, phase: 'intro',
    cardIndex: 0, revealed: false, flaggedCards: [],
    currentQuestions: [], questionIndex: 0, selectedAnswer: null, answerShown: false,
    bossQuestions: [], bossIndex: 0,
    completedIds: [], skippedIds: [], xp: 0,
    totalAnswered: 0, totalCorrect: 0, streak: 0, bestStreak: 0,
    missed: [], elapsedSeconds: 0, timerRunning: false,
    started: false, returnScreen: 'intro', routeLabel: 'Full 90-minute quest'
  });

  let state = defaultState();
  let accumulatedSeconds = 0;
  let startedAt = null;
  let timerHandle = null;
  let doubtOpen = false;
  let doubtLastQuery = '';
  let adminOpen = false;
  let adminUnlocked = false;
  let adminRemoteState = null;
  let adminSyncMessage = 'Waiting for progress…';
  const ADMIN_PIN = '3245';

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || typeof saved !== 'object') return;
      state = { ...defaultState(), ...saved };
      if (!Array.isArray(state.selectedIds)) state.selectedIds = DATA.modules.map(m => m.id);
      if (!Array.isArray(state.routeIds)) state.routeIds = [];
      if (!Array.isArray(state.completedIds)) state.completedIds = [];
      if (!Array.isArray(state.skippedIds)) state.skippedIds = [];
      if (!Array.isArray(state.missed)) state.missed = [];
      accumulatedSeconds = Number(state.elapsedSeconds) || 0;
      if (state.timerRunning && state.started) startedAt = Date.now();
      else startedAt = null;
      if (state.started && !['home', 'results'].includes(state.screen) && !state.routeIds.length) {
        state.screen = 'home';
        state.started = false;
      }
    } catch (error) {
      console.warn('Saved game could not be restored:', error);
      state = defaultState();
    }
  }

  function saveState() {
    try {
      if (startedAt !== null) state.elapsedSeconds = accumulatedSeconds + Math.floor((Date.now() - startedAt) / 1000);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.started || state.completedIds.length || state.totalAnswered > 0) {
        window.KITTEN_SYNC?.schedule({ ...state, elapsedSeconds: elapsedNowSafe() });
      }
    } catch (error) {
      // The game remains playable when local storage is unavailable or full.
      console.warn('Progress could not be saved on this device:', error);
    }
  }

  function elapsedNowSafe() { return startedAt === null ? (Number(state.elapsedSeconds) || 0) : accumulatedSeconds + Math.floor((Date.now() - startedAt) / 1000); }

  function startClock() {
    if (state.timerRunning) return;
    state.timerRunning = true;
    startedAt = Date.now();
    accumulatedSeconds = Number(state.elapsedSeconds) || 0;
    saveState();
    if (!timerHandle) timerHandle = window.setInterval(tickClock, 1000);
  }

  function pauseClock() {
    if (startedAt !== null) {
      accumulatedSeconds += Math.floor((Date.now() - startedAt) / 1000);
      state.elapsedSeconds = accumulatedSeconds;
    }
    startedAt = null;
    state.timerRunning = false;
    saveState();
    render();
  }

  function tickClock() {
    if (!state.timerRunning || startedAt === null) return;
    const elapsed = accumulatedSeconds + Math.floor((Date.now() - startedAt) / 1000);
    state.elapsedSeconds = elapsed;
    const timer = $('#live-timer');
    const remaining = $('#remaining-time');
    if (timer) timer.textContent = formatTime(elapsed);
    if (remaining) remaining.textContent = formatTime(FULL_BUDGET_SECONDS - elapsed);
    if (elapsed % 10 === 0) saveState();
  }

  function elapsedNow() {
    return startedAt === null ? (Number(state.elapsedSeconds) || 0) : accumulatedSeconds + Math.floor((Date.now() - startedAt) / 1000);
  }

  function moduleById(id) {
    return DATA.modules.find(module => module.id === id);
  }

  function currentModule() {
    return moduleById(state.routeIds[state.currentIndex]);
  }

  function plannedMinutes(ids = state.routeIds) {
    return ids.reduce((sum, id) => sum + (moduleById(id)?.minutes || 0), 0) + 8 + 2;
  }

  function render() {
    const app = $('#app');
    if (!app) return;
    if (state.screen === 'picker') app.innerHTML = renderPicker();
    else if (state.screen === 'intro') app.innerHTML = renderModuleIntro();
    else if (state.screen === 'learn') app.innerHTML = renderLearn();
    else if (state.screen === 'quiz') app.innerHTML = renderQuiz();
    else if (state.screen === 'reward') app.innerHTML = renderReward();
    else if (state.screen === 'boss-intro') app.innerHTML = renderBossIntro();
    else if (state.screen === 'boss') app.innerHTML = renderBoss();
    else if (state.screen === 'results') app.innerHTML = renderResults();
    else app.innerHTML = renderHome();
    app.insertAdjacentHTML('beforeend', renderAdminPanel());
    wireEvents();
    renderDoubtPanel();
    saveState();
  }

  function renderTopbar() {
    const elapsed = elapsedNow();
    const percent = state.routeIds.length ? Math.min(100, Math.round((state.completedIds.filter(id => state.routeIds.includes(id)).length / state.routeIds.length) * 100)) : 0;
    return `
      <header class="topbar">
        <a class="brand" href="#home" data-action="home" aria-label="Return to home">
          <span class="brand-mark"><span>✦</span></span>
          <span><strong>A LITTLE UNIVERSE</strong><small>AI study quest</small></span>
        </a>
        <div class="topbar-right">
          ${state.started ? `<div class="timer-pill" aria-live="off"><span class="timer-dot"></span><span id="live-timer">${formatTime(elapsed)}</span><span class="timer-divider">/</span><span id="remaining-time">${formatTime(FULL_BUDGET_SECONDS - elapsed)}</span></div>
          <button class="icon-button" type="button" data-action="pause" title="${state.timerRunning ? 'Pause timer' : 'Resume timer'}" aria-label="${state.timerRunning ? 'Pause timer' : 'Resume timer'}">${state.timerRunning ? 'Ⅱ' : '▶'}</button>` : ''}
          <button class="admin-chip" type="button" data-action="admin-open" aria-label="Open admin panel">⌘ Admin</button>
          <button class="doubt-chip" type="button" data-action="toggle-doubt"><span class="doubt-spark">✧</span> Doubt engine</button>
        </div>
      </header>
      ${state.started ? `<div class="quest-progress"><div class="quest-progress-track"><span style="width:${percent}%"></span></div><div class="quest-progress-label"><span>${state.completedIds.filter(id => state.routeIds.includes(id)).length} / ${state.routeIds.length} missions cleared</span><span>${percent}%</span></div></div>` : ''}
    `;
  }

  function renderHome() {
    const hasResume = state.started && state.routeIds.length && !['results'].includes(state.screen);
    const fullSelected = DATA.modules.length;
    return `${renderTopbar()}
      <main class="home-shell">
        <section class="hero-card">
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-star">✦</span> THE NIGHT-BEFORE REVISION EDITION</div>
            <h1>Hey, kitten.<br><em>Let's make AI easy.</em></h1>
            <p class="hero-lede">A little quest through the entire Class XI AI syllabus. Tiny lessons, clever challenges, little wins. No giant textbook spiral tonight.</p>
            <div class="hero-actions">
              ${hasResume ? `<button class="primary-button" data-action="resume">Resume your quest <span>↗</span></button>` : `<button class="primary-button" data-action="start-full">Start the 90-minute quest <span>↗</span></button>`}
              <button class="secondary-button" data-action="open-picker">Choose chapters</button>
            </div>
            <div class="hero-meta"><span>◷ 90 min guided route</span><span>✧ 13 syllabus units</span><span>♡ Saves on this device</span></div>
          </div>
          <div class="hero-art" aria-hidden="true">
            <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
            <div class="planet"><span class="planet-face">✦</span></div>
            <span class="float-star star-a">✦</span><span class="float-star star-b">✧</span><span class="float-star star-c">✦</span>
            <div class="planet-label">13 little<br>missions</div>
            <div class="moon"></div>
          </div>
        </section>

        <section class="home-grid">
          <article class="info-panel route-panel">
            <div class="panel-heading"><div><span class="section-kicker">THE ROUTE</span><h2>One quest. The whole syllabus.</h2></div><span class="panel-icon">⌁</span></div>
            <div class="route-stat-row"><div><strong>8</strong><span>AI units</span></div><div><strong>5</strong><span>Employability units</span></div><div><strong>90</strong><span>questions total</span></div></div>
            <p class="muted-copy">The full route covers Part A and Part B of the CBSE Class XI course. Python and Machine Learning get more practice because they carry more theory weight.</p>
            <div class="unit-preview"><span class="unit-dot dot-purple"></span> AI Foundations <span class="unit-line"></span><span class="unit-dot dot-peach"></span> Data & ML <span class="unit-line"></span><span class="unit-dot dot-green"></span> Ethics & Skills</div>
          </article>
          <article class="info-panel how-panel">
            <div class="panel-heading"><div><span class="section-kicker">HOW TO PLAY</span><h2>Learn a little. Prove a little.</h2></div><span class="panel-icon">✳</span></div>
            <div class="step-list">
              <div><span>01</span><p><b>Flip the notes</b><small>Recall the answer before revealing it.</small></p></div>
              <div><span>02</span><p><b>Clear the mini-quiz</b><small>Instant explanations, not just a score.</small></p></div>
              <div><span>03</span><p><b>Collect memory capsules</b><small>Little rewards unlocked as you go.</small></p></div>
            </div>
          </article>
        </section>
        <section class="bottom-note"><span class="note-spark">✧</span><p><b>One small rule, kitten:</b> don't race through the answers. Try to remember first. That's where the learning happens.</p><span class="note-sign">♡</span></section>
        <footer class="home-footer"><span>Made with care, for one very specific kitten.</span><span>Cosmic-latte edition · Offline-ready</span></footer>
      </main>`;
  }

  function renderPicker() {
    const grouped = [
      { label: 'PART B · SUBJECT-SPECIFIC SKILLS', ids: DATA.modules.filter(m => m.id.startsWith('ai')).map(m => m.id) },
      { label: 'PART A · EMPLOYABILITY SKILLS', ids: DATA.modules.filter(m => m.id.startsWith('em')).map(m => m.id) }
    ];
    const selectedCount = state.selectedIds.length;
    return `${renderTopbar()}<main class="content-shell picker-shell">
      <button class="back-link" data-action="home">← Back to home</button>
      <div class="page-heading"><span class="section-kicker">BUILD YOUR ROUTE</span><h1>Pick your missions, kitten.</h1><p>Everything is selected by default. Untick any unit you genuinely don't need tonight.</p></div>
      <div class="picker-toolbar"><span><b>${selectedCount}</b> of 13 units selected</span><div><button class="text-button" data-action="select-all">Select all</button><button class="text-button" data-action="select-none">Clear all</button></div></div>
      ${grouped.map(group => `<section class="pick-group"><h2>${group.label}</h2><div class="pick-grid">${group.ids.map(id => {
        const m = moduleById(id); const checked = state.selectedIds.includes(id);
        return `<label class="pick-card ${checked ? 'is-selected' : ''}"><input type="checkbox" data-pick="${id}" ${checked ? 'checked' : ''}><span class="pick-check">${checked ? '✓' : ''}</span><span class="pick-main"><b>${escapeHTML(m.unit)} · ${escapeHTML(m.title)}</b><small>${escapeHTML(m.short)}</small></span><span class="pick-time">${m.minutes}m</span></label>`;
      }).join('')}</div></section>`).join('')}
      <div class="picker-footer"><div><strong>Estimated time: ${plannedMinutes(state.selectedIds)} min</strong><small>Includes a mixed final boss round. You can skip any mission while playing.</small></div><button class="primary-button" data-action="start-custom" ${selectedCount ? '' : 'disabled'}>Start selected missions <span>↗</span></button></div>
    </main>`;
  }

  function renderModuleIntro() {
    const m = currentModule();
    if (!m) return renderBossIntro();
    const position = state.currentIndex + 1;
    return `${renderTopbar()}<main class="content-shell mission-shell">
      <div class="mission-topline"><button class="back-link" data-action="home">← Leave quest</button><span class="mission-counter">MISSION ${String(position).padStart(2, '0')} / ${state.routeIds.length}</span></div>
      <section class="mission-intro-card">
        <div class="mission-label">${escapeHTML(m.group)} <span>·</span> ${escapeHTML(m.unit)}</div>
        <div class="mission-title-row"><div><h1>${escapeHTML(m.title)}</h1><p>${escapeHTML(m.short)}</p></div><div class="mission-stamp"><span>◷</span><b>${m.minutes} min</b><small>suggested</small></div></div>
        <p class="mission-overview">${escapeHTML(m.overview)}</p>
        <div class="keyword-wrap">${m.keywords.map(k => `<span class="keyword-pill">${escapeHTML(k)}</span>`).join('')}</div>
        <div class="mission-metrics"><span>✧ ${m.cards.length} recall cards</span><span>◎ ${m.questions.length} practice questions</span>${m.marks ? `<span>▤ ${escapeHTML(m.marks)}</span>` : ''}</div>
        <div class="mission-buttons"><button class="primary-button" data-action="begin-learn">Start revision <span>↗</span></button><button class="quiet-button" data-action="skip-module">Skip this unit</button></div>
      </section>
      <div class="tiny-tip"><span>✦</span> Try to answer each flashcard before you reveal it. The quiz will feel much easier.</div>
    </main>`;
  }

  function renderLearn() {
    const m = currentModule();
    const card = m.cards[state.cardIndex];
    const pct = Math.round(((state.cardIndex + 1) / m.cards.length) * 100);
    return `${renderTopbar()}<main class="content-shell study-shell">
      <div class="study-heading"><div><span class="section-kicker">${escapeHTML(m.unit)} · ${escapeHTML(m.title)}</span><h1>Recall it before you reveal it.</h1></div><div class="phase-pill">01 / LEARN</div></div>
      <div class="card-progress-row"><span>Recall card ${state.cardIndex + 1} of ${m.cards.length}</span><span>${pct}%</span></div>
      <div class="card-progress-track"><span style="width:${pct}%"></span></div>
      <section class="flashcard ${state.revealed ? 'is-revealed' : ''}">
        <div class="flashcard-top"><span>${state.revealed ? 'THE EXPLANATION' : 'YOUR TURN'}</span><span class="flashcard-index">${String(state.cardIndex + 1).padStart(2, '0')}</span></div>
        <h2>${escapeHTML(card.front)}</h2>
        ${state.revealed ? `<div class="flashcard-answer">${escapeHTML(card.back)}</div><div class="flashcard-footer"><span class="answer-hint">You did the hard bit: you tried to retrieve it.</span></div>` : `<div class="recall-prompt"><span class="recall-icon">?</span><p>Say it in your own words, or think of an example. Then turn the card over.</p></div>`}
        <div class="flashcard-actions">
          ${state.revealed ? `<button class="secondary-button" data-action="flag-card">${state.flaggedCards.includes(`${m.id}:${state.cardIndex}`) ? '↻ Marked to revisit' : '↻ Revisit later'}</button><button class="primary-button" data-action="got-it">Got it · Next <span>→</span></button>` : `<button class="primary-button reveal-button" data-action="reveal-card">Reveal the answer <span>↗</span></button>`}
        </div>
      </section>
      <div class="study-bottom-row"><button class="quiet-button" data-action="skip-to-quiz">Skip notes · go to quiz</button><span>+2 XP for every card you know</span></div>
    </main>`;
  }

  function renderQuizQuestion(question, index, total, isBoss = false) {
    const selected = state.selectedAnswer;
    const answered = state.answerShown;
    const correct = answered && selected === question.answer;
    const source = question.sourceTitle || (isBoss ? 'Mixed syllabus' : currentModule()?.title || 'AI');
    return `<div class="quiz-progress-row"><span>${isBoss ? 'FINAL BOSS' : 'MISSION CHECK'} · ${escapeHTML(source)}</span><span>QUESTION ${index + 1} / ${total}</span></div>
      <div class="quiz-progress-track"><span style="width:${Math.round(((index + 1) / total) * 100)}%"></span></div>
      <section class="question-card">
        <div class="question-kicker">${isBoss ? 'THE MIXED CHALLENGE' : 'CHECK YOUR UNDERSTANDING'}</div>
        <h2>${escapeHTML(question.question)}</h2>
        <div class="answer-options">${question.options.map((option, i) => {
          let cls = '';
          if (answered && i === question.answer) cls = 'is-correct';
          else if (answered && i === selected) cls = 'is-wrong';
          else if (answered) cls = 'is-muted';
          return `<button class="answer-option ${cls}" data-answer="${i}" ${answered ? 'disabled' : ''}><span class="option-letter">${String.fromCharCode(65 + i)}</span><span>${escapeHTML(option)}</span>${answered && i === question.answer ? '<span class="option-state">✓</span>' : ''}${answered && i === selected && i !== question.answer ? '<span class="option-state">×</span>' : ''}</button>`;
        }).join('')}</div>
        ${answered ? `<div class="feedback-box ${correct ? 'feedback-correct' : 'feedback-wrong'}"><div class="feedback-title">${correct ? 'That’s it, kitten. +10 XP.' : 'Not quite — this is the bit to remember.'}</div><p>${escapeHTML(question.why)}</p></div>` : `<p class="answer-hint">Pick one answer. You’ll get the explanation straight away.</p>`}
        ${answered ? `<div class="question-footer"><span>${correct ? 'Correct answer' : `Correct: ${String.fromCharCode(65 + question.answer)} · ${escapeHTML(question.options[question.answer])}`}</span><button class="primary-button" data-action="next-question">${index + 1 === total ? (isBoss ? 'See results' : 'Finish unit') : 'Next question'} <span>→</span></button></div>` : ''}
      </section>`;
  }

  function renderQuiz() {
    const m = currentModule();
    const question = state.currentQuestions[state.questionIndex];
    return `${renderTopbar()}<main class="content-shell quiz-shell">
      <div class="study-heading"><div><span class="section-kicker">${escapeHTML(m.unit)} · ${escapeHTML(m.title)}</span><h1>Mini-quiz time.</h1></div><div class="phase-pill">02 / PLAY</div></div>
      ${renderQuizQuestion(question, state.questionIndex, state.currentQuestions.length, false)}
    </main>`;
  }

  function renderReward() {
    const m = currentModule();
    const isAI = m.id.startsWith('ai');
    const fragment = m.reward || 'Another small skill unlocked. You are building a stronger toolkit one little mission at a time.';
    const finalInRoute = state.currentIndex === state.routeIds.length - 1;
    const flagged = state.flaggedCards.filter(item => item.startsWith(`${m.id}:`)).map(item => Number(item.split(':')[1]) + 1);
    return `${renderTopbar()}<main class="content-shell reward-shell">
      <div class="reward-confetti" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>·</span><span>✧</span></div>
      <section class="reward-card">
        <div class="reward-medal">${isAI ? '✦' : '✓'}</div>
        <span class="section-kicker">MISSION CLEARED</span>
        <h1>Nicely done, kitten.</h1>
        <p class="reward-subtitle">${escapeHTML(m.title)} is in the bag.</p>
        <div class="reward-stats"><div><b>+${m.cards.length * 2} XP</b><small>recall XP available</small></div><div><b>${m.questions.length}</b><small>questions attempted</small></div><div><b>${state.completedIds.length}</b><small>missions cleared</small></div></div>
        ${flagged.length ? `<div class="flagged-note"><b>Revisit later:</b> card ${flagged.join(', ')}. These will appear in your end-of-quest review list.</div>` : ''}
        <div class="memory-capsule"><div class="capsule-heading"><span>♡</span> A LITTLE MEMORY CAPSULE</div><p>${escapeHTML(fragment)}</p></div>
        <div class="reward-actions"><button class="primary-button" data-action="continue">${finalInRoute ? 'Meet the final boss' : 'Next mission'} <span>↗</span></button><button class="quiet-button" data-action="home">Pause and go home</button></div>
      </section>
    </main>`;
  }

  function renderBossIntro() {
    return `${renderTopbar()}<main class="content-shell boss-intro-shell">
      <section class="boss-intro-card"><div class="boss-orbit"><span>✦</span></div><span class="section-kicker">THE LAST LITTLE CHALLENGE</span><h1>The final boss, kitten.</h1><p>12 mixed questions from the route you just cleared. No new notes. Just show the universe what stuck.</p><div class="boss-stats"><span>12 questions</span><span>8-minute target</span><span>Instant explanations</span></div><button class="primary-button" data-action="start-boss">Let's do this <span>↗</span></button></section>
    </main>`;
  }

  function renderBoss() {
    const question = state.bossQuestions[state.bossIndex];
    return `${renderTopbar()}<main class="content-shell quiz-shell boss-shell">
      <div class="study-heading"><div><span class="section-kicker">FINAL BOSS · ALL SELECTED UNITS</span><h1>One last constellation.</h1></div><div class="phase-pill">03 / FINAL</div></div>
      ${renderQuizQuestion(question, state.bossIndex, state.bossQuestions.length, true)}
    </main>`;
  }

  function renderResults() {
    const accuracy = state.totalAnswered ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
    const missed = state.missed.slice(-12);
    const clearCount = state.completedIds.filter(id => state.routeIds.includes(id)).length;
    const isFull = state.routeIds.length === DATA.modules.length;
    const minutesSpent = Math.round(elapsedNow() / 60);
    const resultWord = accuracy >= 85 ? 'Brilliant work.' : accuracy >= 65 ? 'Solid progress.' : 'Good start. Review the misses.';
    return `${renderTopbar()}<main class="content-shell results-shell">
      <section class="results-hero"><div class="results-icon">✧</div><span class="section-kicker">QUEST COMPLETE</span><h1>${resultWord}<br><em>You did it, kitten.</em></h1><p>${clearCount} of ${state.routeIds.length} selected missions cleared${state.skippedIds.length ? ` · ${state.skippedIds.length} skipped` : ''}. ${isFull ? 'The full syllabus route is complete.' : 'Your chosen route is complete.'}</p>
        <div class="results-stats"><div><b>${accuracy}%</b><small>accuracy</small></div><div><b>${state.totalCorrect}/${state.totalAnswered}</b><small>correct answers</small></div><div><b>${state.xp}</b><small>XP earned</small></div><div><b>${minutesSpent}m</b><small>time spent</small></div></div>
      </section>
      <section class="results-grid"><article class="info-panel"><span class="section-kicker">YOUR CONSTELLATION</span><h2>What you cleared</h2><div class="cleared-list">${state.routeIds.map(id => { const m = moduleById(id); const done = state.completedIds.includes(id); const skipped = state.skippedIds.includes(id); return `<div><span class="clear-icon ${done ? 'done' : 'skip'}">${done ? '✓' : skipped ? '–' : '·'}</span><span>${escapeHTML(m.title)}</span><small>${done ? 'Cleared' : skipped ? 'Skipped' : 'Not completed'}</small></div>`; }).join('')}</div></article>
        <article class="info-panel missed-panel"><span class="section-kicker">REVISION TARGETS</span><h2>Little bits to revisit</h2>${missed.length ? `<div class="missed-list">${missed.map(item => `<div><b>${escapeHTML(item.question)}</b><small>${escapeHTML(item.sourceTitle || 'Mixed syllabus')} · Correct answer: ${escapeHTML(item.correct)}</small><p>${escapeHTML(item.why)}</p></div>`).join('')}</div>` : `<p class="muted-copy">No missed questions recorded. Look at you.</p>`}</article></section>
      <div class="results-actions"><button class="primary-button" data-action="restart">Play again <span>↗</span></button><button class="secondary-button" data-action="home">Back to home</button><button class="quiet-button" data-action="download-summary">Save result summary ↓</button></div>
      <p class="results-footer">A little universe, a lot of learning. Go get some rest after this.</p>
    </main>`;
  }

  function beginRoute(ids, label) {
    if (!ids.length) return;
    state = { ...defaultState(), selectedIds: [...ids], routeIds: [...ids], started: true, screen: 'intro', phase: 'intro', routeLabel: label };
    accumulatedSeconds = 0;
    startedAt = null;
    startClock();
    render();
  }

  function beginLearn() {
    const m = currentModule();
    if (!m) return;
    state.screen = 'learn'; state.phase = 'learn'; state.cardIndex = 0; state.revealed = false;
    state.flaggedCards = state.flaggedCards.filter(item => !item.startsWith(`${m.id}:`));
    render();
  }

  function beginQuiz() {
    const m = currentModule();
    if (!m) return;
    state.currentQuestions = shuffle(m.questions);
    state.questionIndex = 0; state.selectedAnswer = null; state.answerShown = false;
    state.screen = 'quiz'; state.phase = 'quiz';
    render();
  }

  function completeModule() {
    const m = currentModule();
    if (!m) return;
    if (!state.completedIds.includes(m.id)) state.completedIds.push(m.id);
    state.xp += 8;
    state.screen = 'reward'; state.phase = 'reward';
    render();
  }

  function advanceModule() {
    if (state.currentIndex < state.routeIds.length - 1) {
      state.currentIndex += 1;
      state.screen = 'intro'; state.phase = 'intro';
    } else {
      state.screen = 'boss-intro'; state.phase = 'boss-intro';
    }
    render();
  }

  function skipModule() {
    const m = currentModule();
    if (m && !state.completedIds.includes(m.id) && !state.skippedIds.includes(m.id)) state.skippedIds.push(m.id);
    advanceModule();
  }

  function submitAnswer(index, isBoss = false) {
    if (state.answerShown) return;
    const question = isBoss ? state.bossQuestions[state.bossIndex] : state.currentQuestions[state.questionIndex];
    if (!question) return;
    state.selectedAnswer = index;
    state.answerShown = true;
    state.totalAnswered += 1;
    if (index === question.answer) {
      state.totalCorrect += 1; state.xp += 10; state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 0;
      state.missed.push({ question: question.question, correct: question.options[question.answer], why: question.why, sourceTitle: question.sourceTitle || (isBoss ? 'Mixed syllabus' : currentModule()?.title || '') });
    }
    saveState();
    render();
  }

  function nextQuestion(isBoss = false) {
    if (isBoss) {
      if (state.bossIndex < state.bossQuestions.length - 1) {
        state.bossIndex += 1; state.selectedAnswer = null; state.answerShown = false; render();
      } else {
        state.screen = 'results'; state.phase = 'results'; pauseClockSilently(); render();
      }
    } else if (state.questionIndex < state.currentQuestions.length - 1) {
      state.questionIndex += 1; state.selectedAnswer = null; state.answerShown = false; render();
    } else {
      completeModule();
    }
  }

  function pauseClockSilently() {
    if (startedAt !== null) accumulatedSeconds += Math.floor((Date.now() - startedAt) / 1000);
    state.elapsedSeconds = accumulatedSeconds;
    startedAt = null; state.timerRunning = false;
    saveState();
  }

  function startBoss() {
    const selected = state.routeIds;
    const pool = DATA.allQuestions.filter(question => selected.includes(question.sourceId));
    const combined = [...DATA.bossQuestions, ...shuffle(pool).slice(0, 10)];
    state.bossQuestions = shuffle(combined).slice(0, 12);
    state.bossIndex = 0; state.selectedAnswer = null; state.answerShown = false;
    state.screen = 'boss'; state.phase = 'boss';
    render();
  }

  function flagCard() {
    const key = `${currentModule().id}:${state.cardIndex}`;
    if (!state.flaggedCards.includes(key)) state.flaggedCards.push(key);
    else state.flaggedCards = state.flaggedCards.filter(item => item !== key);
    render();
  }

  function nextCard() {
    if (state.cardIndex < currentModule().cards.length - 1) {
      state.cardIndex += 1; state.revealed = false; render();
    } else beginQuiz();
  }

  function openHome() {
    if (['intro', 'learn', 'quiz', 'reward', 'boss-intro', 'boss'].includes(state.screen)) {
      state.returnScreen = state.screen;
    }
    state.screen = 'home'; saveState(); render();
  }

  function openPicker() {
    state.screen = 'picker'; render();
  }

  function updateSelected(id, checked) {
    const set = new Set(state.selectedIds);
    if (checked) set.add(id); else set.delete(id);
    state.selectedIds = DATA.modules.filter(m => set.has(m.id)).map(m => m.id);
    render();
  }

  function downloadSummary() {
    const accuracy = state.totalAnswered ? Math.round(state.totalCorrect / state.totalAnswered * 100) : 0;
    const lines = [
      'A LITTLE UNIVERSE — KITTEN AI QUEST',
      `Accuracy: ${accuracy}% (${state.totalCorrect}/${state.totalAnswered})`,
      `XP: ${state.xp}`,
      `Time: ${formatTime(elapsedNow())}`,
      '', 'MISSIONS',
      ...state.routeIds.map(id => `${state.completedIds.includes(id) ? '[x]' : state.skippedIds.includes(id) ? '[-]' : '[ ]'} ${moduleById(id)?.title || id}`),
      '', 'QUESTIONS TO REVISIT',
      ...(state.missed.length ? state.missed.map((item, i) => `${i + 1}. ${item.question}\n   Correct: ${item.correct}\n   Why: ${item.why}`) : ['No missed questions recorded.'])
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'kitten-ai-quest-results.txt'; a.click();
    URL.revokeObjectURL(url);
  }

  function resumeQuest() {
    if (!state.started || !state.routeIds.length) return;
    const resumable = ['intro', 'learn', 'quiz', 'reward', 'boss-intro', 'boss'];
    state.screen = resumable.includes(state.returnScreen) ? state.returnScreen : 'intro';
    if (state.timerRunning) {
      startedAt = Date.now(); accumulatedSeconds = Number(state.elapsedSeconds) || 0;
      if (!timerHandle) timerHandle = window.setInterval(tickClock, 1000);
    }
    render();
  }

  function restartQuest() {
    const ids = state.routeIds.length ? [...state.routeIds] : DATA.modules.map(m => m.id);
    const label = ids.length === DATA.modules.length ? 'Full 90-minute quest' : 'Custom quest';
    beginRoute(ids, label);
  }

  function wireEvents() {
    $$('[data-action]').forEach(button => {
      button.addEventListener('click', () => {
        const action = button.dataset.action;
        switch (action) {
          case 'home': openHome(); break;
          case 'start-full': beginRoute(DATA.modules.map(m => m.id), 'Full 90-minute quest'); break;
          case 'open-picker': openPicker(); break;
          case 'start-custom': beginRoute(state.selectedIds, 'Custom quest'); break;
          case 'select-all': state.selectedIds = DATA.modules.map(m => m.id); render(); break;
          case 'select-none': state.selectedIds = []; render(); break;
          case 'resume': resumeQuest(); break;
          case 'pause': if (state.timerRunning) pauseClock(); else { startClock(); render(); } break;
          case 'begin-learn': beginLearn(); break;
          case 'reveal-card': state.revealed = true; render(); break;
          case 'got-it': state.xp += 2; nextCard(); break;
          case 'flag-card': flagCard(); break;
          case 'skip-to-quiz': beginQuiz(); break;
          case 'skip-module': skipModule(); break;
          case 'next-question': nextQuestion(state.screen === 'boss'); break;
          case 'continue': advanceModule(); break;
          case 'start-boss': startBoss(); break;
          case 'restart': restartQuest(); break;
          case 'download-summary': downloadSummary(); break;
          case 'toggle-doubt': toggleDoubt(); break;
          case 'admin-open': adminOpen = true; adminRemoteState = null; adminSyncMessage = 'Loading shared progress…'; render(); loadAdminProgress(); break;
          case 'admin-close': adminOpen = false; render(); break;
          case 'admin-logout': adminUnlocked = false; adminRemoteState = null; render(); break;
          case 'admin-refresh': loadAdminProgress(); break;
        }
      });
    });

    const adminForm = $('#admin-login-form');
    if (adminForm) adminForm.addEventListener('submit', event => {
      event.preventDefault();
      const entered = $('#admin-pin')?.value || '';
      const error = $('#admin-login-error');
      if (entered === ADMIN_PIN) { adminUnlocked = true; render(); loadAdminProgress(); }
      else if (error) { error.textContent = 'That PIN did not match. Try again.'; $('#admin-pin')?.select(); }
    });

    $$('[data-pick]').forEach(input => {
      input.addEventListener('change', () => updateSelected(input.dataset.pick, input.checked));
    });
    $$('[data-answer]').forEach(button => {
      button.addEventListener('click', () => submitAnswer(Number(button.dataset.answer), state.screen === 'boss'));
    });
  }

  async function loadAdminProgress() {
    if (!adminUnlocked || !adminOpen) return;
    if (!window.KITTEN_SYNC?.configured) { adminSyncMessage = 'Cloud sync is not configured yet. Add your Firebase details using the setup guide.'; render(); return; }
    if (!navigator.onLine) { adminSyncMessage = 'You are offline. The dashboard will refresh when you reconnect.'; render(); return; }
    adminSyncMessage = 'Checking the shared cloud progress…'; render();
    const remote = await window.KITTEN_SYNC.getProgress();
    if (remote?.snapshot) {
      adminRemoteState = remote.snapshot;
      adminSyncMessage = `Last synced: ${remote.updatedAt ? new Date(remote.updatedAt).toLocaleString() : 'recently'}`;
    } else adminSyncMessage = 'No synced progress yet. Once the player has been online, her progress will appear here.';
    if (adminOpen && adminUnlocked) render();
  }

  async function refreshAdminProgress() {
    if (!window.KITTEN_SYNC?.configured) {
      adminRemoteMessage = 'Cloud sync is not configured yet. Add the Firebase details from README.md.';
      render();
      return;
    }
    adminRemoteBusy = true;
    adminRemoteMessage = 'Checking for the latest progress…';
    render();
    try {
      const result = await window.KITTEN_SYNC.getProgress();
      adminRemote = result?.snapshot || null;
      adminRemoteMessage = adminRemote
        ? `Last synced ${new Date(result.updatedAt || Date.now()).toLocaleString()}.`
        : 'No progress has arrived yet. Ask Soha to open the game while online.';
    } catch (_) {
      adminRemoteMessage = 'Could not reach the cloud right now. Try again when online.';
    } finally {
      adminRemoteBusy = false;
      if (adminOpen && adminUnlocked) render();
    }
  }

  function renderAdminPanel() {
    if (!adminOpen) return '';
    const remote = adminRemote;
    const progress = remote || state;
    const completedIds = Array.isArray(progress.completedIds) ? progress.completedIds : [];
    const skippedIds = Array.isArray(progress.skippedIds) ? progress.skippedIds : [];
    const answered = Number(progress.totalAnswered) || 0;
    const correct = Number(progress.totalCorrect) || 0;
    const completed = completedIds.length;
    const skipped = skippedIds.length;
    const accuracy = answered ? Math.round((correct / answered) * 100) : 0;
    const elapsed = formatTime(Number(progress.elapsedSeconds) || 0);
    const activeId = progress.routeIds?.[progress.currentIndex];
    const current = moduleById(activeId);
    const sourceLabel = remote ? 'Soha’s synced progress' : 'This device’s local progress';
    return `<div class="admin-backdrop" role="presentation" data-action="admin-close">
      <section class="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-title" onclick="event.stopPropagation()">
        <div class="admin-head"><div><span class="section-kicker">PRIVATE CORNER</span><h2 id="admin-title">Quest admin</h2></div><button class="admin-close" type="button" data-action="admin-close" aria-label="Close admin panel">×</button></div>
        ${adminUnlocked ? `
          <p class="admin-subtitle">${sourceLabel} · ${remote ? 'Cloud dashboard' : 'Waiting for remote session'}</p>
          <div class="admin-stat-grid">
            <div><b>${completed}/${DATA.modules.length}</b><small>missions cleared</small></div>
            <div><b>${Number(progress.xp) || 0}</b><small>XP earned</small></div>
            <div><b>${accuracy}%</b><small>quiz accuracy</small></div>
            <div><b>${elapsed}</b><small>time spent</small></div>
          </div>
          <div class="admin-section"><h3>Chapter progress</h3><div class="admin-unit-list">${DATA.modules.map(m => {
            const done = completedIds.includes(m.id); const skip = skippedIds.includes(m.id); const active = activeId === m.id && !done && !skip;
            const status = done ? 'Completed' : skip ? 'Skipped' : active ? 'In progress' : 'Not started';
            return `<div><span class="admin-status ${done ? 'is-done' : skip ? 'is-skipped' : active ? 'is-active' : ''}"></span><span>${escapeHTML(m.title)}</span><small>${status}</small></div>`;
          }).join('')}</div></div>
          <div class="admin-section admin-extra"><h3>Session details</h3><p>Questions answered: <b>${answered}</b> · Correct: <b>${correct}</b></p><p>Skipped chapters: <b>${skipped}</b> · Best streak: <b>${Number(progress.bestStreak) || 0}</b></p><p>Current mission: <b>${current ? escapeHTML(current.title) : 'Not in a mission'}</b></p><p>Sync: <b>${escapeHTML(adminRemoteMessage)}</b></p></div>
          <div class="admin-actions"><button class="secondary-button" type="button" data-action="admin-refresh" ${adminRemoteBusy ? 'disabled' : ''}>${adminRemoteBusy ? 'Refreshing…' : 'Refresh progress ↻'}</button><button class="secondary-button admin-logout" type="button" data-action="admin-logout">Lock admin panel</button></div>
          <div class="admin-notice"><b>Offline behaviour:</b> gameplay and progress saving continue offline. Updates queue on her device and upload automatically when internet returns. This dashboard shows the latest successful cloud sync.</div>
        ` : `
          <p class="admin-subtitle">Enter your numeric PIN to open the progress dashboard.</p>
          <form id="admin-login-form" class="admin-login-form"><label for="admin-pin">Admin PIN</label><input id="admin-pin" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="Enter PIN" required><p id="admin-login-error" class="admin-error" aria-live="polite"></p><button class="primary-button" type="submit">Unlock dashboard ↗</button></form>
        `}
      </section>
    </div>`;
  }

  function toggleDoubt() {
    doubtOpen = !doubtOpen;
    renderDoubtPanel();
    if (doubtOpen) setTimeout(() => $('#doubt-input')?.focus(), 30);
  }

  function renderDoubtPanel() {
    const panel = $('#doubt-panel');
    if (!panel) return;
    panel.classList.toggle('is-open', doubtOpen);
    panel.setAttribute('aria-hidden', String(!doubtOpen));
    if (!doubtOpen) return;
    const input = $('#doubt-input');
    if (input && !input.value && doubtLastQuery) input.value = doubtLastQuery;
  }

  const STOP_WORDS = new Set(['what','is','are','the','a','an','of','to','for','in','on','how','does','do','i','you','it','this','that','and','or','with','from','me','explain','tell','about','please','can','be','my','which','why','when','where','who','difference','between']);
  const ALIASES = {
    'knn': 'k nearest neighbours nearest neighbor', 'kmeans': 'k means k-means clustering centroid',
    'cv': 'computer vision image video', 'nlp': 'natural language processing language text speech',
    'nlu': 'natural language understanding meaning intent', 'nlg': 'natural language generation produce text',
    'csv': 'comma separated values file', 'ml': 'machine learning', 'dl': 'deep learning neural network',
    'sdg': 'sustainable development goals', '5w1h': 'who what where when why how',
    'ai bias': 'training data algorithmic cognitive bias fairness', 'mean': 'average arithmetic mean',
    'median': 'middle value sorted data', 'mode': 'most frequent value', 'std': 'standard deviation variance',
    'writer': 'libreoffice writer word processor document', 'smart': 'specific measurable achievable realistic time-bound goal'
  };

  function normalise(text) {
    let clean = String(text || '').toLowerCase().replace(/[^a-z0-9+.#-]/g, ' ');
    Object.entries(ALIASES).forEach(([key, replacement]) => {
      if (clean.includes(key)) clean += ` ${replacement}`;
    });
    return clean.split(/\s+/).filter(token => token.length > 1 && !STOP_WORDS.has(token));
  }

  function searchDoubt(query) {
    const terms = [...new Set(normalise(query))];
    if (!terms.length) return [];
    const hits = [];
    DATA.modules.forEach(module => {
      module.cards.forEach(card => {
        const haystack = `${module.title} ${module.unit} ${module.overview} ${module.keywords.join(' ')} ${card.front} ${card.back}`.toLowerCase();
        let score = 0;
        terms.forEach(term => {
          if (haystack.includes(term)) score += haystack.includes(`${term} `) ? 2 : 1;
          if (card.front.toLowerCase().includes(term)) score += 2;
          if (module.keywords.some(keyword => keyword.toLowerCase() === term)) score += 3;
        });
        const phrase = query.toLowerCase().trim();
        if (phrase.length > 3 && card.front.toLowerCase().includes(phrase)) score += 8;
        if (score > 0) hits.push({ score, module, card });
      });
    });
    return hits.sort((a, b) => b.score - a.score).slice(0, 4);
  }

  function askDoubt() {
    const input = $('#doubt-input');
    const query = input?.value.trim();
    const output = $('#doubt-response');
    if (!query || !output) return;
    doubtLastQuery = query;
    const hits = searchDoubt(query);
    if (!hits.length || hits[0].score < 2) {
      output.innerHTML = `<div class="doubt-empty"><b>I couldn't find a close match yet.</b><p>Try a textbook keyword like “KNN”, “mean vs median”, “5W1H”, “Python list”, “NLP phases” or “AI bias”.</p></div>`;
    } else {
      output.innerHTML = `<p class="doubt-intro">Here are the closest explanations from your revision notes:</p>${hits.map((hit, index) => `<article class="doubt-result"><span class="doubt-result-label">${index === 0 ? 'BEST MATCH' : 'ALSO RELATED'} · ${escapeHTML(hit.module.unit)}</span><h3>${escapeHTML(hit.card.front)}</h3><p>${escapeHTML(hit.card.back)}</p><small>${escapeHTML(hit.module.title)}</small></article>`).join('')}`;
    }
  }

  function setupDoubt() {
    const panel = document.createElement('aside');
    panel.id = 'doubt-panel';
    panel.className = 'doubt-panel';
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML = `<div class="doubt-panel-head"><div><span class="section-kicker">YOUR POCKET EXPLAINER</span><h2>Doubt engine <span>✧</span></h2></div><button class="close-doubt" type="button" aria-label="Close doubt engine" data-close-doubt>×</button></div>
      <p class="doubt-description">Ask a question in your own words. This offline helper searches the handbook revision notes and brings back the closest explanation.</p>
      <form id="doubt-form" class="doubt-form"><label class="sr-only" for="doubt-input">Ask a question</label><textarea id="doubt-input" rows="3" placeholder="e.g. What is the difference between regression and classification?"></textarea><button class="primary-button" type="submit">Find an explanation <span>↗</span></button></form>
      <div id="doubt-response" class="doubt-response"><div class="doubt-starters"><b>Try asking about…</b><button type="button" data-suggest="What are the five phases of NLP?">The five phases of NLP</button><button type="button" data-suggest="What is the difference between mean, median and mode?">Mean, median and mode</button><button type="button" data-suggest="How does KNN work?">How KNN works</button><button type="button" data-suggest="What are the five pillars of AI ethics?">The five AI ethics pillars</button></div></div>
      <div class="doubt-footnote"><span>●</span> Works offline · No account · No API key<br><small>It is a searchable note helper, not a live generative chatbot.</small></div>`;
    document.body.appendChild(panel);
    $('#doubt-form').addEventListener('submit', event => { event.preventDefault(); askDoubt(); });
    $('[data-close-doubt]').addEventListener('click', () => { doubtOpen = false; renderDoubtPanel(); });
    $$('[data-suggest]', panel).forEach(button => button.addEventListener('click', () => {
      $('#doubt-input').value = button.dataset.suggest;
      askDoubt();
    }));
  }

  function setupGlobalKeys() {
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && doubtOpen) { doubtOpen = false; renderDoubtPanel(); }
      if (state.screen === 'quiz' || state.screen === 'boss') {
        if (!state.answerShown && ['1','2','3','4'].includes(event.key)) {
          const target = Number(event.key) - 1;
          const question = state.screen === 'boss' ? state.bossQuestions[state.bossIndex] : state.currentQuestions[state.questionIndex];
          if (target < question.options.length) submitAnswer(target, state.screen === 'boss');
        }
        if (state.answerShown && event.key === 'Enter') nextQuestion(state.screen === 'boss');
      }
    });
  }

  window.addEventListener('online', () => { if (adminOpen && adminUnlocked) loadAdminProgress(); });
  window.addEventListener('kitten-sync-status', event => { adminSyncMessage = event.detail?.state === 'synced' ? 'Latest progress synced successfully' : 'Progress is saved locally and waiting to sync'; });
  window.setInterval(() => { if (adminOpen && adminUnlocked && navigator.onLine) loadAdminProgress(); }, 15000);

  function boot() {
    loadState();
    setupDoubt();
    setupGlobalKeys();
    if (!timerHandle) timerHandle = window.setInterval(tickClock, 1000);
    render();
  }

  boot();
})();
