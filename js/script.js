// To-Do List Application
class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTasks();
        this.updateEmptyState();
    }

    bindEvents() {
        // Form submission
        const form = document.getElementById('todo-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Filter buttons
        document.getElementById('filter-all').addEventListener('click', () => this.setFilter('all'));
        document.getElementById('filter-pending').addEventListener('click', () => this.setFilter('pending'));
        document.getElementById('filter-completed').addEventListener('click', () => this.setFilter('completed'));
    }

    addTask() {
        const taskInput = document.getElementById('task-input');
        const dateInput = document.getElementById('date-input');
        
        const taskText = taskInput.value.trim();
        const dateValue = dateInput.value.trim();
        
        // Validasi: kedua field wajib diisi
        if (!taskText || !dateValue) {
            this.showMessage('Semua form wajib diisi', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            text: taskText,
            dueDate: dateInput.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateEmptyState();

        // Clear form
        taskInput.value = '';
        dateInput.value = '';
        
        this.showMessage('Task added successfully!', 'success');
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateEmptyState();
        this.showMessage('Task deleted!', 'success');
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active', 'bg-gray-600');
            btn.classList.add('bg-gray-400');
        });
        
        const activeBtn = document.getElementById(`filter-${filter}`);
        activeBtn.classList.add('active', 'bg-gray-600');
        activeBtn.classList.remove('bg-gray-400');
        
        this.renderTasks();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    renderTasks() {
        const container = document.getElementById('tasks-container');
        const filteredTasks = this.getFilteredTasks();
        
        container.innerHTML = '';
        
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });
        
        this.updateEmptyState();
    }

    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item bg-gray-50 border border-gray-200 rounded-lg p-4 transition duration-200 hover:shadow-md ${task.completed ? 'opacity-75' : ''}`;
        
        const dueDateText = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
        
        taskDiv.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3 flex-1">
                    <input 
                        type="checkbox" 
                        ${task.completed ? 'checked' : ''} 
                        onchange="todoApp.toggleTask(${task.id})"
                        class="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                    >
                    <div class="flex-1">
                        <p class="text-lg font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}">${task.text}</p>
                        <p class="text-sm ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-500'}">
                            Due: ${dueDateText}
                            ${isOverdue ? ' (Overdue!)' : ''}
                        </p>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${task.completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                        ${task.completed ? 'Completed' : 'Pending'}
                    </span>
                    <button 
                        onclick="todoApp.deleteTask(${task.id})" 
                        class="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition duration-200"
                        title="Delete task"
                    >
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        return taskDiv;
    }

    updateEmptyState() {
        const container = document.getElementById('tasks-container');
        const emptyState = document.getElementById('empty-state');
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            emptyState.classList.remove('hidden');
            container.classList.add('hidden');
        } else {
            emptyState.classList.add('hidden');
            container.classList.remove('hidden');
        }
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    showMessage(message, type) {
        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `fixed top-4 right-4 z-50 px-4 py-2 rounded-md text-white font-medium transition duration-300 transform translate-x-full ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`;
        messageDiv.textContent = message;
        
        document.body.appendChild(messageDiv);
        
        // Animate in
        setTimeout(() => {
            messageDiv.classList.remove('translate-x-full');
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            messageDiv.classList.add('translate-x-full');
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.parentNode.removeChild(messageDiv);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

// Add some keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to quickly add task
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        const taskInput = document.getElementById('task-input');
        if (taskInput.value.trim()) {
            todoApp.addTask();
        }
    }
});