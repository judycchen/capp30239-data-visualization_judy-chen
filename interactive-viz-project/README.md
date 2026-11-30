# Beyond a diagnosis

Judy Chen

## Description

An Option B interactive project about mental-disorder overlap, daily-life interference, and reported care. A short quiz introduces the terms before three interactive figures. The goal is to let readers compare populations and follow subgroups through the figures themselves.

![Care explorer](milestones/screenshots/care.png)

## View

- [Peer-review draft](https://judycchen.github.io/capp30239-data-visualization_judy-chen/peer-draft/) — fixed snapshot of the version shared for critique; source tag `interactive-peer-draft`.
- [Revised version](https://judycchen.github.io/capp30239-data-visualization_judy-chen/final-revision/) — source branch `interactive-final`.

The revision adds brief narrative guidance, denominator and uncertainty notes, legible horizontal scrolling on small screens, reduced-motion support, and quiz keyboard focus. The draft's design and chart interactions are preserved. Actual peer feedback still needs to be incorporated before final submission.

From this folder, run:

```sh
python -m http.server 8000
```

Then open http://localhost:8000/index.html. A local server is needed to load the JSON data, as in the class D3 lab.

## Files

- `index.html`: the webpage.
- `style.css`: page and chart styles.
- `js/`: chart interactions, quiz, and D3 with its license.
- `data/`: aggregate JSON and source-download instructions.
- `prepare_data.py`: prepares the aggregate data.
- `milestones/`: proposal, draft writeup, and screenshots.
- `AI.md`: assistance disclosure.

## Data Sources

- [CPES 2001–2003, version 9](https://doi.org/10.3886/ICPSR20240.v9)
- [NSDUH 2024](https://www.samhsa.gov/data/data-we-collect/nsduh-national-survey-drug-use-and-health/datafiles/2024)
- [NIMH](https://www.nimh.nih.gov/health/topics) and [NHS](https://www.nhs.uk/mental-health/conditions/agoraphobia/) for quiz terminology; individual sources are in `data/disorders.json`.

Percentages are survey weighted; counts are unweighted. Unknown care answers are excluded. CPES and NSDUH are separate analyses, not a time trend. Care percentages are within the preceding selected group; connecting-line widths refer to the full eligible NSDUH population. Raw respondent files remain local.

## Course submission

The [Nov. 17 Ed announcement](https://edstem.org/us/courses/106999/discussion/8529142) gives separate submission forms for Milestones 2 and 3; Milestone 2 asks for the repository link. The course-linked [static hosting lesson](https://view-source.org/static-host/) lists GitHub Pages as an option. Only website assets are published on the `gh-pages` branch.

## Prepare the data

See [data/README.md](data/README.md) for downloads. In a Python environment with pandas, numpy, and scipy:

```sh
python prepare_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip
```

## Milestones

- [Proposal](milestones/interactive-proposal.md)
- [Draft walkthrough](milestones/interactive-draft.md)
- [AI assistance disclosure](AI.md)
