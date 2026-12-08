# Mental Disorders: Overlap, Daily Life, and Care

Judy Chen

**[Open the interactive project](https://judycchen.github.io/capp30239-data-visualization_judy-chen/)**

## Goal

Use a short quiz and three visually led interactive figures to explore disorder overlap, daily-life interference, and care.

The topic and audience remain the same as in the proposal. The draft now uses a multiple-choice quiz and D3 charts, with ranked bars replacing the co-occurrence matrix and categorical impairment choices replacing the care-score slider.

## Data Challenges

The draft uses real aggregate data, not mock data. CPES and NSDUH remain separate populations. Survey weights and known-answer denominators are retained. In the care explorer, percentages are within the preceding group; line widths refer to the full eligible population. Unknown answers are excluded rather than treated as no care.

NSDUH’s impairment indicator is binary, so the care figure uses severe/no severe categories rather than a 0–10 filter.

## Walk Through

1. Read the quiz instructions and choose answers for six fictional people's stories.
2. Hover or click a disorder bar to compare its relationship to the starting disorder in both directions. Reverse the starting group to follow the change in denominator and ranking.
3. Switch life domains; hover a ranked bar to preview its distribution and click to keep it selected.
4. In the care explorer, choose impairment, then insurance. Click a care outcome to focus that path and reveal bars comparing insured and uninsured adults within the same impairment group. “All care outcomes” returns to the four choices; “Start over” resets the figure.

## Peer feedback and revision

Peers found the quiz hook, changing rank animation, and progressive care view clear and engaging. They noted that clicking the last care column did not produce an obvious result. A care-outcome click now opens an insured/uninsured bar comparison inside the figure, with the impairment group held constant. The existing hook, palette, rank transitions, and following motion are retained.

## Instructor feedback and final polish

The instructor praised the quiz, consistent colors, rank animation, narrative, progressive care explorer, expandable data tables, and hover-preview/click-confirm behavior. The remaining suggestion was that the last care column was not immediately recognizable as clickable. Its heading now explicitly says “Click a care outcome,” with “to compare insurance groups” directly underneath. The instruction stays visible above the choices and comparison.

### Figure 1 · Disorder overlap

![Figure 1: Two-direction comparison](screenshots/overlap.jpg)

### Figure 2 · Daily-life interference

![Figure 2: Social-life ranking linked to the selected disorder's score distribution](screenshots/daily.jpg)

### Figure 3 · Reported care

![Figure 3: Care outcome compared across insurance groups](screenshots/care.jpg)
