# Course-to-code guide

This revision follows the teaching patterns available on the [current CAPP 30239 website](https://notes.jpt.sh/30239/) and in this repository’s D3 lab. This is a map of techniques, not a claim that every HTML attribute or JavaScript method was demonstrated in lecture, or that AI-written work becomes student-written work by using familiar syntax.

## Materials checked

The live website contains more lecture links than the cached search preview. The linked JS-in-the-browser URL currently returns 404; the D3 lesson points to its working replacement, linked below.

| Course material | How it applies here |
| --- | --- |
| [JavaScript for Python developers](https://view-source.org/javascript-for-python/) | `let`/`const`, arrays and objects, loops, functions, arrow callbacks, and array methods. The project uses named functions and explicit intermediate values. |
| [JavaScript in the browser](https://view-source.org/javascript/) | Ordinary script tags, HTML/DOM changes, events, data loading. The project uses classic scripts, native buttons, selects, and one checkbox. |
| [D3 crash course](https://view-source.org/d3/) | Selections, `.append`, `.data(...).join(...)`, scales, axes, `.on(...)`, data loading with `.then(...)`, and transitions. These are the foundation of `site/js/app.js` and `hook.js`. |
| [Grammar of graphics / Altair slides](https://notes.jpt.sh/talks/dviz.01.gog-altair/) | Distinguish nominal disorder/domain categories from quantitative scores and shares, then map those to position and color. Altair remains an alternative; the implemented site uses the D3 path also taught by the course. |
| [Perception and color slides](https://notes.jpt.sh/talks/dviz.02.perception-and-color/) | Retain consistent disorder and care colors and use text labels, rather than relying on hue alone. |
| [Chart design slides](https://notes.jpt.sh/talks/dviz.03.charts/) | Simple bars, consistent scales, zero baselines, descriptive labels. The site retains ordinary bar charts instead of introducing a new chart library. |
| [Narrative slides](https://notes.jpt.sh/talks/dviz.05.narrative/) | Establish context before asking readers to interpret results. The matching activity introduces terminology, then leads into overlap, daily life, and care. |
| [Animation and interaction slides](https://notes.jpt.sh/talks/dviz.06.animation-interaction/) | An event changes the selected data/parameters, then calls an update function. Rank changes use transitions; filters support exploration. |
| [Uncertainty slides](https://notes.jpt.sh/talks/dviz.08.uncertainty/) | Explain what intervals mean and acknowledge sampling/missing-data uncertainty. Whiskers are labeled as 95% confidence intervals; tables give counts and intervals. |
| `d3-lab/part1.html` and `part2.html` in this repository | Directly comparable style: create SVG, define scales, join rectangles and text, add axes, attach event handlers. Stacked-bar starting positions are calculated in a loop. |

The slide decks were checked through their public content modules because their initial HTML contains a JavaScript slide viewer. No teaching slides or course code are redistributed with this project.

## Read the code in this order

1. `site/index.html`: the hook’s two button groups, feedback area, and ordinary chart controls.
2. `site/data/disorders.json`: six terminology descriptions and source links. This is educational copy, not survey responses or diagnostic questionnaire wording.
3. `site/js/quiz.js`: three small pieces of state (`questionIndex`, `correctAnswers`, `chosenAnswer`). A click handler changes the state; `showQuestion()` draws three answer buttons. A choice gives brief feedback and enables Next; the last question leads to a score and replay.
4. `site/js/app.js`, `startCharts()`: load the aggregate data, create each SVG once, and attach named handlers.
5. `updateOverlap()`, `updateDaily()`, `updateDistribution()`, `updateCare()`: select rows, set scales, bind those rows to rectangles/text, and draw the relevant table.
6. `updateDaily()` specifically: `.data(rows, d => d.disorder)` identifies each disorder across sorts. `.transition().duration(...)` moves that disorder’s existing marks to their new rank. The checkbox sets the duration to zero when animation is unwanted.

No React, Vue, TypeScript, classes, application framework, build system, or external game library is used. The D3 bundle itself is third-party library code; do not treat its internal implementation as student-authored code to study or submit as your own.

## What was simplified

- Removed runtime `ast`, `compile`, and `exec` extraction from the preparation script. The mappings and existing estimator are explicit Python definitions now.
- Replaced the generic chart-construction function and custom join callback with separate, readable functions for each chart.
- Replaced `flatMap`, object spreading, `Set`, `replaceChildren`, and `new Option` patterns with loops and ordinary D3 joins.
- Used the course’s `d3.json(...).then(...)` and `.on('change', handler)` pattern for loading and controls.
- Replaced automatic system-motion detection with an ordinary, labeled animation checkbox.

## Analysis code and the offline preview

The survey-design confidence-interval estimator was already in the static project. It is retained to preserve the existing analysis, not presented as something taught in the D3 or uncertainty lectures. `scripts/prepare_data.py` keeps that calculation separate from drawing the charts. The aggregation tests check denominators, unknown answers, partitions, and suppression.

`scripts/build_preview.py` is an optional delivery helper: it embeds the exact same CSS, local D3, JSON, and JS into one HTML file to avoid the stopped-server problem. It is separate from the chart code and is not a new visualization framework. The multi-file `site/index.html` is still available for hosting.

## Authorship record

The [course policy](https://notes.jpt.sh/syllabus/course-policies.html) expects students to primarily submit their own code and requires `AI.md` for AI-generated code where AI use is permitted. This project now includes that file with specific files/functions. It records assistance; it does not establish permission or replace understanding and authorship.

## Compact visual revision

The current three figures retain the same D3 selections, joins, linear/band scales, axes, and event handlers. Figure 1 adds an exact proportional rectangle strip, not a new chart library. Figure 2 uses mouseenter/mouseleave and focus/blur for distribution previews, with click/Enter/Space retaining a selection. Domain buttons call the same update function. Figure 3 carries the static project’s flow layout into explicit SVG cubic path commands and simple node-selection state. SVG/path primitives are part of the course’s SVG/D3 material; this manual flow layout is a project-specific extension of those primitives, not a claim that the exact layout algorithm was taught. No Sankey plugin or application framework is introduced.

The previous distribution dropdown, separate distribution panel, impairment dropdown, and animation checkbox have been removed. Short interaction cues and data labels remain inside the figures; the long on-page prose remains removed.

The subsequent Figure 1 revision removes the second selector and care comparison entirely. It is now a single-selector, five-bar conditional co-occurrence chart using the same joins, scale, and axis patterns.

## Guided exploration revision

Figure 1 now binds hover/focus and click/keyboard events to the disorder bars, just like Figure 2, and adds a two-direction conditional-probability comparison. A reverse control updates the existing selector and data join. No new library is used.

Figure 3 now uses a three-step state array and progressively creates ordinary SVG card groups and curved connecting lines. The full static-style flow is no longer the initial presentation. The cards report conditional weighted shares within the chosen parent group; line thickness and the bottom bar retain the full-population denominator. This keeps the user interaction explicit and reduces the number of simultaneous elements.

Palette/encoding trial: connecting lines now have uniform width. Opacity highlights the active branch. Earlier-stage marks are neutral; the four care colors identify outcomes. Only the card bars and bottom bar encode proportions.

The user requested reverting the palette trial. The original stage colors, selection outline, population-based line widths, and layout height were restored. The four-category care detail and step-by-step interactions remain.
