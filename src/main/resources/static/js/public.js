
document.addEventListener("DOMContentLoaded", () => {

    // ==================================================
    // PUBLIC HOMEPAGE ELEMENTS
    // ==================================================

    const totalEmployeesElement = document.getElementById("totalEmployees");
    const totalDevelopersElement = document.getElementById("totalDevelopers");
    const totalManagersElement = document.getElementById("totalManagers");

    const totalVisitsElement = document.getElementById("totalVisits");
    const todayVisitsElement = document.getElementById("todayVisits");

    const visitorHistoryBody = document.getElementById("visitorHistoryBody");
    const visitorUpdateTime = document.getElementById("visitorUpdateTime");
    const currentYearElement = document.getElementById("currentYear");

    let visitorChart = null;

    // ==================================================
    // UPDATE FOOTER YEAR
    // ==================================================

    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }

    // ==================================================
    // FORMAT TIMESTAMP AS INDIAN STANDARD TIME
    // ==================================================

    function formatDateTimeIST(dateValue) {

        if (!dateValue) {
            return "Not available";
        }

        const timestamp = String(dateValue).trim();
        const normalizedTimestamp = timestamp.replace(" ", "T");

        /*
         * Localhost API returns timezone-less timestamps
         * representing Indian Standard Time.
         *
         * Interpret these values using +05:30.
         *
         * If the timestamp already contains Z or an
         * explicit timezone offset, preserve it.
         */

        const hasTimezone =
            /Z$|[+-]\d{2}:\d{2}$|[+-]\d{4}$/.test(normalizedTimestamp);

        const date = new Date(
            hasTimezone
                ? normalizedTimestamp
                : `${normalizedTimestamp}+05:30`
        );

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });
    }

    // ==================================================
    // FORMAT CURRENT TIME IN IST
    // ==================================================

    function getCurrentTimeIST() {

        return new Date().toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });
    }

    // ==================================================
    // LOAD PUBLIC EMPLOYEE STATISTICS
    // ==================================================

    async function loadEmployeeStatistics() {

        try {

            const response = await fetch("/api/public/statistics");

            if (!response.ok) {
                throw new Error(
                    `Could not load employee statistics. Status: ${response.status}`
                );
            }

            const statistics = await response.json();

            if (totalEmployeesElement) {
                totalEmployeesElement.textContent =
                    statistics.totalEmployees ?? 0;
            }

            if (totalDevelopersElement) {
                totalDevelopersElement.textContent =
                    statistics.totalDevelopers ?? 0;
            }

            if (totalManagersElement) {
                totalManagersElement.textContent =
                    statistics.totalManagers ?? 0;
            }

        } catch (error) {

            console.error("Employee statistics error:", error);
        }
    }

    // ==================================================
    // LOAD TOTAL WEBSITE VISITS
    // ==================================================

    async function loadTotalVisits() {

        try {

            const response = await fetch("/api/visitors/total");

            if (!response.ok) {
                throw new Error("Could not load total visits");
            }

            const data = await response.json();

            if (totalVisitsElement) {
                totalVisitsElement.textContent =
                    data.totalVisits ?? 0;
            }

        } catch (error) {

            console.error("Total visits error:", error);
        }
    }

    // ==================================================
    // LOAD TODAY'S WEBSITE VISITS
    // ==================================================

    async function loadTodayVisits() {

        try {

            const response = await fetch("/api/visitors/today");

            if (!response.ok) {
                throw new Error("Today's visits endpoint is not available yet");
            }

            const data = await response.json();

            if (todayVisitsElement) {
                todayVisitsElement.textContent =
                    data.todayVisits ?? 0;
            }

        } catch (error) {

            console.error("Today's visits error:", error);
        }
    }

    // ==================================================
    // LOAD VISITOR HISTORY
    // ==================================================

    async function loadVisitorHistory() {

        if (!visitorHistoryBody) return;

        try {

            const response = await fetch("/api/visitors/recent");

            if (!response.ok) {
                throw new Error("Visitor history endpoint is not available yet");
            }

            const visits = await response.json();

            visitorHistoryBody.replaceChildren();

            if (!Array.isArray(visits) || visits.length === 0) {

                const row = document.createElement("tr");
                const cell = document.createElement("td");

                cell.colSpan = 2;
                cell.textContent = "No visitor records available.";

                row.appendChild(cell);
                visitorHistoryBody.appendChild(row);

                return;
            }

            visits.forEach((visit, index) => {

                const row = document.createElement("tr");

                const numberCell = document.createElement("td");
                numberCell.textContent = index + 1;

                const dateCell = document.createElement("td");

                // Display visitor timestamp in IST.
                dateCell.textContent =
                    formatDateTimeIST(visit.visitedAt);

                row.appendChild(numberCell);
                row.appendChild(dateCell);

                visitorHistoryBody.appendChild(row);
            });

        } catch (error) {

            console.error("Visitor history error:", error);
        }
    }

    // ==================================================
    // LOAD VISITOR GRAPH DATA
    // ==================================================

    async function loadVisitorChart() {

        const canvas = document.getElementById("visitorChart");

        if (!canvas) return;

        try {

            const response = await fetch("/api/visitors/statistics");

            if (!response.ok) {
                throw new Error("Could not load visitor statistics");
            }

            const statistics = await response.json();

            if (!Array.isArray(statistics)) return;

            // Convert chart timestamps into IST.
            const labels = statistics.map(item =>
                formatDateTimeIST(item.time)
            );

            const visitCounts = statistics.map(item =>
                item.cumulativeVisits ?? 0
            );

            if (typeof Chart === "undefined") {

                console.error("Chart.js is not loaded.");

                return;
            }

            if (visitorChart) {
                visitorChart.destroy();
            }

            visitorChart = new Chart(canvas, {

                type: "line",

                data: {

                    labels: labels,

                    datasets: [{

                        label: "Total Website Visits",

                        data: visitCounts,

                        borderWidth: 3,

                        tension: 0.35,

                        fill: true,

                        pointRadius: 4,

                        pointHoverRadius: 6
                    }]
                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            display: true
                        }
                    },

                    scales: {

                        x: {

                            title: {
                                display: true,
                                text: "Visit Date and Time (IST)"
                            }
                        },

                        y: {

                            beginAtZero: true,

                            title: {
                                display: true,
                                text: "Cumulative Visits"
                            },

                            ticks: {
                                precision: 0
                            }
                        }
                    }
                }
            });

        } catch (error) {

            console.error("Visitor chart error:", error);
        }
    }

    // ==================================================
    // REFRESH PUBLIC HOMEPAGE INFORMATION
    // ==================================================

    async function refreshPublicData() {

        await Promise.all([

            loadEmployeeStatistics(),

            loadTotalVisits(),

            loadTodayVisits(),

            loadVisitorHistory(),

            loadVisitorChart()

        ]);

        if (visitorUpdateTime) {

            visitorUpdateTime.textContent =
                "Last updated: " + getCurrentTimeIST();
        }
    }

    // ==================================================
    // RECORD ONE WEBSITE VISIT
    // ==================================================

    async function recordWebsiteVisit() {

        try {

            const response = await fetch("/api/visitors/track", {

                method: "POST"
            });

            if (!response.ok) {
                throw new Error("Could not record website visit");
            }

        } catch (error) {

            console.error("Visitor tracking error:", error);
        }
    }

    // ==================================================
    // INITIALIZE HOMEPAGE
    // ==================================================

    async function initializeHomepage() {

        await recordWebsiteVisit();

        await refreshPublicData();
    }

    initializeHomepage();

    // ==================================================
    // AUTOMATIC DATA REFRESH
    // ==================================================

    // Refresh displayed statistics every 30 seconds.
    // This does not record another website visit.

    setInterval(refreshPublicData, 30000);

});
