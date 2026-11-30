# AI assistance

OpenAI Codex assisted with this draft. The generated implementation should not be represented as wholly student-authored. This disclosure follows the [course AI policy](https://notes.jpt.sh/syllabus/course-policies.html).

- `www/index.html` and `www/style.css`: page structure, copy, controls, and styling based on Judy Chen’s proposal and static project.
- `www/js/app.js`: Codex wrote/revised `percent`, `colorForDisorder`, `duration`, `setOptions`, `showTable`, `previewOverlap`, `leaveOverlap`, `selectOverlap`, `keyOverlap`, `reversePair`, `updatePair`, `updateOverlap`, `changeDomain`, `previewBar`, `leaveBar`, `selectBar`, `keyBar`, `updateDaily`, `updateDistribution`, `flowTotals`, `hoverFlow`, `leaveFlow`, `selectFlow`, `keyFlow`, `resetFlow`, `updateFlow`, `startCharts`, `showDataError`. These implement the overlap comparisons, linked interference distributions, and progressive care explorer.
- `www/js/quiz.js`: Codex wrote `answerQuestion`, `showQuestion`, `nextQuestion`, `restartQuiz`, `startQuiz`, `showQuizError`.
- `www/data/disorders.json`: Codex drafted fictional third-person vignettes using the cited NIMH/NHS terminology sources.
- `cleaning/prepare_data.py`: Codex wrote the aggregation/export code, carrying over the variable mappings and `survey_mean` estimator from the existing static-project analysis. `www/data/aggregates.json` was generated from real CPES and NSDUH source files.
- `README.md`, `www/data/README.md`, and `milestones/interactive-draft.md`: Codex drafted or revised documentation. Screenshots were captured from the working browser view.

The existing proposal/mockups were retained; their earlier AI assistance was already acknowledged. The static analysis has its own assistance record. D3 7.9.0 is third-party library code copied from the repository’s lab and distributed with `www/js/D3-LICENSE.txt`.

For the separate revision, Codex added brief narrative and methods copy, mobile scrolling guidance, reduced-motion handling, and quiz focus management. Codex also preserved the peer-review snapshot under `interactive-peer-draft` and published the two versions through GitHub Pages. Peer-review responses have not been supplied or invented.

Codex reviewed the linked lecture decks and published rubric, changed the title to “Mental Disorders: Overlap, Daily Life, and Care,” separated `cleaning/` from `www/` to follow the lecture structure, clarified interval interpretation and the agoraphobia label, and updated the README screenshot. This review does not establish permission to submit AI-generated code or replace actual peer critique.

The course-alignment review removed the added `window.matchMedia` motion-detection call from `duration()`; transitions use a simple fixed duration, as in the D3 lesson.

At the user’s request, Codex removed the brown proportion strips from the insurance cards in `updateFlow()` while retaining the group percentages and connections.
