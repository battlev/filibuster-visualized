// Import D3
//import * as d3 from "d3";

//noteable filibusters visualization. 
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

// Set up chart dimensions
const width = 800;
const height = 500;

const margin = {
    top: 40,
    right: 40,
    bottom: 60,

    left: 80
};

// select SVG element
const svg = d3.select("#line-chart");

// makes chart area
const chart = svg
    .attr("viewBox", `0 0 ${width} ${height}`)
    .append("g")
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

// calculate inner dimensions
const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;

// go thru all dates
const parseDate = d3.timeParse("%m-%d-%Y");

// makes duration into decimal hours
function parseDuration(value) {
    const parts = value.split(":").map(Number);

    if (parts.length === 2) {
        return parts[0] + parts[1] / 60;
    }

    if (parts.length === 3) {
        return parts[0] + parts[1] / 60 + parts[2] / 3600;
    }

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

// get the CSV dataset
d3.csv("Senate All Night Sessions - Cleaned with Parties.csv", d => ({
    ...d,
    date: parseDate(d["Start date"]),
    duration: parseDuration(d.Length)
})).then(data => {

    // Keep only filibusters and protest speeches with valid chart values
    data = data.filter(d =>
        (d.Type === "Filibuster" || d.Type === "Protest Speech") &&
        d.date && Number.isFinite(d.duration)
    );

    // Sort sessions chronologically
    data.sort((a, b) => d3.ascending(a.date, b.date));

    // X scale: dates
    const x = d3.scaleTime()
        .domain(d3.extent(data, d => d.date))
        .range([0, innerWidth]);

    // Y scale: duration in hours
    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.duration) * 1.1])
        .range([innerHeight, 0]);

    // X axis
    chart.append("g")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(
            d3.axisBottom(x)
                .ticks(d3.timeYear.every(10))
                .tickFormat(d3.timeFormat("%Y"))
        );

    // Y axis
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

    // Draw the connecting line
    const line = d3.line()
        .x(d => x(d.date))
        .y(d => y(d.duration));

    chart.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#999")
        .attr("stroke-width", 2)
        .attr("d", line);

        
    // drawing individual session points
    const pointSymbol = d3.symbol()
        .type(d => d.Type === "Protest Speech" ? d3.symbolTriangle : d3.symbolCircle)
        .size(64);
    const partyColors = {
        Democrat: "blue",
        Republican: "red",
        Mixed: "purple"
    };

    const detailsPrompt = d3.select("#details-prompt");
    const detailsContent = d3.select("#details-content");

    const showSessionDetails = d => {
        detailsPrompt.attr("hidden", true);
        detailsContent.attr("hidden", null);
        detailsContent.select("#detail-subject").text(d.Subject || "Unknown");
        detailsContent.select("#detail-type").text(d.Type || "Unknown");
        detailsContent.select("#detail-date").text(d["Start date"] || "Unknown");
        detailsContent.select("#detail-duration").text(formatDuration(d.duration));
        detailsContent.select("#detail-party").text(d["Responsible Party"] || "Unknown");
    };

    const points = chart.selectAll(".session-point")
        .data(data)
        .join("path")
        .attr("class", "session-point")
        .attr("transform", d => `translate(${x(d.date)}, ${y(d.duration)})`)
        .attr("d", pointSymbol)
        .attr("tabindex", 0)
        .attr("role", "button")
        .attr("aria-pressed", "false")
        .attr("aria-label", d =>
            `${d.Subject}, ${d.Type}, ${d["Start date"]}, ${formatDuration(d.duration)}, ${d["Responsible Party"] || "Unknown"}`
        )
        .attr("fill", d => partyColors[d["Responsible Party"]] || "#999");

    const selectSessionPoint = function(event, d) {
        showSessionDetails(d);
        points
            .classed("selected", false)
            .attr("aria-pressed", "false");
        d3.select(this)
            .classed("selected", true)
            .attr("aria-pressed", "true");
    };

    points
        .on("click", selectSessionPoint)
        .on("keydown", function(event, d) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectSessionPoint.call(this, event, d);
            }
        });
    
        //legend stuff 
    const legendSymbol = d3.symbol().size(64);
    const legendX = innerWidth - 250;
    const partyLegend = chart.append("g")
        .attr("class", "chart-legend party-legend")
        .attr("transform", `translate(${legendX}, 0)`);
    const partyItems = partyLegend.selectAll("g")
        .data([
            { label: "Democrat", color: partyColors.Democrat, x: 0 },
            { label: "Republican", color: partyColors.Republican, x: 88 },
            { label: "Mixed", color: partyColors.Mixed, x: 179 }
        ])
        .join("g")
        .attr("transform", d => `translate(${d.x}, 0)`);

    partyItems.append("path")
        .attr("d", legendSymbol.type(d3.symbolCircle))
        .attr("fill", d => d.color);
    partyItems.append("text")
        .attr("x", 10)
        .attr("y", 4)
        .text(d => d.label);

    const typeLegend = chart.append("g")
        .attr("class", "chart-legend type-legend")
        .attr("transform", `translate(${legendX}, -25)`);

    typeLegend.append("path")
        .attr("d", legendSymbol.type(d3.symbolCircle))
        .attr("fill", "#666");
    typeLegend.append("text")
        .attr("x", 10)
        .attr("y", 4)
        .text("Filibuster");

    typeLegend.append("path")
        .attr("transform", "translate(95, 0)")
        .attr("d", legendSymbol.type(d3.symbolTriangle))
        .attr("fill", "#666");
    typeLegend.append("text")
        .attr("x", 105)
        .attr("y", 4)
        .text("Protest Speech");

    // X axis label
    chart.append("text")
        .attr("x", innerWidth / 2)
        .attr("y", innerHeight + 45)
        .attr("text-anchor", "middle")
        .text("Year");

    // Y axis label
    chart.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -innerHeight / 2)
        .attr("y", -55)
        .attr("text-anchor", "middle")
        .text("Session Duration (Hours)");

}).catch(error => {
    console.error("Error loading dataset:", error);
});