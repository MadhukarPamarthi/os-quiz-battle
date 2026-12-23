# Operating Systems Quiz Battle

A single-screen, offline-ready classroom quiz competition web application for **Unit I – Operating Systems**, designed for one host on a laptop connected to a projector or large monitor, with responsive support for phones and tablets.

## Live Demo

Once GitHub Pages is enabled, open the quiz on any device at:

https://madhukarpamarthi.github.io/os-quiz-battle/

## Features

- **Two Teams:** Team 1 (Blue, Questions 1–15) vs Team 2 (Purple, Questions 16–30).
- **30 Unique Unit I MCQs:** Stored separately in `questions.js` covering Operating Systems Overview and System Structures (Easy, Medium, and Hard mix with balanced A/B/C/D answers and explanations).
- **30-Second Timer:** Circular ring and top progress bar with amber (≤10s) and pulsing red (≤5s) warnings, plus automatic pass/timeout handling.
- **Exact Scoring Rules:**
  - Primary turn: `+50` correct / `-25` wrong
  - Skip / Pass or Time's Up: passes the **same question** to the opposing team with a fresh 30s timer
  - Steal turn: `+100` correct / `0` wrong or missed
  - Duplicate-score and accidental double-click protection
- **Host Controls & Keyboard Shortcuts:** `A`–`D` or `1`–`4` to answer, `S`/`P` to skip/pass, `Enter`/`N` for next question, optional sound effects toggle, and in-app Reset/Finish confirmation modals.
- **Final Results Screen:** Winner banner, team breakdown (correct, attempted, steals, passed, unanswered), celebration confetti, and Play Again / Reset button.
- **Zero Dependencies:** Pure HTML, CSS, and JavaScript — works both online via GitHub Pages and completely offline by opening `index.html`.
