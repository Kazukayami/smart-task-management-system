const taskForm = document.querySelector("#taskForm");
const tasksContainer = document.querySelector("#tasks");
const analyticsGrid = document.querySelector("#analyticsGrid");
const liveStatus = document.querySelector("#liveStatus");
const taskSearch = document.querySelector("#taskSearch");
const filterButtons = document.querySelectorAll(".filter-btn");
const taskCount = document.querySelector("#taskCount");
const toast = document.querySelector("#toast");
const progressFill = document.querySelector("#progressFill");
const progressText = document.querySelector("#progressText");
const focusLine = document.querySelector("#focusLine");
const dateLine = document.querySelector("#dateLine");
const greetingLine = document.querySelector("#greetingLine");

let activeFilter = "All";
let cachedTasks = [];

const socket = io();

setPersonalGreeting();
refreshTasks();

socket.on("connect", () => {
    liveStatus.textContent = "Live updates on";
    showToast("Live updates connected");
});

socket.on("disconnect", () => {
    liveStatus.textContent = "Disconnected";
    showToast("Live updates disconnected");
});

socket.on("notification", (payload) => {
    liveStatus.textContent = payload.message;
});

socket.on("task_update", (payload) => {
    updateAnalytics(payload.analytics);
    refreshTasks();
    showToast(taskMessage(payload.action));
});

taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(taskForm);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload),
    });

    if (response.ok) {
        taskForm.reset();
    } else {
        const data = await response.json();
        showToast(data.error || "Unable to add task.");
    }
});

tasksContainer.addEventListener("change", async (event) => {
    if (!event.target.classList.contains("status-select")) return;
    const response = await fetch(`/api/tasks/${event.target.dataset.id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({status: event.target.value}),
    });

    if (!response.ok) {
        showToast("Could not update task.");
    }
});

tasksContainer.addEventListener("click", async (event) => {
    if (!event.target.classList.contains("delete-btn")) return;
    const response = await fetch(`/api/tasks/${event.target.dataset.id}`, {method: "DELETE"});

    if (!response.ok) {
        showToast("Could not delete task.");
    }
});

taskSearch.addEventListener("input", renderTasks);

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        activeFilter = button.dataset.filter;
        renderTasks();
    });
});

function updateAnalytics(analytics) {
    Object.entries(analytics).forEach(([key, value]) => {
        const node = analyticsGrid.querySelector(`[data-key="${key}"]`);
        if (!node) return;
        node.textContent = key === "completion_percentage" ? `${value}%` : value;
    });

    progressFill.style.width = `${analytics.completion_percentage}%`;
    progressText.textContent = `${analytics.completion_percentage}%`;
    focusLine.textContent = analytics.pending_tasks
        ? `${analytics.pending_tasks} task${analytics.pending_tasks === 1 ? "" : "s"} need attention`
        : "All clear";
}

async function refreshTasks() {
    const response = await fetch("/api/tasks");
    cachedTasks = await response.json();
    renderTasks();
}

function renderTasks() {
    const query = taskSearch.value.trim().toLowerCase();
    const visibleTasks = cachedTasks.filter((task) => {
        const matchesFilter = activeFilter === "All" || task.status === activeFilter;
        const searchable = `${task.title} ${task.description}`.toLowerCase();
        return matchesFilter && searchable.includes(query);
    });

    taskCount.textContent = `${visibleTasks.length} shown`;

    if (visibleTasks.length === 0) {
        const isDefaultView = activeFilter === "All" && query === "" && cachedTasks.length === 0;
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <strong>${isDefaultView ? "Your dashboard is ready." : "No matching tasks."}</strong>
                <span>${isDefaultView ? "Add your first task to start tracking progress." : "Try another filter or add something new."}</span>
            </div>
        `;
        return;
    }

    tasksContainer.innerHTML = visibleTasks.map(renderTask).join("");
}

function renderTask(task) {
    const statuses = ["Pending", "In Progress", "Completed"];
    const options = statuses
        .map((status) => `<option value="${status}" ${task.status === status ? "selected" : ""}>${status}</option>`)
        .join("");
    const createdDate = task.created_date
        ? new Date(task.created_date).toLocaleDateString(undefined, {day: "2-digit", month: "short", year: "numeric"})
        : "today";

    return `
        <article class="task-card" data-task-id="${task.id}" data-status="${escapeHtml(task.status)}" data-priority="${escapeHtml(task.priority)}">
            <div class="task-main">
                <span class="task-status ${task.status.toLowerCase().replaceAll(" ", "-")}">${escapeHtml(task.status)}</span>
                <h3>${escapeHtml(task.title)}</h3>
                <p>${escapeHtml(task.description || "No description")}</p>
                <small>Created ${createdDate}</small>
            </div>
            <div class="task-meta">
                <span class="priority ${task.priority.toLowerCase()}">${escapeHtml(task.priority)}</span>
                <select class="status-select" data-id="${task.id}" aria-label="Update status for ${escapeHtml(task.title)}">${options}</select>
                <button class="delete-btn" data-id="${task.id}" type="button">Delete</button>
            </div>
        </article>
    `;
}

function setPersonalGreeting() {
    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    dateLine.textContent = now.toLocaleDateString(undefined, {
        weekday: "long",
        day: "2-digit",
        month: "long",
    });

    if (greetingLine.textContent.includes("Welcome back")) {
        greetingLine.textContent = greetingLine.textContent.replace("Welcome back", greeting);
    }
}

function taskMessage(action) {
    const messages = {
        created: "Task added to your workspace",
        updated: "Task updated",
        deleted: "Task deleted",
    };
    return messages[action] || "Task list refreshed";
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
}
