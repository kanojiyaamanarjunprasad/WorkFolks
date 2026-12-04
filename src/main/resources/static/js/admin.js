document.addEventListener("DOMContentLoaded", () => {

    // ==================================================
    // GLOBAL VARIABLES
    // ==================================================

    const sections = document.querySelectorAll(".page-section");
    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const breadcrumb = document.getElementById("breadcrumb");

    let users = [];
    let availableEmployees = [];
    let employees = [];
    let managers = [];
    let editingEmployeeId = null;

    // ==================================================
    // CSRF TOKEN
    // ==================================================

    function getCsrfToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("XSRF-TOKEN="));

        return cookie
            ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
            : null;
    }

    // ==================================================
    // COMMON API HELPERS
    // ==================================================

    async function apiRequest(url, options = {}) {

        const headers = {
            ...(options.headers || {})
        };

        if (
            options.method &&
            ["POST", "PUT", "DELETE", "PATCH"].includes(
                options.method.toUpperCase()
            )
        ) {
            const csrfToken = getCsrfToken();

            if (!csrfToken) {
                throw new Error(
                    "Security token missing. Refresh the page and try again."
                );
            }

            headers["X-XSRF-TOKEN"] = csrfToken;
        }

        const response = await fetch(url, {
            ...options,
            headers
        });

        const text = await response.text();

        let result = {};

        if (text) {
            try {
                result = JSON.parse(text);
            } catch {
                result = { message: text };
            }
        }

        if (!response.ok) {

            if (response.status === 401) {
                throw new Error("Please log in again.");
            }

            if (response.status === 403) {
                throw new Error(
                    result.message ||
                    "You are not authorized to perform this action."
                );
            }

            throw new Error(
                result.message ||
                result.detail ||
                `Request failed (HTTP ${response.status}).`
            );
        }

        return result;
    }

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-IN");
    }

    function showMessage(element, message, success = false) {
        if (!element) return;

        element.style.color = success ? "#15965b" : "#d44c55";
        element.textContent = message;
    }

    // ==================================================
    // CUSTOM MODAL STYLES
    // ==================================================

    const modalStyles = document.createElement("style");

    modalStyles.textContent = `
        .ems-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(10, 20, 40, 0.60);
            display: none;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 99999;
        }

        .ems-modal-overlay.active {
            display: flex;
        }

        .ems-modal {
            width: 100%;
            max-width: 480px;
            max-height: 90vh;
            overflow-y: auto;
            background: #ffffff;
            border-radius: 16px;
            padding: 28px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.22);
            animation: emsModalShow 0.2s ease;
        }

        @keyframes emsModalShow {
            from {
                opacity: 0;
                transform: translateY(12px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .ems-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 22px;
        }

        .ems-modal-header h3 {
            margin: 0;
            color: #172b4d;
            font-size: 21px;
        }

        .ems-modal-close {
            border: none;
            background: #f1f3f8;
            color: #53627a;
            width: 34px;
            height: 34px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 18px;
        }

        .ems-modal-form label {
            display: block;
            margin-bottom: 16px;
            color: #34445d;
            font-size: 14px;
            font-weight: 600;
        }

        .ems-modal-form input,
        .ems-modal-form select {
            display: block;
            width: 100%;
            box-sizing: border-box;
            margin-top: 7px;
            padding: 12px 13px;
            border: 1px solid #dce2ec;
            border-radius: 8px;
            outline: none;
            font-size: 14px;
            color: #24344d;
            background: #fff;
        }

        .ems-modal-form input:focus,
        .ems-modal-form select:focus {
            border-color: #536dfe;
            box-shadow: 0 0 0 3px rgba(83, 109, 254, 0.12);
        }

        .ems-modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 24px;
        }

        .ems-modal-actions button {
            border: none;
            border-radius: 8px;
            padding: 11px 18px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
        }

        .ems-modal-cancel {
            background: #eef1f6;
            color: #46546b;
        }

        .ems-modal-save {
            background: #536dfe;
            color: white;
        }

        .ems-modal-save:hover {
            background: #4058e8;
        }

        .ems-modal-save:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .ems-modal-message {
            margin-top: 12px;
            font-size: 13px;
            min-height: 18px;
        }

        .ems-modal-info {
            color: #718096;
            font-size: 13px;
            margin-top: -8px;
            margin-bottom: 15px;
        }
    `;

    document.head.appendChild(modalStyles);

    // ==================================================
    // CREATE CUSTOM MODAL
    // ==================================================

    const modalOverlay = document.createElement("div");

    modalOverlay.className = "ems-modal-overlay";

    modalOverlay.innerHTML = `
        <div class="ems-modal">
            <div class="ems-modal-header">
                <h3 id="emsModalTitle">Edit Account</h3>

                <button
                    type="button"
                    class="ems-modal-close"
                    id="emsModalClose">
                    &times;
                </button>
            </div>

            <form class="ems-modal-form" id="emsModalForm">
                <div id="emsModalBody"></div>

                <p
                    class="ems-modal-message"
                    id="emsModalMessage">
                </p>

                <div class="ems-modal-actions">
                    <button
                        type="button"
                        class="ems-modal-cancel"
                        id="emsModalCancel">
                        Cancel
                    </button>

                    <button
                        type="submit"
                        class="ems-modal-save"
                        id="emsModalSave">
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modalOverlay);

    const modalTitle = document.getElementById("emsModalTitle");
    const modalBody = document.getElementById("emsModalBody");
    const modalForm = document.getElementById("emsModalForm");
    const modalMessage = document.getElementById("emsModalMessage");
    const modalSave = document.getElementById("emsModalSave");

    let modalSubmitHandler = null;

    function openModal(title, body, saveText, submitHandler) {

        modalTitle.textContent = title;
        modalBody.innerHTML = body;
        modalSave.textContent = saveText;
        modalMessage.textContent = "";
        modalMessage.style.color = "";
        modalSave.disabled = false;

        modalSubmitHandler = submitHandler;

        modalOverlay.classList.add("active");
    }

    function closeModal() {

        modalOverlay.classList.remove("active");
        modalForm.reset();

        modalSubmitHandler = null;
        modalMessage.textContent = "";
    }

    document.getElementById("emsModalClose")
        .addEventListener("click", closeModal);

    document.getElementById("emsModalCancel")
        .addEventListener("click", closeModal);

    modalOverlay.addEventListener("click", event => {
        if (event.target === modalOverlay) {
            closeModal();
        }
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            modalOverlay.classList.contains("active")
        ) {
            closeModal();
        }
    });

    modalForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (!modalSubmitHandler) return;

        modalSave.disabled = true;
        modalMessage.style.color = "#64748b";
        modalMessage.textContent = "Please wait...";

        try {

            await modalSubmitHandler(new FormData(modalForm));

        } catch (error) {

            console.error("Modal operation error:", error);

            modalMessage.style.color = "#d44c55";
            modalMessage.textContent = error.message;

        } finally {

            modalSave.disabled = false;
        }
    });

    // ==================================================
    // NAVIGATION
    // ==================================================

    function showSection(sectionName) {

        sections.forEach(section => {
            section.classList.toggle(
                "active",
                section.id === sectionName
            );
        });

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionName
            );
        });

        const activeLink = document.querySelector(
            `.nav-link[data-section="${sectionName}"]`
        );

        if (breadcrumb) {
            breadcrumb.textContent = activeLink
                ? activeLink.textContent.trim()
                : "Overview";
        }

        if (sectionName === "employees") {
            loadEmployees();
            loadManagers();
        }

        // Load login activity whenever the Admin opens this section.
        if (sectionName === "activity") {
            loadLoginActivity();
        }
    }

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            showSection(link.dataset.section);
        });
    });

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", () => {
            showSection(button.dataset.go);
        });
    });

    // ==================================================
    // DATE AND YEAR
    // ==================================================

    const todayDate = document.getElementById("todayDate");
    const year = document.getElementById("year");

    if (todayDate) {
        todayDate.textContent =
            new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    }

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // ==================================================
    // CONNECTION STATUS
    // ==================================================

    function setConnectionStatus(connected, message) {

        const status = document.getElementById("connectionStatus");

        if (!status) return;

        status.textContent = message;
        status.style.color = connected ? "#15965b" : "#d44c55";
    }

    // ==================================================
    // LOAD ACCOUNT STATISTICS
    // ==================================================

    async function loadStatistics() {

        try {

            const data = await apiRequest("/api/admin/statistics");

            document.getElementById("totalUsers").textContent =
                data.totalUsers ?? 0;

            document.getElementById("activeUsers").textContent =
                data.activeUsers ?? 0;

            document.getElementById("managerUsers").textContent =
                data.managerUsers ?? 0;

            // Include new Employee accounts and legacy Developer accounts.
            document.getElementById("developerUsers").textContent =
                (data.employeeUsers ?? 0) + (data.developerUsers ?? 0);

            setConnectionStatus(true, "API Connected");

        } catch (error) {

            console.error("Statistics error:", error);

            setConnectionStatus(false, "API Connection Failed");
        }
    }

    // ==================================================
    // LOAD USER ACCOUNTS
    // ==================================================

    async function loadUsers() {

        const table = document.getElementById("usersTable");

        if (!table) return;

        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty">Loading users...</td>
            </tr>
        `;

        try {

            users = await apiRequest("/api/admin/users");

            renderUsers();
            renderRecentUsers();

        } catch (error) {

            console.error("Users error:", error);

            table.innerHTML = `
                <tr>
                    <td colspan="7" class="empty">
                        ${escapeHtml(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    // ==================================================
    // RENDER USER TABLE
    // ==================================================

    function renderUsers() {

        const table = document.getElementById("usersTable");

        if (!table) return;

        const search =
            document.getElementById("userSearch").value.toLowerCase();

        const role =
            document.getElementById("roleFilter").value;

        const filteredUsers = users.filter(user => {

            const matchesSearch =
                String(user.fullName ?? "").toLowerCase().includes(search) ||
                String(user.username ?? "").toLowerCase().includes(search) ||
                String(user.employeeName ?? "").toLowerCase().includes(search) ||
                String(user.employeeRole ?? "").toLowerCase().includes(search);

            const matchesRole =
                !role || user.role === role;

            return matchesSearch && matchesRole;
        });

        if (filteredUsers.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="7" class="empty">
                        No user records available.
                    </td>
                </tr>
            `;

            return;
        }

        table.innerHTML = filteredUsers.map(user => {

            const isAdmin =
                String(user.role).toUpperCase() === "ADMIN";

            const accountRole =
                String(user.role).toUpperCase();

            let displayedRole = accountRole;

            if (accountRole === "EMPLOYEE") {
                displayedRole =
                    `Employee - ${user.employeeRole || "Unspecified"}`;
            } else if (accountRole === "DEVELOPER") {
                displayedRole =
                    `Developer - ${user.employeeRole || "Legacy account"}`;
            }

            return `
                <tr>
                    <td>${escapeHtml(user.fullName)}</td>
                    <td>${escapeHtml(user.username)}</td>
                    <td>${escapeHtml(displayedRole)}</td>
                    <td>${user.active ? "Active" : "Inactive"}</td>
                    <td>${escapeHtml(formatDate(user.createdAt))}</td>
                    <td>${escapeHtml(user.employeeName || "—")}</td>

                    <td>
                        ${
                            isAdmin
                                ? "Protected account"
                                : `
                                    <button
                                        type="button"
                                        class="outline-button"
                                        data-edit-user="${escapeHtml(user.id)}"
                                        title="Edit account">
                                        <i class="fa-solid fa-pen"></i>
                                    </button>

                                    <button
                                        type="button"
                                        class="outline-button"
                                        data-change-password="${escapeHtml(user.id)}"
                                        title="Change password">
                                        <i class="fa-solid fa-key"></i>
                                    </button>

                                    <button
                                        type="button"
                                        class="outline-button"
                                        data-delete-user="${escapeHtml(user.id)}"
                                        title="Delete account">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                `
                        }
                    </td>
                </tr>
            `;
        }).join("");
    }

    // ==================================================
    // LOAD AVAILABLE EMPLOYEES
    // ==================================================

    async function loadAvailableEmployees() {

        availableEmployees = await apiRequest(
            "/api/admin/available-employees"
        );

        renderAvailableEmployees();
    }

    // ==================================================
    // RENDER AVAILABLE EMPLOYEES
    // ==================================================

    function renderAvailableEmployees() {

        if (!employeeSelect) return;

        employeeSelect.innerHTML = `
            <option value="">Select an existing employee</option>
        `;

        if (availableEmployees.length === 0) {

            employeeSelect.innerHTML = `
                <option value="">
                    No unlinked employee records available
                </option>
            `;

            return;
        }

        availableEmployees.forEach(employee => {

            const option = document.createElement("option");

            option.value = employee.id;

            option.textContent =
                `${employee.name} - ${employee.role} (ID: ${employee.id})`;

            employeeSelect.appendChild(option);
        });
    }

    // ==================================================
    // EDIT LOGIN ACCOUNT
    // ==================================================

    async function editUser(id) {

        const user = users.find(
            item => Number(item.id) === Number(id)
        );

        if (!user) {
            alert("User account not found.");
            return;
        }

        let employeeOptions = "";

        const currentRole = String(user.role).toUpperCase();

        const isEmployeeAccount =
            currentRole === "EMPLOYEE" ||
            currentRole === "DEVELOPER";

        if (isEmployeeAccount) {

            try {

                availableEmployees = await apiRequest(
                    "/api/admin/available-employees"
                );

                let choices = [...availableEmployees];

                // Legacy Developer accounts can only be linked
                // to employees whose designation is Developer.
                if (currentRole === "DEVELOPER") {
                    choices = choices.filter(employee =>
                        String(employee.role || "").toLowerCase() === "developer"
                    );
                }

                // Add the currently linked employee because
                // linked employees are excluded from available employees.
                if (
                    user.employeeId &&
                    !choices.some(item =>
                        Number(item.id) === Number(user.employeeId)
                    )
                ) {
                    choices.push({
                        id: user.employeeId,
                        name: user.employeeName || "Currently linked employee",
                        role: user.employeeRole || ""
                    });
                }

                employeeOptions = choices.map(employee => `
                    <option
                        value="${escapeHtml(employee.id)}"
                        ${Number(employee.id) === Number(user.employeeId) ? "selected" : ""}>
                        ${escapeHtml(employee.name)}
                        - ${escapeHtml(employee.role || "Designation not available")}
                        (ID: ${escapeHtml(employee.id)})
                    </option>
                `).join("");

            } catch (error) {

                alert(error.message);
                return;
            }
        }

        const body = `
            <label>
                Full Name
                <input
                    type="text"
                    name="fullName"
                    value="${escapeHtml(user.fullName)}"
                    maxlength="100"
                    required>
            </label>

            <label>
                Login ID
                <input
                    type="text"
                    name="username"
                    value="${escapeHtml(user.username)}"
                    minlength="4"
                    maxlength="50"
                    required>
            </label>

            <label>
                Account Type
                <select name="role" id="editAccountRole" required>
                    <option value="MANAGER"
                        ${currentRole === "MANAGER" ? "selected" : ""}>
                        Manager
                    </option>

                    <option value="EMPLOYEE"
                        ${currentRole === "EMPLOYEE" ? "selected" : ""}>
                        Employee
                    </option>

                    <option value="DEVELOPER"
                        ${currentRole === "DEVELOPER" ? "selected" : ""}>
                        Legacy Developer
                    </option>
                </select>
            </label>

            <div id="editEmployeeContainer"
                style="display:${isEmployeeAccount ? "block" : "none"}">

                <label>
                    Linked Employee
                    <select name="employeeId" id="editEmployeeId"
                        ${isEmployeeAccount ? "required" : ""}>
                        <option value="">Select an employee</option>
                        ${employeeOptions}
                    </select>
                </label>

                <p class="ems-modal-info">
                    Select an existing employee record. The employee's
                    designation determines the dashboard title.
                </p>
            </div>
        `;

        openModal(
            "Edit Login Account",
            body,
            "Save Changes",
            async formData => {

                const fullName = formData.get("fullName").trim();
                const username = formData.get("username").trim();
                const role = formData.get("role");
                const employeeIdValue = formData.get("employeeId");

                if (!fullName || !username) {
                    throw new Error("Please complete all required fields.");
                }

                if (
                    (role === "EMPLOYEE" || role === "DEVELOPER") &&
                    !employeeIdValue
                ) {
                    throw new Error("Please select a linked employee.");
                }

                const result = await apiRequest(
                    `/api/admin/users/${id}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            fullName,
                            username,
                            role,
                            employeeId:
                                role === "EMPLOYEE" || role === "DEVELOPER"
                                    ? Number(employeeIdValue)
                                    : null
                        })
                    }
                );

                closeModal();

                alert(result.message || "Account updated successfully.");

                await Promise.all([
                    loadUsers(),
                    loadStatistics(),
                    loadAvailableEmployees()
                ]);
            }
        );

        const roleField = document.getElementById("editAccountRole");
        const employeeContainer =
            document.getElementById("editEmployeeContainer");

        roleField.addEventListener("change", async () => {

            const selectedRole = roleField.value;

            const needsEmployee =
                selectedRole === "EMPLOYEE" ||
                selectedRole === "DEVELOPER";

            if (!needsEmployee) {

                employeeContainer.style.display = "none";

                const employeeSelect =
                    document.getElementById("editEmployeeId");

                employeeSelect.required = false;
                employeeSelect.value = "";

                return;
            }

            employeeContainer.style.display = "block";

            try {

                availableEmployees = await apiRequest(
                    "/api/admin/available-employees"
                );

                let choices = [...availableEmployees];

                if (selectedRole === "DEVELOPER") {
                    choices = choices.filter(employee =>
                        String(employee.role || "").toLowerCase() === "developer"
                    );
                }

                // Keep the currently linked employee available.
                if (
                    user.employeeId &&
                    !choices.some(item =>
                        Number(item.id) === Number(user.employeeId)
                    )
                ) {
                    choices.push({
                        id: user.employeeId,
                        name: user.employeeName || "Currently linked employee",
                        role: user.employeeRole || ""
                    });
                }

                const employeeSelect =
                    document.getElementById("editEmployeeId");

                const previousValue = employeeSelect.value;

                employeeSelect.innerHTML = `
                    <option value="">Select an employee</option>
                `;

                choices.forEach(employee => {

                    const option = document.createElement("option");

                    option.value = employee.id;

                    option.textContent =
                        `${employee.name} - ${employee.role || "Unspecified"} (ID: ${employee.id})`;

                    employeeSelect.appendChild(option);
                });

                employeeSelect.required = true;

                employeeSelect.value =
                    previousValue || user.employeeId || "";

            } catch (error) {

                modalMessage.style.color = "#d44c55";
                modalMessage.textContent = error.message;
            }
        });
    }

    // ==================================================
    // CHANGE PASSWORD
    // ==================================================

    async function changeUserPassword(id) {

        const user = users.find(
            item => Number(item.id) === Number(id)
        );

        if (!user) {
            alert("User account not found.");
            return;
        }

        const body = `
            <p class="ems-modal-info">
                Change the login password for
                <strong>${escapeHtml(user.fullName)}</strong>
                (${escapeHtml(user.username)}).
            </p>

            <label>
                New Password
                <input
                    type="password"
                    name="newPassword"
                    minlength="10"
                    autocomplete="new-password"
                    placeholder="Enter new password"
                    required>
            </label>

            <label>
                Confirm New Password
                <input
                    type="password"
                    name="confirmPassword"
                    minlength="10"
                    autocomplete="new-password"
                    placeholder="Re-enter new password"
                    required>
            </label>

            <p class="ems-modal-info">
                Password must contain at least 10 characters.
            </p>
        `;

        openModal(
            "Change Login Password",
            body,
            "Update Password",
            async formData => {

                const newPassword = formData.get("newPassword");
                const confirmPassword = formData.get("confirmPassword");

                if (newPassword.length < 10) {
                    throw new Error(
                        "Password must contain at least 10 characters."
                    );
                }

                if (newPassword !== confirmPassword) {
                    throw new Error("Passwords do not match.");
                }

                const result = await apiRequest(
                    `/api/admin/users/${id}/password`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            password: newPassword
                        })
                    }
                );

                closeModal();

                alert(result.message || "Password changed successfully.");
            }
        );
    }

    // ==================================================
    // DELETE LOGIN ACCOUNT
    // ==================================================

    async function deleteUser(id) {

        const user = users.find(
            item => Number(item.id) === Number(id)
        );

        if (!user) {
            alert("User account not found.");
            return;
        }

        const confirmed = confirm(
            `Delete the login account of ${user.fullName} (${user.username})?\n\n` +
            "The employee record will NOT be deleted."
        );

        if (!confirmed) return;

        try {

            const result = await apiRequest(
                `/api/admin/users/${id}`,
                {
                    method: "DELETE"
                }
            );

            alert(result.message || "Login account deleted successfully.");

            await Promise.all([
                loadUsers(),
                loadStatistics(),
                loadAvailableEmployees()
            ]);

        } catch (error) {

            console.error("Delete account error:", error);

            alert(error.message);
        }
    }

    // ==================================================
    // ACCOUNT TABLE ACTIONS
    // ==================================================

    document.getElementById("usersTable")
        .addEventListener("click", event => {

            const editButton = event.target.closest("[data-edit-user]");
            const passwordButton = event.target.closest("[data-change-password]");
            const deleteButton = event.target.closest("[data-delete-user]");

            if (editButton) {
                editUser(editButton.dataset.editUser);
            } else if (passwordButton) {
                changeUserPassword(passwordButton.dataset.changePassword);
            } else if (deleteButton) {
                deleteUser(deleteButton.dataset.deleteUser);
            }
        });

    // ==================================================
    // RECENT USERS
    // ==================================================

    function renderRecentUsers() {

        const table = document.getElementById("recentUsers");

        if (!table) return;

        const recent = [...users]
            .sort((a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            )
            .slice(0, 5);

        if (recent.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="5" class="empty">
                        No registered users found.
                    </td>
                </tr>
            `;

            return;
        }

        table.innerHTML = recent.map(user => {

            let displayedRole = user.role;

            if (String(user.role).toUpperCase() === "EMPLOYEE") {
                displayedRole =
                    `Employee - ${user.employeeRole || "Unspecified"}`;
            } else if (String(user.role).toUpperCase() === "DEVELOPER") {
                displayedRole =
                    `Developer - ${user.employeeRole || "Legacy account"}`;
            }

            return `
                <tr>
                    <td>${escapeHtml(user.fullName)}</td>
                    <td>${escapeHtml(user.username)}</td>
                    <td>${escapeHtml(displayedRole)}</td>
                    <td>${user.active ? "Active" : "Inactive"}</td>
                    <td>${escapeHtml(formatDate(user.createdAt))}</td>
                </tr>
            `;
        }).join("");
    }

    // ==================================================
    // USER SEARCH AND FILTER
    // ==================================================

    document.getElementById("userSearch")
        .addEventListener("input", renderUsers);

    document.getElementById("roleFilter")
        .addEventListener("change", renderUsers);

    // ==================================================
    // REFRESH USERS
    // ==================================================

    document.getElementById("refreshUsers")
        .addEventListener("click", async () => {

            await Promise.all([
                loadStatistics(),
                loadUsers(),
                loadAvailableEmployees()
            ]);
        });

    // ==================================================
    // CREATE LOGIN ACCOUNT
    // ==================================================

    const roleSelect = document.getElementById("newRole");
    const createUserForm = document.getElementById("createUserForm");

    // Ensure the account creation dropdown uses the new account types.
    roleSelect.innerHTML = `
        <option value="">Select Account Type</option>
        <option value="MANAGER">Manager</option>
        <option value="EMPLOYEE">Employee</option>
    `;

    const employeeLabel = document.createElement("label");

    employeeLabel.id = "employeeSelectionLabel";
    employeeLabel.textContent = "Select Existing Employee";

    const employeeSelect = document.createElement("select");

    employeeSelect.id = "linkedEmployeeId";
    employeeSelect.required = false;

    employeeLabel.appendChild(employeeSelect);

    const passwordLabel =
        document.getElementById("password").closest("label");

    createUserForm.insertBefore(employeeLabel, passwordLabel);

    employeeLabel.style.display = "none";

    roleSelect.addEventListener("change", () => {

        const isEmployee = roleSelect.value === "EMPLOYEE";

        employeeLabel.style.display =
            isEmployee ? "block" : "none";

        employeeSelect.required = isEmployee;

        if (isEmployee) {

            loadAvailableEmployees().catch(error => {
                console.error(error);
                alert(error.message);
            });

        } else {

            employeeSelect.value = "";
        }
    });

    createUserForm.addEventListener("submit", async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const message = document.getElementById("formMessage");

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const fullName =
            document.getElementById("fullName").value.trim();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value;

        const role = roleSelect.value;

        const employeeId =
            role === "EMPLOYEE" ? employeeSelect.value : null;

        if (!fullName || !username || !password || !role) {

            showMessage(
                message,
                "Please fill in all required fields."
            );

            return;
        }

        if (password.length < 10) {

            showMessage(
                message,
                "Password must contain at least 10 characters."
            );

            return;
        }

        if (!["MANAGER", "EMPLOYEE"].includes(role)) {

            showMessage(
                message,
                "Only Manager and Employee accounts can be created."
            );

            return;
        }

        if (role === "EMPLOYEE" && !employeeId) {

            showMessage(
                message,
                "Please select an existing employee."
            );

            return;
        }

        const requestBody = {
            fullName,
            username,
            password,
            role,
            employeeId: employeeId ? Number(employeeId) : null
        };

        try {

            submitButton.disabled = true;

            showMessage(message, "Creating account...", false);

            const result = await apiRequest("/api/admin/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            showMessage(
                message,
                result.message || "Account created successfully.",
                true
            );

            form.reset();

            employeeLabel.style.display = "none";
            employeeSelect.required = false;

            await Promise.all([
                loadStatistics(),
                loadUsers(),
                loadAvailableEmployees()
            ]);

        } catch (error) {

            console.error("Account creation error:", error);

            showMessage(message, error.message);

        } finally {

            submitButton.disabled = false;
        }
    });

    // ==================================================
    // LOAD MANAGERS
    // ==================================================

    const employeeManager =
        document.getElementById("employeeManager");

    async function loadManagers() {

        if (!employeeManager) return;

        employeeManager.innerHTML = `
            <option value="">Loading Managers...</option>
        `;

        try {

            managers = await apiRequest("/api/admin/managers");

            renderManagers();

        } catch (error) {

            console.error("Manager loading error:", error);

            employeeManager.innerHTML = `
                <option value="">Unable to load Managers</option>
            `;
        }
    }

    function renderManagers(selectedManagerId = "") {

        if (!employeeManager) return;

        employeeManager.innerHTML = `
            <option value="">Select a Manager</option>
        `;

        managers.forEach(manager => {

            const option = document.createElement("option");

            option.value = manager.id;

            option.textContent =
                `${manager.fullName} (${manager.username})`;

            if (String(manager.id) === String(selectedManagerId)) {
                option.selected = true;
            }

            employeeManager.appendChild(option);
        });
    }

    // ==================================================
    // EMPLOYEE MANAGEMENT ELEMENTS
    // ==================================================

    const employeeFormPanel =
        document.getElementById("employeeFormPanel");

    const employeeForm =
        document.getElementById("employeeForm");

    const employeesTable =
        document.getElementById("employeesTable");

    const employeeFormMessage =
        document.getElementById("employeeFormMessage");

    const employeeIdInput =
        document.getElementById("employeeId");

    const employeeNameInput =
        document.getElementById("employeeName");

    const employeeSalaryInput =
        document.getElementById("employeeSalary");

    const employeeRoleInput =
        document.getElementById("employeeRole");

    const employeeExtraInfoInput =
        document.getElementById("employeeExtraInfo");

    // ==================================================
    // SHOW EMPLOYEE FORM
    // ==================================================

    document.getElementById("showEmployeeForm")
        .addEventListener("click", async () => {

            resetEmployeeForm();

            employeeFormPanel.style.display = "block";

            await loadManagers();

            employeeFormPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

    // ==================================================
    // RESET EMPLOYEE FORM
    // ==================================================

    function resetEmployeeForm() {

        editingEmployeeId = null;

        employeeForm.reset();

        employeeIdInput.disabled = false;

        document.getElementById("employeeFormTitle").textContent =
            "Add New Employee";

        document.getElementById("saveEmployeeButton").innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Save Employee';

        employeeFormMessage.textContent = "";

        renderManagers();
    }

    // ==================================================
    // CANCEL EMPLOYEE FORM
    // ==================================================

    document.getElementById("cancelEmployeeForm")
        .addEventListener("click", () => {

            employeeFormPanel.style.display = "none";

            resetEmployeeForm();
        });

    // ==================================================
    // LOAD ALL EMPLOYEES
    // ==================================================

    async function loadEmployees() {

        if (!employeesTable) return;

        employeesTable.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Loading employee records...
                </td>
            </tr>
        `;

        try {

            employees = await apiRequest("/api/admin/employees");

            renderEmployees();

        } catch (error) {

            console.error("Employee loading error:", error);

            employeesTable.innerHTML = `
                <tr>
                    <td colspan="7" class="empty">
                        ${escapeHtml(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    // ==================================================
    // RENDER EMPLOYEE TABLE
    // ==================================================

    function renderEmployees() {

        const search =
            document.getElementById("employeeSearch")
                .value.toLowerCase().trim();

        const filteredEmployees = employees.filter(employee => {

            const matchesName =
                String(employee.name ?? "")
                    .toLowerCase()
                    .includes(search);

            const matchesId =
                String(employee.id ?? "")
                    .includes(search);

            return matchesName || matchesId;
        });

        if (filteredEmployees.length === 0) {

            employeesTable.innerHTML = `
                <tr>
                    <td colspan="7" class="empty">
                        No employee records found.
                    </td>
                </tr>
            `;

            return;
        }

        employeesTable.innerHTML = filteredEmployees.map(employee => `

            <tr>
                <td>${escapeHtml(employee.id)}</td>
                <td>${escapeHtml(employee.name)}</td>
                <td>${escapeHtml(employee.salary)}</td>
                <td>${escapeHtml(employee.role)}</td>
                <td>${escapeHtml(employee.extraInfo)}</td>
                <td>${escapeHtml(employee.managerName || "—")}</td>

                <td>
                    <button
                        type="button"
                        class="outline-button"
                        data-edit-employee="${escapeHtml(employee.id)}"
                        title="Edit employee">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button
                        type="button"
                        class="outline-button"
                        data-delete-employee="${escapeHtml(employee.id)}"
                        title="Delete employee">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>

        `).join("");
    }

    // ==================================================
    // EMPLOYEE SEARCH
    // ==================================================

    document.getElementById("employeeSearch")
        .addEventListener("input", renderEmployees);

    // ==================================================
    // REFRESH EMPLOYEES
    // ==================================================

    document.getElementById("refreshEmployees")
        .addEventListener("click", async () => {

            await Promise.all([
                loadEmployees(),
                loadManagers()
            ]);
        });

    // ==================================================
    // ADD OR UPDATE EMPLOYEE
    // ==================================================

    employeeForm.addEventListener("submit", async event => {

        event.preventDefault();

        const submitButton =
            document.getElementById("saveEmployeeButton");

        const id = Number(employeeIdInput.value);
        const name = employeeNameInput.value.trim();
        const salary = Number(employeeSalaryInput.value);
        const role = employeeRoleInput.value.trim();
        const extraInfo = employeeExtraInfoInput.value.trim();
        const managerId = employeeManager.value;

        if (
            !id ||
            !name ||
            !Number.isFinite(salary) ||
            salary < 0 ||
            !role ||
            !extraInfo ||
            !managerId
        ) {

            showMessage(
                employeeFormMessage,
                "Please enter all employee details and select a Manager."
            );

            return;
        }

        const requestBody = {
            id,
            name,
            salary,
            role,
            extraInfo
        };

        const isEditing = editingEmployeeId !== null;

        const url = isEditing
            ? `/api/admin/employees/${editingEmployeeId}?managerId=${encodeURIComponent(managerId)}`
            : `/api/admin/employees?managerId=${encodeURIComponent(managerId)}`;

        try {

            submitButton.disabled = true;

            showMessage(
                employeeFormMessage,
                isEditing ? "Updating employee..." : "Creating employee...",
                true
            );

            await apiRequest(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            showMessage(
                employeeFormMessage,
                isEditing
                    ? "Employee updated successfully."
                    : "Employee created successfully.",
                true
            );

            await loadEmployees();

            setTimeout(() => {

                employeeFormPanel.style.display = "none";

                resetEmployeeForm();

            }, 800);

        } catch (error) {

            console.error("Employee save error:", error);

            showMessage(employeeFormMessage, error.message);

        } finally {

            submitButton.disabled = false;
        }
    });

    // ==================================================
    // EDIT EMPLOYEE
    // ==================================================

    async function editEmployee(id) {

        const employee = employees.find(
            item => Number(item.id) === Number(id)
        );

        if (!employee) {
            alert("Employee record not found.");
            return;
        }

        try {

            await loadManagers();

            editingEmployeeId = employee.id;

            employeeIdInput.value = employee.id;
            employeeIdInput.disabled = true;

            employeeNameInput.value = employee.name ?? "";
            employeeSalaryInput.value = employee.salary ?? "";
            employeeRoleInput.value = employee.role ?? "";
            employeeExtraInfoInput.value = employee.extraInfo ?? "";

            renderManagers(employee.managerId ?? "");

            document.getElementById("employeeFormTitle").textContent =
                "Update Employee";

            document.getElementById("saveEmployeeButton").innerHTML =
                '<i class="fa-solid fa-floppy-disk"></i> Update Employee';

            employeeFormMessage.textContent = "";

            employeeFormPanel.style.display = "block";

            employeeFormPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {

            console.error("Edit employee error:", error);

            alert(error.message);
        }
    }

    // ==================================================
    // DELETE EMPLOYEE
    // ==================================================

    async function deleteEmployee(id) {

        const employee = employees.find(
            item => Number(item.id) === Number(id)
        );

        if (!employee) {
            alert("Employee record not found.");
            return;
        }

        const confirmed = confirm(
            `Are you sure you want to delete employee ${employee.name} (ID: ${employee.id})?`
        );

        if (!confirmed) return;

        try {

            await apiRequest(
                `/api/admin/employees/${id}`,
                {
                    method: "DELETE"
                }
            );

            alert("Employee deleted successfully.");

            await loadEmployees();

        } catch (error) {

            console.error("Delete employee error:", error);

            alert(error.message);
        }
    }

    // ==================================================
    // EMPLOYEE TABLE ACTIONS
    // ==================================================

    employeesTable.addEventListener("click", event => {

        const editButton = event.target.closest(
            "[data-edit-employee]"
        );

        const deleteButton = event.target.closest(
            "[data-delete-employee]"
        );

        if (editButton) {

            editEmployee(editButton.dataset.editEmployee);

        } else if (deleteButton) {

            deleteEmployee(deleteButton.dataset.deleteEmployee);
        }
    });

    // ==================================================
    // LOGIN ACTIVITY TIMESTAMP FORMATTER
    // ==================================================

    function formatDateTimeIST(value) {

        if (!value) return "—";

        const timestamp = String(value).trim();

        // Backend LocalDateTime values have no timezone suffix.
        // Treat those values as UTC, based on the Render timestamp checks.
        const utcTimestamp = /Z$|[+-]\d{2}:\d{2}$/.test(timestamp)
            ? timestamp
            : `${timestamp.replace(" ", "T")}Z`;

        const date = new Date(utcTimestamp);

        if (Number.isNaN(date.getTime())) return "—";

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
    // LOGIN ACTIVITY
    // ==================================================

    async function loadLoginActivity() {

        const table = document.getElementById("activityTable");

        if (!table) return;

        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    Loading login activity...
                </td>
            </tr>
        `;

        try {

            const activities = await apiRequest(
                "/api/admin/login-activity"
            );

            renderLoginActivity(activities);

        } catch (error) {

            console.error("Login activity error:", error);

            table.innerHTML = `
                <tr>
                    <td colspan="5" class="empty">
                        ${escapeHtml(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    function renderLoginActivity(activities) {

        const table = document.getElementById("activityTable");

        if (!table) return;

        if (!Array.isArray(activities) || activities.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="5" class="empty">
                        No login activity recorded yet.
                    </td>
                </tr>
            `;

            return;
        }

        table.innerHTML = activities.map(activity => {

            const userName =
                activity.fullName || activity.username || "Unknown";

            const eventType =
                String(activity.activityType || "UNKNOWN").toUpperCase();

            const status =
                String(activity.status || "UNKNOWN").toUpperCase();

            // Convert the backend UTC timestamp into Indian Standard Time.
            const activityDate =
                formatDateTimeIST(activity.activityTime);

            const statusColor =
                status === "SUCCESS" ? "#15965b" :
                status === "FAILED" ? "#d44c55" :
                "#64748b";

            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(userName)}</strong>
                        <br>
                        <small>${escapeHtml(activity.username || "—")}</small>
                    </td>

                    <td>${escapeHtml(activity.role || "—")}</td>

                    <td>${escapeHtml(eventType)}</td>

                    <td>${escapeHtml(activityDate)}</td>

                    <td>
                        <span style="
                            color: ${statusColor};
                            font-weight: 600;
                        ">
                            ${escapeHtml(status)}
                        </span>
                    </td>
                </tr>
            `;

        }).join("");
    }

    // ==================================================
    // LOGOUT
    // ==================================================

    document.getElementById("logoutButton")
        .addEventListener("click", async () => {

            try {

                await apiRequest("/logout", {
                    method: "POST"
                });

                window.location.href = "/login?logout";

            } catch (error) {

                console.error("Logout error:", error);

                alert(error.message);
            }
        });

    // ==================================================
    // INITIAL LOAD
    // ==================================================

    showSection("overview");

    loadStatistics();
    loadUsers();

    loadAvailableEmployees().catch(error => {
        console.error("Available employees error:", error);
    });

});