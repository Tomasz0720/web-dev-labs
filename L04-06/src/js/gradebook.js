// src/js/gradebook.js
// Data + parsing + utilities for Gradebook Explorer

(function () {

    // Utility function to convert a value to a finite number or return null if it's not valid
    function toFiniteNumber(value) {
        if (value === null || value === undefined) return null;
        const trimmed = String(value).trim();
        if (trimmed === "") return null;
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : null;
    }

    // Function to convert a numeric score to a letter grade based on standard grading thresholds
    function buildGradebook(rawRows) {
        if (!Array.isArray(rawRows) || rawRows.length === 0) {
            return { students: [], assessments: [], matrix: [] };
        }

        const students = rawRows.map((row) => String(row.student ?? "Unknown"));
        const assessments = Object.keys(rawRows[0]).filter((key) => key.toLowerCase() !== "student");

        const matrix = rawRows.map((row) => {
            return assessments.map((assessment) => toFiniteNumber(row[assessment]));
        });

        return { students, assessments, matrix };
    }

    // Function to clear the current selection and reset the summary and chart to their default states
    function parseCsvText(csvText) {
        if (typeof csvText !== "string") return [];

        const lines = csvText
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line.length > 0);

        if (lines.length < 2) return [];

        const headers = lines[0].split(",").map((header) => header.trim());
        const rows = [];

        for (let i = 1; i < lines.length; i += 1) {
            const values = lines[i].split(",").map((value) => value.trim());
            const row = {};

            headers.forEach((header, index) => {
                row[header] = values[index] ?? "";
            });

            if (row.Student !== undefined && row.student === undefined) {
                row.student = row.Student;
            }

            rows.push(row);
        }

        return rows;
    }

    // Function to clear any current selection and reset the summary and chart to their default states
    function isValidCellIndex(gradebook, rowIndex, colIndex) {
        if (!gradebook || !Array.isArray(gradebook.matrix)) return false;
        const rowCount = gradebook.matrix.length;
        const colCount = rowCount > 0 ? gradebook.matrix[0].length : 0;
        return (
            Number.isInteger(rowIndex) &&
            Number.isInteger(colIndex) &&
            rowIndex >= 0 &&
            colIndex >= 0 &&
            rowIndex < rowCount &&
            colIndex < colCount
        );
    }

    // Function to convert a value to a finite number or return null if it's not valid
    function getRowNumbers(gradebook, rowIndex) {
        if (!gradebook || !Array.isArray(gradebook.matrix)) return [];
        if (!Number.isInteger(rowIndex) || rowIndex < 0 || rowIndex >= gradebook.matrix.length) {
            return [];
        }
        return gradebook.matrix[rowIndex].filter((value) => Number.isFinite(value));
    }

    // Function to convert a value to a finite number or return null if it's not valid
    function getColumnNumbers(gradebook, colIndex) {
        if (!gradebook || !Array.isArray(gradebook.matrix) || gradebook.matrix.length === 0) return [];
        if (!Number.isInteger(colIndex) || colIndex < 0 || colIndex >= gradebook.matrix[0].length) {
            return [];
        }

        const column = [];
        for (let rowIndex = 0; rowIndex < gradebook.matrix.length; rowIndex += 1) {
            const value = gradebook.matrix[rowIndex][colIndex];
            if (Number.isFinite(value)) {
                column.push(value);
            }
        }
        return column;
    }

    // Function to compute basic statistics (count, mean, min, max) from an array of numbers, returning null for mean, min, and max if the input is empty or invalid
    function computeBasicStats(numbers) {
        if (!Array.isArray(numbers) || numbers.length === 0) {
            return { count: 0, mean: null, min: null, max: null };
        }

        const sum = numbers.reduce((acc, value) => acc + value, 0);
        return {
            count: numbers.length,
            mean: sum / numbers.length,
            min: Math.min(...numbers),
            max: Math.max(...numbers),
        };
    }

    // Function to load grades from a CSV file asynchronously, parse the CSV text, and return an array of row objects
    function loadGradesAsync(filePath) {
        return fetch(filePath)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to load ${filePath}: HTTP ${response.status}`);
                }
                return response.text();
            })
            .then((csvText) => parseCsvText(csvText));
    }


    window.gradebookCore = {
        parseCsvText,
        buildGradebook,
        getRowNumbers,
        getColumnNumbers,
        computeBasicStats,
        isValidCellIndex,
        toFiniteNumber,
        loadGradesAsync,
    };
})();
