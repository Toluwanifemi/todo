document.addEventListener('DOMContentLoaded', () => {
    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all'; // all | active | completed

    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Init
    renderTodos();

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    todoList.addEventListener('click', (e) => {
        // Handle Delete
        if (e.target.closest('.delete-btn')) {
            const id = e.target.closest('.todo-item').dataset.id;
            deleteTodo(id);
        }
    });

    todoList.addEventListener('change', (e) => {
        // Handle Toggle Completion
        if (e.target.type === 'checkbox') {
            const id = e.target.closest('.todo-item').dataset.id;
            toggleTodo(id);
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.push(newTodo);
        saveTodos();
        renderTodos();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id) {
        // Add fadeOut animation before removing
        const itemElement = document.querySelector(`.todo-item[data-id="${id}"]`);
        if (itemElement) {
            itemElement.classList.add('fadeOut');
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }, 300); // Wait for animation to finish
        } else {
             todos = todos.filter(todo => todo.id !== id);
             saveTodos();
             renderTodos();
        }
    }

    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
    }

    function renderTodos() {
        // Filter logic
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(todo => !todo.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.completed);
        }

        // Update UI
        todoList.innerHTML = '';

        if (todos.length === 0) {
            todoList.innerHTML = `<li class="empty-state">No tasks here. You're all caught up! ✨</li>`;
        } else if (filteredTodos.length === 0) {
            todoList.innerHTML = `<li class="empty-state">No ${currentFilter} tasks.</li>`;
        } else {
            filteredTodos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.dataset.id = todo.id;

                li.innerHTML = `
                    <label class="checkbox-wrapper">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <button class="delete-btn" aria-label="Delete todo">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="feather" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                `;
                todoList.appendChild(li);
            });
        }

        // Update Stats
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        // Disable clear completed if no completed tasks
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0.5';
        clearCompletedBtn.style.cursor = hasCompleted ? 'pointer' : 'default';
        clearCompletedBtn.disabled = !hasCompleted;
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
