// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    updateDate();
    loadTasks();
    setupEventListeners();
    updateStats();
    renderHistory();
});

// Setup Event Listeners
function setupEventListeners() {
    document.getElementById('taskForm').addEventListener('submit', addTask);
    
    // Navegação de abas
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.target.dataset.tab;
            switchTab(tabName);
        });
    });
    
    // Filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            filterTasks(e.target.dataset.filter);
        });
    });
}

// Mudar de aba
function switchTab(tabName) {
    // Esconder todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remover active de todos os botões
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar aba selecionada
    document.getElementById(tabName + '-tab').classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Atualizar histórico se for a aba de histórico
    if (tabName === 'history') {
        renderHistory();
    }
}

// Atualizar data
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    const dateStr = today.toLocaleDateString('pt-BR', options);
    document.getElementById('currentDate').textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
}

// Adicionar nova tarefa
function addTask(e) {
    e.preventDefault();
    
    const taskText = document.getElementById('taskInput').value.trim();
    const category = document.getElementById('categorySelect').value;
    const priority = document.getElementById('prioritySelect').value;
    const time = document.getElementById('timeInput').value;
    
    if (!taskText) return;
    
    const task = {
        id: Date.now(),
        text: taskText,
        category: category,
        priority: priority,
        time: time,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null
    };
    
    saveTask(task);
    renderTask(task);
    
    // Limpar formulário
    document.getElementById('taskInput').value = '';
    document.getElementById('categorySelect').value = 'work';
    document.getElementById('prioritySelect').value = 'medium';
    document.getElementById('timeInput').value = '';
    
    updateStats();
}

// Salvar tarefa
function saveTask(task) {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Carregar tarefas
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';
    
    // Mostrar apenas tarefas de hoje ou não completadas
    const today = new Date().toDateString();
    tasks.forEach(task => {
        const taskDate = new Date(task.createdAt).toDateString();
        if (taskDate === today || !task.completed) {
            renderTask(task);
        }
    });
    
    if (taskList.children.length === 0) {
        document.getElementById('emptyState').style.display = 'block';
    } else {
        document.getElementById('emptyState').style.display = 'none';
    }
}

// Renderizar tarefa
function renderTask(task) {
    const list = document.getElementById('taskList');
    const li = document.createElement('li');
    li.className = `task-item priority-${task.priority}`;
    li.dataset.id = task.id;
    
    if (task.completed) {
        li.classList.add('completed');
    }
    
    const categoryEmojis = {
        work: '🏢',
        health: '💪',
        study: '📚',
        personal: '🎯'
    };
    
    const priorityNames = {
        high: 'Alta',
        medium: 'Média',
        low: 'Baixa'
    };
    
    const timeDisplay = task.time ? `<span class="time-display">🕐 ${task.time}</span>` : '';
    
    li.innerHTML = `
        <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
            <div class="task-header">
                <span class="category-icon">${categoryEmojis[task.category]}</span>
                <span class="task-text">${escapeHtml(task.text)}</span>
            </div>
            <div class="task-meta">
                <span class="priority-badge ${task.priority}">${priorityNames[task.priority]}</span>
                ${timeDisplay}
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-action btn-delete" title="Deletar">🗑️</button>
        </div>
    `;
    
    // Event listeners
    li.querySelector('.checkbox').addEventListener('change', () => toggleTask(task.id));
    li.querySelector('.btn-delete').addEventListener('click', () => deleteTask(task.id));
    
    list.appendChild(li);
    
    document.getElementById('emptyState').style.display = 'none';
}

// Alternar conclusão
function toggleTask(id) {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const task = tasks.find(t => t.id == id);
    
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            task.completedAt = new Date().toISOString();
        } else {
            task.completedAt = null;
        }
        localStorage.setItem('tasks', JSON.stringify(tasks));
        refreshTasks();
        updateStats();
    }
}

// Deletar tarefa
function deleteTask(id) {
    if (confirm('Tem certeza que quer deletar esta tarefa?')) {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const filteredTasks = tasks.filter(t => t.id != id);
        localStorage.setItem('tasks', JSON.stringify(filteredTasks));
        refreshTasks();
        updateStats();
    }
}

// Filtrar tarefas
function filterTasks(filter) {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';
    
    const today = new Date().toDateString();
    let filtered = tasks.filter(t => {
        const taskDate = new Date(t.createdAt).toDateString();
        return taskDate === today || !t.completed;
    });
    
    if (filter !== 'all') {
        filtered = filtered.filter(t => t.category === filter);
    }
    
    if (filtered.length === 0) {
        taskList.innerHTML = '<li class="empty-state">Nenhuma tarefa nesta categoria</li>';
    } else {
        filtered.forEach(task => renderTask(task));
    }
}

