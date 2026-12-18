'use strict';

const STORAGE_KEY = 'dailyTaskPlanner.tasks.v1';

const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskSummary = document.getElementById('taskSummary');
const currentDate = document.getElementById('currentDate');
const statusMessage = document.getElementById('statusMessage');
const clearCompletedButton = document.getElementById('clearCompleted');
const filterButtons = document.querySelectorAll('[data-filter]');

let tasks = loadTasks();
let activeFilter = 'all';
let editingId = null;

function createId() {
  return (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(task =>
      task && typeof task.id === 'string' &&
      typeof task.title === 'string' &&
      typeof task.completed === 'boolean'
    );
  } catch (error) {
    console.error('Could not load saved tasks:', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Could not save tasks:', error);
    announce('Unable to save tasks in this browser.');
  }
}

function announce(message) {
  statusMessage.textContent = message;
}

function updateDate() {
  currentDate.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  }).format(new Date());
}

function visibleTasks() {
  if (activeFilter === 'pending') return tasks.filter(task => !task.completed);
  if (activeFilter === 'completed') return tasks.filter(task => task.completed);
  return tasks;
}

function renderTasks() {
  taskList.replaceChildren();
  const filtered = visibleTasks();

  filtered.forEach(task => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' completed' : ''}`;
    item.dataset.id = task.id;

    if (editingId === task.id) {
      renderEditRow(item, task);
    } else {
      renderTaskRow(item, task);
    }
    taskList.appendChild(item);
  });

  emptyState.hidden = filtered.length > 0;
  const pendingCount = tasks.filter(task => !task.completed).length;
  const completedCount = tasks.length - pendingCount;
  taskSummary.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} · ${pendingCount} pending · ${completedCount} completed`;
  clearCompletedButton.disabled = completedCount === 0;
  clearCompletedButton.classList.toggle('opacity-50', completedCount === 0);
}

function renderTaskRow(item, task) {
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-check';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.title}" ${task.completed ? 'pending' : 'completed'}`);
  checkbox.addEventListener('change', () => toggleTask(task.id));

  const title = document.createElement('span');
  title.className = 'task-title';
  title.textContent = task.title;

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editButton = makeIconButton('Edit task', '✎', () => {
    editingId = task.id;
    renderTasks();
    const input = taskList.querySelector('.edit-input');
    if (input) { input.focus(); input.select(); }
  });

  const deleteButton = makeIconButton('Delete task', '×', () => deleteTask(task.id));
  deleteButton.classList.add('delete');

  actions.append(editButton, deleteButton);
  item.append(checkbox, title, actions);
}

function renderEditRow(item, task) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-input';
  input.value = task.title;
  input.maxLength = 120;
  input.setAttribute('aria-label', 'Edit task title');

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'btn btn-sm btn-primary';
  saveButton.textContent = 'Save';
  saveButton.addEventListener('click', () => saveEdit(task.id, input.value));

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.className = 'btn btn-sm btn-light';
  cancelButton.textContent = 'Cancel';
  cancelButton.addEventListener('click', () => {
    editingId = null;
    renderTasks();
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') saveEdit(task.id, input.value);
    if (event.key === 'Escape') {
      editingId = null;
      renderTasks();
    }
  });

  item.append(input, saveButton, cancelButton);
}

function makeIconButton(label, symbol, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'icon-btn';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.textContent = symbol;
  button.addEventListener('click', handler);
  return button;
}

function addTask(title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    announce('Please enter a task before adding.');
    taskInput.focus();
    return;
  }
  tasks.unshift({ id: createId(), title: cleanTitle, completed: false });
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
  announce(`Task added: ${cleanTitle}`);
}

function saveEdit(id, title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    announce('A task cannot be empty.');
    return;
  }
  tasks = tasks.map(task => task.id === id ? { ...task, title: cleanTitle } : task);
  editingId = null;
  saveTasks();
  renderTasks();
  announce('Task updated.');
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
  announce('Task status updated.');
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  if (editingId === id) editingId = null;
  saveTasks();
  renderTasks();
  announce('Task deleted.');
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  addTask(taskInput.value);
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(filterButton => {
      const selected = filterButton === button;
      filterButton.classList.toggle('active', selected);
      filterButton.setAttribute('aria-pressed', String(selected));
    });
    editingId = null;
    renderTasks();
  });
});

clearCompletedButton.addEventListener('click', () => {
  const before = tasks.length;
  tasks = tasks.filter(task => !task.completed);
  const removed = before - tasks.length;
  if (removed > 0) {
    saveTasks();
    renderTasks();
    announce(`${removed} completed ${removed === 1 ? 'task' : 'tasks'} cleared.`);
  }
});

updateDate();
renderTasks();
