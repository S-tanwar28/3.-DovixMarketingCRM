
document.addEventListener("DOMContentLoaded", () => {

    // HTML Elements
    const tableBody = document.getElementById("tasksTableBody");
    const emptyState = document.getElementById("emptyTasks");

    const addTaskBtn = document.getElementById("addTaskBtn");
    const taskModal = document.getElementById("taskModal");
    const taskForm = document.getElementById("taskForm");
    const cancelTask = document.getElementById("cancelTask");
    const modalTitle = document.getElementById("taskModalTitle");

    const taskSearch = document.getElementById("taskSearch");
    const statusFilter = document.getElementById("statusFilter");
    const priorityFilter = document.getElementById("priorityFilter");

    // Form Fields
    const taskTitle = document.getElementById("taskTitle");
    const taskDescription = document.getElementById("taskDescription");
    const assignedTo = document.getElementById("assignedTo");
    const dueDate = document.getElementById("dueDate");
    const taskPriority = document.getElementById("taskPriority");
    const taskStatus = document.getElementById("taskStatus");

    // Load Saved Tasks
    let tasks = [];

    try {
        tasks = JSON.parse(localStorage.getItem("dovixTasks")) || [];
        if (!Array.isArray(tasks)) tasks = [];
    } catch (error) {
        console.error("Tasks loading error:", error);
        tasks = [];
    }

    let editingTaskId = null;

    // Save Tasks
    function saveTasks() {
        localStorage.setItem("dovixTasks", JSON.stringify(tasks));
    }

    // Update Summary Cards
    function updateSummary() {

        document.getElementById("totalTasks").textContent = tasks.length;

        document.getElementById("pendingTasks").textContent =
            tasks.filter(task => task.status === "Pending").length;

        document.getElementById("progressTasks").textContent =
            tasks.filter(task => task.status === "In Progress").length;

        document.getElementById("completedTasks").textContent =
            tasks.filter(task => task.status === "Completed").length;
    }

    // Create Table Cell
    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value || "-";
        return cell;
    }

    // Create Badge
    function createBadge(value, className) {
        const badge = document.createElement("span");
        badge.className = "task-badge " + className;
        badge.textContent = value;
        return badge;
    }

    // Render Tasks
    function renderTasks() {

        tableBody.innerHTML = "";

        const searchText = taskSearch.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;
        const selectedPriority = priorityFilter.value;

        const filteredTasks = tasks.filter(task => {

            const searchableText = [
                task.title,
                task.description,
                task.assignedTo
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchText);

            const matchesStatus =
                !selectedStatus || task.status === selectedStatus;

            const matchesPriority =
                !selectedPriority || task.priority === selectedPriority;

            return matchesSearch && matchesStatus && matchesPriority;
        });

        emptyState.style.display =
            filteredTasks.length === 0 ? "block" : "none";

        filteredTasks.forEach(task => {

            const row = document.createElement("tr");

            // Task Title
            const titleCell = document.createElement("td");
            const titleText = document.createElement("div");
            titleText.className = "task-title";
            titleText.textContent = task.title || "-";

            titleCell.appendChild(titleText);
            row.appendChild(titleCell);

            row.appendChild(createCell(task.assignedTo));
            row.appendChild(createCell(task.dueDate));

            // Priority Badge
            const priorityCell = document.createElement("td");
            const priorityClass = (task.priority || "Medium").toLowerCase();

            priorityCell.appendChild(
                createBadge(task.priority || "Medium", priorityClass)
            );

            row.appendChild(priorityCell);

            // Status Badge
            const statusCell = document.createElement("td");

            let statusClass = "pending";

            if (task.status === "In Progress") {
                statusClass = "progress";
            } else if (task.status === "Completed") {
                statusClass = "completed";
            }

            statusCell.appendChild(
                createBadge(task.status || "Pending", statusClass)
            );

            row.appendChild(statusCell);

            // Action Buttons
            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "action-btn";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editTask(task.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "action-btn delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            actionsCell.append(editButton, deleteButton);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });

        updateSummary();
    }

    // Open Add Task Modal
    addTaskBtn.addEventListener("click", () => {

        editingTaskId = null;
        taskForm.reset();

        modalTitle.textContent = "Add New Task";
        taskModal.classList.add("show");
    });

    // Close Modal
    function closeModal() {
        taskModal.classList.remove("show");
        taskForm.reset();
        editingTaskId = null;
    }

    cancelTask.addEventListener("click", closeModal);

    // Add or Update Task
    taskForm.addEventListener("submit", event => {

        event.preventDefault();

        const taskData = {
            title: taskTitle.value.trim(),
            description: taskDescription.value.trim(),
            assignedTo: assignedTo.value.trim(),
            dueDate: dueDate.value,
            priority: taskPriority.value,
            status: taskStatus.value
        };

        if (editingTaskId !== null) {

            tasks = tasks.map(task => {

                if (String(task.id) === String(editingTaskId)) {
                    return { ...task, ...taskData };
                }

                return task;
            });

            alert("Task updated successfully!");

        } else {

            taskData.id = Date.now();
            tasks.push(taskData);

            alert("Task added successfully!");
        }

        saveTasks();
        closeModal();
        renderTasks();
    });

    // Edit Task
    function editTask(id) {

        const task = tasks.find(
            item => String(item.id) === String(id)
        );

        if (!task) return;

        editingTaskId = id;

        taskTitle.value = task.title || "";
        taskDescription.value = task.description || "";
        assignedTo.value = task.assignedTo || "";
        dueDate.value = task.dueDate || "";
        taskPriority.value = task.priority || "Medium";
        taskStatus.value = task.status || "Pending";

        modalTitle.textContent = "Edit Task";
        taskModal.classList.add("show");
    }

    // Delete Task
    function deleteTask(id) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(
            task => String(task.id) !== String(id)
        );

        saveTasks();
        renderTasks();

        alert("Task deleted successfully!");
    }

    // Search and Filters
    taskSearch.addEventListener("input", renderTasks);
    statusFilter.addEventListener("change", renderTasks);
    priorityFilter.addEventListener("change", renderTasks);

    // Initial Render
    renderTasks();

    if (window.lucide) {
        lucide.createIcons();
    }

});
