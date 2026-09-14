// src/js/chart.js
// D3 charting for Gradebook Explorer

(function () {
    const LETTERS = ["A", "B", "C", "D", "F"];

    // Utility function to convert a value to a finite number or return null if it's not valid
    function toLetterGrade(score) {
        if (!Number.isFinite(score)) return null;
        if (score >= 90) return "A";
        if (score >= 80) return "B";
        if (score >= 70) return "C";
        if (score >= 60) return "D";
        return "F";
    }

    // Function to create an empty frequency map for letter grades
    function emptyFrequencyMap() {
        return { A: 0, B: 0, C: 0, D: 0, F: 0 };
    }

    // Function to convert an array of numeric scores into a frequency map of letter grades, where each letter grade's frequency is represented as a proportion of the total valid scores
    function gradesToFrequencyMap(numbers) {
        const frequencies = emptyFrequencyMap();
        const validNumbers = Array.isArray(numbers) ? numbers.filter((value) => Number.isFinite(value)) : [];

        if (validNumbers.length === 0) {
            return frequencies;
        }

        validNumbers.forEach((score) => {
            const letter = toLetterGrade(score);
            if (letter) {
                frequencies[letter] += 1;
            }
        });

        LETTERS.forEach((letter) => {
            frequencies[letter] = frequencies[letter] / validNumbers.length;
        });

        return frequencies;
    }

    // Function to render a grade frequency chart using D3, which takes an array of numeric scores, converts it to a frequency map of letter grades, and then creates a bar chart to visualize the distribution of letter grades
    function getChartHost() {
        const container = d3.select("#chart-container");
        container.selectAll("p").remove();

        let host = container.select("#grade-distribution-chart");
        if (host.empty()) {
            host = container.append("div").attr("id", "grade-distribution-chart");
        }
        return host;
    }

    // Function to clear the current chart by removing all child elements from the chart host container
    function clearChart() {
        const host = getChartHost();
        host.selectAll("*").remove();
    }

    // Function to update the grade frequency chart based on a new array of numeric scores, which clears the existing chart and renders a new one with the updated data
    function renderGradeFrequencyChart(numbers) {
        const frequencies = gradesToFrequencyMap(numbers);
        const data = LETTERS.map((letter) => ({ letter, value: frequencies[letter] }));

        const host = getChartHost();
        host.selectAll("*").remove();

        const width = 700;
        const height = 260;
        const margin = { top: 10, right: 20, bottom: 50, left: 55 };

        const svg = host
            .append("svg")
            .attr("width", width)
            .attr("height", height)
            .attr("role", "img")
            .attr("aria-label", "Grade frequency chart");

        const xScale = d3
            .scaleBand()
            .domain(LETTERS)
            .range([margin.left, width - margin.right])
            .padding(0.2);

        const yScale = d3
            .scaleLinear()
            .domain([0, 1])
            .nice()
            .range([height - margin.bottom, margin.top]);

        svg
            .append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(d3.axisBottom(xScale));

        svg
            .append("text")
            .attr("x", (margin.left + (width - margin.right)) / 2)
            .attr("y", height - 12)
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .text("Letter Grade");

        svg
            .append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(d3.axisLeft(yScale).ticks(5).tickFormat(d3.format(".0%")));

        svg
            .append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -(margin.top + (height - margin.bottom)) / 2)
            .attr("y", 16)
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .text("Frequency");

        svg
            .selectAll("rect.grade-bar")
            .data(data)
            .enter()
            .append("rect")
            .attr("class", "grade-bar")
            .attr("x", (d) => xScale(d.letter))
            .attr("y", (d) => yScale(d.value))
            .attr("width", xScale.bandwidth())
            .attr("height", (d) => yScale(0) - yScale(d.value))
            .attr("fill", "#7b8db6");

        svg
            .selectAll("text.grade-label")
            .data(data)
            .enter()
            .append("text")
            .attr("class", "grade-label")
            .attr("x", (d) => xScale(d.letter) + xScale.bandwidth() / 2)
            .attr("y", (d) => yScale(d.value) - 6)
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .text((d) => d3.format(".0%")(d.value));

        return frequencies;
    }

    window.gradeChart = {
        toLetterGrade,
        gradesToFrequencyMap,
        renderGradeFrequencyChart,
        clearChart,
    };
})();

