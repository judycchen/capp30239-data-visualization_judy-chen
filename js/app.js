'use strict';
const disorderColors = ['#1b9e77', '#d95f02', '#7570b3', '#e7298a', '#377eb8', '#e6ab02'];
let surveyData;
let overlapSvg;
let selectedOther = 'PTSD';
let previewOther = null;
let rankSvg;
let careSvg;
let selectedDomain = 'Home management';
let selectedDisorder = 'Depression';
let previewDisorder = null;
let flowSelection = [null, null, null];
let flowHover = null;


function percent(value) {
  if (value === null) return 'Hidden';
  return (value * 100).toFixed(1) + '%';
}
function colorForDisorder(name) { return disorderColors[surveyData.disorders.indexOf(name)]; }
function duration() { return 600; }
function setOptions(id, values) {
  d3.select('#' + id).selectAll('option').data(values).join('option').attr('value', d => d).text(d => d);
}
function showTable(container, headings, rows, caption) {
  d3.select(container).selectAll('details').remove();
  const details = d3.select(container).append('details');
  details.append('summary').text('Data');
  const table = details.append('table');
  table.append('caption').text(caption);
  table.append('thead').append('tr').selectAll('th').data(headings).join('th').attr('scope', 'col').text(d => d);
  const body = table.append('tbody');
  for (const values of rows) body.append('tr').selectAll('td').data(values).join('td').text(d => d);
}

