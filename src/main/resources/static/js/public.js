document.addEventListener("DOMContentLoaded", () => {

    // Public homepage elements
    const totalEmployeesElement = document.getElementById("totalEmployees");
    const totalDevelopersElement = document.getElementById("totalDevelopers");
    const totalManagersElement = document.getElementById("totalManagers");

    const totalVisitsElement = document.getElementById("totalVisits");
    const todayVisitsElement = document.getElementById("todayVisits");

    const visitorHistoryBody = document.getElementById("visitorHistoryBody");
    const visitorUpdateTime = document.getElementById("visitorUpdateTime");
    const currentYearElement = document.getElementById("currentYear");

    let visitorChart = null;

    // Update footer year
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }

    // Format date and time
    function formatDateTime(dateValue) {
        if (!dateValue) return "Not available";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    }

    // Load public employee statistics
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

    // Load total website visits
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

    // Load today's website visits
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

    // Load visitor history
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
                dateCell.textContent =
                    formatDateTime(visit.visitedAt);

                row.appendChild(numberCell);
                row.appendChild(dateCell);

                visitorHistoryBody.appendChild(row);
            });

        } catch (error) {
            console.error("Visitor history error:", error);
        }
    }

    // Load visitor graph data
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

            const labels = statistics.map(item =>
                formatDateTime(item.time)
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
                                text: "Visit Date and Time"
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

    // Refresh public homepage information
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
                "Last updated: " + new Date().toLocaleTimeString("en-IN");
        }
    }

    // Record one visit when the public homepage loads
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

    // Start homepage
    async function initializeHomepage() {
        await recordWebsiteVisit();
        await refreshPublicData();
    }

    initializeHomepage();

    // Refresh displayed statistics without recording another visit
    setInterval(refreshPublicData, 30000);

});