// Atualizar estatísticas
function updateStats() {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const today = new Date().toDateString();
    
    // Tarefas de hoje
    const todayTasks = tasks.filter(t => {
        const taskDate = new Date(t.createdAt).toDateString();
        return taskDate === today;
    });
    
    const completed = todayTasks.filter(t => t.completed).length;
    const pending = todayTasks.length - completed;
    
    document.getElementById('totalTasks').textContent = todayTasks.length;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
}

// Atualizar lista
function refreshTasks() {
    loadTasks();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    filterTasks(activeFilter);
}

// Renderizar histórico
function renderHistory() {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const historyList = document.getElementById('historyList');
    const historyEmpty = document.getElementById('historyEmpty');
    
    // Filtrar apenas tarefas concluídas
    const completedTasks = tasks.filter(t => t.completed && t.completedAt);
    
    if (completedTasks.length === 0) {
        historyList.style.display = 'none';
        historyEmpty.style.display = 'block';
        return;
    }
    
    historyList.style.display = 'block';
    historyEmpty.style.display = 'none';
    historyList.innerHTML = '';
    
    // Agrupar por data
    const groupedByDate = {};
    completedTasks.forEach(task => {
        const date = new Date(task.completedAt).toDateString();
        if (!groupedByDate[date]) {
            groupedByDate[date] = [];
        }
        groupedByDate[date].push(task);
    });
    
    // Ordenar datas (mais recentes primeiro)
    const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
        return new Date(b) - new Date(a);
    });
    
    const categoryEmojis = {
        work: '🏢',
        health: '💪',
        study: '📚',
        personal: '🎯'
    };
    
    // Renderizar grupos
    sortedDates.forEach(date => {
        const group = groupedByDate[date];
        const dateObj = new Date(date);
        const dateLabel = formatDateLabel(dateObj);
        
        const groupDiv = document.createElement('div');
        groupDiv.className = 'history-date-group';
        
        groupDiv.innerHTML = `
            <div class="history-date-header">
                <span class="date-label">${dateLabel}</span>
                <span class="task-count">${group.length} ${group.length === 1 ? 'tarefa' : 'tarefas'}</span>
            </div>
            <div class="history-tasks" id="history-tasks-${date.replace(/\s/g, '-')}"></div>
        `;
        
        historyList.appendChild(groupDiv);
        
        // Adicionar tarefas do grupo
        const tasksContainer = groupDiv.querySelector(`#history-tasks-${date.replace(/\s/g, '-')}`);
        group.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'history-task';
            taskEl.innerHTML = `
                <span class="history-task-check">✓</span>
                <div class="history-task-content">
                    <div class="history-task-text">${escapeHtml(task.text)}</div>
                    <div class="history-task-meta">
                        <span class="history-category">${categoryEmojis[task.category]}</span>
                        ${task.time ? `<span>🕐 ${task.time}</span>` : ''}
                    </div>
                </div>
            `;
            tasksContainer.appendChild(taskEl);
        });
    });
    
    // Atualizar estatísticas
    updateHistoryStats(completedTasks);
}

// Atualizar estatísticas do histórico
function updateHistoryStats(completedTasks) {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const weekCompleted = completedTasks.filter(t => {
        const date = new Date(t.completedAt);
        return date >= weekAgo;
    }).length;
    
    const monthCompleted = completedTasks.filter(t => {
        const date = new Date(t.completedAt);
        return date >= monthAgo;
    }).length;
    
    // Calcular sequência (dias seguidos com tarefas concluídas)
    const streak = calculateStreak(completedTasks);
    
    document.getElementById('weekCompleted').textContent = weekCompleted;
    document.getElementById('monthCompleted').textContent = monthCompleted;
    document.getElementById('streak').textContent = streak;
}

// Calcular sequência de dias
function calculateStreak(completedTasks) {
    if (completedTasks.length === 0) return 0;
    
    const dates = new Set();
    completedTasks.forEach(task => {
        const date = new Date(task.completedAt).toDateString();
        dates.add(date);
    });
    
    const sortedDates = Array.from(dates).map(d => new Date(d)).sort((a, b) => b - a);
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (let date of sortedDates) {
        date = new Date(date);
        date.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(currentDate - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 1) {
            streak++;
            currentDate = new Date(date);
        } else {
            break;
        }
    }
    
    return streak;
}

// Formatar label de data
function formatDateLabel(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const dateToCheck = new Date(date);
    dateToCheck.setHours(0, 0, 0, 0);
    
    if (dateToCheck.getTime() === today.getTime()) {
        return 'Hoje';
    } else if (dateToCheck.getTime() === yesterday.getTime()) {
        return 'Ontem';
    } else {
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('pt-BR', options);
    }
}

// Escapar HTML para segurança
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}