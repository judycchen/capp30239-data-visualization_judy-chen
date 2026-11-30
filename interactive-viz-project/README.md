# Mental Disorders: Overlap, Daily Life, and Care

Judy Chen


## View

**[Open the peer-review website](https://judycchen.github.io/capp30239-data-visualization_judy-chen/peer-draft/)**

Quiz and all three interactive figures. No installation is needed.

[Open the separate revised version](https://judycchen.github.io/capp30239-data-visualization_judy-chen/final-revision/)

## Description

An Option B interactive draft about mental-disorder overlap, daily-life interference, and reported care. A short quiz introduces the terms before three interactive figures.

![Care explorer](milestones/screenshots/care.jpg)

## Files

- `index.html`: the webpage.
- `style.css`: page and chart styles.
- `js/`: chart interactions, quiz, and D3 with its license.
- `data/`: aggregate JSON and source-download instructions.
- `prepare_data.py`: prepares the aggregate data.
- `milestones/`: proposal, draft writeup, and screenshots.

## Data Sources

- [CPES 2001–2003, version 9](https://doi.org/10.3886/ICPSR20240.v9)
- [NSDUH 2024](https://www.samhsa.gov/data/data-we-collect/nsduh-national-survey-drug-use-and-health/datafiles/2024)
- [NIMH](https://www.nimh.nih.gov/health/topics) and [NHS](https://www.nhs.uk/mental-health/conditions/agoraphobia/) for quiz terminology; individual sources are in `data/disorders.json`.

Percentages are survey weighted; counts are unweighted. Unknown care answers are excluded. CPES and NSDUH are separate analyses, not a time trend. Care percentages are within the preceding selected group; connecting-line widths refer to the full eligible NSDUH population. Raw respondent files remain local.

## Prepare the data

See [data/README.md](data/README.md) for downloads. In a Python environment with pandas, numpy, and scipy:

```sh
python prepare_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip
```

## Milestones

- [Peer-evaluation form (Milestone 3)](https://tally.so/r/0V8b5B)
- [Proposal](milestones/interactive-proposal.md)
- [Draft walkthrough](milestones/interactive-draft.md)

<details>
<summary>Run locally (optional)</summary>

From this folder, run:

```sh
python -m http.server 8000
```

Then open http://localhost:8000/index.html. A local server is needed to load the JSON data, as in the class D3 lab.

</details>
