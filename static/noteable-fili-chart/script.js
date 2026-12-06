import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import {
    drawMajorityBands,
    paddedDateDomain,
    renderComparisonCharts
} from "./comparison-charts.js?v=majority-band-transitions";

let width = 1200;
const height = 500;
const margin = { top: 40, right: 40, bottom: 60, left: 80 };
let innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;
const parseDate = d3.timeParse("%m-%d-%Y");
const validAreaAnnotations = new Set(["none", "senate", "executive", "house"]);
const validChartViews = new Set(["none", "year", "duration"]);
const svg = d3.select("#line-chart").attr("viewBox", `0 0 ${width} ${height}`);
const chart = svg.append("g");

let areaAnnotation = "senate";
let chartView = "none";
let drawSelectedChart = () => {};
let updateAreaAnnotations = () => {};
const chartContainer = svg.node().parentElement;

function updateChartWidth() {
    const nextWidth = Math.max(1200, Math.round(chartContainer.clientWidth));
    if (nextWidth === width) return;

    width = nextWidth;
    innerWidth = width - margin.left - margin.right;
    svg
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", `0 0 ${width} ${height}`);
    drawSelectedChart();
}

updateChartWidth();
new ResizeObserver(updateChartWidth).observe(chartContainer);

window.addEventListener("message", event => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    if (typeof event.data !== "object" || event.data === null) return;
    if (event.data.type !== "noteworthy-chart-settings-changed") return;
    if (!validAreaAnnotations.has(event.data.areaAnnotation)) return;
    if (!validChartViews.has(event.data.chartView)) return;

    const annotationChanged = event.data.areaAnnotation !== areaAnnotation;
    const chartViewChanged = event.data.chartView !== chartView;
    areaAnnotation = event.data.areaAnnotation;
    chartView = event.data.chartView;

    if (chartViewChanged) drawSelectedChart();
    else if (annotationChanged) updateAreaAnnotations(areaAnnotation);
});

function normalizeParty(value) {
    const party = value?.trim().toLowerCase();
    if (party === "democratic" || party === "democrat") return "Democratic";
    if (party === "republican") return "Republican";
    return null;
}

function parseDuration(value) {
    const parts = value.split(":").map(Number);
    if (parts.length === 2) return parts[0] + parts[1] / 60;
    if (parts.length === 3) return parts[0] + parts[1] / 60 + parts[2] / 3600;
    return NaN;
}

function formatDuration(hours) {
    const totalSeconds = Math.round(hours * 3600);
    const hourPart = Math.floor(totalSeconds / 3600);
    const minutePart = Math.floor((totalSeconds % 3600) / 60);
    const secondPart = totalSeconds % 60;
    const parts = [];

    if (hourPart) parts.push(`${hourPart} hr`);
    if (minutePart) parts.push(`${minutePart} min`);
    if (secondPart) parts.push(`${secondPart} sec`);

    return parts.length ? parts.join(" ") : "0 min";
}

const noteworthyData = d3.csv("Senate All Night Sessions - Cleaned with Parties.csv", row => {
    const congressValue = (row["Congress Term"] || "").trim();
    const congress = congressValue ? Number(congressValue) : null;

    return {
        ...row,
        date: parseDate(row["Start date"]),
        duration: parseDuration(row.Length),
        congress: Number.isInteger(congress) && congress > 0 ? congress : null,
        senateMajority: normalizeParty(row["Senate Majority"]),
        executiveParty: normalizeParty(row["Executive Party"]),
        houseMajority: normalizeParty(row["House Majority"])
    };
});

const noticesData = d3.csv("/notices.csv").catch(error => {
    console.error("Error loading majority fallback data:", error);
    return [];
});