function previewOverlap(event, row) { previewOther = row.other; updatePair(); }
function leaveOverlap() { previewOther = null; updatePair(); }
function selectOverlap(event, row) { selectedOther = row.other; previewOther = null; updatePair(); }
function keyOverlap(event, row) {
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectOverlap(event, row); }
}
function reversePair() {
  const base = d3.select('#base').property('value');
  d3.select('#base').property('value', previewOther || selectedOther);
  selectedOther = base;
  previewOther = null;
  updateOverlap();
}
function updatePair() {
  const base = d3.select('#base').property('value');
  const other = previewOther || selectedOther;
  let forward, reverse;
  for (const row of surveyData.overlap) {
    if (row.disorder === base && row.other === other) forward = row.overlap;
    if (row.disorder === other && row.other === base) reverse = row.overlap;
  }
  const pairs = [{base: base, other: other, result: forward}, {base: other, other: base, result: reverse}];
  overlapSvg.select('.pair-title').text(base + ' ↔ ' + other);
  overlapSvg.selectAll('.pair-base').data(pairs).join('text')
    .attr('class', 'pair-base').attr('x', 610).attr('y', (d, i) => 81 + i * 100)
    .text(d => 'Among ' + d.base + ' (n=' + d.result.n + ')');
  overlapSvg.selectAll('.pair-track').data(pairs).join('rect')
    .attr('class', 'pair-track').attr('x', 610).attr('y', (d, i) => 94 + i * 100)
    .attr('width', 310).attr('height', 24).attr('fill', '#eee');
  overlapSvg.selectAll('.pair-share').data(pairs).join('rect')
    .attr('class', 'pair-share').attr('x', 610).attr('y', (d, i) => 94 + i * 100)
    .attr('height', 24).attr('fill', d => colorForDisorder(d.other))
    .transition().duration(duration() / 2).attr('width', d => d.result.estimate === null ? 0 : 310 * d.result.estimate);
  overlapSvg.selectAll('.pair-result').data(pairs).join('text')
    .attr('class', 'pair-result').attr('x', 610).attr('y', (d, i) => 140 + i * 100)
    .text(d => percent(d.result.estimate) + ' also had ' + d.other);
  overlapSvg.select('.reverse-pair').text('↺ Make ' + other + ' the starting group');
  overlapSvg.selectAll('.overlap-bar').attr('opacity', d => d.other === other ? 1 : .4);
  overlapSvg.selectAll('.overlap-label').style('font-weight', d => d.other === other ? 'bold' : 'normal');
  overlapSvg.selectAll('.overlap-hit').attr('aria-pressed', d => d.other === selectedOther ? 'true' : 'false');
  overlapSvg.attr('aria-label', 'Co-occurrence among ' + base + ', with a two-direction comparison of ' + base + ' and ' + other);
}
function updateOverlap() {
  const base = d3.select('#base').property('value');
  const rows = surveyData.overlap.filter(row => row.disorder === base);
  if (selectedOther === base) selectedOther = rows[0].other;
  previewOther = null;
  rows.sort((a, b) => (b.overlap.estimate || 0) - (a.overlap.estimate || 0));
  const x = d3.scaleLinear().domain([0, 1]).range([155, 480]);
  const y = d3.scaleBand().domain(rows.map(row => row.other)).range([70, 290]).padding(.35);
  overlapSvg.select('.overlap-title').text('Among adults with ' + base + ', who also had…');
  overlapSvg.select('.overlap-note').text('Hover to preview · click a disorder to compare both directions');
  overlapSvg.select('.axis').call(d3.axisBottom(x).ticks(5).tickFormat(percent));
  overlapSvg.selectAll('.overlap-bar').data(rows, d => d.other).join('rect')
    .attr('class', 'overlap-bar').attr('x', x(0)).attr('height', y.bandwidth())
    .attr('fill', d => colorForDisorder(d.other))
    .transition().duration(duration()).attr('y', d => y(d.other))
    .attr('width', d => d.overlap.estimate === null ? 0 : x(d.overlap.estimate) - x(0));
  overlapSvg.selectAll('.overlap-ci').data(rows, d => d.other).join('line')
    .attr('class', 'overlap-ci').attr('stroke', '#222').attr('stroke-width', 1.5)
    .attr('visibility', d => d.overlap.estimate === null ? 'hidden' : 'visible')
    .transition().duration(duration()).attr('x1', d => x(d.overlap.lower)).attr('x2', d => x(d.overlap.upper))
    .attr('y1', d => y(d.other) + y.bandwidth() / 2).attr('y2', d => y(d.other) + y.bandwidth() / 2);
  overlapSvg.selectAll('.overlap-label').data(rows, d => d.other).join('text')
    .attr('class', 'overlap-label').attr('x', 5).text(d => d.other)
    .transition().duration(duration()).attr('y', d => y(d.other) + y.bandwidth() / 2 + 4);
  overlapSvg.selectAll('.overlap-value').data(rows, d => d.other).join('text')
    .attr('class', 'overlap-value').attr('x', 495).text(d => percent(d.overlap.estimate))
    .transition().duration(duration()).attr('y', d => y(d.other) + y.bandwidth() / 2 + 4);
  overlapSvg.selectAll('.overlap-hit').data(rows, d => d.other).join('rect')
    .attr('class', 'overlap-hit interactive').attr('x', 0).attr('width', 540).attr('height', 37).attr('fill', 'transparent')
    .attr('role', 'button').attr('tabindex', 0).attr('aria-label', d => 'Compare ' + base + ' and ' + d.other + ' in both directions')
    .on('mouseenter', previewOverlap).on('mouseleave', leaveOverlap).on('focus', previewOverlap).on('blur', leaveOverlap)
    .on('click', selectOverlap).on('keydown', keyOverlap)
    .transition().duration(duration()).attr('y', d => y(d.other) - 5);
  const values = [];
  for (const row of rows) values.push([row.other, percent(row.overlap.estimate),
    percent(row.overlap.lower) + '–' + percent(row.overlap.upper), row.overlap.n]);
  showTable('#overlap-chart', ['Also had', 'Share of ' + base + ' cases', '95% CI', 'Base cases'], values,
    'CPES 2001–2003 · Each row uses the same base-disorder population. Overlapping groups do not add to 100%.');
  updatePair();
}

