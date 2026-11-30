# AI assistance

OpenAI Codex assisted with this draft. The generated implementation should not be represented as wholly student-authored. This disclosure follows the [course AI policy](https://notes.jpt.sh/syllabus/course-policies.html).

- `site/index.html` and `site/style.css`: page structure, copy, controls, and styling based on Judy Chen’s proposal and static project.
- `site/js/app.js`: Codex wrote/revised `percent`, `colorForDisorder`, `duration`, `setOptions`, `showTable`, `previewOverlap`, `leaveOverlap`, `selectOverlap`, `keyOverlap`, `reversePair`, `updatePair`, `updateOverlap`, `changeDomain`, `previewBar`, `leaveBar`, `selectBar`, `keyBar`, `updateDaily`, `updateDistribution`, `flowTotals`, `hoverFlow`, `leaveFlow`, `selectFlow`, `keyFlow`, `resetFlow`, `updateFlow`, `startCharts`, `showDataError`. These implement the overlap comparisons, linked interference distributions, and progressive care explorer.
- `site/js/quiz.js`: Codex wrote `answerQuestion`, `showQuestion`, `nextQuestion`, `restartQuiz`, `startQuiz`, `showQuizError`.
- `site/data/disorders.json`: Codex drafted fictional third-person vignettes using the cited NIMH/NHS terminology sources.
- `scripts/prepare_data.py`: Codex wrote the aggregation/export code, carrying over the variable mappings and `survey_mean` estimator from the existing static-project analysis. `site/data/aggregates.json` was generated from real CPES and NSDUH source files.
- `scripts/build_preview.py`: Codex wrote the script and `script` helper that package the website as `site/preview.html` for direct browser viewing. The preview duplicates the same site code/data; it is not a separate analysis.
- `README.md`, `data/README.md`, and `milestones/interactive-draft.md`: Codex drafted or revised documentation. Screenshots were captured from the working browser view.

The existing proposal/mockups were retained; their earlier AI assistance was already acknowledged. The static analysis has its own assistance record. D3 7.9.0 is third-party library code copied from the repository’s lab and distributed with `site/js/D3-LICENSE.txt`.
