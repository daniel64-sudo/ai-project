const STORAGE_KEY = "focusflow.tasks.v1";

const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const dateInput = document.querySelector("#task-date");
const priorityInput = document.querySelector("#task-priority");
const filterInput = document.querySelector("#filter");
const list = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(dateString) {
  if (!dateString) return "No due date";
  const date = new Date(`${dateString}T00:00:00`);
  return `Due ${date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;
}

function render() {
  const filter = filterInput.value;
  const visibleTasks = tasks.filter(task => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  list.replaceChildren();
  emptyState.hidden = visibleTasks.length > 0;

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} as ${task.completed ? "not completed" : "completed"}`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      render();
    });

    const main = document.createElement("div");
    main.className = "task-main";
    const taskTitle = document.createElement("div");
    taskTitle.className = "task-title";
    taskTitle.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    meta.textContent = formatDate(task.dueDate);
    main.append(taskTitle, meta);

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = `${task.priority} priority`;

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.addEventListener("click", () => {
      tasks = tasks.filter(candidate => candidate.id !== task.id);
      saveTasks();
      render();
    });

    item.append(checkbox, main, priority, remove);
    list.append(item);
  });

  document.querySelector("#total-count").textContent = tasks.length;
  document.querySelector("#open-count").textContent = tasks.filter(task => !task.completed).length;
  document.querySelector("#done-count").textContent = tasks.filter(task => task.completed).length;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    dueDate: dateInput.value,
    priority: priorityInput.value,
    completed: false
  });

  saveTasks();
  form.reset();
  titleInput.focus();
  render();
});

filterInput.addEventListener("change", render);
document.querySelector("#today-label").textContent =
  new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

render();