function changeDomain(event, domain) {
  selectedDomain = domain;
  d3.selectAll('#domain-buttons button').attr('aria-pressed', d => d === domain ? 'true' : 'false');
  updateDaily();
}
function previewBar(event, row) {
  previewDisorder = row.disorder;
  updateDistribution();
}
function leaveBar() {
  previewDisorder = null;
  updateDistribution();
}
function selectBar(event, row) {
  selectedDisorder = row.disorder;
  previewDisorder = null;
  updateDistribution();
}
function keyBar(event, row) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    selectBar(event, row);
  }
}
function updateDaily() {
  const rows = surveyData.domainScores.filter(row => row.domain === selectedDomain);
  rows.sort((a, b) => (b.estimate === null ? -1 : b.estimate) - (a.estimate === null ? -1 : a.estimate));
  const x = d3.scaleLinear().domain([0, 10]).range([155, 480]);
  const y = d3.scaleBand().domain(rows.map(row => row.disorder)).range([65, 330]).padding(.4);
  rankSvg.select('.rank-title').text('Average interference · ' + selectedDomain.toLowerCase());
  rankSvg.select('.rank-axis').call(d3.axisBottom(x).ticks(5));
  rankSvg.selectAll('.rank-bar').data(rows, d => d.disorder).join('rect')
    .attr('class', 'rank-bar').attr('x', x(0)).attr('height', y.bandwidth()).attr('fill', d => colorForDisorder(d.disorder))
    .transition().duration(duration()).attr('y', d => y(d.disorder))
    .attr('width', d => d.estimate === null ? 0 : x(d.estimate) - x(0));
  rankSvg.selectAll('.rank-ci').data(rows, d => d.disorder).join('line')
    .attr('class', 'rank-ci').attr('stroke', '#333').attr('stroke-width', 1)
    .attr('visibility', d => d.estimate === null ? 'hidden' : 'visible')
    .transition().duration(duration()).attr('x1', d => x(d.lower)).attr('x2', d => x(d.upper))
    .attr('y1', d => y(d.disorder) + y.bandwidth() / 2).attr('y2', d => y(d.disorder) + y.bandwidth() / 2);
  rankSvg.selectAll('.rank-label').data(rows, d => d.disorder).join('text')
    .attr('class', 'rank-label').attr('x', 5).attr('pointer-events', 'none').text(d => d.disorder)
    .transition().duration(duration()).attr('y', d => y(d.disorder) + y.bandwidth() / 2 + 4);
  rankSvg.selectAll('.rank-value').data(rows, d => d.disorder).join('text')
    .attr('class', 'rank-value').attr('x', 495).attr('pointer-events', 'none')
    .text(d => d.estimate === null ? 'Hidden' : d.estimate.toFixed(1))
    .transition().duration(duration()).attr('y', d => y(d.disorder) + y.bandwidth() / 2 + 4);
  rankSvg.selectAll('.row-hit').data(rows, d => d.disorder).join('rect')
    .attr('class', 'row-hit interactive').attr('x', 0).attr('width', 530).attr('height', 38)
    .attr('fill', 'transparent').attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', d => 'Show distribution for ' + d.disorder)
    .on('mouseenter', previewBar).on('mouseleave', leaveBar).on('focus', previewBar).on('blur', leaveBar)
    .on('click', selectBar).on('keydown', keyBar)
    .transition().duration(duration()).attr('y', d => y(d.disorder) - 7);
  const values = [];
  for (const row of rows) values.push([row.disorder, row.estimate, row.lower, row.upper, row.n]);
  showTable('#rank-chart', ['Disorder', 'Mean', 'Lower 95% CI', 'Upper 95% CI', 'n'], values,
    'CPES 2001–2003 · Same valid three-domain respondents within each disorder.');
  updateDistribution();
}
function updateDistribution() {
  const name = previewDisorder || selectedDisorder;
  let row;
  for (const item of surveyData.domainScores) {
    if (item.domain === selectedDomain && item.disorder === name) row = item;
  }
  const bins = [];
  for (let i = 0; i <= 10; i++) bins.push({score: i, share: row.distribution[i]});
  const x = d3.scaleBand().domain(d3.range(11)).range([610, 925]).padding(.2);
  const y = d3.scaleLinear().domain([0, .5]).range([320, 85]);
  rankSvg.select('.distribution-title').text(name + (previewDisorder ? '' : ' · selected'));
  rankSvg.select('.distribution-n').text('n = ' + row.n);
  rankSvg.select('.dist-x').call(d3.axisBottom(x));
  rankSvg.select('.dist-y').call(d3.axisLeft(y).ticks(5).tickFormat(percent));
  rankSvg.selectAll('.bin').data(bins).join('rect')
    .attr('class', 'bin').attr('x', d => x(d.score)).attr('width', x.bandwidth()).attr('fill', colorForDisorder(name))
    .attr('y', d => y(d.share || 0)).attr('height', d => y(0) - y(d.share || 0));
  rankSvg.selectAll('.rank-bar').attr('opacity', d => d.disorder === name ? 1 : .45);
  rankSvg.selectAll('.rank-label').style('font-weight', d => d.disorder === name ? 'bold' : 'normal');
  rankSvg.selectAll('.row-hit').attr('aria-pressed', d => d.disorder === selectedDisorder ? 'true' : 'false');
  rankSvg.attr('aria-label', selectedDomain + ' ranking and ' + name + ' score distribution');
}

