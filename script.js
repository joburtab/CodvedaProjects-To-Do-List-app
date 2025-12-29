const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');

const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const duplicateTasksEl = document.getElementById('duplicate-tasks');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Render all tasks on load
tasks.forEach(task => renderTask(task));
updateAnalytics();

addBtn.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    // Check for existing task (case-insensitive)
    let existingTask = tasks.find(t => t.text.toLowerCase() === taskText.toLowerCase());

    if (existingTask) {
        existingTask.count++;
        updateTaskElement(existingTask);
    } else {
        const task = {
            text: taskText,
            completed: false,
            count: 1,
            createdAt: new Date().toISOString()
        };
        tasks.push(task);
        renderTask(task);
    }

    saveTasks();
    updateAnalytics();
    taskInput.value = '';
});

// Render a new task
function renderTask(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.text = task.text;

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = `${task.text} (x${task.count})`;
    li.appendChild(textSpan);

    // Complete toggle
    li.addEventListener('click', () => {
        task.completed = !task.completed;
        li.classList.toggle('completed');
        saveTasks();
        updateAnalytics();
    });

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent marking complete
        taskList.removeChild(li);
        tasks = tasks.filter(t => t !== task);
        saveTasks();
        updateAnalytics();
    });

    li.appendChild(delBtn);
    taskList.appendChild(li);
}

// Update existing task element (for duplicate counter)
function updateTaskElement(task) {
    const li = document.querySelector(`li[data-text="${task.text}"]`);
    if (li) {
        const textSpan = li.querySelector('.task-text');
        textSpan.textContent = `${task.text} (delete${task.count})`;
    }
}

// Save to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Analytics update
function updateAnalytics() {
    const totalCount = tasks.reduce((acc, t) => acc + t.count, 0);
    const completedCount = tasks.filter(t => t.completed).length;
    const duplicates = tasks.filter(t => t.count > 1).length;

    totalTasksEl.textContent = totalCount;
    completedTasksEl.textContent = completedCount;
    duplicateTasksEl.textContent = duplicates;
}
