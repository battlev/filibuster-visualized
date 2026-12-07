// Simple D3 line graph: Senate cloture motions and failed votes by Congress.
// Source: https://www.senate.gov/legislative/cloture/clotureCounts.htm

const svg = d3.select('#chart');
const width = 960;
const height = 460;
const margin = { top: 20, right: 30, bottom: 65, left: 65 };
const chartWidth = width - margin.left - margin.right;
const chartHeight = height - margin.top - margin.bottom;
const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

const x = d3.scaleLinear().range([0, chartWidth]);
const y = d3.scaleLinear().range([chartHeight, 0]);
const xAxis = g.append('g').attr('class', 'axis').attr('transform', `translate(0,${chartHeight})`);
const grid = g.append('g').attr('class', 'grid');
const yAxis = g.append('g').attr('class', 'axis');

g.append('text').attr('class', 'axis-label')
  .attr('x', chartWidth / 2).attr('y', chartHeight + 52)
  .attr('text-anchor', 'middle').text('Starting year of Congress (2-year periods)');

g.append('text').attr('class', 'axis-label')
  .attr('x', -chartHeight / 2).attr('y', -45)
  .attr('transform', 'rotate(-90)').attr('text-anchor', 'middle')
  .text('Number of Clotures');

const filedPath = g.append('path').attr('class', 'series filed');
const invokedPath = g.append('path').attr('class', 'series invoked');
const failedPath = g.append('path').attr('class', 'series failed');

const hover = g.append('g').style('display', 'none');
hover.append('line').attr('class', 'hover-line').attr('y1', 0).attr('y2', chartHeight);
const filedDot = hover.append('circle').attr('r', 5).attr('fill', 'steelblue');
const invokedDot = hover.append('circle').attr('r', 5).attr('fill', 'seagreen');
const failedDot = hover.append('circle').attr('r', 5).attr('fill', 'firebrick');

// The transparent rectangle makes it easier to hover anywhere in the graph.
const mouseArea = g.append('rect')
  .attr('width', chartWidth).attr('height', chartHeight)
  .attr('fill', 'transparent').style('cursor', 'crosshair');
const tooltip = d3.select('#tooltip');
const graph = document.getElementById('graph');
let view = 'all';

function update(data) {
  const showFiled = view === 'all' || view === 'filed';
  const showInvoked = view === 'all' || view === 'invoked';
  const showFailed = view === 'all' || view === 'failed';

  const maxCount = d3.max(data, d => Math.max(
    showFiled ? d.motions_filed : 0,
    showInvoked ? d.cloture_invoked : 0,
    showFailed ? d.cloture_failed : 0
  ));

  y.domain([0, maxCount * 1.1]).nice();
  xAxis.call(d3.axisBottom(x)
    .tickValues(data.filter(d => d.congress % 5 === 0 || d.congress === 119)
      .map(d => d.start_year))
    .tickFormat(d3.format('d')));
  yAxis.call(d3.axisLeft(y).ticks(6));
  grid.call(d3.axisLeft(y).ticks(6).tickSize(-chartWidth).tickFormat(''));

const lineFiled = d3.line()
  .x(d => x(d.start_year))
  .y(d => y(d.motions_filed));

const lineInvoked = d3.line()
  .x(d => x(d.start_year))
  .y(d => y(d.cloture_invoked));

const lineFailed = d3.line()
  .x(d => x(d.start_year))
  .y(d => y(d.cloture_failed));

filedPath.datum(data).attr('d', lineFiled)
  .style('display', showFiled ? null : 'none');

invokedPath.datum(data).attr('d', lineInvoked)
  .style('display', showInvoked ? null : 'none');

failedPath.datum(data).attr('d', lineFailed)
  .style('display', showFailed ? null : 'none');

filedDot.style('display', showFiled ? null : 'none');
invokedDot.style('display', showInvoked ? null : 'none');
failedDot.style('display', showFailed ? null : 'none');
  hover.style('display', 'none');
  tooltip.property('hidden', true);
}

d3.csv('senate_cloture_counts.csv', d => {
  const [start_year, end_year] =
    d.years.split(/[-–—]/).map(Number);

  return {
    congress: +d.congress,
    start_year,
    end_year,
    motions_filed: +d.motions_filed,
    votes_on_cloture: +d.votes_on_cloture,
    cloture_invoked: +d.cloture_invoked,
    cloture_failed: +d.cloture_failed
  };
}).then(data => {
  data.sort((a, b) => a.start_year - b.start_year);
  x.domain(d3.extent(data, d => d.start_year));

  d3.selectAll('button[data-view]').on('click', function () {
    view = this.dataset.view;
    d3.selectAll('button[data-view]').classed('selected', false);
    d3.select(this).classed('selected', true);
    update(data);
  });

  const bisect = d3.bisector(d => d.start_year).center;
  mouseArea.on('mousemove', event => {
    const [mouseX] = d3.pointer(event, g.node());
    const year = x.invert(mouseX);
    const d = data[bisect(data, year)];
    if (!d) return;

    hover.style('display', null).attr('transform', `translate(${x(d.start_year)},0)`);
    filedDot.attr('cy', y(d.motions_filed));
    invokedDot.attr('cy', y(d.cloture_invoked));
    failedDot.attr('cy', y(d.cloture_failed));

    tooltip.html(`<strong>Congress ${d.congress} (${d.start_year}–${d.end_year})</strong><br>` +
      `Motions filed: ${d.motions_filed}<br>` +
      `Votes on cloture: ${d.votes_on_cloture}<br>` +
      `Cloture invoked: ${d.cloture_invoked}<br>` +
      `Failed cloture votes: ${d.cloture_failed}`)
      .property('hidden', false);

    const bounds = graph.getBoundingClientRect();
    const box = tooltip.node().getBoundingClientRect();
    const left = event.clientX - bounds.left + 12;
    const top = event.clientY - bounds.top - 12;
    tooltip.style('left', `${Math.max(0, Math.min(left, bounds.width - box.width))}px`)
      .style('top', `${Math.max(0, top - box.height)}px`);
  });
  mouseArea.on('mouseleave', () => {
    hover.style('display', 'none');
    tooltip.property('hidden', true);
  });
  update(data);
}).catch(err => {
  console.error(err);
  document.getElementById('error').hidden = false;
});
