# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the repository and the owner's requests on 2026-12-02; the owner asked to proceed without an interview round. Facts below come from README.md, CHANGELOG.md and the code.

## Platform

web

## Users

Turkish-speaking beginners who teach themselves Python on their own Windows computer, usually students, often at night after school or work, in sessions of minutes to an hour. English is supported as a second language.

## Product Purpose

PyQuest teaches Python from zero to advanced, step by step, in Turkish, as a free desktop app. Success is a learner who keeps coming back and finishes lessons, not one who watches and quits.

## Positioning

Python ships inside the app (Pyodide) and runs offline; no install, no account. Every lesson is Learn → Practice → Code with instant output checks and hidden tests. Progress is turned into a game (XP, levels, streaks, PyCoins, quests, mini games, boss battles, leagues) so practice is the habit, not reading.

## Operating Context

Electron desktop window (around 1280–1600 px wide, sometimes narrower), long sessions, mostly reading prose and code, typing into a code editor, reading a terminal. Mouse and keyboard; keyboard shortcuts exist (Ctrl+K search).

## Capabilities and Constraints

- 122 Python lessons in 19 chapters plus 12 JavaScript lessons; chapter exams; review (spaced repetition); code lab (sandbox).
- Gamification: XP and levels, daily goal, streak, PyCoin economy, shop with cosmetic items (avatars, frames, titles, badges), daily quests, achievements, 5 mini games, 5 boss battles, learning statistics, profile card.
- Competitive Hub (opt-in): podium, 7 weekly leagues from Bronze to Grandmaster, season, rewards, friends. Nothing is sent until the user chooses Join.
- Plain HTML/CSS/JS, no framework, no build step for UI; strict CSP; must work offline (no web fonts from the network).
- Only two appearances exist: dark (default) and light. No purchasable themes, no animated background (owner decision, 2026-12-02).
- Lessons, copy, features and behavior must not change during visual work (owner requirement).

## Brand Commitments

- Name: PyQuest. Logo: `icon.png` (a Python mark in cyan–blue).
- Owner requirement: premium, sharp, professional; no glow, no rainbow color, nothing that reads as AI-generated.

## Evidence on Hand

Real lesson content, real code examples, the app itself. No testimonials, user counts or ratings exist; do not invent any.

## Product Principles

1. The lesson and the code are the hero; chrome stays out of the way.
2. Progress must always be visible and honest.
3. Rewards feel earned at the moment they happen, quiet the rest of the time.
4. Works fully offline and privately; nothing leaves the machine unless the learner opts in.

## Accessibility & Inclusion

Visible keyboard focus, text contrast at least 4.5:1, respect reduced motion. Turkish characters (ı, İ, ş, ğ, ü, ö, ç) must render correctly in every face used.
