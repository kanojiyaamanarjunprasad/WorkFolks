
const API = "/api/employees";

let roleChart = null;
let salaryChart = null;
let cache = [];

document.addEventListener("DOMContentLoaded", () => {
    updateClock();
    setInterval(updateClock, 30000);
    loadDashboard();

    document.addEventListener("click", handleAction);

    document.getElementById("menuToggle").onclick = () => {
        document.getElementById("sidebar").classList.toggle("open");
    };

    document.getElementById("modalClose").onclick = closeModal;

    document.getElementById("modalBackdrop").addEventListener("click", event => {
        if (event.target.id === "modalBackdrop") closeModal();
    });
});

/* DATE AND TIME */

function updateClock() {
    document.getElementById("currentDateTime").textContent =
        new Date().toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
}

/* CSRF TOKEN */

function getCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
}

/* API REQUEST */

async function request(url, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    const method = (options.method || "GET").toUpperCase();

    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
        const csrfToken = getCsrfToken();

        if (csrfToken) {
            headers["X-XSRF-TOKEN"] = csrfToken;
        }
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    const text = await response.text();

    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : (data?.message || data?.error ||
                   `Request failed (${response.status})`)
        );
    }

    return data;
}

/* HELPER FUNCTIONS */

function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

function toast(message) {
    const element = document.getElementById("toast");

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        element.classList.remove("show");
    }, 3500);
}

/* LOAD DASHBOARD */

async function loadDashboard() {
    try {
        cache = await request(API);

        if (!Array.isArray(cache)) {
            throw new Error("Invalid employee list received.");
        }

        renderSummary();

        renderEmployeeTable(
            cache.slice()
                .sort((a, b) => b.id - a.id)
                .slice(0, 5)
        );

        renderCharts();

    } catch (error) {
        toast("Dashboard error: " + error.message);

        document.getElementById("employeeTableBody").innerHTML = `
            <tr>
                <td colspan="5" class="table-message">
                    Unable to load employees. Check Spring Boot.
                </td>
            </tr>
        `;

        console.error(error);
    }
}

/* SUMMARY CARDS */

function renderSummary() {
    const totalEmployees = cache.length;

    const totalSalary = cache.reduce(
        (sum, employee) => sum + Number(employee.salary || 0),
        0
    );

    const highest = cache.reduce(
        (best, employee) =>
            !best || Number(employee.salary) > Number(best.salary)
                ? employee : best,
        null
    );

    const lowest = cache.reduce(
        (best, employee) =>
            !best || Number(employee.salary) < Number(best.salary)
                ? employee : best,
        null
    );

    document.getElementById("totalEmployees").textContent =
        totalEmployees;

    document.getElementById("highestSalary").textContent =
        highest ? money(highest.salary) : "—";

    document.getElementById("lowestSalary").textContent =
        lowest ? money(lowest.salary) : "—";

    document.getElementById("averageSalary").textContent =
        totalEmployees ? money(totalSalary / totalEmployees) : "—";

    document.getElementById("highestSalaryName").textContent =
        highest ? highest.name : "No employee";

    document.getElementById("lowestSalaryName").textContent =
        lowest ? lowest.name : "No employee";
}

/* EMPLOYEE TABLE */

