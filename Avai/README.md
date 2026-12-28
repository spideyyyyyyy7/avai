# அவை · AVAI Mentor Edition

Single-page bilingual (English, Tamil or Both) independent practice for UPSC CSE and TNPSC Group I, II/IIA and IV. The daily-test design includes the mentor study planner, official paper source archive, syllabus and progress tools.

## Open immediately
Download the separate self-contained Avai-Original-PYQ-Import.html and open in Chrome. Alternatively extract this ZIP, open public/index.html, or serve public/ locally. No backend required for local features. Optional Google sign-in stores progress privately inside each learner's own Google Drive (`appDataFolder`) — zero user data is stored in Firebase/Firestore. See FIREBASE-SETUP.md.

## Publish on Firebase Hosting
- Repository: https://github.com/spideyyyyyyy7/avai
- Firebase project: `Avai` (ID: `avai-ai`, Number: `600144846091`)
- Hosting URL: https://avai.web.app (`.firebaserc` and `firebase.json` are preconfigured with `site: "avai"`)
- Deploy via CLI (Windows PowerShell): `firebase.cmd login` then `firebase.cmd deploy --only hosting` (or use GitHub Actions as described in FIREBASE-SETUP.md).
- No Firestore database is needed. All optional cloud sync uses each learner's personal Google Drive (`appDataFolder`) once you add your public Web OAuth Client ID to `public/firebase-config.js`.

## Daily update
- Test questions are selected by the India date, exam track, topics, chosen difficulty and previous attempts. Previously seen questions are avoided where the finite question pool permits. Default 20 mixed-difficulty questions: 8 Easy, 8 Hard, 4 Advanced. 10 and 50 maintain the same proportions; single-level mode uses only the selected difficulty. Source bank includes 634 bilingual question variations and arithmetic exercises; these are practice questions, not official previous-year questions. Three separately tagged adapted source-matched TNPSC 2025 examples are included in the PYQ library. Some question forms reuse the same underlying fact with different prompts. Some narrowly selected pools (especially current affairs alone) cannot support all question counts; the interface tells you to expand topics or reduce count.
- Correct +1; wrong 0; skipped X 0. Per-question 120 seconds; timeouts submit selection or skip. The deadline persists across refresh. This is a training pace; official exam scheme and marking differ. See official UPSC and TNPSC notifications.
- A source-linked current affairs list is seeded from verified PIB, ISRO, RBI announcements dated December 2026. The included GitHub workflow runs daily at 00:30 UTC (06:00 IST), fetches the official PIB RSS feed and updates public/current-affairs.json; if fetching fails the prior list remains. Live feed execution is not configured or tested against a live network here; its parser has been tested with a fixture. Auto-refreshed source headlines are in the source language; the manually seeded items include Tamil summaries. Quiz answers are deliberately curated, not unverified automatic news-to-MCQ conversions.
- Enable GitHub Actions and allow workflow write access. For automatic deploy, set repository variable FIREBASE_PROJECT_ID and secret FIREBASE_SERVICE_ACCOUNT with the service account for the Avai hosting project; never commit its credentials. If a separate hosting deploy workflow is used, avoid redundant deployments. The schedule file is .github/workflows/daily-current-affairs.yml.
- Current-affairs questions can be expanded in public/questions.js through the recent array, using source URLs and both languages. Review factual accuracy and nuanced difficulty labels before relying on the bank for a real examination.

## Test history
Browser localStorage under the current site origin remembers name, exam preferences, in-progress test, attempts, answers, score, streaks, and missed questions, retaining up to 500 completed attempts subject to browser storage limits. History is filtered by the learner's entered name when not signed in. Name spelling should be consistent. Clearing browser data, private browsing, or a new device/origin loses direct access. Use History > Export backup and Import backup to transfer history. Optional Google sign-in syncs progress directly to each learner's own Google Drive hidden app folder (`appDataFolder`) via Google Identity Services — no central database or Firestore is used. See FIREBASE-SETUP.md.

