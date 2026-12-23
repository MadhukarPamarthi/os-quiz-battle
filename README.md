# Operating Systems Quiz Challenge

A single-screen, offline-ready classroom quiz competition web application for **Unit I – Operating Systems**, designed for one host on a laptop connected to a projector or large monitor, with responsive support for phones and tablets.

## Live Demo

Once GitHub Pages is enabled, open the quiz on any device at:

https://madhukarpamarthi.github.io/os-quiz-battle/

## Features

- **Two Teams (Alternating Turns):** Odd questions (Q1, Q3, Q5…Q29) go to **Team 1** (Blue) and even questions (Q2, Q4, Q6…Q30) go to **Team 2** (Purple) — 15 primary turns each.
- **30 Unique Unit I MCQs:** Stored separately in `questions.js` covering Operating Systems Overview and System Structures (Easy, Medium, and Hard mix with balanced A/B/C/D answers and explanations).
- **45-Second Timer:** Circular ring and top progress bar with amber (≤10s) and pulsing red (≤5s) warnings, plus automatic pass/timeout handling.
- **Exact Scoring Rules:**
  - Primary turn: `+50` correct / `-10` wrong
  - Skip / Pass or Time's Up: passes the **same question** to the opposing team with a fresh 45s timer, then moves on to the next alternating team's question
  - Steal turn: `+100` correct / `-10` wrong (`0` if skipped or timed out)
  - Duplicate-score and accidental double-click protection
- **Host Controls & Keyboard Shortcuts:** `A`–`D` or `1`–`4` to answer, `S`/`P` to skip/pass, `Enter`/`N` for next question, optional sound effects toggle, and in-app Reset/Finish confirmation modals.
- **Final Results Screen:** Winner banner, team breakdown (correct, attempted, steals, passed, unanswered), celebration confetti, and Play Again / Reset button.
- **Zero Dependencies:** Pure HTML, CSS, and JavaScript — works both online via GitHub Pages and completely offline by opening `index.html`.
