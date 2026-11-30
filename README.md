# CAPP 30239: Data Visualization

Judy Chen

Course labs and visualization projects.

## Interactive visualization project

- [Peer-review website](https://judycchen.github.io/capp30239-data-visualization_judy-chen/peer-draft/)
- [Revised website](https://judycchen.github.io/capp30239-data-visualization_judy-chen/final-revision/)
- [Project files and instructions](interactive-viz-project/README.md)

The peer draft is preserved under tag `interactive-peer-draft`. This branch, `interactive-final`, contains the separate revision; peer feedback remains pending.

## D3 Lab

- [Part 0: SVG Practice](d3-lab/part0.html)
- [Part 1: D3 Practice](d3-lab/part1.html)
- [Part 2: Chart Replica](d3-lab/part2.html)

Download or clone the repository, then open `d3-lab/index.html` in a browser. In Part 2, hover over a bar segment to see respondent counts.

## Other course work

- [HTML/CSS Lab: Art Gallery](html-lab/index.html) — 15 artworks and an SVG house. See [artwork sources](html-lab/artwork-sources.md).
- [Altair Lab](altair-lab/altair_lab.ipynb) — visualization exercises in a Jupyter notebook. See [setup instructions](altair-lab/README.md).
- [Interactive Visualization Project](interactive-viz-project/README.md) — project overview and [Milestone 1 proposal](interactive-viz-project/milestones/interactive-proposal.md).

## File tree

Main files for the course work listed above. This section stays in the README and should be updated when coursework is added or reorganized. Archived coursework and dependency files are omitted.

```text
.
├── README.md
├── d3-lab/
│   ├── README.md
│   ├── index.html
│   ├── part0.html
│   ├── part1.html
│   ├── part2.html
│   ├── style.css
│   ├── figure8-reference.png
│   └── js/
│       └── d3.v7.js
├── html-lab/
│   ├── README.md
│   ├── index.html
│   ├── artwork-sources.md
│   └── images/
├── altair-lab/
│   ├── README.md
│   ├── altair_lab.ipynb
│   ├── data/
│   └── imgs/
└── interactive-viz-project/
    ├── README.md
    ├── AI.md
    ├── pyproject.toml
    ├── cleaning/
    │   └── prepare_data.py
    ├── www/
    │   ├── index.html
    │   ├── style.css
    │   ├── js/
    │   │   ├── app.js
    │   │   ├── quiz.js
    │   │   ├── d3.v7.js
    │   │   └── D3-LICENSE.txt
    │   └── data/
    │       ├── README.md
    │       ├── aggregates.json
    │       └── disorders.json
    └── milestones/
        ├── interactive-proposal.md
        ├── interactive-draft.md
        ├── mockup-01-disorder-overlap.png
        ├── mockup-02-life-domains.png
        ├── mockup-03-care-gap.png
        └── screenshots/
```
