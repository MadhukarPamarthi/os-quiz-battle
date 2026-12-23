/* ============================================================
   OPERATING SYSTEMS QUIZ CHALLENGE - APPLICATION LOGIC
   Single-screen, zero-dependency, offline-ready state machine.
   ============================================================ */

(function () {
  "use strict";

  const TIMER_DURATION = 45; // seconds per turn
  const TIMER_RING_CIRCUMFERENCE = 2 * Math.PI * 34; // r = 34
  const PRIMARY_CORRECT_PTS = 50;
  const PRIMARY_WRONG_PTS = -10;
  const STEAL_CORRECT_PTS = 100;
  const STEAL_WRONG_PTS = -10;
  const LETTERS = ["A", "B", "C", "D"];

  // Verify question bank loaded
  const QUESTIONS = Array.isArray(window.QUESTION_BANK)
    ? window.QUESTION_BANK
    : typeof QUESTION_BANK !== "undefined"
    ? QUESTION_BANK
    : [];

  /* -------------------- State Factory -------------------- */
  function createInitialState() {
    return {
      screen: "home", // "home" | "quiz" | "results"
      currentIndex: 0,
      phase: "idle", // "idle" | "primary" | "steal" | "resolved"
      primaryTeam: 1,
      activeTeam: 1,
      scored: false, // strict duplicate-scoring guard per question
      answerRevealed: false,
      questionCountPlayed: 0,
      totalPassed: 0,
      totalSteals: 0,
      totalUnanswered: 0,
      teams: {
        1: { score: 0, attempted: 0, correct: 0, steals: 0, passed: 0 },
        2: { score: 0, attempted: 0, correct: 0, steals: 0, passed: 0 }
      },
      timeLeft: TIMER_DURATION,
      timerEndMs: 0,
      timerInterval: null,
      transitionLockedUntil: 0,
      halfwayAnnounced: false,
      soundEnabled: true
    };
  }

  let state = createInitialState();
  let audioCtx = null;
  let pendingModalAction = null;
  let confettiAnimId = null;

  /* -------------------- DOM Cache -------------------- */
  const dom = {
    // Screens
    screenHome: document.getElementById("screen-home"),
    screenQuiz: document.getElementById("screen-quiz"),
    screenResults: document.getElementById("screen-results"),

    // Home
    homeT1Score: document.getElementById("home-t1-score"),
    homeT2Score: document.getElementById("home-t2-score"),
    btnStartQuiz: document.getElementById("btn-start-quiz"),
    btnHomeReset: document.getElementById("btn-home-reset"),

    // HUD
    hudTeam1: document.getElementById("hud-team1"),
    hudTeam2: document.getElementById("hud-team2"),
    hudT1Badge: document.getElementById("hud-t1-badge"),
    hudT2Badge: document.getElementById("hud-t2-badge"),
    hudT1Score: document.getElementById("hud-t1-score"),
    hudT2Score: document.getElementById("hud-t2-score"),
    hudT1Attempted: document.getElementById("hud-t1-attempted"),
    hudT2Attempted: document.getElementById("hud-t2-attempted"),
    hudT1Correct: document.getElementById("hud-t1-correct"),
    hudT2Correct: document.getElementById("hud-t2-correct"),
    hudRoundLabel: document.getElementById("hud-round-label"),

    // Timer
    timerWidget: document.getElementById("timer-widget"),
    timerRingProgress: document.getElementById("timer-ring-progress"),
    timerSeconds: document.getElementById("timer-seconds"),
    timerBarFill: document.getElementById("timer-bar-fill"),

    // Utility buttons
    btnSoundToggle: document.getElementById("btn-sound-toggle"),
    btnQuizReset: document.getElementById("btn-quiz-reset"),
    btnQuizFinish: document.getElementById("btn-quiz-finish"),

    // Question card
    questionCard: document.getElementById("question-card"),
    questionNumberPill: document.getElementById("question-number-pill"),
    questionTopicPill: document.getElementById("question-topic-pill"),
    questionDifficultyPill: document.getElementById("question-difficulty-pill"),
    turnBanner: document.getElementById("turn-banner"),
    turnBannerText: document.getElementById("turn-banner-text"),
    questionText: document.getElementById("question-text"),
    optionsGrid: document.getElementById("options-grid"),
    optionBtns: Array.from(document.querySelectorAll(".option-btn")),

    // Explanation
    explanationBox: document.getElementById("explanation-box"),
    explanationTag: document.getElementById("explanation-tag"),
    explanationPoints: document.getElementById("explanation-points"),
    explanationText: document.getElementById("explanation-text"),

    // Controls footer
    overallProgressFill: document.getElementById("overall-progress-fill"),
    overallProgressText: document.getElementById("overall-progress-text"),
    btnSkip: document.getElementById("btn-skip"),
    btnReveal: document.getElementById("btn-reveal"),
    btnNext: document.getElementById("btn-next"),

    // Results
    winnerCrown: document.getElementById("winner-crown"),
    winnerHeadline: document.getElementById("winner-headline"),
    winnerSubtext: document.getElementById("winner-subtext"),
    resultCardT1: document.getElementById("result-card-t1"),
    resultCardT2: document.getElementById("result-card-t2"),
    resultT1Crown: document.getElementById("result-t1-crown"),
    resultT2Crown: document.getElementById("result-t2-crown"),
    resultT1Score: document.getElementById("result-t1-score"),
    resultT2Score: document.getElementById("result-t2-score"),
    resultT1Correct: document.getElementById("result-t1-correct"),
    resultT2Correct: document.getElementById("result-t2-correct"),
    resultT1Attempted: document.getElementById("result-t1-attempted"),
    resultT2Attempted: document.getElementById("result-t2-attempted"),
    resultT1Steals: document.getElementById("result-t1-steals"),
    resultT2Steals: document.getElementById("result-t2-steals"),
    resultT1Passed: document.getElementById("result-t1-passed"),
    resultT2Passed: document.getElementById("result-t2-passed"),
    statTotalPassed: document.getElementById("stat-total-passed"),
    statTotalSteals: document.getElementById("stat-total-steals"),
    statTotalUnanswered: document.getElementById("stat-total-unanswered"),
    statTotalPlayed: document.getElementById("stat-total-played"),
    btnPlayAgain: document.getElementById("btn-play-again"),

    // Toast & Modal
    toastContainer: document.getElementById("toast-container"),
    confirmModal: document.getElementById("confirm-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalMessage: document.getElementById("modal-message"),
    modalCancel: document.getElementById("modal-cancel"),
    modalConfirm: document.getElementById("modal-confirm"),

    // Confetti
    confettiCanvas: document.getElementById("confetti-canvas")
  };

  /* -------------------- Subtle Offline Web Audio -------------------- */
  function getAudioCtx() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSound(kind) {
    if (!state.soundEnabled) return;
    switch (kind) {
      case "correct":
        playTone(523.25, 0.14, "triangle", 0.09, 0);
        playTone(659.25, 0.16, "triangle", 0.09, 0.09);
        playTone(783.99, 0.28, "triangle", 0.09, 0.18);
        break;
      case "steal":
        playTone(523.25, 0.12, "triangle", 0.1, 0);
        playTone(659.25, 0.12, "triangle", 0.1, 0.08);
        playTone(783.99, 0.12, "triangle", 0.1, 0.16);
        playTone(1046.5, 0.34, "triangle", 0.1, 0.24);
        break;
      case "wrong":
        playTone(260, 0.18, "sawtooth", 0.06, 0);
        playTone(195, 0.28, "sawtooth", 0.06, 0.14);
        break;
      case "pass":
        playTone(440, 0.1, "sine", 0.07, 0);
        playTone(554.37, 0.14, "sine", 0.07, 0.08);
        break;
      case "tick":
        playTone(880, 0.05, "sine", 0.04, 0);
        break;
      case "timeout":
        playTone(300, 0.16, "square", 0.05, 0);
        playTone(220, 0.26, "square", 0.05, 0.16);
        break;
      case "fanfare":
        playTone(523.25, 0.16, "triangle", 0.09, 0);
        playTone(659.25, 0.16, "triangle", 0.09, 0.12);
        playTone(783.99, 0.16, "triangle", 0.09, 0.24);
        playTone(1046.5, 0.48, "triangle", 0.1, 0.36);
        break;
      default:
        break;
    }
  }

  /* -------------------- Toast Notifications -------------------- */
  function showToast(message, variant = "info", durationMs = 1350) {
    const toast = document.createElement("div");
    toast.className = `toast toast-${variant}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    // Keep container tidy during rapid actions
    while (dom.toastContainer.children.length > 3) {
      dom.toastContainer.firstElementChild.remove();
    }

    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 240);
    }, durationMs);
  }

  function clearToasts() {
    dom.toastContainer.innerHTML = "";
  }

  /* -------------------- Confirmation Modal -------------------- */
  function openModal(title, message, confirmLabel, onConfirm) {
    dom.modalTitle.textContent = title;
    dom.modalMessage.textContent = message;
    dom.modalConfirm.textContent = confirmLabel;
    pendingModalAction = onConfirm;
    dom.confirmModal.classList.remove("hidden");
    dom.modalConfirm.focus();
  }

  function closeModal() {
    dom.confirmModal.classList.add("hidden");
    pendingModalAction = null;
  }

  /* -------------------- Screen Navigation -------------------- */
  function showScreen(screenName) {
    state.screen = screenName;
    dom.screenHome.classList.toggle("active", screenName === "home");
    dom.screenQuiz.classList.toggle("active", screenName === "quiz");
    dom.screenResults.classList.toggle("active", screenName === "results");
  }

  /* -------------------- Reliable Timer -------------------- */
  let lastBeepedSecond = null;

  function stopTimer() {
    if (state.timerInterval !== null) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    dom.timerWidget.classList.remove("warning", "danger");
    if (state.phase === "resolved") {
      dom.timerWidget.classList.add("stopped");
    }
  }

  function renderTimer(remainingSeconds) {
    const clamped = Math.max(0, Math.min(TIMER_DURATION, remainingSeconds));
    const displayInt = Math.ceil(clamped);
    dom.timerSeconds.textContent = String(displayInt);

    const fraction = clamped / TIMER_DURATION;
    const offset = TIMER_RING_CIRCUMFERENCE * (1 - fraction);
    dom.timerRingProgress.style.strokeDashoffset = String(offset);
    dom.timerBarFill.style.width = `${fraction * 100}%`;

    const isLow = displayInt <= 10 && displayInt > 5;
    const isCritical = displayInt <= 5 && displayInt > 0;

    dom.timerWidget.classList.remove("stopped", "warning", "danger");
    dom.timerBarFill.classList.remove("warning", "danger");

    if (isCritical) {
      dom.timerWidget.classList.add("danger");
      dom.timerBarFill.classList.add("danger");
    } else if (isLow) {
      dom.timerWidget.classList.add("warning");
      dom.timerBarFill.classList.add("warning");
    }
  }

  function startTimer() {
    stopTimer();
    state.timeLeft = TIMER_DURATION;
    state.timerEndMs = Date.now() + TIMER_DURATION * 1000;
    lastBeepedSecond = null;
    renderTimer(TIMER_DURATION);

    state.timerInterval = setInterval(() => {
      const remaining = (state.timerEndMs - Date.now()) / 1000;
      if (remaining <= 0) {
        state.timeLeft = 0;
        renderTimer(0);
        stopTimer();
        handleTimeUp();
        return;
      }

      state.timeLeft = remaining;
      renderTimer(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec <= 5 && ceilSec !== lastBeepedSecond) {
        lastBeepedSecond = ceilSec;
        playSound("tick");
      }
    }, 100);
  }

  /* -------------------- Scoreboard Rendering -------------------- */
  function updateScoreboard(popTeam = null) {
    dom.homeT1Score.textContent = String(state.teams[1].score);
    dom.homeT2Score.textContent = String(state.teams[2].score);

    dom.hudT1Score.textContent = String(state.teams[1].score);
    dom.hudT2Score.textContent = String(state.teams[2].score);

    dom.hudT1Attempted.textContent = String(state.teams[1].attempted);
    dom.hudT2Attempted.textContent = String(state.teams[2].attempted);

    dom.hudT1Correct.textContent = String(state.teams[1].correct);
    dom.hudT2Correct.textContent = String(state.teams[2].correct);

    if (popTeam === 1) {
      dom.hudTeam1.classList.remove("score-pop");
      void dom.hudTeam1.offsetWidth;
      dom.hudTeam1.classList.add("score-pop");
    } else if (popTeam === 2) {
      dom.hudTeam2.classList.remove("score-pop");
      void dom.hudTeam2.offsetWidth;
      dom.hudTeam2.classList.add("score-pop");
    }

    const isSteal = state.phase === "steal";
    const isResolved = state.phase === "resolved";

    dom.hudTeam1.classList.toggle("is-active", !isResolved && state.activeTeam === 1);
    dom.hudTeam2.classList.toggle("is-active", !isResolved && state.activeTeam === 2);
    dom.hudTeam1.classList.toggle("is-steal", isSteal && state.activeTeam === 1);
    dom.hudTeam2.classList.toggle("is-steal", isSteal && state.activeTeam === 2);

    if (isResolved) {
      dom.hudT1Badge.textContent = state.primaryTeam === 1 ? "ROUND END" : "STANDBY";
      dom.hudT2Badge.textContent = state.primaryTeam === 2 ? "ROUND END" : "STANDBY";
    } else if (isSteal) {
      dom.hudT1Badge.textContent = state.activeTeam === 1 ? "STEAL +100" : "PASSED";
      dom.hudT2Badge.textContent = state.activeTeam === 2 ? "STEAL +100" : "PASSED";
    } else {
      dom.hudT1Badge.textContent = state.activeTeam === 1 ? "ACTIVE TURN" : "WAITING";
      dom.hudT2Badge.textContent = state.activeTeam === 2 ? "ACTIVE TURN" : "WAITING";
    }
  }

  /* -------------------- Question Loading -------------------- */
  function getCurrentQuestion() {
    return QUESTIONS[state.currentIndex];
  }

  function getOpposingTeam(team) {
    return team === 1 ? 2 : 1;
  }

  function applyCardTurnStyling() {
    dom.questionCard.classList.remove("active-team1", "active-team2", "active-steal");
    dom.turnBanner.classList.remove("turn-team1", "turn-team2", "turn-steal", "turn-done");

    if (state.phase === "resolved") {
      dom.turnBanner.classList.add("turn-done");
      dom.turnBannerText.textContent = `QUESTION ${state.currentIndex + 1} COMPLETE`;
      return;
    }

    if (state.phase === "steal") {
      dom.questionCard.classList.add("active-steal");
      dom.turnBanner.classList.add("turn-steal");
      dom.turnBannerText.textContent = `STEAL CHANCE — TEAM ${state.activeTeam} (+100 / -10)`;
    } else {
      const cls = state.activeTeam === 1 ? "team1" : "team2";
      dom.questionCard.classList.add(`active-${cls}`);
      dom.turnBanner.classList.add(`turn-${cls}`);
      dom.turnBannerText.textContent = `TEAM ${state.activeTeam} — PRIMARY (+50 / -10)`;
    }
  }

  function updateControlButtons() {
    const isResolved = state.phase === "resolved";
    const isLast = state.currentIndex >= QUESTIONS.length - 1;

    dom.btnSkip.disabled = isResolved;
    dom.btnSkip.textContent = state.phase === "steal" ? "PASS & REVEAL" : "SKIP / PASS";

    if (isResolved) {
      dom.btnReveal.setAttribute("aria-disabled", "true");
      dom.btnReveal.textContent = "ANSWER REVEALED";
    } else {
      dom.btnReveal.setAttribute("aria-disabled", "true");
      dom.btnReveal.textContent = "REVEAL ANSWER";
    }

    dom.btnNext.disabled = !isResolved;
    dom.btnNext.classList.toggle("btn-ready-pulse", isResolved);
    dom.btnNext.textContent = isLast ? "VIEW FINAL RESULTS →" : "NEXT QUESTION →";
  }

  function loadQuestion(index) {
    if (index < 0 || index >= QUESTIONS.length) {
      finishQuiz();
      return;
    }

    const q = QUESTIONS[index];
    state.currentIndex = index;
    state.primaryTeam = q.primaryTeam;
    state.activeTeam = q.primaryTeam;
    state.phase = "primary";
    state.scored = false;
    state.answerRevealed = false;
    state.transitionLockedUntil = Date.now() + 250;
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }

    // Announce halfway point cleanly (turns alternate every question)
    if (index === 15 && !state.halfwayAnnounced) {
      state.halfwayAnnounced = true;
      showToast("HALFWAY POINT — 15 QUESTIONS LEFT!", "pass", 1700);
    }

    // Round label (each team gets 15 alternating primary turns)
    const setNum = Math.floor(index / 2) + 1;
    dom.hudRoundLabel.textContent = `TEAM ${q.primaryTeam} • TURN ${setNum} OF 15`;

    // Pills
    dom.questionNumberPill.textContent = `QUESTION ${index + 1} / ${QUESTIONS.length}`;
    dom.questionTopicPill.textContent = q.topic;
    dom.questionDifficultyPill.textContent = q.difficulty.toUpperCase();
    dom.questionDifficultyPill.className = `q-pill q-pill-diff diff-${q.difficulty.toLowerCase()}`;

    // Question text
    dom.questionText.textContent = q.question;

    // Options reset
    dom.optionBtns.forEach((btn, i) => {
      btn.disabled = false;
      btn.classList.remove("is-correct", "is-wrong", "is-dimmed");
      btn.querySelector(".option-letter").textContent = LETTERS[i];
      btn.querySelector(".option-text").textContent = q.options[i];
    });

    // Hide explanation until resolved
    dom.explanationBox.className = "explanation-box hidden";
    dom.explanationTag.textContent = "";
    dom.explanationPoints.textContent = "";
    dom.explanationText.textContent = "";

    // Overall progress
    const progressPct = ((index + 1) / QUESTIONS.length) * 100;
    dom.overallProgressFill.style.width = `${progressPct}%`;
    dom.overallProgressText.textContent = `${index + 1} / ${QUESTIONS.length}`;

    // Animate card entry cleanly
    dom.questionCard.classList.remove("card-enter");
    void dom.questionCard.offsetWidth;
    dom.questionCard.classList.add("card-enter");

    applyCardTurnStyling();
    updateScoreboard();
    updateControlButtons();
    startTimer();
  }

  /* -------------------- Answer Reveal & Resolution -------------------- */
  function revealCorrectAnswer({ selectedWrongIndex = null, outcomeTag, pointsLabel, outcomeStyle = "correct" }) {
    if (state.answerRevealed) return;
    state.answerRevealed = true;
    state.phase = "resolved";
    state.questionCountPlayed = Math.max(state.questionCountPlayed, state.currentIndex + 1);
    stopTimer();

    const q = getCurrentQuestion();
    const correctIdx = q.correctIndex;

    dom.optionBtns.forEach((btn, i) => {
      btn.disabled = true;
      if (i === correctIdx) {
        btn.classList.add("is-correct");
      } else if (i === selectedWrongIndex) {
        btn.classList.add("is-wrong");
      } else {
        btn.classList.add("is-dimmed");
      }
    });

    dom.explanationBox.classList.remove("hidden", "is-wrong-outcome", "is-missed-outcome");
    if (outcomeStyle === "wrong") {
      dom.explanationBox.classList.add("is-wrong-outcome");
    } else if (outcomeStyle === "missed") {
      dom.explanationBox.classList.add("is-missed-outcome");
    }

    dom.explanationTag.textContent = outcomeTag;
    dom.explanationPoints.textContent = pointsLabel;
    dom.explanationText.textContent = q.explanation;

    applyCardTurnStyling();
    updateControlButtons();
    updateScoreboard();
  }

  /* -------------------- Pass / Steal Transition -------------------- */
  function passToOpposingTeam(triggeredByTimeout = false) {
    if (state.phase !== "primary" || state.scored) return;

    const fromTeam = state.activeTeam;
    const toTeam = getOpposingTeam(fromTeam);

    state.teams[fromTeam].passed += 1;
    state.totalPassed += 1;
    state.activeTeam = toTeam;
    state.phase = "steal";
    // Prevent accidental double-click on SKIP/PASS from forfeiting the opposing team's turn
    state.transitionLockedUntil = Date.now() + 600;
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }

    // Enable fresh options & fresh 30-second countdown for the opposing team
    dom.optionBtns.forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove("is-correct", "is-wrong", "is-dimmed");
    });

    if (triggeredByTimeout) {
      playSound("timeout");
      showToast("TIME'S UP!", "warning", 1150);
      showToast(`QUESTION PASSED TO TEAM ${toTeam}!`, "pass", 1500);
    } else {
      playSound("pass");
      showToast(`QUESTION PASSED TO TEAM ${toTeam}!`, "pass", 1400);
    }

    applyCardTurnStyling();
    updateScoreboard();
    updateControlButtons();
    startTimer();
  }

  /* -------------------- User / Host Action Handlers -------------------- */
  function handleOptionSelect(selectedIndex) {
    // Prevent duplicate scoring, clicks after question ends, or instant double-clicks right after a pass/load
    if (
      state.scored ||
      state.phase === "resolved" ||
      state.phase === "idle" ||
      Date.now() < state.transitionLockedUntil
    ) {
      return;
    }

    const q = getCurrentQuestion();
    const team = state.activeTeam;
    const isCorrect = selectedIndex === q.correctIndex;

    // Immediately lock scoring & timer
    state.scored = true;
    stopTimer();
    dom.optionBtns.forEach((btn) => {
      btn.disabled = true;
    });

    state.teams[team].attempted += 1;

    if (state.phase === "primary") {
      if (isCorrect) {
        state.teams[team].score += PRIMARY_CORRECT_PTS;
        state.teams[team].correct += 1;
        playSound("correct");
        showToast(`+${PRIMARY_CORRECT_PTS} POINTS – TEAM ${team}!`, "success", 1400);
        showToast("CORRECT ANSWER!", "success", 1100);
        revealCorrectAnswer({
          outcomeTag: `CORRECT ANSWER — TEAM ${team}`,
          pointsLabel: `+${PRIMARY_CORRECT_PTS} PTS`,
          outcomeStyle: "correct"
        });
        updateScoreboard(team);
      } else {
        state.teams[team].score += PRIMARY_WRONG_PTS;
        playSound("wrong");
        showToast(`${PRIMARY_WRONG_PTS} POINTS – TEAM ${team}!`, "danger", 1400);
        revealCorrectAnswer({
          selectedWrongIndex: selectedIndex,
          outcomeTag: `WRONG ANSWER — TEAM ${team}`,
          pointsLabel: `${PRIMARY_WRONG_PTS} PTS`,
          outcomeStyle: "wrong"
        });
        updateScoreboard(team);
      }
      return;
    }

    if (state.phase === "steal") {
      if (isCorrect) {
        state.teams[team].score += STEAL_CORRECT_PTS;
        state.teams[team].correct += 1;
        state.teams[team].steals += 1;
        state.totalSteals += 1;
        playSound("steal");
        showToast(`+${STEAL_CORRECT_PTS} POINTS – TEAM ${team}! STEAL SUCCESSFUL!`, "steal", 1700);
        revealCorrectAnswer({
          outcomeTag: `STEAL SUCCESSFUL — TEAM ${team}`,
          pointsLabel: `+${STEAL_CORRECT_PTS} PTS`,
          outcomeStyle: "correct"
        });
        updateScoreboard(team);
      } else {
        state.teams[team].score += STEAL_WRONG_PTS;
        playSound("wrong");
        showToast(`${STEAL_WRONG_PTS} POINTS – TEAM ${team}!`, "danger", 1400);
        showToast("BOTH TEAMS MISSED IT!", "warning", 1400);
        revealCorrectAnswer({
          selectedWrongIndex: selectedIndex,
          outcomeTag: `STEAL WRONG — TEAM ${team}`,
          pointsLabel: `${STEAL_WRONG_PTS} PTS`,
          outcomeStyle: "wrong"
        });
        updateScoreboard(team);
      }
    }
  }

  function handleSkipPass() {
    if (
      state.scored ||
      state.phase === "resolved" ||
      state.phase === "idle" ||
      Date.now() < state.transitionLockedUntil
    ) {
      return;
    }

    if (state.phase === "primary") {
      passToOpposingTeam(false);
    } else if (state.phase === "steal") {
      state.scored = true;
      state.totalUnanswered += 1;
      stopTimer();
      playSound("wrong");
      showToast("BOTH TEAMS MISSED IT!", "warning", 1400);
      revealCorrectAnswer({
        outcomeTag: "UNANSWERED BY BOTH TEAMS",
        pointsLabel: "0 PTS",
        outcomeStyle: "missed"
      });
    }
  }

  function handleTimeUp() {
    if (state.scored || state.phase === "resolved" || state.phase === "idle") {
      return;
    }

    if (state.phase === "primary") {
      passToOpposingTeam(true);
    } else if (state.phase === "steal") {
      state.scored = true;
      state.totalUnanswered += 1;
      playSound("timeout");
      showToast("TIME'S UP!", "warning", 1150);
      showToast("BOTH TEAMS MISSED IT!", "danger", 1450);
      revealCorrectAnswer({
        outcomeTag: "TIME'S UP — BOTH TEAMS MISSED IT",
        pointsLabel: "0 PTS",
        outcomeStyle: "missed"
      });
    }
  }

  function handleRevealClick() {
    if (state.phase === "primary") {
      showToast("PASS OR ANSWER FIRST — TURN NOT FINISHED", "info", 1250);
    } else if (state.phase === "steal") {
      showToast("OPPOSING TEAM STILL HAS A TURN", "info", 1250);
    } else if (state.phase === "resolved") {
      dom.explanationBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function handleNextQuestion() {
    if (state.phase !== "resolved") return;
    if (state.currentIndex >= QUESTIONS.length - 1) {
      finishQuiz();
    } else {
      loadQuestion(state.currentIndex + 1);
    }
  }

  /* -------------------- Quiz Lifecycle -------------------- */
  function startQuiz() {
    if (QUESTIONS.length === 0) {
      showToast("Question bank failed to load!", "danger", 2200);
      return;
    }
    stopConfetti();
    clearToasts();
    getAudioCtx(); // unlock audio on user gesture
    showScreen("quiz");
    loadQuestion(0);
    showToast("QUIZ STARTED — TEAM 1'S TURN!", "pass", 1300);
  }

  function resetQuiz(returnHome = true) {
    stopTimer();
    stopConfetti();
    clearToasts();
    const keepSound = state.soundEnabled;
    state = createInitialState();
    state.soundEnabled = keepSound;
    updateScoreboard();
    renderTimer(TIMER_DURATION);

    if (returnHome) {
      showScreen("home");
    } else {
      showScreen("quiz");
      loadQuestion(0);
    }
  }

  function finishQuiz() {
    stopTimer();
    clearToasts();

    const t1 = state.teams[1];
    const t2 = state.teams[2];

    dom.resultT1Score.textContent = String(t1.score);
    dom.resultT2Score.textContent = String(t2.score);
    dom.resultT1Correct.textContent = String(t1.correct);
    dom.resultT2Correct.textContent = String(t2.correct);
    dom.resultT1Attempted.textContent = String(t1.attempted);
    dom.resultT2Attempted.textContent = String(t2.attempted);
    dom.resultT1Steals.textContent = String(t1.steals);
    dom.resultT2Steals.textContent = String(t2.steals);
    dom.resultT1Passed.textContent = String(t1.passed);
    dom.resultT2Passed.textContent = String(t2.passed);

    dom.statTotalPassed.textContent = String(state.totalPassed);
    dom.statTotalSteals.textContent = String(state.totalSteals);
    dom.statTotalUnanswered.textContent = String(state.totalUnanswered);
    dom.statTotalPlayed.textContent = String(state.questionCountPlayed);

    dom.resultCardT1.classList.remove("is-winner", "is-loser");
    dom.resultCardT2.classList.remove("is-winner", "is-loser");
    dom.resultT1Crown.classList.add("hidden");
    dom.resultT2Crown.classList.add("hidden");

    if (t1.score > t2.score) {
      dom.winnerCrown.textContent = "🏆";
      dom.winnerHeadline.textContent = "TEAM 1 WINS!";
      dom.winnerSubtext.textContent = `Team 1 takes the victory by ${t1.score - t2.score} points!`;
      dom.resultCardT1.classList.add("is-winner");
      dom.resultCardT2.classList.add("is-loser");
      dom.resultT1Crown.classList.remove("hidden");
      launchConfetti(["#3b82f6", "#60a5fa", "#fbbf24", "#ffffff"]);
    } else if (t2.score > t1.score) {
      dom.winnerCrown.textContent = "🏆";
      dom.winnerHeadline.textContent = "TEAM 2 WINS!";
      dom.winnerSubtext.textContent = `Team 2 takes the victory by ${t2.score - t1.score} points!`;
      dom.resultCardT2.classList.add("is-winner");
      dom.resultCardT1.classList.add("is-loser");
      dom.resultT2Crown.classList.remove("hidden");
      launchConfetti(["#8b5cf6", "#a78bfa", "#fbbf24", "#ffffff"]);
    } else {
      dom.winnerCrown.textContent = "🤝";
      dom.winnerHeadline.textContent = "IT'S A TIE!";
      dom.winnerSubtext.textContent = `Both teams finished neck and neck with ${t1.score} points!`;
      dom.resultCardT1.classList.add("is-winner");
      dom.resultCardT2.classList.add("is-winner");
      launchConfetti(["#3b82f6", "#8b5cf6", "#fbbf24", "#ffffff"]);
    }

    showScreen("results");
    playSound("fanfare");
  }

  /* -------------------- Lightweight Confetti Celebration -------------------- */
  function stopConfetti() {
    if (confettiAnimId !== null) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    const ctx = dom.confettiCanvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
    }
  }

  function launchConfetti(colors) {
    stopConfetti();
    const canvas = dom.confettiCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.6 - 20,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 2.6,
      vy: Math.random() * 3.2 + 2.2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.14
    }));

    const startTime = performance.now();
    const duration = 4200;

    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alpha = elapsed > duration - 900 ? Math.max(0, (duration - elapsed) / 900) : 1;
      ctx.globalAlpha = alpha;

      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      ctx.globalAlpha = 1;

      if (elapsed < duration) {
        confettiAnimId = requestAnimationFrame(tick);
      } else {
        stopConfetti();
      }
    }

    confettiAnimId = requestAnimationFrame(tick);
  }

  /* -------------------- Event Listeners -------------------- */
  dom.btnStartQuiz.addEventListener("click", startQuiz);

  dom.btnHomeReset.addEventListener("click", () => {
    resetQuiz(true);
    showToast("QUIZ RESET TO 0 – 0", "info", 1100);
  });

  dom.optionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-index"));
      handleOptionSelect(idx);
    });
  });

  dom.btnSkip.addEventListener("click", handleSkipPass);
  dom.btnReveal.addEventListener("click", handleRevealClick);
  dom.btnNext.addEventListener("click", handleNextQuestion);

  dom.btnQuizReset.addEventListener("click", () => {
    openModal(
      "Reset Quiz Competition?",
      "All team scores, timers, and question progress will be cleared back to zero.",
      "Reset Quiz",
      () => {
        closeModal();
        resetQuiz(true);
      }
    );
  });

  dom.btnQuizFinish.addEventListener("click", () => {
    openModal(
      "Finish Quiz Now?",
      "End the competition early and display the Final Results screen with the current scores?",
      "Finish Quiz",
      () => {
        closeModal();
        finishQuiz();
      }
    );
  });

  dom.btnPlayAgain.addEventListener("click", () => {
    resetQuiz(true);
  });

  dom.btnSoundToggle.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    dom.btnSoundToggle.classList.toggle("is-muted", !state.soundEnabled);
    dom.btnSoundToggle.innerHTML = state.soundEnabled ? "&#128266;" : "&#128263;";
    showToast(state.soundEnabled ? "SOUND ON" : "SOUND MUTED", "info", 900);
  });

  dom.modalCancel.addEventListener("click", closeModal);
  dom.modalConfirm.addEventListener("click", () => {
    if (typeof pendingModalAction === "function") {
      pendingModalAction();
    }
  });
  dom.confirmModal.addEventListener("click", (e) => {
    if (e.target === dom.confirmModal) {
      closeModal();
    }
  });

  // Laptop host keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    // Handle modal Escape
    if (!dom.confirmModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeModal();
      return;
    }

    if (state.screen !== "quiz") {
      if (state.screen === "home" && e.key === "Enter" && e.target === document.body) {
        startQuiz();
      }
      return;
    }

    const key = e.key.toLowerCase();

    // Option selection: A/B/C/D or 1/2/3/4
    if (state.phase === "primary" || state.phase === "steal") {
      if (key === "a" || key === "1") handleOptionSelect(0);
      else if (key === "b" || key === "2") handleOptionSelect(1);
      else if (key === "c" || key === "3") handleOptionSelect(2);
      else if (key === "d" || key === "4") handleOptionSelect(3);
      else if (key === "s" || key === "p") {
        e.preventDefault();
        handleSkipPass();
      } else if (key === "r") {
        handleRevealClick();
      }
    } else if (state.phase === "resolved") {
      if (key === "enter" || key === "n" || key === "arrowright") {
        e.preventDefault();
        handleNextQuestion();
      }
    }
  });

  // Initial render
  dom.timerRingProgress.style.strokeDasharray = String(TIMER_RING_CIRCUMFERENCE);
  updateScoreboard();
  renderTimer(TIMER_DURATION);
})();
