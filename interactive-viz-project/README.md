# Beyond a diagnosis

Judy Chen

## Description

An Option B interactive draft about mental-disorder overlap, daily-life interference, and reported care. A short quiz introduces the terms before three interactive figures.

![Care explorer](milestones/screenshots/care.png)

## View

Open `site/preview.html` directly in a browser; it works without a server. To view the separate-file website, run from this folder:

```sh
python -m http.server 8000 --directory site
```

Then open http://localhost:8000/index.html.

## Data Sources

- [CPES 2001–2003, version 9](https://doi.org/10.3886/ICPSR20240.v9)
- [NSDUH 2024](https://www.samhsa.gov/data/data-we-collect/nsduh-national-survey-drug-use-and-health/datafiles/2024)
- [NIMH](https://www.nimh.nih.gov/health/topics) and [NHS](https://www.nhs.uk/mental-health/conditions/agoraphobia/) for quiz terminology; individual sources are in `site/data/disorders.json`.

Percentages are survey weighted; counts are unweighted. Unknown care answers are excluded. CPES and NSDUH are separate analyses, not a time trend. Raw respondent files remain local; the website contains aggregates only.

## Preparation

See [data/README.md](data/README.md) for source downloads. In a Python environment with pandas, numpy, and scipy:

```sh
python scripts/prepare_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip
python scripts/build_preview.py
```

## Milestones

- [Proposal](milestones/interactive-proposal.md)
- [Draft walkthrough](milestones/interactive-draft.md)
- [AI assistance disclosure](AI.md)
