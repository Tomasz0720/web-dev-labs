// src/js/spreadsheet.js
// DOM generation + jQuery interactivity + editing + summary updates

(function () {
    const core = window.gradebookCore;
    const chart = window.gradeChart;
    const state = {
        gradebook: null,
        selectionType: null,
        selectionIndex: null,
    };

    // Function to check if a given row and column index are valid for the current gradebook
    function formatValue(value) {
        return Number.isFinite(value) ? String(value) : "";
    }

    // Function to build a gradebook object from CSV rows
    function renderTable() {
        const gradebook = state.gradebook;
        const $container = $("#gradebook-container");
        $container.empty();

        const $table = $('<table id="gradebook-table" aria-label="Gradebook table"></table>');

        const $thead = $("<thead></thead>");
        const $headerRow = $("<tr></tr>");
        $headerRow.append('<th class="corner-header">Student</th>');
        gradebook.assessments.forEach((assessment, colIndex) => {
            const $th = $("<th></th>")
                .addClass("col-header")
                .attr("scope", "col")
                .attr("data-col", colIndex)
                .text(assessment);
            $headerRow.append($th);
        });
        $thead.append($headerRow);

        const $tbody = $("<tbody></tbody>");
        gradebook.students.forEach((studentName, rowIndex) => {
            const $row = $("<tr></tr>");
            const $rowHeader = $("<th></th>")
                .addClass("row-header")
                .attr("scope", "row")
                .attr("data-row", rowIndex)
                .text(studentName);
            $row.append($rowHeader);

            gradebook.assessments.forEach((_, colIndex) => {
                const $cell = $('<td class="grade-cell"></td>')
                    .attr("data-row", rowIndex)
                    .attr("data-col", colIndex)
                    .text(formatValue(gradebook.matrix[rowIndex][colIndex]));
                $row.append($cell);
            });

            $tbody.append($row);
        });

        $table.append($thead, $tbody);
        $container.append($table);
    }

    // Function to deselect any currently selected row or column
    function deselectAll() {
        state.selectionType = null;
        state.selectionIndex = null;
        $("#gradebook-table td.grade-cell").removeClass("selected");
        $("#gradebook-table th.col-header, #gradebook-table th.row-header").removeClass("selected-header");
    }

    // Function to clear any current selection and reset the summary and chart
    function clearSelection() {
        deselectAll();
        updateSummary("None: —", []);
        chart.clearChart();
    }

    // Function to select a specific column and update the summary and chart based on that column's data
    function selectColumn(colIndex) {
        if (!state.gradebook || !Number.isInteger(colIndex)) return;
        if (colIndex < 0 || colIndex >= state.gradebook.assessments.length) return;

        deselectAll();
        state.selectionType = "column";
        state.selectionIndex = colIndex;

        $(`#gradebook-table th.col-header[data-col='${colIndex}']`).addClass("selected-header");
        $(`#gradebook-table td.grade-cell[data-col='${colIndex}']`).addClass("selected");

        const numbers = core.getColumnNumbers(state.gradebook, colIndex);
        updateSummary(`Column: ${state.gradebook.assessments[colIndex]}`, numbers);
        chart.renderGradeFrequencyChart(numbers);
    }

    // Function to select a specific row and update the summary and chart based on that row's data
    function selectRow(rowIndex) {
        if (!state.gradebook || !Number.isInteger(rowIndex)) return;
        if (rowIndex < 0 || rowIndex >= state.gradebook.students.length) return;

        deselectAll();
        state.selectionType = "row";
        state.selectionIndex = rowIndex;

        $(`#gradebook-table th.row-header[data-row='${rowIndex}']`).addClass("selected-header");
        $(`#gradebook-table td.grade-cell[data-row='${rowIndex}']`).addClass("selected");

        const numbers = core.getRowNumbers(state.gradebook, rowIndex);
        updateSummary(`Row: ${state.gradebook.students[rowIndex]}`, numbers);
        chart.renderGradeFrequencyChart(numbers);
    }

    // Function to update the summary section with statistics based on the provided label and numbers
    function updateSummary(label, numbers) {
        const stats = core.computeBasicStats(numbers);
        $("#val-selected").text(label || "None: —");
        $("#val-count").text(String(stats.count));
        $("#val-mean").text(Number.isFinite(stats.mean) ? stats.mean.toFixed(2) : "—");
        $("#val-min").text(Number.isFinite(stats.min) ? String(stats.min) : "—");
        $("#val-max").text(Number.isFinite(stats.max) ? String(stats.max) : "—");
    }

    // Function to commit an edit to a specific cell, update the gradebook data, and refresh the summary and chart if necessary
    function commitCellEdit(cell, rawText) {
        const $cell = $(cell);
        const rowIndex = Number($cell.attr("data-row"));
        const colIndex = Number($cell.attr("data-col"));

        if (!core.isValidCellIndex(state.gradebook, rowIndex, colIndex)) {
            return;
        }

        const numericValue = core.toFiniteNumber(rawText);
        state.gradebook.matrix[rowIndex][colIndex] = numericValue;
        $cell.text(formatValue(numericValue));

        if (state.selectionType === "row" && state.selectionIndex === rowIndex) {
            const numbers = core.getRowNumbers(state.gradebook, rowIndex);
            updateSummary(`Row: ${state.gradebook.students[rowIndex]}`, numbers);
            chart.renderGradeFrequencyChart(numbers);
        }
        if (state.selectionType === "column" && state.selectionIndex === colIndex) {
            const numbers = core.getColumnNumbers(state.gradebook, colIndex);
            updateSummary(
                `Column: ${state.gradebook.assessments[colIndex]}`,
                numbers
            );
            chart.renderGradeFrequencyChart(numbers);
        }
    }

    // Function to start editing a specific cell by replacing its content with an input field
    function startCellEdit(cell) {
        const $cell = $(cell);
        if ($cell.find("input.grade-input").length > 0) {
            return;
        }

        const currentText = $cell.text();
        const $input = $('<input type="text" class="grade-input" size="1" />').val(currentText);
        $cell.empty().append($input);
        $input.trigger("focus").trigger("select");
    }

    // Function to finish editing a cell by committing the edit and removing the input field
    function finishCellEdit(inputEl) {
        const $input = $(inputEl);
        const $cell = $input.closest("td.grade-cell");
        const typedValue = $input.val();
        commitCellEdit($cell, typedValue);
    }

    // Function to convert an array of numbers into a frequency map of letter grades, which is used for charting
    function bindEvents() {
        const $tableContainer = $("#gradebook-container");

        $tableContainer.on("click", "th.col-header", function () {
            const colIndex = Number($(this).attr("data-col"));
            selectColumn(colIndex);
        });

        $tableContainer.on("click", "th.row-header", function () {
            const rowIndex = Number($(this).attr("data-row"));
            selectRow(rowIndex);
        });

        $tableContainer.on("click", "td.grade-cell", function () {
            startCellEdit(this);
        });

        $tableContainer.on("keydown", "input.grade-input", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                finishCellEdit(this);
            }
        });

        $tableContainer.on("blur", "input.grade-input", function () {
            finishCellEdit(this);
        });

        $(document).on("click", function (event) {
            if ($(event.target).closest("#gradebook-table").length === 0) {
                clearSelection();
            }
        });
    }

    // Function to initialize the gradebook page by loading the CSV data, building the gradebook, rendering the table, binding events, and setting up the initial summary and chart
    async function initializeGradebookPage() {
        try {
            const csvRows = await core.loadGradesAsync("../data/grades.csv");
            state.gradebook = core.buildGradebook(csvRows);
            renderTable();
            bindEvents();
            updateSummary("None: —", []);
            chart.clearChart();
        } catch (error) {
            console.error("Could not load grades.csv:", error);
            $("#gradebook-container").html(
                '<p style="color:#b00020; margin:0;">Could not load grades.csv. Run this page from a local server.</p>'
            );
        }
    }

    $(function () {
        initializeGradebookPage();
    });

    window.deselectAll = deselectAll;
    window.selectRow = selectRow;
    window.selectColumn = selectColumn;
})();