function renderEmployeeTable(employees) {
    const body = document.getElementById("employeeTableBody");

    if (employees.length === 0) {
        body.innerHTML = `
            <tr>
                <td colspan="5" class="table-message">
                    No employees found.
                </td>
            </tr>
        `;
        return;
    }

    body.innerHTML = employees.map(employee => `
        <tr>
            <td>
                <div class="employee-name">
                    <span class="table-avatar">
                        ${safe((employee.name || "?")[0].toUpperCase())}
                    </span>
                    ${safe(employee.name)}
                </div>
            </td>

            <td>${employee.id}</td>

            <td>
                <span class="role-tag">
                    ${safe(employee.role)}
                </span>
            </td>

            <td>${money(employee.salary)}</td>

            <td>
                <div class="row-actions">
                    <button class="row-action"
                            data-action="edit"
                            data-id="${employee.id}">
                        Edit
                    </button>

                    <button class="row-action delete"
                            data-action="delete"
                            data-id="${employee.id}">
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

/* CHARTS */

function renderCharts() {
    if (typeof Chart === "undefined") {
        console.error("Chart.js did not load.");
        return;
    }

    // Group employees by their actual job designation.
    const roleCounts = {};

    cache.forEach(employee => {
        const role = String(employee.role || "Unspecified").trim();
        roleCounts[role] = (roleCounts[role] || 0) + 1;
    });

    const roleLabels = Object.keys(roleCounts);
    const roleValues = Object.values(roleCounts);

    const chartColors = [
        "#2998ed",
        "#7953df",
        "#35bd7b",
        "#f2a72e",
        "#e66b91",
        "#17a2a2",
        "#718096",
        "#d35454"
    ];

    if (roleChart) roleChart.destroy();

    roleChart = new Chart(
        document.getElementById("employeeRoleChart"),
        {
            type: "doughnut",
            data: {
                labels: roleLabels,
                datasets: [{
                    data: roleValues,
                    backgroundColor: roleLabels.map(
                        (_, index) => chartColors[index % chartColors.length]
                    ),
                    borderColor: "#ffffff",
                    borderWidth: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "66%",
                plugins: {
                    legend: {
                        position: "right",
                        labels: {
                            usePointStyle: true,
                            padding: 18,
                            color: "#52647e"
                        }
                    }
                }
            },
            plugins: [{
                id: "center",
                afterDraw(chart) {
                    const area = chart.chartArea;
                    if (!area) return;

                    const x = (area.left + area.right) / 2;
                    const y = (area.top + area.bottom) / 2;
                    const ctx = chart.ctx;

                    ctx.save();
                    ctx.textAlign = "center";
                    ctx.fillStyle = "#172b4d";
                    ctx.font = "bold 25px Arial";
                    ctx.fillText(cache.length, x, y - 6);

                    ctx.fillStyle = "#718096";
                    ctx.font = "11px Arial";
                    ctx.fillText("Employees", x, y + 15);
                    ctx.restore();
                }
            }]
        }
    );

    const sorted = [...cache].sort(
        (a, b) => Number(a.salary) - Number(b.salary)
    );

    if (salaryChart) salaryChart.destroy();

    salaryChart = new Chart(
        document.getElementById("salaryDistributionChart"),
        {
            type: "bar",
            data: {
                labels: sorted.map(employee => employee.name),
                datasets: [{
                    label: "Salary",
                    data: sorted.map(employee => Number(employee.salary)),
                    backgroundColor: sorted.map(
                        (_, index) => chartColors[index % chartColors.length]
                    ),
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: context => "Salary: " + money(context.raw)
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        grid: { color: "#e7edf5" },
                        ticks: {
                            callback: value =>
                                value === 0 ? "0" : value / 1000 + "K"
                        }
                    }
                }
            }
        }
    );
}

/* MODAL FUNCTIONS */

function openModal(title, content) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = content;
    document.getElementById("modalBackdrop").classList.add("open");
}

function closeModal() {
    document.getElementById("modalBackdrop").classList.remove("open");
}

/* EMPLOYEE FORM */

function employeeForm(employee = {}, isEdit = false) {
    return `
        <form id="employeeForm">

            <div class="form-grid">

                <div class="form-field">
                    <label>Employee ID</label>
                    <input
                        name="id"
                        type="number"
                        min="1"
                        required
                        value="${employee.id ?? ""}"
                        ${isEdit ? "readonly" : ""}
                    >
                </div>

                <div class="form-field">
                    <label>Full Name</label>
                    <input
                        name="name"
                        type="text"
                        required
                        maxlength="100"
                        value="${safe(employee.name || "")}"
                        placeholder="Employee name"
                    >
                </div>

                <div class="form-field">
                    <label>Salary (₹)</label>
                    <input
                        name="salary"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value="${employee.salary ?? ""}"
                    >
                </div>

                <div class="form-field">
                    <label>Employee Designation</label>
                    <input
                        name="role"
                        type="text"
                        required
                        maxlength="50"
                        value="${safe(employee.role || "")}"
                        placeholder="e.g. Java Developer, Tester, HR Executive"
                    >
                    <p class="form-help">
                        Enter any job designation. This does not create a login account.
                    </p>
                </div>

                <div class="form-field full">
                    <label>Additional Information</label>
                    <input
                        name="extraInfo"
                        type="text"
                        required
                        value="${safe(employee.extraInfo || "")}"
                        placeholder="Enter additional employee information"
                    >
                </div>

            </div>

            <div class="form-actions">

                <button type="button"
                        class="secondary-button"
                        data-action="close">
                    Cancel
                </button>

                <button class="primary-button" type="submit">
                    ${isEdit ? "Save Changes" : "Add Employee"}
                </button>

            </div>

        </form>
    `;
}

/* ADD EMPLOYEE */

function addEmployee() {
    openModal("Add Employee", employeeForm());

    document.getElementById("employeeForm").onsubmit =
        async event => {

            event.preventDefault();

            const form = new FormData(event.target);

            const employee = {
                id: Number(form.get("id")),
                name: form.get("name").trim(),
                salary: Number(form.get("salary")),
                role: form.get("role").trim(),
                extraInfo: form.get("extraInfo").trim()
            };

            if (!employee.role) {
                toast("Please enter an employee designation.");
                return;
            }

            try {
                await request(API, {
                    method: "POST",
                    body: JSON.stringify(employee)
                });

                closeModal();
                toast("Employee added successfully.");
                await loadDashboard();

            } catch (error) {
                toast(error.message);
            }
        };
}

/* VIEW ALL EMPLOYEES */

async function viewEmployees() {
    try {
        cache = await request(API);

        openModal(
            "All Employees",
            `
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>NAME</th>
                                <th>DESIGNATION</th>
                                <th>SALARY</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${cache.map(employee => `
                                <tr>
                                    <td>${employee.id}</td>
                                    <td>${safe(employee.name)}</td>
                                    <td>${safe(employee.role)}</td>
                                    <td>${money(employee.salary)}</td>
                                    <td>
                                        <button class="row-action"
                                                data-action="edit"
                                                data-id="${employee.id}">
                                            Edit
                                        </button>

                                        <button class="row-action delete"
                                                data-action="delete"
                                                data-id="${employee.id}">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `
        );

    } catch (error) {
        toast(error.message);
    }
}

/* SEARCH EMPLOYEE */

function searchEmployee() {
    openModal(
        "Search Employee",
        `
            <form id="searchForm">
                <div class="form-field">
                    <label>Employee ID</label>
                    <input
                        id="searchId"
                        type="number"
                        min="1"
                        required
                    >
                </div>

                <div class="form-actions">
                    <button class="primary-button">
                        Search
                    </button>
                </div>
            </form>

            <div id="searchResult"></div>
        `
    );

    document.getElementById("searchForm").onsubmit =
        async event => {

            event.preventDefault();

            const id = Number(
                document.getElementById("searchId").value
            );

            try {
                const employee = await request(`${API}/${id}`);

                document.getElementById("searchResult").innerHTML = `
                    <div class="result-card">
                        <strong>${safe(employee.name)}</strong>
                        <p>ID: ${employee.id}</p>
                        <p>Designation: ${safe(employee.role)}</p>
                        <p>Salary: ${money(employee.salary)}</p>
                        <p>Extra information: ${safe(employee.extraInfo)}</p>

                        <button class="row-action"
                                data-action="edit"
                                data-id="${employee.id}">
                            Edit
                        </button>

                        <button class="row-action delete"
                                data-action="delete"
                                data-id="${employee.id}">
                            Delete
                        </button>
                    </div>
                `;

            } catch (error) {
                document.getElementById("searchResult").innerHTML = `
                    <div class="result-card">
                        ${safe(error.message)}
                    </div>
                `;
            }
        };
}

/* UPDATE EMPLOYEE */

async function editEmployee(id) {
    try {
        const employee = await request(`${API}/${id}`);

        openModal(
            "Update Employee",
            employeeForm(employee, true)
        );

        document.getElementById("employeeForm").onsubmit =
            async event => {

                event.preventDefault();

                const form = new FormData(event.target);

                const updatedEmployee = {
                    id: id,
                    name: form.get("name").trim(),
                    salary: Number(form.get("salary")),
                    role: form.get("role").trim(),
                    extraInfo: form.get("extraInfo").trim()
                };

                if (!updatedEmployee.role) {
                    toast("Please enter an employee designation.");
                    return;
                }

                try {
                    await request(`${API}/${id}`, {
                        method: "PUT",
                        body: JSON.stringify(updatedEmployee)
                    });

                    closeModal();
                    toast("Employee updated successfully.");
                    await loadDashboard();

                } catch (error) {
                    toast(error.message);
                }
            };

    } catch (error) {
        toast(error.message);
    }
}

/* DELETE EMPLOYEE */

async function deleteEmployee(id) {
    const employee = cache.find(
        item => Number(item.id) === id
    );

    const name = employee
        ? employee.name
        : `Employee ${id}`;

    const confirmed = confirm(
        `Are you sure you want to delete ${name}? This will remove the record from MySQL.`
    );

    if (!confirmed) return;

    try {
        await request(`${API}/${id}`, {
            method: "DELETE"
        });

        closeModal();
        toast("Employee deleted successfully.");
        await loadDashboard();

    } catch (error) {
        toast(error.message);
    }
}

/* REPORTS */

function showReportTable(employees, title) {
    openModal(
        title,
        `
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>NAME</th>
                            <th>DESIGNATION</th>
                            <th>SALARY</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${employees.map(employee => `
                            <tr>
                                <td>${employee.id}</td>
                                <td>${safe(employee.name)}</td>
                                <td>${safe(employee.role)}</td>
                                <td>${money(employee.salary)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `
    );
}

/* HANDLE ALL BUTTONS AND SIDEBAR ACTIONS */

async function handleAction(event) {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    event.preventDefault();

    const action = button.dataset.action;
    const id = Number(button.dataset.id);

    document.getElementById("sidebar").classList.remove("open");

    try {
        switch (action) {

            case "dashboard":
                document.getElementById("dashboard")
                    .scrollIntoView({ behavior: "smooth" });
                break;

            case "add-employee":
                addEmployee();
                break;

            case "view-employees":
                await viewEmployees();
                break;

            case "search-employee":
                searchEmployee();
                break;

            case "edit":
                await editEmployee(id);
                break;

            case "delete":
                await deleteEmployee(id);
                break;

            case "sort-employees":
                showReportTable(
                    await request(`${API}/sort-by-salary`),
                    "Employees Sorted by Salary"
                );
                break;

            case "highest-paid": {
                const employee = await request(`${API}/highest-paid`);

                openModal(
                    "Highest Paid Employee",
                    `
                        <div class="result-card">
                            <strong>${safe(employee.name)}</strong>
                            <p>ID: ${employee.id}</p>
                            <p>Designation: ${safe(employee.role)}</p>
                            <p>Salary: ${money(employee.salary)}</p>
                        </div>
                    `
                );
                break;
            }

            case "lowest-paid": {
                const employee = await request(`${API}/lowest-paid`);

                openModal(
                    "Lowest Paid Employee",
                    `
                        <div class="result-card">
                            <strong>${safe(employee.name)}</strong>
                            <p>ID: ${employee.id}</p>
                            <p>Designation: ${safe(employee.role)}</p>
                            <p>Salary: ${money(employee.salary)}</p>
                        </div>
                    `
                );
                break;
            }

            case "employee-count": {
                const count = await request(`${API}/count`);

                openModal(
                    "Employee Count",
                    `
                        <div class="result-card">
                            <h2>${safe(count)}</h2>
                            <p>Total employees in the database.</p>
                        </div>
                    `
                );
                break;
            }

            case "analytics":
                document.getElementById("analytics")
                    .scrollIntoView({ behavior: "smooth" });
                break;

            case "refresh-dashboard":
                await loadDashboard();
                toast("Dashboard refreshed.");
                break;

            case "reports":
                toast("Select a report from the Reports submenu.");
                break;

            case "logout": {
                const csrfToken = getCsrfToken();

                const headers = {};

                if (csrfToken) {
                    headers["X-XSRF-TOKEN"] = csrfToken;
                }

                const response = await fetch("/logout", {
                    method: "POST",
                    headers
                });

                if (response.ok || response.redirected) {
                    window.location.href = "/login?logout";
                } else {
                    toast("Unable to log out. Please try again.");
                }
                break;
            }

            case "close":
                closeModal();
                break;
        }

    } catch (error) {
        toast(error.message);
    }
}
