# Mental Disorders: Overlap, Daily Life, and Care

Judy Chen


## View

**[Open the revised website](https://judycchen.github.io/capp30239-data-visualization_judy-chen/final-revision/)**

[Peer-review website](https://judycchen.github.io/capp30239-data-visualization_judy-chen/peer-draft/) · [Peer-review source](https://github.com/judycchen/capp30239-data-visualization_judy-chen/tree/main/interactive-viz-project)

The revision connects the quiz, disorder overlap, daily-life interference, and reported care through short explanations and a concrete concluding comparison. It adds early context about the two surveys, denominator and uncertainty notes beside the figures, legible horizontal scrolling on small screens, and quiz keyboard focus. The draft's design and chart interactions are preserved. Actual peer feedback still needs to be incorporated before final submission. The currently posted final rubric is marked provisional; this version has been checked against those published requirements, not an assumed finalized rubric.

## Description

An Option B interactive project about mental-disorder overlap, daily-life interference, and reported care. A short quiz introduces the terms before three interactive figures. The goal is to let readers compare populations and follow subgroups through the figures themselves.

![Revised webpage](milestones/screenshots/final.png)

## Files

- `www/index.html`: the webpage.
- `www/style.css`: page and chart styles.
- `www/js/`: chart interactions, quiz, and D3 with its license.
- `www/data/`: aggregate JSON and source-download instructions.
- `cleaning/prepare_data.py`: prepares the aggregate data.
- `milestones/`: proposal, draft writeup, and screenshots.

## Data Sources

- [CPES 2001–2003, version 9](https://doi.org/10.3886/ICPSR20240.v9)
- [NSDUH 2024](https://www.samhsa.gov/data/data-we-collect/nsduh-national-survey-drug-use-and-health/datafiles/2024)
- [NIMH](https://www.nimh.nih.gov/health/topics) and [NHS](https://www.nhs.uk/mental-health/conditions/agoraphobia/) for quiz terminology; individual sources are in `www/data/disorders.json`.

Percentages are survey weighted; counts are unweighted. Unknown care answers are excluded. CPES and NSDUH are separate analyses, not a time trend. Care percentages are within the preceding selected group; connecting-line widths refer to the full eligible NSDUH population. Raw respondent files remain local.

## Course submission

The [Nov. 17 Ed announcement](https://edstem.org/us/courses/106999/discussion/8529142) gives separate submission forms for Milestones 2 and 3; Milestone 2 asks for the repository link. The course-linked [static hosting lesson](https://view-source.org/static-host/) lists GitHub Pages as an option. Only website assets are published on the `gh-pages` branch.

For the posted final deliverable, provide the revised website URL and this branch's [project folder](https://github.com/judycchen/capp30239-data-visualization_judy-chen/tree/interactive-final/interactive-viz-project). The preparation code is separate from the website, following the [Project Structure slide](https://notes.jpt.sh/talks/dviz.06.animation-interaction/13).

## Connection to course materials

- [D3 lesson](https://view-source.org/d3/): data joins, linear/band scales, axes, loading JSON, event handlers, and update functions with transitions.
- [SVG lesson](https://view-source.org/svg/): rectangles, text, groups, and cubic paths for the care connections. The care explorer combines these primitives; it does not use a Sankey library.
- [Interaction lecture](https://notes.jpt.sh/talks/dviz.06.animation-interaction/): selection-driven comparisons, linked views, and progressive disclosure to reduce the amount shown at once.
- [Color](https://notes.jpt.sh/talks/dviz.02.perception-and-color/), [chart design](https://notes.jpt.sh/talks/dviz.03.charts/), [narrative](https://notes.jpt.sh/talks/dviz.05.narrative/), and [uncertainty](https://notes.jpt.sh/talks/dviz.08.uncertainty/): consistent categorical colors and direct labels, zero-based common scales, a quiz-to-data sequence, and labeled confidence intervals.

The exact care layout is a project-specific combination of the taught SVG/D3 primitives. Browser accessibility additions and the survey-design estimator carried over from the static project are not claimed to be methods demonstrated in the D3 lesson. No application framework, build system, or extra chart library is used.

## Prepare the data

See [www/data/README.md](www/data/README.md) for downloads. In a Python environment with pandas, numpy, and scipy:

```sh
python cleaning/prepare_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip
```

## Milestones

- [Peer-evaluation form (Milestone 3)](https://tally.so/r/0V8b5B)
- [Proposal](milestones/interactive-proposal.md)
- [Draft walkthrough](milestones/interactive-draft.md)

<details>
<summary>Run locally (optional)</summary>

From this folder, run:

```sh
python -m http.server 8000 --directory www
```

Then open http://localhost:8000/index.html. A local server is needed to load the JSON data, as in the class D3 lab.

</details>
