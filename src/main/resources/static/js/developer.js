
"use strict";

/* =========================================================
   EMPLOYEE MANAGEMENT SYSTEM
   EMPLOYEE DASHBOARD
   Spring Boot + MySQL + JavaScript
   ========================================================= */

const API_URL = "/api/developer/me";
const TEAM_API_URL = "/api/developer/team";

let currentDeveloper = null;
let allEmployees = [];
let developerTeam = [];
let teamAverageSalary = 0;

/* =========================================================
   COMMON HELPER FUNCTIONS
   ========================================================= */

function byId(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = byId(id);

    if (element) {
        element.textContent = value ?? "-";
    }
}

function safeText(value) {
    return String(value ?? "-");
}

function formatCurrency(value) {
    const amount = Number(value) || 0;

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}

function getInitials(name) {
    if (!name) return "E";

    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");
}

function showToast(message, type = "info") {
    const toast = byId("devToast");

    if (!toast) {
        console.log(message);
        return;
    }

    toast.textContent = message;
    toast.className = `dev-toast show ${type}`;

    clearTimeout(showToast.timeout);

    showToast.timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* =========================================================
   API REQUEST FUNCTION
   ========================================================= */

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: "same-origin",
        headers: {
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        let errorMessage = `Request failed (${response.status})`;

        try {
            const errorData = await response.json();

            errorMessage =
                errorData.message ||
                errorData.error ||
                errorMessage;
        } catch {
            // Use default error message.
        }

        throw new Error(errorMessage);
    }

    if (response.status === 204) {
        return null;
    }

    const responseText = await response.text();

    return responseText ? JSON.parse(responseText) : null;
}

/* =========================================================
   LOAD LOGGED-IN EMPLOYEE DATA
   ========================================================= */

async function loadDeveloperDashboard() {
    try {
        const employee = await apiRequest(API_URL);

        if (!employee || !employee.id) {
            throw new Error("Employee record not found.");
        }

        // Accept any valid employee designation.
        if (!employee.role || !String(employee.role).trim()) {
            throw new Error("Employee designation is not available.");
        }

        currentDeveloper = employee;

        // Only the logged-in employee's record is loaded.
        allEmployees = [employee];

        renderDeveloperDashboard();

        // Load team information separately.
        await loadDeveloperTeam();

    } catch (error) {
        console.error("Dashboard loading error:", error);

        showToast(
            error.message || "Unable to load Employee dashboard.",
            "error"
        );

        setText("summaryEmployeeId", "—");
        setText("mySalary", "—");
        setText("summarySkills", "—");
        setText("profileName", "Information unavailable");
        setText("profileId", "—");
        setText("profileRole", "—");
        setText("profileSalary", "—");
        setText("profileSkills", "—");
    }
}

/* =========================================================
   LOAD EMPLOYEE TEAM
   ========================================================= */

async function loadDeveloperTeam() {
    try {
        const data = await apiRequest(TEAM_API_URL);

        if (!data) {
            throw new Error("Team information is unavailable.");
        }

        developerTeam = Array.isArray(data.teamMembers)
            ? data.teamMembers
            : [];

        teamAverageSalary = Number(data.teamAverageSalary) || 0;

        renderDeveloperTeam();
        renderSalaryOverview();

    } catch (error) {
        console.error("Employee team loading error:", error);

        developerTeam = [];
        teamAverageSalary = 0;

        renderDeveloperTeam();

        setText("teamAverage", "Not available");

        updateSalaryBar("teamSalaryBar", 0, 1);

        showToast(
            "Unable to load team information.",
            "error"
        );
    }
}

/* =========================================================
   RENDER EMPLOYEE DASHBOARD
   ========================================================= */

