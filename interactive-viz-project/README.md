# Beyond a diagnosis

Judy Chen

An interactive draft exploring mental-disorder overlap, interference with daily life, and reported care. The project follows **Option B: Dynamic Ensemble**.

![Care explorer](milestones/screenshots/care.png)

## View the draft

**Open `site/preview.html` directly in your browser.** This self-contained preview needs no server or internet connection.

The editable website uses separate HTML, CSS, JavaScript, and JSON files. From this project folder:

```sh
python -m http.server 8000 --directory site
```

Then open http://localhost:8000/index.html.

## Interactions

- **Quiz:** six fictional third-person stories introduce the disorder names.
- **Overlap:** select a starting disorder; hover or click a bar to compare a pair in both directions. Reverse the starting group to explore the change in denominator.
- **Daily life:** switch domains; hover a disorder to preview its score distribution, or click to keep it selected.
- **Care:** choose impairment, then insurance, then a specific care outcome. Hover previews the next step; click keeps a choice. Start over resets the view.

## Files

| Folder | Contents |
| --- | --- |
| `site/` | Website, self-contained preview, local D3 library, and aggregate data |
| `scripts/` | Data preparation, preview generation, and independent raw-data checks |
| `milestones/` | Original proposal/mockups, required draft writeup, and current screenshots |
| `tests/` | Calculation tests using synthetic records |
| `validation/` | Independent raw-data audit results |
| `docs/` | Course-to-code guide and draft review |

## Reproduce

The raw survey files stay local. See [data/README.md](data/README.md) for download instructions. Preparation requires pandas, numpy, and scipy.

```sh
python scripts/prepare_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip
python scripts/build_preview.py
python -m unittest discover -s tests -v
python scripts/verify_data.py --cpes /path/to/20240-0001-Data.dta --nsduh /path/to/nsduh2024.zip --report validation/audit.json
```

Seven calculation tests pass. The independent audit passed 1,048 comparisons against the source datasets with zero mismatches. [Read the audit](validation/audit.txt).

Percentages use survey weights; `n` is an unweighted count. Unknown care answers are excluded. CPES uses the NCS-R Part 2 + NLAAS analysis pool and common valid respondents across three life domains. NSDUH describes adults with past-year depression and known care answers. The two surveys are separate analyses, not a time trend. Care percentages in the last step are within the chosen parent group. Connecting-line widths refer to the full eligible NSDUH population. These comparisons are descriptive, not causal.

## Sources

- [CPES, 2001–2003, version 9](https://doi.org/10.3886/ICPSR20240.v9)
- [NSDUH, 2024](https://www.samhsa.gov/data/data-we-collect/nsduh-national-survey-drug-use-and-health/datafiles/2024)
- [NIMH](https://www.nimh.nih.gov/health/topics) and [NHS](https://www.nhs.uk/mental-health/conditions/agoraphobia/) for quiz terminology; individual links are retained in `site/data/disorders.json`.

Source links also appear on the website. Raw respondent-level files are not included.

## Draft documentation

See [milestones/interactive-draft.md](milestones/interactive-draft.md) for the walkthrough and [AI.md](AI.md) for the assistance disclosure. Public hosting and incorporation of actual peer critique remain final-submission tasks.
