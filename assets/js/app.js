const taskGrid = document.getElementById("taskGrid");
const emptyState = document.getElementById("emptyState");

const statTotal = document.getElementById("statTotal");
const statDone = document.getElementById("statDone");
const statPending = document.getElementById("statPending");

const modal = document.getElementById("modal");
const openAddTask = document.getElementById("openAddTask");
const closeModal = document.getElementById("closeModal");
const cancelAdd = document.getElementById("cancelAdd");

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");

let tasks = [
  { id: crypto.randomUUID(), title: "Create semantic HTML layout", priority: "high", done: false },
  { id: crypto.randomUUID(), title: "Build mobile-first CSS grid", priority: "medium", done: false },
  { id: crypto.randomUUID(), title: "Add JS interactivity (add/filter/done)", priority: "low", done: true },
];

let activeFilter = "all";

function openModal() {
  modal.setAttribute("aria-hidden", "false");
  taskTitle.focus();
}

function hideModal() {
  modal.setAttribute("aria-hidden", "true");
  taskForm.reset();
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pending = total - done;

  statTotal.textContent = total;
  statDone.textContent = done;
  statPending.textContent = pending;
}

function getVisibleTasks() {
  if (activeFilter === "done") return tasks.filter(t => t.done);
  if (activeFilter === "pending") return tasks.filter(t => !t.done);
  return tasks;
}

function render() {
  const visible = getVisibleTasks();
  taskGrid.innerHTML = "";

  emptyState.hidden = visible.length !== 0;

  visible.forEach(t => {
    const card = document.createElement("div");
    card.className = `task ${t.done ? "is-done" : ""}`;

    const badgeClass = t.priority === "high" ? "high" : t.priority === "low" ? "low" : "";
    card.innerHTML = `
      <div class="task-top">
        <div>
          <h3>${escapeHtml(t.title)}</h3>
          <p class="muted">Status: ${t.done ? "Done" : "Pending"}</p>
        </div>
        <span class="badge ${badgeClass}">${t.priority.toUpperCase()}</span>
      </div>
      <div class="task-actions">
        <button class="task-btn" data-action="toggle" data-id="${t.id}" type="button">
          ${t.done ? "Mark Pending" : "Mark Done"}
        </button>
        <button class="task-btn" data-action="remove" data-id="${t.id}" type="button">
          Remove
        </button>
      </div>
    `;
    taskGrid.appendChild(card);
  });

  updateStats();
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* Events */
openAddTask.addEventListener("click", openModal);
closeModal.addEventListener("click", hideModal);
cancelAdd.addEventListener("click", hideModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false") hideModal();
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  if (title.length < 3) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    priority: taskPriority.value,
    done: false,
  });

  hideModal();
  render();
});

taskGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");

  if (action === "toggle") {
    tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  } else if (action === "remove") {
    tasks = tasks.filter(t => t.id !== id);
  }

  render();
});

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    activeFilter = chip.dataset.filter;
    render();
  });
});

render();