    let tasks = JSON.parse(localStorage.getItem('taska_tasks') || '[]');
    let filter = 'all';

    // Date
    const d = new Date();
    document.getElementById('dateBadge').textContent =
      d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    function save() {
      localStorage.setItem('taska_tasks', JSON.stringify(tasks));
    }

    function addTask() {
      const input = document.getElementById('taskInput');
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      const priority = document.getElementById('prioritySelect').value;
      tasks.unshift({ id: Date.now(), text, priority, completed: false });
      input.value = '';
      save();
      render();
    }

    function toggleTask(id) {
      const t = tasks.find(t => t.id === id);
      if (t) { t.completed = !t.completed; save(); render(); }
    }

    function deleteTask(id) {
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }

    function setFilter(f, btn) {
      filter = f;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    }

    function render() {
      const list = document.getElementById('taskList');
      const total = tasks.length;
      const done = tasks.filter(t => t.completed).length;
      const pending = total - done;

      document.getElementById('totalCount').textContent = total;
      document.getElementById('doneCount').textContent = done;
      document.getElementById('pendingCount').textContent = pending;

      const pct = total ? Math.round((done / total) * 100) : 0;
      document.getElementById('progressFill').style.width = pct + '%';
      document.getElementById('progressLabel').textContent = pct + '% complete';

      let visible = tasks;
      if (filter === 'active') visible = tasks.filter(t => !t.completed);
      if (filter === 'completed') visible = tasks.filter(t => t.completed);

      if (visible.length === 0) {
        list.innerHTML = `
          <div class="empty">
            <span class="empty-icon">✦</span>
            ${filter === 'completed' ? 'No completed tasks yet.' : filter === 'active' ? 'No active tasks — all done!' : 'No tasks yet. Add one above!'}
          </div>`;
        return;
      }

      list.innerHTML = visible.map(t => `
        <div class="task-item p-${t.priority} ${t.completed ? 'completed' : ''}">
          <div class="check-box ${t.completed ? 'checked' : ''}" onclick="toggleTask(${t.id})"></div>
          <span class="task-text">${escHtml(t.text)}</span>
          <span class="priority-pill pill-${t.priority}">${t.priority}</span>
          <button class="del-btn" onclick="deleteTask(${t.id})" title="Delete">✕</button>
        </div>
      `).join('');
    }

    function escHtml(s) {
      return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    document.getElementById('taskInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') addTask();
    });

    render();
