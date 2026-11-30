# Data files

This project reuses the static project's CPES 2001–2003 and NSDUH 2024 datasets.
See [the existing download instructions](../../static-viz-project/data/README.md).

The existing local files are at:

- `../../static-viz-project/data/20240-0001-Data.dta`
- `../../static-viz-project/data/nsduh2024.zip`

Paths above are relative to this data folder. From the interactive project root, use `../static-viz-project/data/`.
No duplicate download is needed when those files are already present. Raw respondent-level data stays local and is excluded from Git. Any data published for the interactive website should be reviewed for source permissions and disclosure requirements first.

## Prepared website data

`../site/data/aggregates.json` contains only weighted summary statistics, intervals, and unweighted denominators generated from the real source files. Run `python scripts/prepare_data.py` from the project root to regenerate it. `--cpes` and `--nsduh` accept alternate local paths. Preparation never substitutes illustrative data. The site itself needs only the aggregate JSON; keep respondent-level source files outside the hosted `site/` directory.