Promise.all([noteworthyData, noticesData]).then(([loadedData, noticeRows]) => {
    const data = loadedData.filter(row =>
        (row.Type === "Filibuster" || row.Type === "Protest Speech") &&
        row.date &&
        Number.isFinite(row.duration)
    );
    data.sort((a, b) => d3.ascending(a.date, b.date));

    const majoritiesByCongress = new Map();
    const addMajority = (congress, values, preferValues) => {
        if (!Number.isInteger(congress) || congress <= 0) return;
        const majority = majoritiesByCongress.get(congress) || {};

        for (const [field, value] of Object.entries(values)) {
            const party = normalizeParty(value);
            if (party && (preferValues || !majority[field])) majority[field] = party;
        }

        majoritiesByCongress.set(congress, majority);
    };

    for (const row of noticeRows) {
        addMajority(Number(row.congress), {
            senateMajority: row.senate_majority,
            executiveParty: row.executive_party,
            houseMajority: row.house_majority
        }, false);
    }

    for (const row of data) {
        addMajority(row.congress, {
            senateMajority: row.senateMajority,
            executiveParty: row.executiveParty,
            houseMajority: row.houseMajority
        }, true);
    }

    function sendSessionDetails(session) {
        window.parent.postMessage({
            type: "noteworthy-session-selected",
            session: {
                subject: session.Subject || "Unknown",
                type: session.Type || "Unknown",
                date: session["Start date"] || "Unknown",
                duration: formatDuration(session.duration),
                billTypeAndNumber: [
                    session["Bill Type"],
                    session["Bill Number"]
                ]
                    .map(value => value?.trim())
                    .filter(Boolean)
                    .join(" ") || "Not specified",
                congressTerm: session["Congress Term"] || "Unknown",
                responsibleParty: session["Responsible Party"] || "Unknown",
                usSenateNotes: session["U.S. Senate Notes"] || "No notes available"
            }
        }, window.location.origin);
    }

    function renderOriginalChart() {
        chart.attr("transform", `translate(${margin.left}, ${margin.top})`);

        chart.append("text")
            .attr("class", "chart-title")
            .attr("x", innerWidth / 2)
            .attr("y", -18)
            .attr("text-anchor", "middle")
            .text("Noteworthy Filibuster Durations Over Time");

        const x = d3.scaleTime()
            .domain(paddedDateDomain(data, row => row.date))
            .range([0, innerWidth]);
        const y = d3.scaleLinear()
            .domain([0, d3.max(data, row => row.duration) * 1.15])
            .range([innerHeight, 0]);

        const bandLayer = chart.append("g")
            .attr("class", "majority-bands")
            .attr("aria-hidden", "true");
        updateAreaAnnotations = selectedAnnotation => drawMajorityBands({
            layer: bandLayer,
            xScale: x,
            height: innerHeight,
            areaAnnotation: selectedAnnotation,
            majoritiesByCongress
        });
        updateAreaAnnotations(areaAnnotation);

        chart.append("g")
            .attr("transform", `translate(0, ${innerHeight})`)
            .call(
                d3.axisBottom(x)
                    .ticks(d3.timeYear.every(10))
                    .tickFormat(d3.timeFormat("%Y"))
            );

        const yAxis = chart.append("g")
            .call(
                d3.axisLeft(y)
                    .ticks(6)
                    .tickSize(-innerWidth)
                    .tickSizeOuter(0)
            );
        yAxis.selectAll(".tick line")
            .style("stroke", "#eeeeee")
            .style("stroke-width", "1px");

        const line = d3.line()
            .x(row => x(row.date))
            .y(row => y(row.duration));
        chart.append("path")
            .datum(data)
            .attr("fill", "none")
            .attr("stroke", "#999")
            .attr("stroke-width", 2)
            .attr("d", line);

        const pointSymbol = d3.symbol()
            .type(row => row.Type === "Protest Speech" ? d3.symbolTriangle : d3.symbolCircle)
            .size(64);
        const partyColors = { Democrat: "blue", Republican: "red", Mixed: "purple" };
        const points = chart.selectAll(".session-point")
            .data(data)
            .join("path")
            .attr("class", "session-point")
            .attr("transform", row => `translate(${x(row.date)}, ${y(row.duration)})`)
            .attr("d", pointSymbol)
            .attr("tabindex", 0)
            .attr("role", "button")
            .attr("aria-pressed", "false")
            .attr("aria-label", row =>
                `${row.Subject}, ${row.Type}, ${row["Start date"]}, ` +
                `${formatDuration(row.duration)}, ${row["Responsible Party"] || "Unknown"}`
            )
            .attr("fill", row => partyColors[row["Responsible Party"]] || "#999");

        const selectSession = function(event, session) {
            sendSessionDetails(session);
            points.classed("selected", false).attr("aria-pressed", "false");
            d3.select(this).classed("selected", true).attr("aria-pressed", "true");
        };
        points
            .on("click", selectSession)
            .on("keydown", function(event, session) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectSession.call(this, event, session);
                }
            });

        chart.append("text")
            .attr("class", "axis-title")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 45)
            .attr("text-anchor", "middle")
            .text("Year");
        chart.append("text")
            .attr("class", "axis-title")
            .attr("transform", "rotate(-90)")
            .attr("x", -innerHeight / 2)
            .attr("y", -55)
            .attr("text-anchor", "middle")
            .text("Session Duration (Hours)");
    }

    function renderSelectedChart() {
        updateAreaAnnotations = () => {};
        chart.selectAll("*").remove();
        if (chartView === "none") {
            renderOriginalChart();
            return;
        }

        updateAreaAnnotations = renderComparisonCharts({
            chart,
            data,
            chartView,
            areaAnnotation,
            majoritiesByCongress,
            width,
            height: innerHeight,
            onSessionSelect: sendSessionDetails
        });
    }

    drawSelectedChart = renderSelectedChart;
    renderSelectedChart();
}).catch(error => {
    console.error("Error loading dataset:", error);
});
