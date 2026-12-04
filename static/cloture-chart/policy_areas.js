
function createPolicyChart() {

    // Group related policy areas
    const policyGroups = {
        "Defense & Foreign Affairs": [
            "Armed Forces and National Security",
            "International Affairs"
        ],
        "Economy & Finance": [
            "Economics and Public Finance",
            "Finance and Financial Sector",
            "Commerce",
            "Taxation",
            "Foreign Trade and International Finance",
            "Depletion allowances"
        ],
        "Government & Politics": [
            "Government Operations and Politics",
            "Congress",
            "Congressional-Presidential relations",
            "Political representation",
            "Intergovernmental relations",
            "Constitutional amendments"
        ],
        "Health & Social Policy": [
            "Health",
            "Social Welfare",
            "Housing and Community Development",
            "Families"
        ],
        "Law & Civil Rights": [
            "Crime and Law Enforcement",
            "Civil Rights and Liberties, Minority Issues",
            "Law",
            "Immigration",
            "Native Americans",
            "Amnesties"
        ],
        "Energy & Environment": [
            "Energy",
            "Environmental Protection",
            "Public Lands and Natural Resources",
            "Water Resources Development",
            "Animals",
            "Noise"
        ],
        "Labor & Education": [
            "Labor and Employment",
            "Education",
            "Industrial relations"
        ],
        "Agriculture & Infrastructure": [
            "Agriculture and Food",
            "Transportation and Public Works",
            "Science, Technology, Communications",
            "Emergency Management"
        ]
    };

    function getPolicyGroup(area) {
        if (!area || area === "Unclassified Legislation") {
            return "Unclassified Legislation";
        }

        for (const [group, areas] of Object.entries(policyGroups)) {
            if (areas.includes(area)) {
                return group;
            }
        }

        return "Other";
    }

    const categories = [
        ...Object.keys(policyGroups),
        "Other",
        "Unclassified Legislation"
    ];

    const color = d3.scaleOrdinal()
        .domain(categories)
        .range([
            "#4263A4", "#DE8754", "#59A98F", "#AB73BC",
            "#E4BD59", "#DA6D82", "#5DABB7", "#819257",
            "#909BA8", "#757575"
        ]);


    // Set up chart dimensions and scales
    const margin = { top: 20, right: 30, bottom: 65, left: 65 };
    const width = 960 - margin.left - margin.right;
    const height = 460 - margin.top - margin.bottom;

    const congresses = d3.range(65, 120);
    const getYear = congress => 1789 + 2 * (congress - 1);

    const svg = d3.select("#policy-chart")
        .append("svg")
        .attr("viewBox", "0 0 960 460")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
        .domain(congresses)
        .range([0, width])
        .padding(0.15);

    const y = d3.scaleLinear()
        .range([height, 0]);


    // Create axes and gridlines
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x)
            .tickValues(congresses.filter(c => c % 5 === 0 || c === 119))
            .tickFormat(getYear));

    const grid = svg.append("g").attr("class", "grid");
    const yAxis = svg.append("g");
    const bars = svg.append("g");

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height + 45)
        .attr("text-anchor", "middle")
        .text("Year (Start of Congress)");

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -45)
        .attr("text-anchor", "middle")
        .text("Legislative Cloture Votes");


    // Create a tooltip
    const tooltip = d3.select("body")
        .append("div")
        .style("position", "fixed")
        .style("background", "white")
        .style("border", "1px solid #ccc")
        .style("border-radius", "5px")
        .style("padding", "10px 14px")
        .style("font-size", "13px")
        .style("line-height", "1.6")
        .style("box-shadow", "0 2px 8px rgba(0,0,0,0.15)")
        .style("pointer-events", "none")
        .style("z-index", 1000)
        .style("display", "none");


    // Track active filters
    let selectedPolicy = null;
    let selectedOutcome = null;


    // Load the cleaned dataset
    d3.csv("legislative_clotures.csv").then(data => {

        data.forEach(d => {
            d.congress = +d.congress;
            d.group = getPolicyGroup(d.policy_area);
        });


        // Set the y-axis once using the complete dataset
        const totals = d3.rollup(
            data,
            rows => rows.length,
            d => d.congress
        );

        y.domain([0, d3.max(totals.values()) || 1]).nice();

        const ticks = y.ticks(6).filter(Number.isInteger);

        yAxis.call(d3.axisLeft(y)
            .tickValues(ticks)
            .tickFormat(d3.format("d")));

        grid.call(d3.axisLeft(y)
            .tickValues(ticks)
            .tickSize(-width)
            .tickFormat(""));


        // Create the interactive legend
        const legend = d3.select("#legend")
            .selectAll("button")
            .data(categories)
            .join("button")
            .attr("class", "legend-item")
            .on("click", (event, category) => {

                selectedPolicy = selectedPolicy === category
                    ? null : category;

                updateChart();
            });

        legend.append("span")
            .attr("class", "swatch")
            .style("background-color", d => color(d));

        legend.append("span")
            .text(d => d);

        legend.attr("title", category => {

            if (category === "Unclassified Legislation") {
                return "No official policy area available";
            }

            const areas = data
                .filter(d => d.group === category)
                .map(d => d.policy_area);

            return [...new Set(areas)].sort().join("\n");
        });


        // Handle outcome button clicks
        const buttons = d3.selectAll(".outcome-button");

        buttons.on("click", function() {

            const outcome = this.dataset.outcome;

            selectedOutcome = selectedOutcome === outcome
                ? null : outcome;

            updateChart();
        });


        // Display information about a bar segment
        function showTooltip(event, congress, category, count) {

            const congressVotes = data.filter(d =>
                d.congress === congress
            );

            const categoryVotes = congressVotes.filter(d =>
                d.group === category
            );

            const invoked = categoryVotes.filter(d =>
                d.result === "I"
            ).length;

            const failed = categoryVotes.filter(d =>
                d.result === "F"
            ).length;

            const outcomeTotal = congressVotes.filter(d =>
                !selectedOutcome || d.result === selectedOutcome
            ).length;

            const percentage = outcomeTotal
                ? (100 * count / outcomeTotal).toFixed(1)
                : "0.0";

            const outcomeLabel = selectedOutcome === "I"
                ? "invoked"
                : selectedOutcome === "F"
                    ? "failed"
                    : "legislative";

            tooltip.html(`
                <strong>${category}</strong><br>
                Congress ${congress}
                (${getYear(congress)}–${getYear(congress) + 1})
                <hr style="border: 0; border-top: 1px solid #ddd;">
                Total votes: ${categoryVotes.length}<br>
                Invoked: ${invoked}<br>
                Failed: ${failed}<br>
                <hr style="border: 0; border-top: 1px solid #ddd;">
                <strong>${percentage}%</strong> of this Congress's<br>
                ${outcomeLabel} legislative cloture votes
            `.replace(
                "legislative legislative",
                "legislative"
            ))
            .style("display", "block");

            moveTooltip(event);
        }


        // Position the tooltip near the cursor
        function moveTooltip(event) {

            const bounds = tooltip.node().getBoundingClientRect();

            tooltip
                .style("left", Math.max(8, Math.min(
                    event.clientX + 15,
                    window.innerWidth - bounds.width - 8
                )) + "px")
                .style("top", Math.max(8, Math.min(
                    event.clientY + 15,
                    window.innerHeight - bounds.height - 8
                )) + "px");
        }


        // Draw or update the chart
        function updateChart() {

            tooltip.style("display", "none");

            // Apply both filters without changing the axes
            const filtered = data.filter(d =>
                (!selectedOutcome || d.result === selectedOutcome) &&
                (!selectedPolicy || d.group === selectedPolicy)
            );

            const activeCategories = selectedPolicy
                ? [selectedPolicy] : categories;


            // Count votes by Congress and policy group
            const counts = d3.rollup(
                filtered,
                rows => rows.length,
                d => d.congress,
                d => d.group
            );


            // Prepare data for d3.stack()
            const chartData = congresses.map(congress => {

                const row = { congress };

                activeCategories.forEach(category => {
                    row[category] =
                        counts.get(congress)?.get(category) || 0;
                });

                return row;
            });

            const stackedData = d3.stack()
                .keys(activeCategories)(chartData);


            // Remove old bars and draw the updated stack
            bars.selectAll("*").remove();

            bars.selectAll("g")
                .data(stackedData)
                .join("g")
                .attr("fill", d => color(d.key))
                .each(function(layer) {

                    d3.select(this)
                        .selectAll("rect")
                        .data(layer.filter(d => d[1] > d[0]))
                        .join("rect")
                        .attr("x", d => x(d.data.congress))
                        .attr("y", d => y(d[1]))
                        .attr("width", x.bandwidth())
                        .attr("height", d => y(d[0]) - y(d[1]))

                        .on("mouseenter", function(event, d) {

                            d3.select(this)
                                .attr("stroke", "#333")
                                .attr("stroke-width", 1);

                            showTooltip(
                                event,
                                d.data.congress,
                                layer.key,
                                d[1] - d[0]
                            );
                        })

                        .on("mousemove", moveTooltip)

                        .on("mouseleave", function() {

                            d3.select(this)
                                .attr("stroke", null);

                            tooltip.style("display", "none");
                        });
                });


            // Update legend appearance
            legend.style("opacity", d =>
                !selectedPolicy || d === selectedPolicy ? 1 : 0.4
            );

            legend.attr("aria-pressed", d =>
                d === selectedPolicy
            );


            // Update outcome button appearance
            buttons.classed("active", function() {
                return this.dataset.outcome === selectedOutcome;
            });

            buttons.attr("aria-pressed", function() {
                return this.dataset.outcome === selectedOutcome;
            });
        }

        updateChart();

    }).catch(error => {
        console.error(error);
        const svg = d3.select("#policy-chart")
            .append("p")
            .text("Unable to load vote data.");
    });
}

createPolicyChart();
