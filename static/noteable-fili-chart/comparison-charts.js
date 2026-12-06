import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const annotationFields = {
    senate: "senateMajority",
    executive: "executiveParty",
    house: "houseMajority"
};
const bandColors = {
    Democratic: "#00aef32c",
    Republican: "#e81b2222"
};
const partyColors = {
    Democrat: "#4dabee",
    Republican: "#d63530",
    Mixed: "purple",
    Unknown: "#999"
};

function congressStartDate(congress) {
    const year = 1789 + (congress - 1) * 2;
    return congress <= 73 ? new Date(year, 2, 4) : new Date(year, 0, 3);
}

function responsibleParty(session) {
    const party = (session["Responsible Party"] || "").trim();
    if (party === "Democrat" || party === "Democratic") return "Democrat";
    if (party === "Republican" || party === "Mixed") return party;
    return "Unknown";
}

export function paddedDateDomain(data, dateAccessor) {
    const [start, end] = d3.extent(data, dateAccessor);
    const padding = (end.getTime() - start.getTime()) * 0.03;
    return [new Date(start.getTime() - padding), new Date(end.getTime() + padding)];
}

export function drawMajorityBands({
    layer,
    xScale,
    height,
    areaAnnotation,
    majoritiesByCongress
}) {
    const field = annotationFields[areaAnnotation];
    if (!field) {
        layer.selectAll("rect")
            .transition()
            .duration(350)
            .attr("opacity", 0)
            .remove();
        return;
    }

    const [domainStart, domainEnd] = xScale.domain();
    const bands = [...majoritiesByCongress.entries()]
        .map(([congress, majority]) => {
            const start = congressStartDate(congress);
            const end = congressStartDate(congress + 1);
            const clippedStart = new Date(Math.max(start.getTime(), domainStart.getTime()));
            const clippedEnd = new Date(Math.min(end.getTime(), domainEnd.getTime()));
            const party = majority[field];

            if (!party || clippedEnd <= clippedStart) return null;
            return { congress, party, start: clippedStart, end: clippedEnd };
        })
        .filter(Boolean);

    const bandSelection = layer.selectAll("rect").data(bands, d => d.congress);
    bandSelection.exit()
        .transition()
        .duration(350)
        .attr("opacity", 0)
        .remove();

    bandSelection.enter()
        .append("rect")
        .attr("opacity", 0)
        .merge(bandSelection)
        .attr("x", d => xScale(d.start))
        .attr("y", 0)
        .attr("width", d => Math.max(0, xScale(d.end) - xScale(d.start)))
        .attr("height", height)
        .transition()
        .duration(350)
        .attr("opacity", 1)
        .attr("fill", d => bandColors[d.party]);
}

function placeSwarmPoints(sessions, category, xScale, centerY, maxOffset, radius) {
    const minimumDistance = radius * 2 + 2;
    const placed = [];
    const sorted = sessions
        .map(session => ({ session, x: xScale(session.xValue) }))
        .sort((a, b) => d3.ascending(a.x, b.x));

    for (const item of sorted) {
        const offsets = [0];

        for (const previous of placed) {
            const xDistance = Math.abs(item.x - previous.x);
            if (xDistance >= minimumDistance) continue;

            const yDistance = Math.sqrt(minimumDistance ** 2 - xDistance ** 2) + 0.1;
            offsets.push(previous.offset + yDistance, previous.offset - yDistance);
        }

        offsets.sort((a, b) => Math.abs(a) - Math.abs(b));
        let offset = offsets.find(candidate =>
            Math.abs(candidate) <= maxOffset &&
            placed.every(previous =>
                Math.hypot(item.x - previous.x, candidate - previous.offset) >= minimumDistance
            )
        );

        if (offset === undefined) {
            const candidates = [...new Set([...offsets, -maxOffset, maxOffset])]
                .filter(candidate => Math.abs(candidate) <= maxOffset);
            const overlapCount = candidate =>
                placed.filter(previous =>
                    Math.hypot(item.x - previous.x, candidate - previous.offset) < minimumDistance
                ).length;
            offset = candidates.find(candidate =>
                placed.every(previous =>
                    Math.hypot(item.x - previous.x, candidate - previous.offset) >= minimumDistance
                )
            ) ?? candidates.sort((a, b) =>
                overlapCount(a) - overlapCount(b) || Math.abs(a) - Math.abs(b)
            )[0];
        }

        const resolvedOffset = offset ?? 0;
        placed.push({
            session: item.session,
            category,
            x: item.x,
            offset: resolvedOffset,
            y: centerY + resolvedOffset
        });
    }

    return placed;
}