function renderDeveloperDashboard() {
    if (!currentDeveloper) return;

    const employee = currentDeveloper;

    const name = employee.name || "Employee";
    const role = employee.role || "Not specified";
    const salary = Number(employee.salary) || 0;
    const skills = employee.extraInfo || "Not specified";

    // Topbar
    setText("topName", name);
    setText("topAvatar", getInitials(name));

    // Summary cards
    setText("myRole", role);
    setText("mySalary", formatCurrency(salary));
    setText("summaryEmployeeId", employee.id);
    setText("summarySkills", skills);

    // Profile details
    setText("profileName", name);
    setText("profileId", employee.id);
    setText("profileRole", role);
    setText("profileSalary", formatCurrency(salary));
    setText("profileSkills", skills);

    // My Information
    setText("experienceValue", employee.id);
    setText("projectsValue", role);
    setText("statusValue", formatCurrency(salary));

    // Profile initials
    setText("photoInitials", getInitials(name));

    renderSalaryOverview();
    renderDeveloperTeam();
    updateDateTime();
}

/* =========================================================
   SALARY OVERVIEW
   ========================================================= */

function renderSalaryOverview() {
    if (!currentDeveloper) return;

    const mySalary = Number(currentDeveloper.salary) || 0;

    setText("salaryBarValue", formatCurrency(mySalary));

    if (developerTeam.length > 0) {
        setText("teamAverage", formatCurrency(teamAverageSalary));
    } else {
        setText("teamAverage", "Not available");
    }

    // Company-wide average is not provided to employees.
    setText("companyAverage", "Not available");

    const maximum = Math.max(
        mySalary,
        teamAverageSalary,
        1
    );

    updateSalaryBar("mySalaryBar", mySalary, maximum);

    updateSalaryBar(
        "teamSalaryBar",
        developerTeam.length > 0 ? teamAverageSalary : 0,
        maximum
    );

    updateSalaryBar("companySalaryBar", 0, maximum);
}

function updateSalaryBar(id, value, maximum) {
    const bar = byId(id);

    if (!bar) return;

    const percentage = maximum > 0
        ? Math.min((value / maximum) * 100, 100)
        : 0;

    bar.style.width = `${percentage}%`;
}

/* =========================================================
   EMPLOYEE TEAM TABLE
   ========================================================= */

function renderDeveloperTeam() {
    const tableBody = byId("developerTeamBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    // Show only Name and Designation.
    const table = tableBody.closest("table");
    const headerRow = table?.querySelector("thead tr");

    if (headerRow) {
        headerRow.innerHTML = `
            <th>Name</th>
            <th>Designation</th>
        `;
    }

    if (developerTeam.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 2;
        cell.textContent = "No team members available.";
        cell.style.textAlign = "center";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    developerTeam.forEach(member => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        const roleCell = document.createElement("td");

        nameCell.textContent = safeText(member.name);
        roleCell.textContent = safeText(member.role);

        row.appendChild(nameCell);
        row.appendChild(roleCell);

        tableBody.appendChild(row);
    });
}

/* =========================================================
   DATE AND TIME
   ========================================================= */

function updateDateTime() {
    const now = new Date();

    const dateElement = byId("devDate");
    const timeElement = byId("devTime");

    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
    }
}

/* =========================================================
   SIDEBAR MOBILE MENU
   ========================================================= */

function setupSidebar() {
    const menuToggle = byId("devMenuToggle");
    const sidebar = byId("devSidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("active");
            menuToggle.classList.toggle("active");
        });
    }

    if (sidebar) {
        sidebar.querySelectorAll("a, button").forEach(item => {
            item.addEventListener("click", () => {
                if (window.innerWidth <= 768) {
                    sidebar.classList.remove("active");

                    if (menuToggle) {
                        menuToggle.classList.remove("active");
                    }
                }
            });
        });
    }
}

/* =========================================================
   SECTION FINDER
   ========================================================= */