## Local validation
Run `node scripts/test-app.mjs` using Node.js. Tested daily difficulty counts 10/20/50, no duplicate question IDs in an attempt, countdown expiry, scoring, revision, track filters and repeat avoidance. Prior Chrome QA verified the 20-question mix, Tamil and English display, correct/wrong/skip grading, and history surviving reload. The current-affairs fetcher has a syntax and XML parser fixture check; the scheduled workflow still requires real repository and Firebase configuration.


## Exam edition
- Daily Practice retains +1/0/0 and two-minute individual timers. Exam Model uses one shared scaled paper countdown and official-style scoring: UPSC GS I +2, CSAT +2.5, both one-third deduction per wrong answer; TNPSC +1.5 and no negative marking. Skip is zero in both. UPSC GS I 100 Q/200 marks/120 min, CSAT 80 Q/200 marks/120 min; TNPSC I and II/IIA/IV 200 Q/300 marks/180 min. Group I has 175 GS +25 aptitude; II/IIA/IV practice has 100 language +75 GS +25 aptitude. Scaled mini papers use proportional counts and rounded timings. Full models are available only when enough distinct underlying concepts exist, not repeated variations. The original bank is not an exhaustive syllabus representation; the model is sequential, with no return to submitted answers.
- Previous years provides official archives, exam/year filters, provenance tags, three adapted source-matched 2025 Group IV examples, and validated JSON import; see PYQ-IMPORT.md. See Paper Sources for 32 key-covered paper/language versions and 68 complete final-key sets (12,720 key entries, not unique questions). Further archive links are provided. Entire historical question text and all years are not loaded. See PAPER-ARCHIVE.md.
- Syllabus & Mains provides major syllabus areas, official links, original writing prompts with suggested time/word targets and local answer drafts. This is not automatic descriptive grading. 
- Tested model shared countdown, wrong-answer deduction, scaled sections, full GS model, and insufficient-bank warning. Browser verified revised UI, paper modes, archive and syllabus screen. 

## Mentor edition
- Study Plan: bilingual UPSC/TNPSC preparation guidance, Read–Blurt–Check method, daily timetable with Monday–Saturday and Sunday variants, manual syllabus tracker and Day 1/3/7 smart revision. Full-paper scoring uses verified final keys; practice marking excludes ALL entries (the official handling may differ).
- Account and personal Drive sync: optional Google sign-in requests only `drive.appdata` and `openid` (no name, email, photo, or other Drive files) and stores only previous test scores and seen question IDs/results privately inside each learner's own Google Drive (`appDataFolder`), with zero data stored in the developer's Firebase project. Setup notes are in FIREBASE-SETUP.md.
- Run node scripts/test-app.mjs for the expanded local regression suite.

## Original PYQ import edition
- Daily source modes: Mixed (aims for about 20% imported original PYQs when eligible, remaining on-screen practice); Original PYQs only (10/20/50 and exact topic/difficulty eligibility; refuses insufficient pools); Practice only. All mixed-difficulty tests maintain 40/40/20. No new PDF-dependent quiz placeholders.
- Import rights-cleared Tamil + English question text with four choices in original printed order. The exact paper ID / booklet series / question number are checked against one of 68 complete final-key sets. Multiple accepted A–D options score correctly; ALL and unscorable entries are excluded. Translations are labelled. See PYQ-IMPORT.md.
- Original text is not bundled without permission. Local import persistence is browser-specific; export the bank separately. For a shared bank, review rights and accuracy before bundling the data and deploying.
- Prior completed paper and PDF-reference history is retained; old incomplete daily reference attempts reset. New tests start in-app with no PDF requirement. Official links remain optional source references.
- Expanded regression tests validate no-reference fallback, exact quotas, key matching, import rejection, duplicate handling, persistence, multiple correct options, and source selection. Firebase remains optional and not configured.