function flowTotals(choices) {
  let share = 0, n = 0;
  const keys = ['impairment', 'insurance', 'care'];
  for (const path of surveyData.careFlow) {
    let match = true;
    for (let stage = 0; stage < 3; stage++) {
      if (choices[stage] !== null && path[keys[stage]] !== choices[stage]) match = false;
    }
    if (match) { share += path.share; n += path.n; }
  }
  return {share: share, n: n};
}
function hoverFlow(event, node) { flowHover = node; updateFlow(); }
function leaveFlow() { flowHover = null; updateFlow(); }
function selectFlow(event, node) {
  flowSelection[node.stage] = flowSelection[node.stage] === node.value ? null : node.value;
  for (let stage = node.stage + 1; stage < 3; stage++) flowSelection[stage] = null;
  flowHover = null;
  updateFlow();
}
function keyFlow(event, node) {
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectFlow(event, node); }
}
function resetFlow() { flowSelection = [null, null, null]; flowHover = null; updateFlow(); }
function showAllCare() {
  flowSelection[2] = null;
  flowHover = null;
  updateFlow();
  careSvg.select('.step-card[aria-label^="Choose care:"]').node().focus();
}
function careComparison(impairment, care) {
  const rows = [];
  for (const insurance of [1, 2]) {
    const parent = flowTotals([impairment, insurance, null]);
    const outcome = flowTotals([impairment, insurance, care]);
    rows.push({insurance: insurance, label: insurance === 1 ? 'Insured' : 'Uninsured',
      n: outcome.n, baseN: parent.n, share: outcome.share,
      proportion: parent.n >= surveyData.minimumN && parent.share > 0 ? outcome.share / parent.share : null});
  }
  return rows;
}
function updateCareComparison(rows, label, impairment, color) {
  const panel = careSvg.selectAll('.care-comparison').data(rows.length ? [rows] : []).join('g')
    .attr('class', 'care-comparison').attr('transform', 'translate(700,168)')
    .attr('role', 'group').attr('aria-label', label + ': insured and uninsured comparison within ' + impairment);
  panel.selectAll('.comparison-title').data([0]).join('text').attr('class', 'comparison-title plot-title')
    .attr('x', 16).attr('y', 16).style('font-size', '13px').text('Same care, by insurance');
  panel.selectAll('.comparison-context').data([0]).join('text').attr('class', 'comparison-context hint')
    .attr('x', 16).attr('y', 34).text('Within ' + impairment.toLowerCase());
  const groups = panel.selectAll('.comparison-row').data(rows, d => d.insurance).join('g')
    .attr('class', 'comparison-row').attr('transform', (d, i) => 'translate(0,' + (58 + i * 62) + ')');
  groups.selectAll('.comparison-label').data(d => [d]).join('text').attr('class', 'comparison-label')
    .attr('x', 16).attr('y', 0).style('font-weight', d => d.insurance === flowSelection[1] ? 'bold' : 'normal').text(d => d.label);
  groups.selectAll('.comparison-value').data(d => [d]).join('text').attr('class', 'comparison-value')
    .attr('x', 214).attr('y', 0).attr('text-anchor', 'end').text(d => percent(d.proportion));
  groups.selectAll('.comparison-track').data(d => [d]).join('rect').attr('class', 'comparison-track')
    .attr('x', 16).attr('y', 9).attr('width', 198).attr('height', 12).attr('fill', '#eee');
  groups.selectAll('.comparison-bar').data(d => [d]).join('rect').attr('class', 'comparison-bar')
    .attr('x', 16).attr('y', 9).attr('width', d => d.proportion === null ? 0 : 198 * d.proportion)
    .attr('height', 12).attr('fill', color);
  groups.selectAll('.comparison-n').data(d => [d]).join('text').attr('class', 'comparison-n hint')
    .attr('x', 16).attr('y', 37).text(d => 'Base n = ' + d.baseN);
  panel.selectAll('.comparison-scale').data([0]).join('text').attr('class', 'comparison-scale hint')
    .attr('x', 16).attr('y', 180).text('Bars: 0–100% within each group');
  panel.selectAll('.care-back').data([0]).join('text').attr('class', 'care-back interactive')
    .attr('x', 16).attr('y', 210).attr('role', 'button').attr('tabindex', 0)
    .style('fill', '#36558a').text('← All care outcomes')
    .on('click', showAllCare).on('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showAllCare(); }
    });
}
function updateFlow() {
  const active = flowSelection.slice();
  if (flowHover) {
    active[flowHover.stage] = flowHover.value;
    for (let stage = flowHover.stage + 1; stage < 3; stage++) active[stage] = null;
  }
  const values = [[1, 0], [1, 2], [0, 1, 2, 3]];
  const labels = [['Severe impairment', 'No severe impairment'], ['Insured', 'Uninsured'], ['Contact + medication', 'Professional contact only', 'Medication only', 'Neither reported']];
  const xs = [10, 355, 700];
  const compareCare = flowSelection[2] !== null && active[0] === flowSelection[0] && active[1] === flowSelection[1];
  const cards = [];
  const empty = [];
  for (let stage = 0; stage < 3; stage++) {
    if (stage > 0 && active[stage - 1] === null) {
      empty.push({stage: stage, x: xs[stage], text: stage === 1 ? 'Choose impairment first' : 'Then choose insurance'});
      continue;
    }
    const parent = active.slice();
    for (let k = stage; k < 3; k++) parent[k] = null;
    const total = flowTotals(parent);
    for (let j = 0; j < values[stage].length; j++) {
      if (stage === 2 && compareCare && values[stage][j] !== flowSelection[2]) continue;
      const group = parent.slice();
      group[stage] = values[stage][j];
      const result = flowTotals(group);
      cards.push({stage: stage, value: values[stage][j], label: labels[stage][j],
        share: result.share, n: result.n, baseN: total.n,
        proportion: total.n >= surveyData.minimumN && total.share > 0 ? result.share / total.share : null,
        x: xs[stage], y: stage === 2 && compareCare ? 74 : 74 + j * (stage === 2 ? 80 : 145), height: stage === 2 ? 70 : 105,
        color: stage === 0 ? '#7E9B89' : stage === 1 ? '#C4A676' : ['#59A14F', '#4E79A7', '#E15759', '#8C8C8C'][j]});
    }
  }
  const links = [];
  for (let stage = 0; stage < 2; stage++) {
    if (active[stage] === null) continue;
    const origin = cards.find(node => node.stage === stage && node.value === active[stage]);
    if (!origin) continue;
    for (const target of cards.filter(node => node.stage === stage + 1)) {
      const x0 = origin.x + 230, y0 = origin.y + origin.height / 2, x1 = target.x, y1 = target.y + target.height / 2;
      const middle = (x0 + x1) / 2;
      links.push({key: stage + ':' + target.value,
        shape: 'M' + x0 + ',' + y0 + ' C' + middle + ',' + y0 + ' ' + middle + ',' + y1 + ' ' + x1 + ',' + y1,
        share: target.share, color: target.color,
        active: active[stage + 1] === null || active[stage + 1] === target.value});
    }
  }
  careSvg.select('.step-ribbons').selectAll('path').data(links, d => d.key).join('path')
    .attr('d', d => d.shape).attr('fill', 'none').attr('stroke', d => d.color)
    .attr('stroke-width', d => Math.max(1, 50 * d.share)).attr('opacity', d => d.active ? .6 : .08);
  const blanks = careSvg.select('.step-empty').selectAll('g').data(empty, d => d.stage).join('g').attr('transform', d => 'translate(' + d.x + ',74)');
  blanks.selectAll('rect').data(d => [d]).join('rect').attr('width', 230).attr('height', 250)
    .attr('rx', 6).attr('fill', '#fafafa').attr('stroke', '#ddd').attr('stroke-dasharray', '4 4');
  blanks.selectAll('text').data(d => [d]).join('text').attr('x', 115).attr('y', 125).attr('text-anchor', 'middle')
    .attr('class', 'hint').text(d => d.text);
  const groups = careSvg.select('.step-cards').selectAll('g').data(cards, d => d.stage + ':' + d.value).join('g')
    .attr('class', 'step-card interactive').attr('transform', d => 'translate(' + d.x + ',' + d.y + ')')
    .attr('role', 'button').attr('tabindex', 0)
    .attr('aria-label', d => 'Choose ' + ['impairment', 'insurance', 'care'][d.stage] + ': ' + d.label + ', ' + percent(d.proportion))
    .attr('aria-pressed', d => flowSelection[d.stage] === d.value ? 'true' : 'false')
    .on('mouseenter', hoverFlow).on('mouseleave', leaveFlow).on('focus', hoverFlow).on('blur', leaveFlow)
    .on('click', selectFlow).on('keydown', keyFlow);
  groups.selectAll('.card-bg').data(d => [d]).join('rect').attr('class', 'card-bg').attr('width', 230).attr('height', d => d.height).attr('rx', 6)
    .attr('fill', d => active[d.stage] === d.value ? '#f6f6f4' : 'white')
    .attr('stroke', d => active[d.stage] === d.value ? '#536D9A' : '#ddd')
    .attr('stroke-width', d => active[d.stage] === d.value ? 2.5 : 1);
  groups.selectAll('.card-label').data(d => [d]).join('text').attr('class', 'card-label')
    .attr('x', 16).attr('y', d => d.stage === 2 ? 21 : 25).style('font-size', '14px').text(d => d.label);
  groups.selectAll('.card-percent').data(d => [d]).join('text').attr('class', 'card-percent')
    .attr('x', 16).attr('y', d => d.stage === 2 ? 49 : 66).style('font-size', d => d.stage === 2 ? '25px' : '28px').style('font-weight', 'bold').text(d => percent(d.proportion));
  groups.selectAll('.card-n').data(d => [d]).join('text').attr('class', 'card-n hint')
    .attr('x', 214).attr('y', d => d.stage === 2 ? 49 : 65).attr('text-anchor', 'end').text(d => 'n = ' + d.n);
  groups.selectAll('.card-track').data(d => d.stage === 1 ? [] : [d]).join('rect').attr('class', 'card-track')
    .attr('x', 16).attr('y', d => d.stage === 2 ? 58 : 85).attr('width', 198).attr('height', d => d.stage === 2 ? 4 : 6).attr('fill', '#eee');
  groups.selectAll('.card-share').data(d => d.stage === 1 ? [] : [d]).join('rect').attr('class', 'card-share')
    .attr('x', 16).attr('y', d => d.stage === 2 ? 58 : 85).attr('height', d => d.stage === 2 ? 4 : 6).attr('fill', d => d.color)
    .attr('width', d => d.proportion === null ? 0 : 198 * d.proportion);
  const context = [
    'Past-year depression · known care',
    active[0] === null ? 'Not selected yet' : active[0] === 1 ? 'Within severe impairment' : 'Within no severe impairment',
    active[1] === null ? 'Not selected yet' : active[1] === 1 ? 'Within the insured group' : 'Within the uninsured group'
  ];
  careSvg.selectAll('.step-context').data(context).join('text').attr('class', 'step-context hint')
    .attr('x', (d, i) => xs[i]).attr('y', (d, i) => i === 2 ? 58 : 47).text(d => d);
  const comparison = compareCare ? careComparison(flowSelection[0], flowSelection[2]) : [];
  const careLabel = compareCare ? labels[2][flowSelection[2]] : '';
  const impairmentLabel = flowSelection[0] === 1 ? 'Severe impairment' : 'No severe impairment';
  const careColor = compareCare ? ['#59A14F', '#4E79A7', '#E15759', '#8C8C8C'][flowSelection[2]] : '#8C8C8C';
  updateCareComparison(comparison, careLabel, impairmentLabel, careColor);
  careSvg.attr('aria-label', compareCare ? careLabel + ' among insured and uninsured adults with ' + impairmentLabel.toLowerCase() : 'Explore impairment, insurance, and care one step at a time');
  const rows = [];
  for (const node of cards) rows.push([['Impairment', 'Insurance', 'Care'][node.stage], node.label,
    percent(node.proportion), node.n, percent(node.share), node.baseN]);
  for (const row of comparison) rows.push(['Insurance comparison', row.label + ' · ' + careLabel,
    percent(row.proportion), row.n, percent(row.share), row.baseN]);
  showTable('#care-chart', ['Step', 'Group', 'Within base group', 'n', 'Of all adults shown', 'Base n'], rows,
    'NSDUH 2024 · Adults with past-year depression and known care answers. Percentages are survey weighted within the preceding group, or within each insurance group in the comparison. n is the unweighted category count; Base n is its eligible denominator. Small-group suppression uses Base n. Ribbon widths use the full population.');
}

