(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const STORAGE_KEY = 'a-little-universe-kitten-ai-quest-v2';
  const FULL_BUDGET_SECONDS = 90 * 60;
  const ADMIN_PIN = '3245';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  if (!DATA || !Array.isArray(DATA.modules) || !DATA.modules.length) {
    const app = $('#app');
    if (app) app.innerHTML = '<main class="content-shell"><h1>The quest could not load.</h1><p>Please make sure content.js is in the same folder as index.html.</p></main>';
    return;
  }

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const formatTime = seconds => {
    const value = Math.max(0, Math.floor(Number(seconds) || 0));
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const secs = value % 60;
    return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}` : `${minutes}:${String(secs).padStart(2, '0')}`;
  };
  const formatDate = timestamp => {
    if (!timestamp) return 'Not synced yet';
    try { return new Date(timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); }
    catch (_) { return 'Recently'; }
  };
  const shuffle = items => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  function createDefaultState() {
    return {
      screen: 'home',
      returnScreen: 'intro',
      selectedIds: DATA.modules.map(module => module.id),
      routeIds: [],
      currentIndex: 0,
      cardIndex: 0,
      revealed: false,
      currentQuestions: [],
      questionIndex: 0,
      selectedAnswer: null,
      answerShown: false,
      bossQuestions: [],
      bossIndex: 0,
      completedIds: [],
      skippedIds: [],
      visitedIds: [],
      moduleStats: {},
      activity: [],
      missed: [],
      totalAnswered: 0,
      totalCorrect: 0,
      xp: 0,
      streak: 0,
      bestStreak: 0,
      elapsedSeconds: 0,
      timerRunning: false,
      started: false,
      routeLabel: 'Full 90-minute quest',
      lastActionAt: 0,
      lastSavedAt: 0
    };
  }

  function cleanState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;
    const merged = { ...base, ...raw };
    const validIds = new Set(DATA.modules.map(module => module.id));
    for (const key of ['selectedIds', 'routeIds', 'completedIds', 'skippedIds', 'visitedIds']) {
      merged[key] = Array.isArray(merged[key]) ? merged[key].filter(id => validIds.has(id)) : base[key];
    }
    for (const key of ['currentQuestions', 'bossQuestions', 'activity', 'missed']) {
      merged[key] = Array.isArray(merged[key]) ? merged[key] : base[key];
    }
    merged.moduleStats = merged.moduleStats && typeof merged.moduleStats === 'object' ? merged.moduleStats : {};
    merged.elapsedSeconds = Math.max(0, Number(merged.elapsedSeconds) || 0);
    merged.totalAnswered = Math.max(0, Number(merged.totalAnswered) || 0);
    merged.totalCorrect = Math.max(0, Number(merged.totalCorrect) || 0);
    merged.xp = Math.max(0, Number(merged.xp) || 0);
    merged.currentIndex = Math.max(0, Number(merged.currentIndex) || 0);
    merged.cardIndex = Math.max(0, Number(merged.cardIndex) || 0);
    merged.questionIndex = Math.max(0, Number(merged.questionIndex) || 0);
    merged.bossIndex = Math.max(0, Number(merged.bossIndex) || 0);
    merged.lastActionAt = Math.max(0, Number(merged.lastActionAt) || 0);
    merged.lastSavedAt = Math.max(0, Number(merged.lastSavedAt) || 0);
    if (merged.currentIndex >= merged.routeIds.length && merged.routeIds.length) merged.currentIndex = merged.routeIds.length - 1;
    if (!['home', 'picker', 'intro', 'learn', 'quiz', 'reward', 'boss-intro', 'boss', 'results'].includes(merged.screen)) merged.screen = 'home';
    // A browser reload restores the quest but does not count closed-tab time.
    merged.timerRunning = false;
    if (merged.started && merged.screen !== 'home' && merged.screen !== 'results') {
      merged.returnScreen = merged.screen;
      merged.screen = 'home';
    }
    return merged;
  }

  let state = createDefaultState();
  let clockStartedAt = null;
  let clockBase = 0;
  let lastTickPersistAt = 0;
  let adminOpen = false;
  let adminUnlocked = false;
  let adminResetOpen = false;
  let adminSnapshot = null;
  let adminUpdatedAt = null;
  let adminStatus = '';
  let adminRequestId = 0;
  let toastTimer = null;
  let doubtLastQuery = '';

  function moduleById(id) { return DATA.modules.find(module => module.id === id) || null; }
  function currentModule() { return moduleById(state.routeIds[state.currentIndex]); }
  function elapsedNow() {
    return clockStartedAt === null ? state.elapsedSeconds : clockBase + Math.floor((Date.now() - clockStartedAt) / 1000);
  }
  function plannedMinutes(ids) {
    const units = ids.reduce((sum, id) => sum + (moduleById(id)?.minutes || 0), 0);
    return units + 10;
  }

  function snapshotForCloud() {
    return {
      ...state,
      elapsedSeconds: elapsedNow(),
      timerRunning: false,
      currentQuestions: [],
      bossQuestions: [],
      lastSavedAt: Date.now()
    };
  }

  function saveLocal(sync = true) {
    state.elapsedSeconds = elapsedNow();
    state.timerRunning = clockStartedAt !== null;
    state.lastSavedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { console.warn('Local progress could not be saved:', error); showToast('Browser storage is full; the game is still playable.'); }
    if (sync && state.started && state.lastActionAt && window.KITTEN_SYNC?.schedule) {
      try { window.KITTEN_SYNC.schedule(snapshotForCloud()); }
      catch (error) { console.warn('Cloud sync queue could not be updated:', error); }
    }
  }

  function loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      state = cleanState(raw);
    } catch (error) {
      console.warn('Saved progress could not be restored:', error);
      state = createDefaultState();
    }
    clockBase = state.elapsedSeconds;
    clockStartedAt = null;
  }

  function track(type, moduleId = null, detail = '') {
    const module = moduleById(moduleId);
    const item = {
      type,
      moduleId,
      title: module?.title || (moduleId ? String(moduleId) : ''),
      detail: String(detail || ''),
      at: Date.now()
    };
    state.activity.unshift(item);
    state.activity = state.activity.slice(0, 65);
    state.lastActionAt = item.at;
  }

  function startClock() {
    if (clockStartedAt !== null || !state.started || state.screen === 'results') return;
    clockBase = state.elapsedSeconds;
    clockStartedAt = Date.now();
    state.timerRunning = true;
    updateClockDisplay();
  }

  function stopClock() {
    if (clockStartedAt !== null) state.elapsedSeconds = elapsedNow();
    clockBase = state.elapsedSeconds;
    clockStartedAt = null;
    state.timerRunning = false;
    updateClockDisplay();
  }

  function updateClockDisplay() {
    const elapsed = elapsedNow();
    const timer = $('#timer-now');
    const remaining = $('#timer-remaining');
    if (timer) timer.textContent = formatTime(elapsed);
    if (remaining) remaining.textContent = formatTime(Math.max(0, FULL_BUDGET_SECONDS - elapsed));
  }

  function tickClock() {
    updateClockDisplay();
    if (clockStartedAt === null) return;
    const now = Date.now();
    if (now - lastTickPersistAt >= 8000) {
      lastTickPersistAt = now;
      saveLocal(true);
    }
  }

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }

  function renderTopbar() {
    const routeLength = state.routeIds.length;
    const done = state.completedIds.filter(id => state.routeIds.includes(id)).length;
    const percent = routeLength ? Math.round(done / routeLength * 100) : 0;
    const showProgress = state.started && state.screen !== 'home' && state.screen !== 'picker';
    return `
      <header class="topbar">
        <a class="brand" href="#home" data-action="go-home" aria-label="Return to home">
          <span class="brand-mark">✦</span>
          <span><strong class="brand-name">A LITTLE UNIVERSE</strong><small class="brand-sub">AI study quest</small></span>
        </a>
        <div class="topbar-right">
          ${state.started ? `<div class="timer-pill" aria-label="Time spent"><span class="timer-dot"></span><span id="timer-now">${formatTime(elapsedNow())}</span><span class="timer-divider">/</span><span id="timer-remaining">${formatTime(Math.max(0, FULL_BUDGET_SECONDS - elapsedNow()))}</span></div>
          <button class="icon-button" type="button" data-action="toggle-pause" title="${clockStartedAt === null ? 'Resume timer' : 'Pause timer'}" aria-label="${clockStartedAt === null ? 'Resume timer' : 'Pause timer'}">${clockStartedAt === null ? '▶' : 'Ⅱ'}</button>` : ''}
          <button class="topbar-button" type="button" data-action="open-doubt">✧ Doubts</button>
          <button class="topbar-button admin" type="button" data-action="open-admin">⌘ Admin</button>
        </div>
      </header>
      ${showProgress ? `<div class="progress-strip"><div class="progress-track"><span style="width:${percent}%"></span></div><div class="progress-meta"><span>${done} / ${routeLength} missions cleared</span><span>${percent}%</span></div></div>` : ''}
    `;
  }

  function renderHome() {
    const hasResume = state.started && state.routeIds.length > 0;
    const stats = {
      ai: DATA.modules.filter(module => module.id.startsWith('ai')).length,
      employability: DATA.modules.filter(module => module.id.startsWith('em')).length,
      cards: DATA.modules.reduce((sum, module) => sum + module.cards.length, 0),
      questions: DATA.modules.reduce((sum, module) => sum + module.questions.length, 0) + DATA.bossQuestions.length
    };
    return `${renderTopbar()}
      <main class="home-shell">
        <section class="hero-card">
          <div class="hero-copy">
            <div class="eyebrow">✦ THE NIGHT-BEFORE REVISION EDITION</div>
            <h1>Hey, kitten.<br><em>Let's make AI easy.</em></h1>
            <p class="hero-lede">A little quest through the Class XI Artificial Intelligence syllabus. Tiny lessons, clever challenges and little wins — without the giant textbook spiral.</p>
            <div class="hero-actions">
              ${hasResume ? `<button class="primary-button" type="button" data-action="resume-quest">Resume your quest <span>↗</span></button>` : `<button class="primary-button" type="button" data-action="start-full">Start the 90-minute quest <span>↗</span></button>`}
              <button class="secondary-button" type="button" data-action="open-picker">Choose chapters</button>
              ${hasResume ? `<button class="text-button" type="button" data-action="new-quest">Start a new quest instead</button>` : ''}
            </div>
            <div class="hero-meta"><span>◷ About 88–90 minutes</span><span>✧ ${DATA.modules.length} syllabus units</span><span>♡ Offline-ready</span></div>
          </div>
          <div class="hero-art" aria-hidden="true">
            <div class="orbit"></div><div class="orbit orbit-two"></div>
            <div class="planet"><span class="planet-face">✦</span></div>
            <span class="float-star star-a">✦</span><span class="float-star star-b">✧</span><span class="float-star star-c">✦</span>
            <div class="planet-label">${stats.ai} AI + ${stats.employability}<br>skill missions</div>
          </div>
        </section>
        <section class="home-grid">
          <article class="info-panel">
            <div class="panel-heading"><div><span class="section-kicker">THE ROUTE</span><h2>One quest. The whole syllabus.</h2></div><span class="panel-icon">⌁</span></div>
            <div class="route-stat-row"><div><strong>${stats.ai}</strong><span>AI units</span></div><div><strong>${stats.employability}</strong><span>Employability units</span></div><div><strong>${stats.questions}</strong><span>questions</span></div></div>
            <p class="muted-copy">Every unit has quick recall cards, a focused quiz and an individual reward. Python and Machine Learning receive longer revision sections.</p>
            <div class="unit-preview"><span class="unit-dot dot-purple"></span> AI foundations <span class="unit-line"></span><span class="unit-dot dot-peach"></span> Data & ML <span class="unit-line"></span><span class="unit-dot dot-green"></span> Ethics & skills</div>
          </article>
          <article class="info-panel">
            <div class="panel-heading"><div><span class="section-kicker">HOW TO PLAY</span><h2>Learn a little. Prove a little.</h2></div><span class="panel-icon">✳</span></div>
            <div class="step-list">
              <div><span class="step-number">01</span><p>Flip the notes<small>Try to recall the answer before revealing it.</small></p></div>
              <div><span class="step-number">02</span><p>Clear the mini-quiz<small>Get explanations immediately after each answer.</small></p></div>
              <div><span class="step-number">03</span><p>Collect memory capsules<small>Small rewards unlock after each mission.</small></p></div>
            </div>
          </article>
        </section>
        <section class="bottom-note"><span class="note-spark">✧</span><p><b>One small rule, kitten:</b> don't race through the answers. Try to remember first. That's where the learning happens.</p><span class="note-sign">♡</span></section>
        <footer class="home-footer"><span>Made with care, for one very specific kitten.</span><span>Cosmic-latte edition · Offline-ready</span></footer>
      </main>`;
  }

  function renderPicker() {
    const groups = [
      { label: 'Part B · Subject-specific AI skills', ids: DATA.modules.filter(module => module.id.startsWith('ai')).map(module => module.id) },
      { label: 'Part A · Employability skills', ids: DATA.modules.filter(module => module.id.startsWith('em')).map(module => module.id) }
    ];
    return `${renderTopbar()}<main class="content-shell">
      <button class="back-link" type="button" data-action="go-home">← Back to home</button>
      <div class="page-heading"><span class="section-kicker">BUILD YOUR ROUTE</span><h1>Pick your missions, kitten.</h1><p>All ${DATA.modules.length} units are selected by default. Choose only the chapters you want to revise right now.</p></div>
      <div class="picker-toolbar"><span><b>${state.selectedIds.length}</b> of ${DATA.modules.length} units selected</span><div><button class="text-button" type="button" data-action="select-all">Select all</button><button class="text-button" type="button" data-action="select-none">Clear all</button></div></div>
      ${groups.map(group => `<section class="pick-group"><h2>${escapeHTML(group.label)}</h2><div class="pick-grid">${group.ids.map(id => {
        const module = moduleById(id);
        const checked = state.selectedIds.includes(id);
        return `<label class="pick-card ${checked ? 'is-selected' : ''}"><input type="checkbox" data-pick="${escapeHTML(id)}" ${checked ? 'checked' : ''}><span class="pick-check">${checked ? '✓' : ''}</span><span class="pick-main"><b>${escapeHTML(module.unit)} · ${escapeHTML(module.title)}</b><small>${escapeHTML(module.short)}</small></span><span class="pick-time">${module.minutes}m</span></label>`;
      }).join('')}</div></section>`).join('')}
      <div class="picker-footer"><div><strong>Estimated time: ${plannedMinutes(state.selectedIds)} min</strong><small>Includes a final mixed boss round. Skip any mission while playing.</small></div><button class="primary-button" type="button" data-action="start-custom" ${state.selectedIds.length ? '' : 'disabled'}>Start selected missions <span>↗</span></button></div>
    </main>`;
  }

  function renderIntro() {
    const module = currentModule();
    if (!module) return renderHome();
    const number = String(state.currentIndex + 1).padStart(2, '0');
    return `${renderTopbar()}<main class="content-shell">
      <button class="back-link" type="button" data-action="go-home">← Back to home</button>
      <div class="mission-heading"><div><span class="section-kicker">${escapeHTML(module.group)} · ${escapeHTML(module.unit)}</span><h1>${escapeHTML(module.title)}</h1><p>${escapeHTML(module.short)}</p></div><div class="mission-stamp"><b>${number}</b><small>MISSION</small></div></div>
      <section class="mission-intro-card">
        <p class="mission-overview">${escapeHTML(module.overview)}</p>
        <h3 class="keyword-heading">Exam keywords to recognise</h3>
        <div class="keyword-list">${module.keywords.map(keyword => `<span class="keyword">${escapeHTML(keyword)}</span>`).join('')}</div>
        <div class="mission-actions"><button class="primary-button" type="button" data-action="begin-learn">Start recall cards <span>↗</span></button><button class="secondary-button" type="button" data-action="skip-module">Skip this mission</button></div>
      </section>
    </main>`;
  }

  function renderLearn() {
    const module = currentModule();
    if (!module) return renderHome();
    const card = module.cards[Math.min(state.cardIndex, module.cards.length - 1)];
    return `${renderTopbar()}<main class="content-shell">
      <button class="back-link" type="button" data-action="go-home">← Save & return home</button>
      <div class="study-heading"><div><span class="section-kicker">${escapeHTML(module.unit)} · ${escapeHTML(module.title)}</span><h1>Recall before you reveal.</h1></div><span class="phase-pill">RECALL CARDS · ${state.cardIndex + 1}/${module.cards.length}</span></div>
      <section class="study-card ${state.revealed ? 'is-revealed' : ''}">
        <div class="card-count">${state.revealed ? 'THE EXPLANATION' : 'TRY TO REMEMBER'}</div>
        <h2>${escapeHTML(card.front)}</h2>
        ${state.revealed ? `<p>${escapeHTML(card.back)}</p>` : `<div class="card-hint">Take a moment to say the answer in your own words.</div>`}
      </section>
      <div class="flashcard-actions">
        ${!state.revealed ? `<button class="primary-button" type="button" data-action="reveal-card">Reveal explanation <span>↗</span></button>` : `<button class="primary-button" type="button" data-action="got-it">I remember this · Next <span>→</span></button><button class="secondary-button" type="button" data-action="review-again">Need another look</button>`}
        <button class="text-button" type="button" data-action="skip-to-quiz">Skip remaining cards → quiz</button>
      </div>
    </main>`;
  }

  function renderQuiz(isBoss = false) {
    const questions = isBoss ? state.bossQuestions : state.currentQuestions;
    const index = isBoss ? state.bossIndex : state.questionIndex;
    const question = questions[index];
    if (!question) return renderHome();
    const module = isBoss ? null : currentModule();
    const selected = state.selectedAnswer;
    const feedback = state.answerShown ? `<div class="answer-feedback ${selected === question.answer ? 'good' : 'bad'}"><strong>${selected === question.answer ? 'Correct. Nice one!' : 'Not quite — remember this distinction.'}</strong>${escapeHTML(question.why)}</div>` : '';
    return `${renderTopbar()}<main class="content-shell">
      <button class="back-link" type="button" data-action="go-home">← Save & return home</button>
      <div class="study-heading"><div><span class="section-kicker">${isBoss ? 'FINAL BOSS · MIXED REVISION' : `${escapeHTML(module?.unit || '')} · MINI QUIZ`}</span><h1>${isBoss ? 'One last constellation.' : 'Show what stayed with you.'}</h1></div><span class="phase-pill">QUESTION ${index + 1}/${questions.length}</span></div>
      <div class="quiz-topline"><span>${isBoss ? 'Mixed syllabus challenge' : escapeHTML(module?.title || '')}</span><span>${state.totalCorrect} correct so far</span></div>
      <section class="question-card">
        <div class="question-label">${isBoss ? 'FINAL CHALLENGE' : 'CHECKPOINT'}</div>
        <h2>${escapeHTML(question.question)}</h2>
        <div class="answer-options">${question.options.map((option, optionIndex) => {
          const isCorrect = state.answerShown && optionIndex === question.answer;
          const isWrong = state.answerShown && optionIndex === selected && selected !== question.answer;
          return `<button class="answer-option ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}" type="button" data-answer-index="${optionIndex}" ${state.answerShown ? 'disabled' : ''}><span class="answer-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${escapeHTML(option)}</span></button>`;
        }).join('')}</div>
        ${feedback}
        <div class="question-footer"><small>${state.answerShown ? 'Read the explanation, then continue.' : 'Choose the best answer. You can use keys 1–4 too.'}</small>${state.answerShown ? `<button class="primary-button" type="button" data-action="next-question">${index === questions.length - 1 ? (isBoss ? 'See results' : 'Complete mission') : 'Next question'} <span>→</span></button>` : ''}</div>
      </section>
      ${!isBoss ? `<div class="mission-actions"><button class="text-button" type="button" data-action="skip-module">Skip this mission</button></div>` : ''}
    </main>`;
  }

  function renderReward() {
    const module = currentModule();
    if (!module) return renderHome();
    const stats = state.moduleStats[module.id] || { answered: 0, correct: 0 };
    const accuracy = stats.answered ? Math.round(stats.correct / stats.answered * 100) : 0;
    return `${renderTopbar()}<main class="content-shell reward-shell">
      <section class="reward-card">
        <div class="reward-medal">✦</div>
        <span class="section-kicker">MEMORY CAPSULE UNLOCKED</span>
        <h1>Mission cleared, kitten.</h1>
        <p class="reward-subtitle">${escapeHTML(module.title)} · a little more of the syllabus is yours now.</p>
        <div class="reward-stats"><div><b>${stats.correct}/${stats.answered}</b><small>quiz answers correct</small></div><div><b>${accuracy}%</b><small>mission accuracy</small></div><div><b>${state.xp}</b><small>total XP</small></div></div>
        <div class="memory-capsule"><div class="capsule-heading">✧ A LITTLE MEMORY FOR YOU</div><p>${escapeHTML(module.reward || 'A little win, saved in your universe.')}</p></div>
        <div class="reward-actions"><button class="primary-button" type="button" data-action="continue-route">Continue the quest <span>↗</span></button><button class="secondary-button" type="button" data-action="go-home">Take a little break</button></div>
      </section>
    </main>`;
  }

  function renderBossIntro() {
    return `${renderTopbar()}<main class="content-shell reward-shell"><section class="reward-card"><div class="reward-medal">♛</div><span class="section-kicker">THE FINAL BOSS</span><h1>All the little missions, together.</h1><p class="reward-subtitle">A mixed set of ${DATA.bossQuestions.length} questions from across the syllabus. No new notes here — just recall.</p><div class="reward-stats"><div><b>${state.completedIds.length}</b><small>missions cleared</small></div><div><b>${state.xp}</b><small>XP earned</small></div><div><b>${formatTime(elapsedNow())}</b><small>time so far</small></div></div><div class="reward-actions"><button class="primary-button" type="button" data-action="start-boss">Face the final boss <span>↗</span></button><button class="secondary-button" type="button" data-action="go-home">Pause here</button></div></section></main>`;
  }

  function renderResults() {
    const accuracy = state.totalAnswered ? Math.round(state.totalCorrect / state.totalAnswered * 100) : 0;
    const cleared = state.completedIds.length;
    const skipped = state.skippedIds.length;
    return `${renderTopbar()}<main class="content-shell"><section class="results-card"><span class="section-kicker">QUEST COMPLETE</span><h1>Look at you, kitten.</h1><p class="results-lede">You made it through your selected AI revision route. Here's your little universe of progress.</p><div class="results-grid"><div><b>${cleared}</b><small>missions cleared</small></div><div><b>${state.totalCorrect}/${state.totalAnswered}</b><small>correct answers</small></div><div><b>${accuracy}%</b><small>overall accuracy</small></div><div><b>${formatTime(elapsedNow())}</b><small>time spent</small></div></div><div class="admin-notice">${skipped ? `${skipped} mission(s) were skipped. You can always revisit them.` : 'Every selected mission was attempted. Nicely done.'} ${state.missed.length ? `${state.missed.length} question(s) have been saved for another look.` : 'No missed answers were recorded.'}</div><div class="results-actions"><button class="primary-button" type="button" data-action="download-summary">Download results <span>↓</span></button><button class="secondary-button" type="button" data-action="new-quest">Play again</button><button class="text-button" type="button" data-action="open-picker">Choose chapters</button></div></section></main>`;
  }

  function render() {
    const app = $('#app');
    if (!app) return;
    let content;
    switch (state.screen) {
      case 'picker': content = renderPicker(); break;
      case 'intro': content = renderIntro(); break;
      case 'learn': content = renderLearn(); break;
      case 'quiz': content = renderQuiz(false); break;
      case 'reward': content = renderReward(); break;
      case 'boss-intro': content = renderBossIntro(); break;
      case 'boss': content = renderQuiz(true); break;
      case 'results': content = renderResults(); break;
      case 'home':
      default: content = renderHome(); break;
    }
    app.innerHTML = content;
    updateClockDisplay();
  }

  function startNewQuest(ids, label) {
    const validIds = DATA.modules.map(module => module.id).filter(id => ids.includes(id));
    if (!validIds.length) { showToast('Choose at least one chapter first.'); return; }
    stopClock();
    const selected = [...validIds];
    state = createDefaultState();
    state.selectedIds = selected;
    state.routeIds = selected;
    state.routeLabel = label || (selected.length === DATA.modules.length ? 'Full 90-minute quest' : 'Custom quest');
    state.started = true;
    state.screen = 'intro';
    state.returnScreen = 'intro';
    state.lastActionAt = Date.now();
    state.activity = [{ type: 'quest-started', moduleId: null, title: '', detail: state.routeLabel, at: state.lastActionAt }];
    state.visitedIds = [];
    enterCurrentModule(false);
    startClock();
    saveLocal(true);
    render();
  }

  function enterCurrentModule(trackEntry = true) {
    const module = currentModule();
    if (!module) { state.screen = 'boss-intro'; return; }
    if (!state.visitedIds.includes(module.id)) state.visitedIds.push(module.id);
    if (trackEntry) track('mission-opened', module.id, 'Opened mission');
    state.screen = 'intro';
    state.cardIndex = 0;
    state.revealed = false;
    state.currentQuestions = [];
    state.questionIndex = 0;
    state.selectedAnswer = null;
    state.answerShown = false;
  }

  function beginLearn() {
    const module = currentModule();
    if (!module) return;
    state.screen = 'learn';
    state.cardIndex = 0;
    state.revealed = false;
    track('recall-started', module.id, 'Started recall cards');
    saveLocal(true);
    render();
  }

  function revealCard() {
    state.revealed = true;
    saveLocal(false);
    render();
  }

  function nextCard(gotIt) {
    const module = currentModule();
    if (!module) return;
    if (gotIt) state.xp += 2;
    track('card-reviewed', module.id, `Recall card ${state.cardIndex + 1}/${module.cards.length}`);
    if (state.cardIndex < module.cards.length - 1) {
      state.cardIndex += 1;
      state.revealed = false;
      saveLocal(true);
      render();
    } else beginQuiz();
  }

  function beginQuiz() {
    const module = currentModule();
    if (!module) return;
    state.currentQuestions = shuffle(module.questions.map(question => ({ ...question })));
    state.questionIndex = 0;
    state.selectedAnswer = null;
    state.answerShown = false;
    state.screen = 'quiz';
    track('quiz-started', module.id, `Started ${state.currentQuestions.length}-question quiz`);
    saveLocal(true);
    render();
  }

  function submitAnswer(answerIndex, isBoss = false) {
    const questions = isBoss ? state.bossQuestions : state.currentQuestions;
    const index = isBoss ? state.bossIndex : state.questionIndex;
    const question = questions[index];
    if (!question || state.answerShown) return;
    const answer = Number(answerIndex);
    state.selectedAnswer = answer;
    state.answerShown = true;
    state.totalAnswered += 1;
    const correct = answer === question.answer;
    if (correct) {
      state.totalCorrect += 1;
      state.xp += 5;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 0;
      state.missed.unshift({ question: question.question, correct: question.options[question.answer], why: question.why, at: Date.now() });
      state.missed = state.missed.slice(0, 35);
    }
    const module = isBoss ? null : currentModule();
    if (module) {
      if (!state.moduleStats[module.id]) state.moduleStats[module.id] = { answered: 0, correct: 0 };
      state.moduleStats[module.id].answered += 1;
      if (correct) state.moduleStats[module.id].correct += 1;
    }
    track('answer', module?.id || null, `${correct ? 'Correct' : 'Incorrect'} · ${question.question}`);
    saveLocal(true);
    render();
  }

  function nextQuestion(isBoss = false) {
    if (isBoss) {
      if (state.bossIndex < state.bossQuestions.length - 1) {
        state.bossIndex += 1;
        state.selectedAnswer = null;
        state.answerShown = false;
        saveLocal(true);
        render();
      } else finishQuest();
      return;
    }
    if (state.questionIndex < state.currentQuestions.length - 1) {
      state.questionIndex += 1;
      state.selectedAnswer = null;
      state.answerShown = false;
      saveLocal(true);
      render();
    } else finishModule();
  }

  function finishModule() {
    const module = currentModule();
    if (!module) return;
    if (!state.completedIds.includes(module.id)) state.completedIds.push(module.id);
    state.skippedIds = state.skippedIds.filter(id => id !== module.id);
    state.screen = 'reward';
    track('mission-completed', module.id, 'Completed mission');
    saveLocal(true);
    render();
  }

  function skipModule() {
    const module = currentModule();
    if (!module) return;
    if (!state.skippedIds.includes(module.id) && !state.completedIds.includes(module.id)) state.skippedIds.push(module.id);
    track('mission-skipped', module.id, 'Skipped mission');
    advanceRoute();
  }

  function advanceRoute() {
    if (state.currentIndex < state.routeIds.length - 1) {
      state.currentIndex += 1;
      enterCurrentModule(true);
    } else {
      state.screen = 'boss-intro';
      track('missions-finished', null, 'Reached the final boss');
    }
    saveLocal(true);
    render();
  }

  function beginBoss() {
    state.bossQuestions = shuffle(DATA.bossQuestions.map(question => ({ ...question })));
    state.bossIndex = 0;
    state.selectedAnswer = null;
    state.answerShown = false;
    state.screen = 'boss';
    track('final-boss-started', null, 'Started final boss');
    saveLocal(true);
    render();
  }

  function finishQuest() {
    state.screen = 'results';
    stopClock();
    track('quest-completed', null, 'Completed the final boss');
    saveLocal(true);
    render();
  }

  function goHome() {
    if (state.screen !== 'home' && state.screen !== 'picker') state.returnScreen = state.screen;
    state.screen = 'home';
    saveLocal(true);
    render();
  }

  function resumeQuest() {
    if (!state.started || !state.routeIds.length) return;
    const resumable = ['intro', 'learn', 'quiz', 'reward', 'boss-intro', 'boss'];
    state.screen = resumable.includes(state.returnScreen) ? state.returnScreen : 'intro';
    startClock();
    track('quest-resumed', currentModule()?.id || null, 'Resumed quest');
    saveLocal(true);
    render();
  }

  function newQuest() {
    state = createDefaultState();
    clockStartedAt = null;
    clockBase = 0;
    saveLocal(false);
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
      ...(state.missed.length ? state.missed.map((item, index) => `${index + 1}. ${item.question}\n   Correct: ${item.correct}\n   Why: ${item.why}`) : ['No missed questions recorded.'])
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'kitten-ai-quest-results.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // ---------- Doubt engine: local full-text search, no network dependency ----------
  const STOP_WORDS = new Set(['what','is','are','the','a','an','of','to','for','in','on','how','does','do','i','you','it','this','that','and','or','with','from','me','explain','tell','about','please','can','be','my','which','why','when','where','who','difference','between','give','show','define','meaning','means']);
  const ALIASES = {
    knn: 'k nearest neighbours nearest neighbor instance based classification regression',
    kmeans: 'k means k-means clustering centroid unsupervised',
    cv: 'computer vision image video visual', nlp: 'natural language processing language text speech',
    nlu: 'natural language understanding meaning intent', nlg: 'natural language generation produce text',
    csv: 'comma separated values file dataset', ml: 'machine learning', dl: 'deep learning neural network',
    sdg: 'sustainable development goals', '5w1h': 'who what where when why how',
    'ai bias': 'training data algorithmic cognitive bias fairness', mean: 'average arithmetic mean',
    median: 'middle value sorted data', mode: 'most frequent value', std: 'standard deviation variance',
    writer: 'libreoffice writer word processor document', smart: 'specific measurable achievable realistic time-bound goal',
    python: 'programming language variable loop list tuple dictionary function', ethics: 'fairness privacy transparency explainability robustness accountability',
    regression: 'predict continuous numerical value', classification: 'predict category class label', clustering: 'group similar unlabelled observations'
  };
  function normalise(text) {
    let clean = String(text || '').toLowerCase().replace(/[^a-z0-9+.#-]/g, ' ');
    Object.entries(ALIASES).forEach(([key, replacement]) => { if (clean.includes(key)) clean += ` ${replacement}`; });
    return clean.split(/\s+/).filter(token => token.length > 1 && !STOP_WORDS.has(token));
  }
  function searchDoubts(query) {
    const terms = [...new Set(normalise(query))];
    if (!terms.length) return [];
    const hits = [];
    DATA.modules.forEach(module => {
      const documents = [];
      module.cards.forEach(card => documents.push({ title: card.front, body: card.back, type: 'RECALL NOTE' }));
      module.questions.forEach(question => documents.push({ title: question.question, body: `${question.options[question.answer]}. ${question.why}`, type: 'QUESTION EXPLANATION' }));
      documents.push({ title: module.title, body: `${module.overview} ${module.keywords.join(' ')}`, type: 'UNIT OVERVIEW' });
      documents.forEach(doc => {
        const title = doc.title.toLowerCase();
        const body = doc.body.toLowerCase();
        const haystack = `${title} ${body} ${module.keywords.join(' ').toLowerCase()}`;
        let score = 0;
        terms.forEach(term => {
          if (title.includes(term)) score += 4;
          else if (haystack.includes(term)) score += 1.5;
          if (module.keywords.some(keyword => keyword.toLowerCase() === term)) score += 3;
        });
        const phrase = String(query).toLowerCase().trim();
        if (phrase.length > 3 && title.includes(phrase)) score += 8;
        if (score > 0) hits.push({ score, module, doc });
      });
    });
    return hits.sort((a, b) => b.score - a.score).slice(0, 5);
  }
  function askDoubt(queryOverride) {
    const input = $('#doubt-input');
    const query = String(queryOverride ?? input?.value ?? '').trim();
    const output = $('#doubt-results');
    if (!query || !output) return;
    doubtLastQuery = query;
    if (input && queryOverride) input.value = query;
    const hits = searchDoubts(query);
    if (!hits.length || hits[0].score < 2) {
      output.innerHTML = `<div class="doubt-empty"><b>I couldn't find a close match yet.</b><p>Try a textbook keyword such as “KNN”, “mean vs median”, “5W1H”, “Python list”, “NLP phases”, “regression” or “AI bias”.</p></div>`;
      return;
    }
    output.innerHTML = `<p class="doubt-intro">Closest matches from the included revision material:</p>${hits.map((hit, index) => `<article class="doubt-result"><span class="doubt-result-label">${index === 0 ? 'BEST MATCH' : 'RELATED'} · ${escapeHTML(hit.module.unit)} · ${escapeHTML(hit.doc.type)}</span><h3>${escapeHTML(hit.doc.title)}</h3><p>${escapeHTML(hit.doc.body)}</p><small>${escapeHTML(hit.module.title)}</small></article>`).join('')}`;
  }
  function openDoubt() {
    const panel = $('#doubt-panel');
    if (!panel) return;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    if (doubtLastQuery) $('#doubt-input').value = doubtLastQuery;
    window.setTimeout(() => $('#doubt-input')?.focus(), 40);
  }
  function closeDoubt() {
    const panel = $('#doubt-panel');
    if (!panel) return;
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
  }

  // ---------- Admin: remote-only dashboard + PIN-confirmed shared reset ----------
  function openAdmin() {
    adminOpen = true;
    adminUnlocked = false;
    adminResetOpen = false;
    adminSnapshot = null;
    adminUpdatedAt = null;
    adminStatus = window.KITTEN_SYNC?.configured ? 'Enter the PIN to view shared progress.' : 'Firebase is not configured. Keep your existing sync-config.js beside index.html.';
    renderAdmin();
    window.setTimeout(() => $('#admin-pin')?.focus(), 50);
  }
  function closeAdmin() {
    adminOpen = false;
    adminUnlocked = false;
    adminResetOpen = false;
    adminRequestId += 1;
    renderAdmin();
  }
  function renderAdmin() {
    const root = $('#admin-root');
    if (!root) return;
    if (!adminOpen) { root.innerHTML = ''; return; }
    if (!adminUnlocked) {
      root.innerHTML = `<div class="admin-layer is-open" data-action="close-admin"><section class="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-title"><div class="admin-head"><div><span class="section-kicker">PRIVATE CORNER</span><h2 id="admin-title">Quest admin</h2></div><button class="icon-button" type="button" data-action="close-admin" aria-label="Close admin panel">×</button></div><p class="admin-subtitle">This dashboard reads the shared progress from Firebase. Enter your numeric PIN to continue.</p><form id="admin-pin-form" class="admin-login"><h3>Unlock your dashboard</h3><label for="admin-pin">ADMIN PIN</label><input id="admin-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="Enter numeric PIN" required><p id="admin-pin-error" class="admin-error" aria-live="polite"></p><button class="primary-button" type="submit">Unlock dashboard ↗</button></form><p class="admin-sync-status">${escapeHTML(adminStatus)}</p></section></div>`;
      return;
    }
    const progress = adminSnapshot?.snapshot || null;
    const modules = DATA.modules;
    const completedIds = Array.isArray(progress?.completedIds) ? progress.completedIds : [];
    const skippedIds = Array.isArray(progress?.skippedIds) ? progress.skippedIds : [];
    const visitedIds = Array.isArray(progress?.visitedIds) ? progress.visitedIds : [];
    const routeIds = Array.isArray(progress?.routeIds) ? progress.routeIds : [];
    const answered = Number(progress?.totalAnswered) || 0;
    const correct = Number(progress?.totalCorrect) || 0;
    const accuracy = answered ? Math.round(correct / answered * 100) : 0;
    const elapsed = Number(progress?.elapsedSeconds) || 0;
    const activeScreens = ['intro', 'learn', 'quiz', 'reward'];
    const activeId = progress?.started && activeScreens.includes(progress.screen) && routeIds.length ? routeIds[Number(progress.currentIndex) || 0] : null;
    const activeModule = moduleById(activeId);
    const missionCount = routeIds.length || Number(progress?.selectedIds?.length) || 0;
    const completion = missionCount ? Math.round(completedIds.length / missionCount * 100) : 0;
    const noSession = !progress || (!progress.started && !progress.activity?.length && !completedIds.length && !answered);
    const activity = Array.isArray(progress?.activity) ? progress.activity.slice(0, 12) : [];
    const activityHTML = activity.length ? activity.map(item => `<div class="activity-item"><span>${escapeHTML(activityLabel(item))}${item.title ? ` · ${escapeHTML(item.title)}` : ''}${item.detail ? ` — ${escapeHTML(item.detail)}` : ''}</span><small class="activity-time">${formatDate(item.at)}</small></div>`).join('') : '<p class="admin-sync-status">No activity recorded yet.</p>';
    const chapterHTML = modules.map(module => {
      const done = completedIds.includes(module.id);
      const skipped = skippedIds.includes(module.id);
      const visited = visitedIds.includes(module.id);
      const active = activeId === module.id && !done && !skipped;
      const status = done ? 'Completed' : skipped ? 'Skipped' : active ? 'In progress' : visited ? 'Started' : 'Not started';
      return `<div class="admin-unit-row"><span class="admin-status-dot ${done ? 'done' : skipped ? 'skipped' : active || visited ? 'active' : ''}"></span><span class="admin-unit-name">${escapeHTML(module.title)}</span><small class="admin-unit-status">${status}</small></div>`;
    }).join('');
    root.innerHTML = `<div class="admin-layer is-open" data-action="close-admin"><section class="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-title"><div class="admin-head"><div><span class="section-kicker">PRIVATE CORNER</span><h2 id="admin-title">Quest admin</h2></div><button class="icon-button" type="button" data-action="close-admin" aria-label="Close admin panel">×</button></div>
      <p class="admin-subtitle">${noSession ? 'Waiting for Soha’s first synced session.' : 'Shared cloud progress'} · Last sync: ${formatDate(adminUpdatedAt)}</p>
      <div class="admin-stats"><div class="admin-stat"><b>${completedIds.length}/${missionCount || DATA.modules.length}</b><small>missions cleared</small></div><div class="admin-stat"><b>${Number(progress?.xp) || 0}</b><small>XP earned</small></div><div class="admin-stat"><b>${accuracy}%</b><small>quiz accuracy</small></div><div class="admin-stat"><b>${formatTime(elapsed)}</b><small>time spent</small></div></div>
      <div class="admin-section"><h3>Chapter-by-chapter progress · ${completion}% complete</h3><div class="admin-unit-list">${chapterHTML}</div></div>
      <div class="admin-section"><h3>Session details</h3><div class="admin-details"><span>Questions answered: <b>${answered}</b></span><span>Correct: <b>${correct}</b></span><span>Skipped: <b>${skippedIds.length}</b></span><span>Best streak: <b>${Number(progress?.bestStreak) || 0}</b></span><span>Current chapter: <b>${activeModule ? escapeHTML(activeModule.title) : noSession ? 'Not started' : 'Between missions / finished'}</b></span><span>Route: <b>${escapeHTML(progress?.routeLabel || 'Not started')}</b></span></div></div>
      <div class="admin-section"><h3>Recent activity</h3><div class="activity-list">${activityHTML}</div></div>
      <p class="admin-sync-status" id="admin-sync-status">${escapeHTML(adminStatus)}</p>
      <div class="admin-actions"><button class="secondary-button" type="button" data-action="admin-refresh">Refresh progress ↻</button><button class="secondary-button" type="button" data-action="admin-lock">Lock admin panel</button><button class="danger-button" type="button" data-action="reset-open">Reset shared progress</button></div>
      ${adminResetOpen ? `<form id="admin-reset-form" class="reset-form"><b>Reset the shared quest?</b><p>This clears the shared dashboard and invalidates older offline progress. Soha’s device will clear its saved quest when it reconnects.</p><label for="reset-pin">Enter admin PIN again</label><input id="reset-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="Numeric PIN" required><label class="reset-check"><input id="reset-confirm" type="checkbox" required><span>I understand that all shared test progress will be erased.</span></label><p id="reset-error" class="admin-error" aria-live="polite"></p><div class="reset-actions"><button class="danger-button" type="submit">Confirm reset</button><button class="secondary-button" type="button" data-action="reset-cancel">Cancel</button></div></form>` : ''}
      <div class="admin-notice"><b>Offline behaviour:</b> gameplay and local saving continue without internet. Changes queue on the player’s device and sync after reconnecting. The dashboard shows the latest cloud copy.</div>
      </section></div>`;
  }

  function activityLabel(item) {
    const labels = {
      'quest-started': 'Started a new quest', 'quest-resumed': 'Resumed the quest', 'mission-opened': 'Opened chapter',
      'recall-started': 'Started recall cards', 'card-reviewed': 'Reviewed a recall card', 'quiz-started': 'Started a chapter quiz',
      answer: 'Answered a question', 'mission-completed': 'Completed chapter', 'mission-skipped': 'Skipped chapter',
      'missions-finished': 'Reached final boss', 'final-boss-started': 'Started final boss', 'quest-completed': 'Finished the quest'
    };
    return labels[item?.type] || String(item?.type || 'Activity').replaceAll('-', ' ');
  }

  async function fetchAdminProgress() {
    if (!adminOpen || !adminUnlocked) return;
    const requestId = ++adminRequestId;
    if (!window.KITTEN_SYNC?.configured) {
      adminStatus = 'Cloud sync is not configured. Keep the existing sync-config.js beside index.html.';
      renderAdmin();
      return;
    }
    if (!navigator.onLine) {
      adminStatus = 'You are offline. The dashboard needs a connection to read shared progress.';
      renderAdmin();
      return;
    }
    adminStatus = 'Reading the latest shared progress…';
    renderAdmin();
    try {
      const remote = await window.KITTEN_SYNC.getProgress();
      if (requestId !== adminRequestId || !adminOpen || !adminUnlocked) return;
      adminSnapshot = remote;
      adminUpdatedAt = remote?.updatedAt || remote?.resetAt || null;
      adminStatus = remote?.snapshot ? 'Latest shared progress loaded.' : remote?.resetAt ? 'Shared progress has been reset. Waiting for a new session.' : 'No synced progress yet. Once the player opens the game online and plays, it will appear here.';
      renderAdmin();
    } catch (error) {
      if (requestId !== adminRequestId) return;
      adminStatus = error?.message || 'Could not read shared progress. Check your Firebase setup.';
      renderAdmin();
    }
  }

  async function resetSharedProgress(form) {
    const pin = $('#reset-pin', form)?.value || '';
    const confirm = $('#reset-confirm', form)?.checked;
    const error = $('#reset-error', form);
    if (pin !== ADMIN_PIN) {
      if (error) error.textContent = 'That PIN did not match. Nothing was reset.';
      $('#reset-pin', form)?.select();
      return;
    }
    if (!confirm) {
      if (error) error.textContent = 'Please confirm that you understand the reset.';
      return;
    }
    const submit = $('button[type="submit"]', form);
    if (submit) { submit.disabled = true; submit.textContent = 'Resetting…'; }
    try {
      await window.KITTEN_SYNC.resetProgress();
      resetLocalState('admin');
      adminSnapshot = { snapshot: null, updatedAt: Date.now(), resetAt: Date.now(), source: 'cloud' };
      adminUpdatedAt = adminSnapshot.updatedAt;
      adminStatus = 'Shared progress reset successfully. Older offline queues will be discarded when devices reconnect.';
      adminResetOpen = false;
      renderAdmin();
      showToast('Shared progress reset. The game is ready for a clean test.');
    } catch (error) {
      adminStatus = error?.message || 'Reset failed. Check your connection and Firebase rules.';
      if (submit) { submit.disabled = false; submit.textContent = 'Confirm reset'; }
      if ($('#reset-error')) $('#reset-error').textContent = adminStatus;
    }
  }

  function resetLocalState(source) {
    stopClock();
    state = createDefaultState();
    clockBase = 0;
    clockStartedAt = null;
    try { localStorage.removeItem(STORAGE_KEY); }
    catch (error) { console.warn('Could not clear local progress:', error); }
    render();
    if (source !== 'admin') showToast('A shared reset arrived. This device is ready for a fresh quest.');
  }

  function handleCloudReset(event) {
    const resetAt = Number(event?.detail?.resetAt) || 0;
    if (!resetAt || resetAt < (Number(state.lastActionAt) || 0)) return;
    resetLocalState(event?.detail?.source || 'cloud');
    if (adminOpen && adminUnlocked) {
      adminSnapshot = { snapshot: null, updatedAt: resetAt, resetAt, source: 'cloud' };
      adminUpdatedAt = resetAt;
      adminStatus = 'Shared progress was reset.';
      renderAdmin();
    }
  }

  function togglePause() {
    if (!state.started || state.screen === 'results') return;
    if (clockStartedAt === null) {
      startClock();
      track('quest-resumed', currentModule()?.id || null, 'Resumed timer');
    } else {
      stopClock();
      track('timer-paused', currentModule()?.id || null, 'Paused timer');
    }
    saveLocal(true);
    render();
  }

  // ---------- Single, permanent event delegation (no per-render rebinding) ----------
  document.addEventListener('click', event => {
    const suggestion = event.target.closest('[data-doubt-suggestion]');
    if (suggestion) { askDoubt(suggestion.dataset.doubtSuggestion); return; }

    const answerButton = event.target.closest('[data-answer-index]');
    if (answerButton && !answerButton.disabled) {
      submitAnswer(Number(answerButton.dataset.answerIndex), state.screen === 'boss');
      return;
    }

    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;
    const action = actionElement.dataset.action;

    // A click anywhere inside the admin dialog must not bubble into the backdrop-close action.
    if (action === 'close-admin' && actionElement.classList.contains('admin-layer') && event.target !== actionElement) return;

    switch (action) {
      case 'go-home': goHome(); break;
      case 'start-full': startNewQuest(DATA.modules.map(module => module.id), 'Full 90-minute quest'); break;
      case 'open-picker': state.screen = 'picker'; render(); break;
      case 'select-all': state.selectedIds = DATA.modules.map(module => module.id); saveLocal(false); render(); break;
      case 'select-none': state.selectedIds = []; saveLocal(false); render(); break;
      case 'start-custom': startNewQuest(state.selectedIds, 'Custom chapter route'); break;
      case 'resume-quest': resumeQuest(); break;
      case 'new-quest': newQuest(); break;
      case 'toggle-pause': togglePause(); break;
      case 'begin-learn': beginLearn(); break;
      case 'reveal-card': revealCard(); break;
      case 'got-it': nextCard(true); break;
      case 'review-again': nextCard(false); break;
      case 'skip-to-quiz': beginQuiz(); break;
      case 'skip-module': skipModule(); break;
      case 'next-question': nextQuestion(state.screen === 'boss'); break;
      case 'continue-route': advanceRoute(); break;
      case 'start-boss': beginBoss(); break;
      case 'download-summary': downloadSummary(); break;
      case 'open-doubt': openDoubt(); break;
      case 'close-doubt': closeDoubt(); break;
      case 'open-admin': openAdmin(); break;
      case 'close-admin':
        if (actionElement.classList.contains('admin-layer') ? event.target === actionElement : actionElement.tagName === 'BUTTON') closeAdmin();
        break;
      case 'admin-lock': adminUnlocked = false; adminResetOpen = false; adminSnapshot = null; adminStatus = 'Admin panel locked.'; renderAdmin(); break;
      case 'admin-refresh': fetchAdminProgress(); break;
      case 'reset-open': adminResetOpen = true; renderAdmin(); window.setTimeout(() => $('#reset-pin')?.focus(), 30); break;
      case 'reset-cancel': adminResetOpen = false; renderAdmin(); break;
    }
  });

  document.addEventListener('change', event => {
    const input = event.target.closest('[data-pick]');
    if (!input) return;
    const selected = new Set(state.selectedIds);
    if (input.checked) selected.add(input.dataset.pick); else selected.delete(input.dataset.pick);
    state.selectedIds = DATA.modules.map(module => module.id).filter(id => selected.has(id));
    saveLocal(false);
    render();
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'doubt-form') {
      event.preventDefault();
      askDoubt();
      return;
    }
    if (form.id === 'admin-pin-form') {
      event.preventDefault();
      const pin = $('#admin-pin', form)?.value || '';
      if (pin === ADMIN_PIN) {
        adminUnlocked = true;
        adminStatus = 'PIN accepted. Loading shared progress…';
        renderAdmin();
        fetchAdminProgress();
      } else {
        const error = $('#admin-pin-error', form);
        if (error) error.textContent = 'That PIN did not match. Try again.';
        $('#admin-pin', form)?.select();
      }
      return;
    }
    if (form.id === 'admin-reset-form') {
      event.preventDefault();
      resetSharedProgress(form);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if ($('#doubt-panel')?.classList.contains('is-open')) closeDoubt();
      else if (adminOpen) closeAdmin();
      return;
    }
    if ((state.screen === 'quiz' || state.screen === 'boss') && !state.answerShown && ['1','2','3','4'].includes(event.key)) {
      const index = Number(event.key) - 1;
      const question = state.screen === 'boss' ? state.bossQuestions[state.bossIndex] : state.currentQuestions[state.questionIndex];
      if (question && index < question.options.length) submitAnswer(index, state.screen === 'boss');
    } else if ((state.screen === 'quiz' || state.screen === 'boss') && state.answerShown && event.key === 'Enter') {
      nextQuestion(state.screen === 'boss');
    }
  });

  window.addEventListener('online', () => {
    if (adminOpen && adminUnlocked) fetchAdminProgress();
  });
  window.addEventListener('kitten-sync-status', event => {
    const status = $('#admin-sync-status');
    if (status && adminUnlocked) status.textContent = event.detail?.message || event.detail?.state || 'Sync status updated.';
  });
  window.addEventListener('kitten-cloud-reset', handleCloudReset);

  function boot() {
    loadLocal();
    window.setInterval(tickClock, 1000);
    render();
    // Cloud reconciliation is asynchronous and can never delay or disable gameplay.
    if (window.KITTEN_SYNC?.init) window.KITTEN_SYNC.init().catch(error => console.warn('Cloud sync initialisation failed:', error));
  }

  boot();
})();
