
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "/api/tasks/";

    const tableBody = document.getElementById("tasksTableBody");
    const emptyState = document.getElementById("emptyTasks");
    const modal = document.getElementById("taskModal");
    const form = document.getElementById("taskForm");
    const searchInput = document.getElementById("taskSearch");
    const statusFilter = document.getElementById("statusFilter");
    const priorityFilter = document.getElementById("priorityFilter");
    const message = document.getElementById("taskMessage");
    const saveButton = document.getElementById("saveTaskBtn");

    const fields = {
        title: document.getElementById("taskTitle"),
        description: document.getElementById("taskDescription"),
        assignedTo: document.getElementById("assignedTo"),
        dueDate: document.getElementById("dueDate"),
        priority: document.getElementById("taskPriority"),
        status: document.getElementById("taskStatus")
    };

    let tasks = [];
    let editingId = null;

    function getCookie(name) {
        const cookies = document.cookie ? document.cookie.split(";") : [];
        for (const cookie of cookies) {
            const item = cookie.trim();
            if (item.startsWith(name + "=")) {
                return decodeURIComponent(item.substring(name.length + 1));
            }
        }
        return "";
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function showMessage(text) {
        message.textContent = text || "";
    }

    function openModal(task = null) {
        form.reset();
        showMessage("");
        editingId = task ? task.id : null;

        document.getElementById("taskModalTitle").textContent =
            task ? "Edit Task" : "Add New Task";

        if (task) {
            fields.title.value = task.title || "";
            fields.description.value = task.description || "";
            fields.assignedTo.value = task.assigned_to || "";
            fields.dueDate.value = task.due_date || "";
            fields.priority.value = task.priority || "Medium";
            fields.status.value = task.status || "Pending";
        } else {
            fields.priority.value = "Medium";
            fields.status.value = "Pending";
        }

        modal.classList.add("show");
    }

    function closeModal() {
        modal.classList.remove("show");
        form.reset();
        editingId = null;
        showMessage("");
    }

    async function apiRequest(url, options = {}) {
        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        const csrfToken = getCookie("csrftoken");
        if (csrfToken) {
            headers["X-CSRFToken"] = csrfToken;
        }

        const response = await fetch(url, {
            ...options,
            headers,
            credentials: "same-origin"
        });

        if (response.status === 204) return null;

        const contentType = response.headers.get("content-type") || "";
        const data = contentType.includes("application/json")
            ? await response.json()
            : await response.text();

        if (!response.ok) {
            const detail = typeof data === "object"
                ? JSON.stringify(data)
                : data;
            throw new Error(detail || `Request failed: ${response.status}`);
        }

        return data;
    }

    async function loadTasks() {
        try {
            const data = await apiRequest(API_URL);
            tasks = Array.isArray(data) ? data : (data.results || []);
            renderTasks();
            updateSummary();
        } catch (error) {
            console.error("Tasks loading error:", error);
            emptyState.style.display = "block";
            emptyState.textContent = "Tasks load nahi ho paaye. Error: " + error.message;
        }
    }

    function updateSummary() {
        document.getElementById("totalTasks").textContent = tasks.length;
        document.getElementById("pendingTasks").textContent =
            tasks.filter(task => task.status === "Pending").length;
        document.getElementById("progressTasks").textContent =
            tasks.filter(task => task.status === "In Progress").length;
        document.getElementById("completedTasks").textContent =
            tasks.filter(task => task.status === "Completed").length;
    }

    function renderTasks() {
        const search = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;
        const selectedPriority = priorityFilter.value;

        const filteredTasks = tasks.filter(task => {
            const searchable = [
                task.title,
                task.description,
                task.assigned_to
            ].join(" ").toLowerCase();

            return searchable.includes(search) &&
                (!selectedStatus || task.status === selectedStatus) &&
                (!selectedPriority || task.priority === selectedPriority);
        });

        tableBody.innerHTML = "";

        if (filteredTasks.length === 0) {
            emptyState.style.display = "block";
            emptyState.textContent = tasks.length
                ? "No matching tasks found."
                : "No tasks found. Click “Add New Task” to create one.";
            return;
        }

        emptyState.style.display = "none";

        filteredTasks.forEach(task => {
            const priorityClass = "priority-" + String(task.priority || "medium").toLowerCase();
            const statusClass = "status-" + String(task.status || "pending")
                .toLowerCase().replace(/\s+/g, "-");

            const row = document.createElement("tr");
            row.innerHTML = `
                <td><span class="task-title">${escapeHTML(task.title)}</span></td>
                <td>${escapeHTML(task.assigned_to || "—")}</td>
                <td>${escapeHTML(task.due_date || "—")}</td>
                <td><span class="task-badge ${priorityClass}">${escapeHTML(task.priority)}</span></td>
                <td><span class="task-badge ${statusClass}">${escapeHTML(task.status)}</span></td>
                <td>
                    <div class="task-actions">
                        <button type="button" data-action="edit" data-id="${task.id}">Edit</button>
                        <button type="button" class="delete-btn" data-action="delete" data-id="${task.id}">Delete</button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    async function saveTask(event) {
        event.preventDefault();
        showMessage("");

        const payload = {
            title: fields.title.value.trim(),
            description: fields.description.value.trim(),
            assigned_to: fields.assignedTo.value.trim(),
            due_date: fields.dueDate.value || null,
            priority: fields.priority.value,
            status: fields.status.value
        };

        if (!payload.title) {
            showMessage("Task title is required.");
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {
            if (editingId !== null) {
                await apiRequest(`${API_URL}${editingId}/`, {
                    method: "PATCH",
                    body: JSON.stringify(payload)
                });
            } else {
                await apiRequest(API_URL, {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
            }

            closeModal();
            await loadTasks();
        } catch (error) {
            console.error("Task save error:", error);
            showMessage("Task save nahi hua: " + error.message);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Task";
        }
    }

    async function deleteTask(id) {
        if (!confirm("Kya tum is task ko delete karna chahte ho?")) return;

        try {
            await apiRequest(`${API_URL}${id}/`, { method: "DELETE" });
            await loadTasks();
        } catch (error) {
            console.error("Task delete error:", error);
            alert("Task delete nahi hua: " + error.message);
        }
    }

    document.getElementById("addTaskBtn").addEventListener("click", () => openModal());
    document.getElementById("cancelTask").addEventListener("click", closeModal);
    document.getElementById("closeTaskModal").addEventListener("click", closeModal);
    form.addEventListener("submit", saveTask);

    searchInput.addEventListener("input", renderTasks);
    statusFilter.addEventListener("change", renderTasks);
    priorityFilter.addEventListener("change", renderTasks);

    tableBody.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const id = Number(button.dataset.id);
        const task = tasks.find(item => Number(item.id) === id);

        if (button.dataset.action === "edit" && task) {
            openModal(task);
        } else if (button.dataset.action === "delete") {
            deleteTask(id);
        }
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    loadTasks();
});
