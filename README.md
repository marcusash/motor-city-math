# Motor City Math 🏀

Adaptive Algebra II study tool built by a dad for his son. Detroit Pistons energy. ADHD-friendly design. Static HTML — no server, no install, no login.

**Result:** Kai raised his grade to an A.

---

## What Is This?

The dashboard follows Kai from sophomore-year Algebra II into junior-year Pre-Calculus. The current Fall 2026 section opens first with a printable Functions prep test. Spring 2026 and Winter 2025-26 retain their separate Algebra II charts and test lists behind collapsible trimester headings.

Test 1 Study Guide is a separate reference evaluation of the original seven handwritten Assessment 1 Concept Review pages. It shows original-page evidence, answer transcriptions, worked solutions, and instructor-assigned points totaling 100. Its 84/100 score is provisional, not a teacher grade or timed-test result.

Scorecards and assessment HTML pages use a top-of-page `Back to Dashboard` link with a left arrow. Nested pages link to the root dashboard, and assessment navigation is hidden when printing.

Pre-Calculus chart dates show `Scan` plus `scannedOn` where documented (Prep Test 1: October 4, 2026). Otherwise they explicitly show `Review` plus `reviewedOn` (Study Guide 1: October 3; teacher-scored Assessment 1: October 16). Review dates are not scan or completion dates; undocumented scan dates remain null.

[Assessment 1: Functions (Teacher-Scored)](reviews/assessment-1-midterm-functions-grade.html) preserves the teacher's awards and totals 45.75/63 (72.6%), including Question 10 at 0/2 as Marcus confirmed on November 9, 2026. The scan fraction remains unclear; the [transcription source](reviews/assessment-1-midterm-functions-grade-data.js) records the parent confirmation separately from the 14 legible annotations. The dashboard plots the same complete score, not an official course grade. Reading caveats and actual printed labels, including duplicate Question 8, are retained; no matching teacher key was supplied. Every row includes expandable matching evidence from [header-free question crops](reviews/assets/assessment-1-midterm-functions/), with full-resolution links; tightly grouped Q1/Q6 subparts share explicitly labeled crops. Names and headers are removed, and the full raw PDF is not published. This distinct report does not replace Prep Test 1.

[Assessment 2: Rational Functions (Teacher-Scored)](reviews/assessment-2-rational-functions-grade.html) sums all 14 teacher annotations across 13 numbered questions: **26.75/58 (46.1%)**. Question 1 has separate 0/4 graph and 0/4 end-behavior awards; Question 5 is 8/10. Pages 1-2 were corrected after grading, so currently correct writing does not replace the teacher's awarded scores. The [structured transcription](reviews/assessment-2-rational-functions-grade-data.js) drives both the report and its separate dashboard chart point. The chart uses **Review Nov 9**, not an inferred assessment or scan date. Expandable header-free crops preserve the matching evidence; the raw PDF and identifying headers are not published. This is the teacher-mark sum, not an official course grade, and is distinct from the unfinished Prep Test 2.

