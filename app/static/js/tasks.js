const taskForm = document.querySelector("#taskForm");
const tasksContainer = document.querySelector("#tasks");
const analyticsGrid = document.querySelector("#analyticsGrid");
const liveStatus = document.querySelector("#liveStatus");

const socket = io();

socket.on("connect", () => {
    liveStatus.textContent = "Live updates on";
});

socket.on("disconnect", () => {
    liveStatus.textContent = "Disconnected";
});

socket.on("notification", (payload) => {
    liveStatus.textContent = payload.message;
});

socket.on("task_update", (payload) => {
    updateAnalytics(payload.analytics);
    refreshTasks();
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
        alert(data.error || "Unable to add task.");
    }
});

tasksContainer.addEventListener("change", async (event) => {
    if (!event.target.classList.contains("status-select")) return;
    await fetch(`/api/tasks/${event.target.dataset.id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({status: event.target.value}),
    });
});

tasksContainer.addEventListener("click", async (event) => {
    if (!event.target.classList.contains("delete-btn")) return;
    await fetch(`/api/tasks/${event.target.dataset.id}`, {method: "DELETE"});
});

function updateAnalytics(analytics) {
    Object.entries(analytics).forEach(([key, value]) => {
        const node = analyticsGrid.querySelector(`[data-key="${key}"]`);
        if (!node) return;
        node.textContent = key === "completion_percentage" ? `${value}%` : value;
    });
}

async function refreshTasks() {
    const response = await fetch("/api/tasks");
    const tasks = await response.json();

    if (tasks.length === 0) {
        tasksContainer.innerHTML = '<p class="empty-state">No tasks yet.</p>';
        return;
    }

    tasksContainer.innerHTML = tasks.map(renderTask).join("");
}

function renderTask(task) {
    const statuses = ["Pending", "In Progress", "Completed"];
    const options = statuses
        .map((status) => `<option value="${status}" ${task.status === status ? "selected" : ""}>${status}</option>`)
        .join("");

    return `
        <article class="task-card" data-task-id="${task.id}">
            <div>
                <h3>${escapeHtml(task.title)}</h3>
                <p>${escapeHtml(task.description || "No description")}</p>
            </div>
            <div class="task-meta">
                <span class="priority ${task.priority.toLowerCase()}">${task.priority}</span>
                <select class="status-select" data-id="${task.id}">${options}</select>
                <button class="delete-btn" data-id="${task.id}">Delete</button>
            </div>
        </article>
    `;
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
}