export function renderComparisonCharts({
    chart,
    data,
    chartView,
    areaAnnotation,
    majoritiesByCongress,
    width,
    height,
    onSessionSelect
}) {
    const panelGap = 32;
    const panelWidth = (width - 40 - panelGap) / 2;
    const panelMargin = { top: 28, right: 12, bottom: 36, left: 92 };
    const plotTop = panelMargin.top + 16;
    const plotBottom = height - panelMargin.bottom;
    const plotHeight = plotBottom - plotTop;
    const yBuffer = plotHeight * 0.05;
    const radius = 7;
    const isYearView = chartView === "year";
    const xScale = isYearView
        ? d3.scaleTime()
            .domain(paddedDateDomain(data, d => d.date))
            .range([panelMargin.left, panelWidth - panelMargin.right])
        : d3.scaleLinear()
            .domain([0, d3.max(data, d => d.duration) * 1.06])
            .nice()
            .range([panelMargin.left, panelWidth - panelMargin.right]);

    chart.attr("transform", "translate(20, 40)");

    const panelDefinitions = [
        {
            title: `${isYearView ? "Session Year" : "Session Duration"} by Filibuster Type`,
            category: session => session.Type,
            categories: ["Filibuster", "Protest Speech"]
        },
        {
            title: `${isYearView ? "Session Year" : "Session Duration"} by Responsible Party`,
            category: responsibleParty,
            categories: ["Democrat", "Republican", "Mixed", "Unknown"]
        }
    ];
    const majorityBandLayers = [];

    panelDefinitions.forEach((definition, index) => {
        const panel = chart.append("g")
            .attr("class", "comparison-panel")
            .attr("transform", `translate(${index * (panelWidth + panelGap)}, 0)`);
        const categoryData = data.map(session => ({
            ...session,
            category: definition.category(session),
            xValue: isYearView ? session.date : session.duration
        }));
        const categories = definition.categories.filter(category =>
            categoryData.some(session => session.category === category)
        );
        // Balance row spacing against plot-edge clearance to maximize safe swarm space.
        const categoryMargin = categories.length > 1
            ? (
                plotHeight +
                2 * (categories.length - 1) * (yBuffer - 2)
            ) / (2 * categories.length)
            : plotHeight / 2;
        const categoryScale = d3.scalePoint()
            .domain(categories)
            .range([plotTop + categoryMargin, plotBottom - categoryMargin]);
        const categorySpacing = categories.length > 1
            ? Math.abs(categoryScale(categories[1]) - categoryScale(categories[0]))
            : plotHeight;

        panel.append("text")
            .attr("class", "panel-title")
            .attr("x", panelWidth / 2)
            .attr("y", 18)
            .attr("text-anchor", "middle")
            .text(definition.title);

        const bandLayer = panel.append("g").attr("class", "majority-bands").attr("aria-hidden", "true");
        if (isYearView) {
            majorityBandLayers.push(bandLayer);
            drawMajorityBands({
                layer: bandLayer,
                xScale,
                height: plotHeight,
                areaAnnotation,
                majoritiesByCongress
            });
            bandLayer.attr("transform", `translate(0, ${plotTop})`);
        }

        const xAxis = isYearView
            ? d3.axisBottom(xScale).ticks(d3.timeYear.every(20)).tickFormat(d3.timeFormat("%Y"))
            : d3.axisBottom(xScale).ticks(5).tickFormat(d3.format(".0f"));
        panel.append("g")
            .attr("class", "swarm-axis")
            .attr("transform", `translate(0, ${plotBottom})`)
            .call(xAxis.tickSize(-plotHeight).tickSizeOuter(0));
        panel.append("g")
            .attr("class", "swarm-axis")
            .attr("transform", `translate(${panelMargin.left}, 0)`)
            .call(d3.axisLeft(categoryScale).tickSize(0));

        const xLabel = isYearView ? "Year" : "Session Duration (Hours)";
        panel.append("text")
            .attr("class", "axis-title")
            .attr("x", (panelMargin.left + panelWidth - panelMargin.right) / 2)
            .attr("y", height - 2)
            .attr("text-anchor", "middle")
            .text(xLabel);

        const swarmPoints = categories.flatMap(category => {
            const centerY = categoryScale(category);
            const edgeOffset = Math.min(
                centerY - plotTop - radius - yBuffer,
                plotBottom - centerY - radius - yBuffer
            );
            const maximumOffset = Math.max(
                0,
                Math.min(categorySpacing / 2 - radius - 2, edgeOffset)
            );

            return placeSwarmPoints(
                categoryData.filter(session => session.category === category),
                category,
                xScale,
                centerY,
                maximumOffset,
                radius
            );
        });
        const symbols = d3.symbol()
            .type(d => d.session.Type === "Protest Speech" ? d3.symbolTriangle : d3.symbolCircle)
            .size(125);

        const points = panel.selectAll(".session-point")
            .data(swarmPoints)
            .join("path")
            .attr("class", "session-point")
            .attr("transform", d => `translate(${d.x}, ${d.y})`)
            .attr("d", symbols)
            .attr("tabindex", 0)
            .attr("role", "button")
            .attr("aria-pressed", "false")
            .attr("aria-label", d =>
                `${d.session.Subject}, ${d.session.Type}, ${d.session["Start date"]}, ` +
                `${d.session.duration.toFixed(2)} hours, ${d.session["Responsible Party"] || "Unknown"}`
            )
            .attr("fill", d => partyColors[responsibleParty(d.session)]);

        const selectSession = function(event, point) {
            onSessionSelect(point.session);
            chart.selectAll(".session-point")
                .classed("selected", false)
                .attr("aria-pressed", "false");
            d3.select(this)
                .classed("selected", true)
                .attr("aria-pressed", "true");
        };

        points
            .on("click", selectSession)
            .on("keydown", function(event, point) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectSession.call(this, event, point);
                }
            });
    });

    return selectedAreaAnnotation => {
        majorityBandLayers.forEach(layer => drawMajorityBands({
            layer,
            xScale,
            height: plotHeight,
            areaAnnotation: selectedAreaAnnotation,
            majoritiesByCongress
        }));
    };
}
