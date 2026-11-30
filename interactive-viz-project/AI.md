# AI assistance record

Tool: OpenAI Codex, used in this chat to audit, implement, revise, and test the project. This record covers the generated implementation supplied for review, including the earlier version. These files should not be represented as wholly student-authored. The relevant [course policy](https://notes.jpt.sh/syllabus/course-policies.html) distinguishes AI-written code from student-written code and requires this record where AI use is permitted.

## Generated or revised files

- `site/index.html`: Codex created the page structure, narrative, controls, source notes, and opening matching-activity markup, based on Judy Chen’s proposal.
- `site/style.css`: Codex wrote the custom styles and responsive matching layout.
- `site/js/quiz.js`: Codex wrote `answerQuestion`, `showQuestion`, `nextQuestion`, `restartQuiz`, `startQuiz`, and `showQuizError` for the simplified six-question, three-choice quiz. It replaces the earlier matching board and explanation mode.
- `site/js/app.js`: Codex wrote/revised `percent`, `colorForDisorder`, `duration`, `setOptions`, `showTable`, `previewOverlap`, `leaveOverlap`, `selectOverlap`, `keyOverlap`, `reversePair`, `updatePair`, `updateOverlap`, `changeDomain`, `previewBar`, `leaveBar`, `selectBar`, `keyBar`, `updateDaily`, `updateDistribution`, `flowTotals`, `hoverFlow`, `leaveFlow`, `selectFlow`, `keyFlow`, `resetFlow`, `updateFlow`, `startCharts`, `showDataError`. Current Figure 1 compares a pair in two directions and can reverse its starting group. Current Figure 3 uses a progressive three-step card explorer rather than the full static-style flow.
- `site/data/disorders.json`: Codex drafted paraphrased educational descriptions/explanations from the linked NIMH and NHS sources. These are not CPES questionnaire text, survey records, or diagnostic evaluations.
- `scripts/prepare_data.py`: Codex wrote/revised `definitions`, `summarize`, `build`, and `main`, using mappings and the `survey_mean` estimator already present in `static-viz-project/static_viz.ipynb`. The revision explicitly carries over `DISORDERS`, `CPES_DESIGN`, `NSDUH_DESIGN`, and `survey_mean`, replacing runtime notebook extraction. The prior static analysis has its own assistance record; carrying it over does not establish student authorship of that code.
- `site/data/aggregates.json`: generated from the real local CPES and NSDUH files using the preparation script; numbers were not invented or transcribed from images.
- `scripts/build_preview.py`: Codex wrote the packaging script and its `script` helper to create a self-contained HTML preview.
- `site/preview.html`: generated duplicate of the same HTML/CSS/JavaScript and aggregate/terminology JSON. It introduces no separate analysis.
- `tests/test_data.py`: Codex wrote the synthetic fixtures and four checks for weighted partitions/population shares, missing-care exclusion, complete-domain eligibility/suppression, and fixed base-disorder care questions.
- Documentation: Codex drafted/revised `README.md`, `docs/review.md`, `docs/course.md`, `data/README.md`, and `milestones/interactive-draft.md` to describe the actual implementation and its limitations. Existing proposal/mockups were retained; their earlier assistance was already acknowledged.

## Libraries and verification

`site/js/d3.v7.js` is the existing D3 7.9.0 library copied from the repository’s D3 lab, not code authored by Judy or Codex. Its license is in `site/js/D3-LICENSE.txt`.

Codex ran synthetic calculation tests, regenerated real aggregates, checked JavaScript syntax, inspected the linked course materials, and used Chrome to test the matching activity and chart controls. Screenshot files show the website as observed in the browser, not AI-generated illustrations.

At the user’s request, Codex replaced the matching board with a short quiz and removed explanatory paragraphs, teaching comments in the chart JavaScript, and lengthy on-page feedback. The website retains chart labels, data tables, and source links. Quiz descriptions retain their existing source citations; long explanations were removed from the terminology JSON.

For the latest revision, Codex matched the static-project typography/colors, rewrote the quiz descriptions as everyday vignettes without changing their source basis, added eight real aggregate NSDUH flow paths in `build`, and added `test_flow_partitions_and_conditional_care` and `test_flow_excludes_unknown_care`. Screenshots document the new chart views.

Latest revision: Codex rewrote the six vignettes in third person using fictional names, added the quiz introduction in `site/index.html`, and simplified `updateOverlap` to show all five conditional co-occurrence shares for one selected base disorder. The linked care bars and `changeBase` helper were removed from the first figure. No survey estimates were changed.

Raw-audit revision: Codex wrote `scripts/verify_data.py`, including `independent_estimate` and `main`, to check the published JSON directly against the source datasets without importing the exporter. It independently recomputes weighted point estimates, denominators, distributions, and confidence intervals. The audit report in `validation/` contains only aggregate findings and variable-label metadata. The source figures' estimates were not changed to fit a remembered ranking. Codex also added pair preview/selection/reversal functions and replaced the full flow layout with progressively revealed cards and links.

Codex restored the four specific care categories in Figure 3, exported `careFlow` with sixteen real-data paths in `prepare_data.py`, extended `verify_raw_data.py` to check each path against source records, and added `test_detailed_care_partitions_and_rates`. The SVG outcome column now accommodates four smaller cards. No other chart populations or estimates were changed.

Codex applied the requested palette/encoding trial: neutral early-stage marks, constant-width connecting lines with selection emphasis, and retained care-category colors. No data changed.

The user requested reverting the palette trial. The original stage colors, selection outline, population-based line widths, and layout height were restored. The four-category care detail and step-by-step interactions remain.

Codex removed the Figure 3 population summary line and bar at the user’s request, refreshed its screenshot, and performed a grader-style review against the currently posted draft/final criteria.