function startCharts(data) {
  surveyData = data;
  setOptions('base', data.disorders);
  d3.selectAll('.controls select').property('disabled', false);
  d3.select('#domain-buttons').selectAll('button').data(data.domains).join('button')
    .attr('type', 'button').attr('aria-pressed', d => d === selectedDomain ? 'true' : 'false').text(d => d).on('click', changeDomain);
  overlapSvg = d3.select('#overlap-chart').append('svg').attr('viewBox', '0 0 950 365').attr('role', 'group');
  overlapSvg.append('text').attr('class', 'overlap-title plot-title').attr('x', 5).attr('y', 20);
  overlapSvg.append('text').attr('class', 'overlap-note hint').attr('x', 5).attr('y', 40);
  overlapSvg.append('g').attr('class', 'axis').attr('transform', 'translate(0,305)');
  overlapSvg.append('text').attr('class', 'hint').attr('x', 320).attr('y', 345).attr('text-anchor', 'middle').text('Overlapping groups · share (%) · 95% CI');
  overlapSvg.append('line').attr('x1', 560).attr('x2', 560).attr('y1', 10).attr('y2', 345).attr('stroke', '#e3e3e3');
  overlapSvg.append('text').attr('class', 'pair-title plot-title').attr('x', 610).attr('y', 20);
  overlapSvg.append('text').attr('class', 'hint').attr('x', 610).attr('y', 42).text('Same pair. Different starting groups.');
  overlapSvg.append('text').attr('class', 'reverse-pair interactive').attr('x', 610).attr('y', 288)
    .attr('role', 'button').attr('tabindex', 0).attr('aria-label', 'Reverse the comparison starting group')
    .style('fill', '#36558a').text('Reverse starting group')
    .on('click', reversePair).on('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); reversePair(); } });

  rankSvg = d3.select('#rank-chart').append('svg').attr('viewBox', '0 0 950 390').attr('role', 'group');
  rankSvg.append('text').attr('class', 'rank-title plot-title').attr('x', 5).attr('y', 20);
  rankSvg.append('text').attr('class', 'hint').attr('x', 5).attr('y', 40).text('Hover to preview · click to keep');
  rankSvg.append('g').attr('class', 'rank-axis axis').attr('transform', 'translate(0,345)');
  rankSvg.append('text').attr('class', 'hint').attr('x', 320).attr('y', 378).attr('text-anchor', 'middle').text('0 = none · 10 = very severe · 95% CI');
  rankSvg.append('line').attr('x1', 555).attr('x2', 555).attr('y1', 10).attr('y2', 370).attr('stroke', '#e3e3e3');
  rankSvg.append('text').attr('class', 'distribution-title plot-title').attr('x', 610).attr('y', 20);
  rankSvg.append('text').attr('class', 'distribution-n hint').attr('x', 610).attr('y', 40);
  rankSvg.append('g').attr('class', 'dist-x axis').attr('transform', 'translate(0,320)');
  rankSvg.append('g').attr('class', 'dist-y axis').attr('transform', 'translate(600,0)');
  rankSvg.append('text').attr('class', 'hint').attr('x', 768).attr('y', 365).attr('text-anchor', 'middle').text('Interference score');
  careSvg = d3.select('#care-chart').append('svg').attr('viewBox', '0 0 950 405').attr('role', 'group')
    .attr('aria-label', 'Explore impairment, insurance, and care one step at a time');
  const titles = [{x: 10, name: '1 · Choose impairment'}, {x: 355, name: '2 · Choose insurance'}, {x: 700, name: '3 · Click a care outcome'}];
  careSvg.selectAll('.stage-title').data(titles).join('text').attr('class', 'stage-title plot-title').attr('x', d => d.x).attr('y', 20).text(d => d.name);
  careSvg.append('text').attr('class', 'hint').attr('x', 700).attr('y', 38)
    .text('to compare insurance groups');
  careSvg.append('g').attr('class', 'step-ribbons');
  careSvg.append('g').attr('class', 'step-empty');
  careSvg.append('g').attr('class', 'step-cards');
  if (data.careFlow && !data.careFlow.some(row => row.share === null)) updateFlow();
  else careSvg.append('text').attr('x', 10).attr('y', 100).text('Flow unavailable for small groups.');
  d3.select('#reset-care').on('click', resetFlow);
  d3.select('#base').on('change', updateOverlap);
  updateOverlap();
  updateDaily();
}
function showDataError(error) {
  console.error(error);
  d3.select('#status').text('Data unavailable.');
}
if (window.SURVEY_AGGREGATES) startCharts(window.SURVEY_AGGREGATES);
else d3.json('data/aggregates.json').then(startCharts).catch(showDataError);