function findSectionByHeading(searchTerms) {
    const terms = searchTerms.map(term =>
        term.toLowerCase()
    );

    const knownIds = [
        "dashboard",
        "overview",
        "myProfile",
        "profile",
        "profileSection",
        "mySalarySection",
        "salarySection",
        "salary",
        "myInformation",
        "informationSection",
        "myTeam",
        "developerTeam",
        "teamSection",
        "companyInfo",
        "companySection"
    ];

    for (const id of knownIds) {
        const element = byId(id);

        if (!element) continue;

        const elementText = (
            element.id + " " + element.textContent
        ).toLowerCase();

        if (terms.some(term => elementText.includes(term))) {
            return element;
        }
    }

    const headings = document.querySelectorAll(
        "h1, h2, h3, h4, h5, h6"
    );

    for (const heading of headings) {
        const headingText = heading.textContent
            .trim()
            .toLowerCase();

        if (terms.some(term => headingText.includes(term))) {
            return (
                heading.closest("section") ||
                heading.closest(".dev-card") ||
                heading.closest(".dev-section") ||
                heading.closest(".dashboard-section") ||
                heading.parentElement?.parentElement ||
                heading
            );
        }
    }

    return null;
}

/* =========================================================
   SCROLL TO SECTION
   ========================================================= */

function scrollToSection(element) {
    if (!element) {
        showToast("Section could not be found.", "error");
        return;
    }

    const top =
        element.getBoundingClientRect().top +
        window.scrollY -
        85;

    window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth"
    });
}

/* =========================================================
   SIDEBAR NAVIGATION
   ========================================================= */

function setupSidebarNavigation() {
    const sidebar = byId("devSidebar");

    if (!sidebar) {
        console.error("Sidebar element devSidebar was not found.");
        return;
    }

    const navigationMap = [
        {
            keywords: ["dashboard"],
            targets: ["dashboard"]
        },
        {
            keywords: ["my profile"],
            targets: ["my profile", "profile"]
        },
        {
            keywords: ["my salary"],
            targets: ["my salary", "salary"]
        },
        {
            keywords: ["my information"],
            targets: ["my information", "information"]
        },
        {
            keywords: ["my team", "developers"],
            targets: ["my team", "developers", "team"]
        },
        {
            keywords: ["company info"],
            targets: ["company info", "company"]
        }
    ];

    sidebar.querySelectorAll("a, button").forEach(item => {
        const label = (
            item.textContent ||
            item.getAttribute("aria-label") ||
            item.getAttribute("title") ||
            ""
        ).trim().toLowerCase();

        const mapping = navigationMap.find(entry =>
            entry.keywords.some(keyword =>
                label.includes(keyword)
            )
        );

        if (!mapping) return;

        if (item.dataset.navigationReady === "true") return;

        item.dataset.navigationReady = "true";

        item.addEventListener("click", event => {
            const href = item.getAttribute("href");

            if (mapping.targets.includes("dashboard")) {
                event.preventDefault();

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

                return;
            }

            let target = null;

            if (href && href.startsWith("#") && href.length > 1) {
                const targetId = decodeURIComponent(
                    href.substring(1)
                );

                target = byId(targetId);
            }

            if (!target) {
                target = findSectionByHeading(mapping.targets);
            }

            if (target) {
                event.preventDefault();
                scrollToSection(target);
            } else {
                console.warn("Navigation target not found:", label);

                showToast(
                    "Could not find section: " + label,
                    "error"
                );
            }
        });
    });
}

/* =========================================================
   VIEW MY PROFILE BUTTON
   ========================================================= */

function setupViewProfileButton() {
    const button = byId("viewProfileBtn");

    if (!button || button.dataset.profileReady === "true") {
        return;
    }

    button.dataset.profileReady = "true";

    button.addEventListener("click", event => {
        event.preventDefault();

        let profile = byId("myProfile");

        if (!profile) {
            profile = findSectionByHeading([
                "my profile",
                "profile details"
            ]);
        }

        if (profile) {
            scrollToSection(profile);
        } else {
            showToast("Profile section could not be found.", "error");
            console.error("Profile target not found.");
        }
    });
}

/* =========================================================
   HTML ESCAPE FUNCTION
   ========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

/* =========================================================
   DOWNLOAD SALARY STATEMENT
   ========================================================= */

