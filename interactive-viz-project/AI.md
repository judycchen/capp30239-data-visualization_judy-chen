# AI assistance

OpenAI Codex assisted with this draft. The generated implementation should not be represented as wholly student-authored. This disclosure follows the [course AI policy](https://notes.jpt.sh/syllabus/course-policies.html).

- `index.html` and `style.css`: page structure, copy, controls, and styling based on Judy Chen’s proposal and static project.
- `js/app.js`: Codex wrote/revised `percent`, `colorForDisorder`, `duration`, `setOptions`, `showTable`, `previewOverlap`, `leaveOverlap`, `selectOverlap`, `keyOverlap`, `reversePair`, `updatePair`, `updateOverlap`, `changeDomain`, `previewBar`, `leaveBar`, `selectBar`, `keyBar`, `updateDaily`, `updateDistribution`, `flowTotals`, `hoverFlow`, `leaveFlow`, `selectFlow`, `keyFlow`, `resetFlow`, `updateFlow`, `startCharts`, `showDataError`. These implement the overlap comparisons, linked interference distributions, and progressive care explorer.
- `js/quiz.js`: Codex wrote `answerQuestion`, `showQuestion`, `nextQuestion`, `restartQuiz`, `startQuiz`, `showQuizError`.
- `data/disorders.json`: Codex drafted fictional third-person vignettes using the cited NIMH/NHS terminology sources.
- `prepare_data.py`: Codex wrote the aggregation/export code, carrying over the variable mappings and `survey_mean` estimator from the existing static-project analysis. `data/aggregates.json` was generated from real CPES and NSDUH source files.
- `README.md`, `data/README.md`, and `milestones/interactive-draft.md`: Codex drafted or revised documentation. Screenshots were captured from the working browser view.

The existing proposal/mockups were retained; their earlier AI assistance was already acknowledged. The static analysis has its own assistance record. D3 7.9.0 is third-party library code copied from the repository’s lab and distributed with `js/D3-LICENSE.txt`.

For the separate revision, Codex added brief narrative and methods copy, mobile scrolling guidance, reduced-motion handling, and quiz focus management. Codex also preserved the peer-review snapshot under `interactive-peer-draft` and published the two versions through GitHub Pages. Peer-review responses have not been supplied or invented.