[Assessment 2 Mini Quiz (Practice Review)](reviews/assessment-2-mini-quiz-2026-11-10.html) scores all five questions and all six submitted printed pages against the original [v2.0.3 parent-key rubric](https://github.com/marcusash/motor-city-math/releases/tag/kai-assessment-2-quiz-2026-11-09-v2.0.3): **65.5/100 (65.5%)**. The [structured review](reviews/assessment-2-mini-quiz-2026-11-10-data.js) retains all 33 rubric components, explained partial credit, text transcriptions, worked solutions and coaching. A [text-only PDF review](reviews/assessment-2-mini-quiz-2026-11-10.pdf) is preserved alongside the editable report. The dashboard links to this distinct practice result; existing charts and teacher scores are unchanged. This is not a teacher-issued grade or a measured learning gain over the historical 26.75/58 assessment. The November 10 review date is not an inferred completion date or elapsed time. No raw submissions, handwriting images, names/headers or desktop photos are published.

Review checks: `node tests/assessment-2-mini-quiz-2026-11-10.test.js` and `npx playwright test assessment-2-mini-quiz-review --reporter=line`.

The Fall 2026 dashboard also includes three practice reports:
[Rational Functions Full Practice](reviews/rational-functions-practice-2026-11-12.html),
reviewed November 12, **54/58 (93.1%)**;
[Cumulative Final Practice](reviews/cumulative-final-practice-2026-11-21.html),
reviewed November 21, **113.75/128 (88.9%)**; and
[Final Rehearsal](reviews/final-rehearsal-2026-11-22.html),
reviewed November 22, **92.75/100 (92.8% displayed)**. The rehearsal includes the
corrected Q7 award, not the superseded 92.5 result. Each report preserves original
component awards, worked reference answers and existing corrections, with a
downloadable PDF. November 21 and 22 include all 36 original-answer crops beside
their question assessments; November 12's original scan/photo still needs recovery.
The cumulative rubric is an FR equal-learning-target
diagnostic, not a printed teacher rubric; the rehearsal uses the owner-approved
question/category weights with FR suballocations. No school letter grade or
unaided mastery is inferred.

The grade chart includes the previously unplotted November 10 mini quiz and these
three separate results. Teacher marks remain unchanged and use diamond markers;
practice reviews use circles. Review/Scan dates retain their source provenance.
The wider dashboard shows the entire chart without scrolling. Labels retain
readable sizing as the chart reflows; narrow screens use staggered dates.
Each keyboard-focusable point exposes its score, source date and assessment type.
Cards show one title, percentage, exact points, date and report link; full scoring
explanations stay in the reports. The owner approved publication of matching
original-answer crops with identifying headers excluded; full submissions remain
separate from these question-level images.

Checks: `node tests/practice-grade-reports.test.cjs`,
`node tests/practice-grade-reports.browser.test.cjs`, and
`node tests/dashboard-cards.browser.test.cjs`.

All graded-assessment screens use the shared report standard in
`shared/reports.css` and `shared/report-format.js`: a concise title/date/score,
neutral text, and flat question sections with matching original-answer evidence
beside concise corrections. No colored sidebars, score tiles or nested decorative
cards. Worked solutions, question-score indexes and detailed scoring stay in
expandable notes; printing expands them in a single-column layout. New practice reports
reuse `shared/practice-report.js`, with the same bundled KaTeX math renderer and
fonts as practice tests. Do not create another report-specific visual template.

Keep the question title and award in one left-aligned block, with the award on
the next line. Align the evidence and Assessment labels below it; show detailed
scoring before worked solutions so the grade does not require a cross-page scan.

The [Prep Test 2 question proposal](reviews/prep-test-2-proposal.html) is a parent review companion: 10 questions, 100 points, and 70 minutes of work plus 5 minutes to check. Two polynomial sketch questions cover degrees 4 and 5 (22 points, 16 minutes), balanced with piecewise, transformation, algebraic composition, graph-reading, domain, applied cost-model, and square-root construction questions. It includes plain-language purposes, worked answers, and partial-credit rubrics, separate from the student copy.

The reviewed set is now built as a [printable Prep Test 2](tests/assessment-2-functions-75min.pdf), with [student HTML](tests/assessment-2-functions-75min.html) and a separate [parent key PDF](tests/assessment-2-functions-75min-KEY.pdf) / [key HTML](tests/assessment-2-functions-75min-KEY.html). The student copy follows the previous test's format and keeps answers separate. It includes six dedicated large drawing pages with centered axes; numerical grids use matching symmetric ranges and square cells. Prompt pages share space where the retained student work areas allow, and graph/sketch pages remain separate from question cards. Question 3 adds reflected/scaled compositions with fractional coordinates; Question 4 solves a composite equation from graphs; Question 5 compares algebraic compositions; Question 9 adds a challenging word problem; Question 10 restores square-root graph construction. Question 2 remains simple and Question 6 is retained. Regenerate the HTML with `node scripts/build-prep-test-2.cjs`; the source proposal remains the editable question source. No dashboard entry or score is added by this build.

Prep Test 2 was not completed, so it has no dashboard card or chart point. Its student PDF/HTML and parent materials remain preserved at the links above, separate from completed work.

12 practice tests covering 5 Algebra II units with ~200 questions. Each test is a standalone HTML file — open it in a browser and start studying. Standards-aligned to Seattle Academy (SAAS) curriculum.

### Units Covered

| Unit | Topics | Tests |
|------|--------|-------|
| Exponents | Simplification, scientific notation, radicals, complex numbers | 4 tests + exam |
| Linear Functions | Composition, sequences, graphing, inverses, regression | 2 practice + exam |
| Exponential Functions | Growth/decay, linear vs exponential comparison | 2 quizzes |
| Non-Linear Functions | Quadratics, absolute value, square root, piecewise | 1 test |
| Inverse Functions | Finding, verifying, graphing inverses | 1 quiz |

## Quick Start

### November 2026 practice handoff

[Kai's rational, inverse, and mixed practice archive](print/kai-practice-2026-11/README.md)
contains the current easier-factoring test, matching parent key, earlier tests,
editable sources, rebuild instructions, and cross-machine agent guidance.
The current target is an A in standard Precalculus, not honors-level difficulty.

### Full rational-functions practice exam

The [student draft](print/assessment-2-practice-2026-11-11/student.pdf)
([HTML](print/assessment-2-practice-2026-11-11/student.html)) and
[separate parent key](print/assessment-2-practice-2026-11-11/parent-key.pdf)
([HTML](print/assessment-2-practice-2026-11-11/parent-key.html)) preserve the
teacher Assessment 2's 13-question order, task types and 58-point weighting.
The [editable source](print/assessment-2-practice-2026-11-11/exam.json) records
each item's variation, gap target, difficulty, timing estimate and proposed practice rubric.
Marcus selected a **60-minute** allowance; the historical teacher allowance is
not documented. The student copy has no hints or key link. Questions 9-12 retain
the original multiple-choice structure, with written justification requested.
Revision 2 is **ready for Marcus's review** after the requested Opus 5.5 student
and GPT-6 Astra teacher reviews and their revision checks; see the
[review findings and dispositions](print/assessment-2-practice-2026-11-11/review-record.json).
The 11-page student exam uses separate required-output areas without supplying
methods or answers; the worked key is eight pages. Sixty minutes is plausible
but tight according to both reviewers, not measured student timing. This is not
an approved school exam or a prediction of learning outcomes.
Rebuild with `node scripts/build-rational-functions-practice.cjs`; use
`--output-dir <directory>` for an isolated build and `--screenshots` for page proofs.
Run `node --test tests/rational-functions-practice.test.cjs` for structural,
math, unique-choice, required-output, print-layout and actual-PDF checks.
No dashboard score or exam-registry entry is added.

```bash
# Verify all exams are healthy
node scripts/gp-exam-health.js

# Run all GP quality tests
npm run test:gp

# Run full verification
npm run audit:all
```

1. Download the zip file
2. Unzip to a folder
3. Open any `.html` file in your browser
4. Work the problems, check your answers

No internet required. No install. Works on laptop, phone, or tablet.

### Features

- **11 retake practice exams** — 165 questions, auto-graded, ADHD-optimized
- **Answer key** on every test (toggle on/off)
- **Interactive graphing** — Canvas-based with key_points verification
- **3-layer hint system** — nudge → worked example → full solution
- **Auto-grading** with instant feedback (max 12 words, ADHD rule)
- **Save/load progress** via localStorage
- **Print-ready** — `Ctrl+P` produces clean paper tests
- **Math rendering** with MathJax
- **Dad Dashboard** — Marcus can view Kai's scores via `?dad=1`
- **Progress autosave** — survives browser refresh via sessionStorage

## URL Query Params

| Param | File | Values | Description |
|-------|------|--------|-------------|
| `file` | exam.html | `retake-practice-{N}` | Loads exam JSON from `data/` |
| `dad` | index.html | `1` | Activates Dad Mode banner |

Example: `exam.html?file=retake-practice-6`

## localStorage Key

Active MCM key: **`mcm_scores`** (shared across all exams, structured by exam ID).

Format: `{ "mcm-{exam-id}": { score, outOf, pct, grade, timestamp, locked } }`

All active exam files (`exam.html`, `index.html`, `final_exam_251123.html`, `nonlinear_exam_mvp.html`) use the same key. Each exam writes to its own sub-key to avoid collisions. See `docs/data-model.md` for the full schema.

## Project Structure

```
kai-algebra2-tests/
├── index.html                  ← Dashboard (Kai's study hub)
├── exam.html                   ← Retake exam renderer
├── shared/                     ← Shared CSS, JS, chart theme, print styles
├── data/
│   ├── retake-practice-1..11.json  ← 11 retake exams (165 questions)
│   ├── questions.json          ← Legacy question bank (~327 questions)
│   ├── manifest.json           ← Exam registry
│   └── _backups/               ← Dated backups of RP JSON files
├── tests/                      ← 60+ quality assurance tests
├── scripts/                    ← Platform tooling (GP-owned)
├── docs/                       ← Architecture, data model, agent docs
├── .github/workflows/          ← CI/CD (publish + data validation)
└── .*.md                       ← Agent collaboration docs
```

## Design Language

Detroit Pistons palette — `#C8102E` red, `#1D42BA` blue, `#002D62` navy, `#BEC0C2` chrome. Bold, confident, physical. See `.design-system.md` for the full spec.

## For the Agent Team

This project has a local Grind team and seven available Forge specialist identities.
The `.agents.md` registry describes the Grind roles. Forge profiles and session setup
are maintained in `.github/agents/` and `.github/forge-agent-os/`.

This repository is the active development project and the source for its GitHub Pages
site. Make changes here through feature branches and pull requests; it is not a
publish-only mirror.

To start using a Forge identity, create or restart a Copilot project session for this
repository and select the identity in the agent picker. See
`.github/forge-agent-os/START-HERE.md` for setup and verification.

For project context and local team conventions, read these files in order:

1. `.agent-onboarding.md` — Start here
2. `.agents.md` — File ownership and roles
3. `.agent-protocol.md` — Communication rules
4. `.agent-status.md` — Live status board
5. `.design-system.md` — Visual design system
6. `.voice-guide.md` — Copy/tone guidelines
7. `.project-review.md` — Current state inventory

**Rules:** One owner per file. Update status after every task. Math accuracy is non-negotiable. One file at a time during migration.

### Agents

| ID | Role | Focus |
|----|------|-------|
| GA | App Engineer | exam.html, index.html, shared components |
| GD | Design Engineer | UI/UX, CSS, Pistons palette |
| GF | QA Engineer | Playwright tests, regression suites |
| GI | Data Engineer | question bank, standards mapping |
| GP | Platform Engineer | CI/CD, test infrastructure, quality gates |
| GR | Research Specialist | math verification, question accuracy |

### Key Metrics

Current baseline: **3008/3008** exam checks, **11/11** health gates.  
Stats: [`docs/gp-project-stats.md`](docs/gp-project-stats.md)

### Test Files

| Test | Command | Baseline |
|------|---------|---------|
| Practice exam verification | `node tests/verify-practice-exams.js` | 3008/3008 |
| Cross-exam answer dedup | `node tests/cross-exam-verify.js` | 0 hard failures |
| localStorage schema | `node tests/f-validation/localstorage-schema-guard.test.js` | 62/62 |
| Exam grading unit | `node tests/f-validation/exam-grading-unit.test.js` | 33/33 |
| Hint + scorecard | `node tests/f-validation/exam-hint-scorecard.test.js` | 125/125 |
| Save/load audit | `node tests/f-validation/save-load-audit.test.js` | 4/4 |

See `docs/testing.md` for the full guide.

---

*Built with 💪 by Dad. Motor City Math.*
