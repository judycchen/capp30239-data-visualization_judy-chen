# Mental Disorders: Overlap, Daily Life, and Care

Judy Chen

## View

**[Open the interactive project](https://judycchen.github.io/capp30239-data-visualization_judy-chen/)**

The website includes the quiz and all three interactive figures. No installation or sign-in is needed.

## Description

An Option B interactive draft exploring which mental disorders occur together, how people report interference in daily life, and how reported depression care differs across groups. Readers can reverse overlap comparisons, switch life domains and inspect score distributions, and follow impairment and insurance groups into detailed care outcomes.

![Project screenshot](milestones/screenshots/final.jpg)

## Files

- `www/index.html`: the webpage.
- `www/style.css`: page and chart styles.
- `www/js/`: chart interactions, quiz, and D3 with its license.
- `www/data/`: aggregate JSON and source-download instructions.
- `cleaning/prepare_data.py`: prepares the aggregate data.
- [AI.md](AI.md): AI assistance disclosure.
- `milestones/`: proposal, draft walkthrough, and screenshots.

## Data Sources

- [CPES 2001–2003, version 9](https://doi.org/10.3886/ICPSR20240.v9)
- [NSDUH 2024](https://www.samhsa.gov/data/data-we-collect/nsduh-national-survey-drug-use-and-health/datafiles/2024)
- [NIMH](https://www.nimh.nih.gov/health/topics) and [NHS](https://www.nhs.uk/mental-health/conditions/agoraphobia/) for quiz terminology; individual sources are in `www/data/disorders.json`.

Percentages are survey weighted; counts are unweighted. CPES and NSDUH are separate populations and years, not a time trend. Unknown care answers are excluded. In the care explorer, percentages use the preceding group as their base; choosing a care outcome compares insured and uninsured adults within the same impairment group. Connecting-line widths refer to the full eligible NSDUH population. Raw respondent files remain local.

## Prepare the data

See [www/data/README.md](www/data/README.md) for downloads. In a Python environment with pandas, numpy, and scipy:

```sh
python cleaning/prepare_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip
```

## Milestones

- [Proposal](milestones/interactive-proposal.md)
- [Draft walkthrough and peer-feedback response](milestones/interactive-draft.md)

The source for this draft is on `main`. The [course submission announcement](https://edstem.org/us/courses/106999/discussion/8529142) links the Milestone 2 and Milestone 3 forms.

<details>
<summary>Run locally (optional)</summary>

From this folder, run:

```sh
python -m http.server 8000 --directory www
```

Then open http://localhost:8000/index.html. A local server is needed to load the JSON data.

</details>