function setupPayslipButton() {
    const button = byId("downloadPayslipBtn");

    if (!button) return;

    button.addEventListener("click", () => {
        if (!currentDeveloper) {
            showToast("Employee information unavailable.", "error");
            return;
        }

        const employee = currentDeveloper;

        const date = new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

        const salary = Number(employee.salary) || 0;

        const payslipHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Employee Salary Statement</title>

<style>
body {
    font-family: Arial, sans-serif;
    margin: 40px;
    color: #222;
}

.container {
    max-width: 700px;
    margin: auto;
    border: 1px solid #ddd;
    padding: 30px;
}

h1 {
    text-align: center;
    color: #12305a;
}

h2 {
    text-align: center;
    margin-bottom: 30px;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 25px;
}

th, td {
    padding: 13px;
    border: 1px solid #ddd;
    text-align: left;
}

th {
    background: #f0f4fa;
}

.total {
    font-weight: bold;
    background: #eef5ff;
}

.note {
    margin-top: 25px;
    color: #666;
    font-size: 12px;
}
</style>
</head>

<body>
<div class="container">

<h1>EMPLOYEE MANAGEMENT SYSTEM</h1>
<h2>Salary Statement</h2>

<p><strong>Employee Name:</strong>
${escapeHTML(employee.name)}</p>

<p><strong>Employee ID:</strong>
${escapeHTML(employee.id)}</p>

<p><strong>Designation:</strong>
${escapeHTML(employee.role)}</p>

<p><strong>Date Generated:</strong>
${escapeHTML(date)}</p>

<table>
<tr>
<th>Description</th>
<th>Amount</th>
</tr>

<tr>
<td>Recorded Salary</td>
<td>${escapeHTML(formatCurrency(salary))}</td>
</tr>

<tr class="total">
<td>Total Recorded Salary</td>
<td>${escapeHTML(formatCurrency(salary))}</td>
</tr>
</table>

<p class="note">
This is a basic salary statement generated from the
Employee Management System. It is not an official
payroll, tax, or statutory payslip.
</p>

</div>
</body>
</html>`;

        const blob = new Blob([payslipHTML], {
            type: "text/html;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `Salary-Statement-${employee.id}.html`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        showToast("Salary statement downloaded.", "success");
    });
}

/* =========================================================
   PROFILE PHOTO PREVIEW
   ========================================================= */

function setupProfilePhoto() {
    const photoInput = byId("photoInput");
    const photo = byId("devPhoto");
    const initials = byId("photoInitials");

    if (!photoInput || !photo) return;

    if (photoInput.dataset.photoReady === "true") return;

    photoInput.dataset.photoReady = "true";

    photoInput.addEventListener("change", () => {
        const file = photoInput.files?.[0];

        if (!file) return;

        // Validate image file.
        if (!file.type.startsWith("image/")) {
            showToast("Please select a valid image file.", "error");
            photoInput.value = "";
            return;
        }

        // Maximum file size: 5 MB.
        if (file.size > 5 * 1024 * 1024) {
            showToast("Image must be smaller than 5 MB.", "error");
            photoInput.value = "";
            return;
        }

        // Release the previous preview URL, if one exists.
        if (photo.dataset.imageUrl) {
            URL.revokeObjectURL(photo.dataset.imageUrl);
        }

        // Create a temporary URL for the selected image.
        const imageURL = URL.createObjectURL(file);

        photo.dataset.imageUrl = imageURL;

        // Display image inside the existing circular profile area.
        photo.style.backgroundImage = `url("${imageURL}")`;
        photo.style.backgroundSize = "cover";
        photo.style.backgroundPosition = "center";
        photo.style.backgroundRepeat = "no-repeat";
        photo.style.overflow = "hidden";

        // Hide initials when the photo is displayed.
        if (initials) {
            initials.style.display = "none";
        }

        showToast("Profile photo updated successfully.", "success");
    });
}

/* =========================================================
   INITIALIZE QUICK ACTIONS
   ========================================================= */

function setupQuickActions() {
    setupViewProfileButton();
    setupPayslipButton();
}

/* =========================================================
   INITIALIZE EMPLOYEE DASHBOARD
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    setupSidebar();
    setupSidebarNavigation();

    setupQuickActions();
    setupProfilePhoto();

    updateDateTime();

    setInterval(updateDateTime, 1000);

    loadDeveloperDashboard();

});
