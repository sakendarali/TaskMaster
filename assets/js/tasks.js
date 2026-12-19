/**
 * Tasks Management Controller - Student Task Manager
 * Features: Table & Kanban Views, Drag-and-Drop, Multi-filtering, Sorting, CRUD, CSV Export.
 */

class TasksController {
  constructor() {
    this.currentView = 'list'; // 'list' | 'kanban'
    this.draggedTaskId = null;
    this.searchQuery = '';
    this.init();
  }

  init() {
    this.populateCourseSelects();
    this.render();

    if (window.storage) {
      window.storage.onChange((event) => {
        if (event === 'courses_changed') {
          this.populateCourseSelects();
        }
        this.render();
      });
    }

    // Connect universal search to tasks view as well
    const globalSearch = document.getElementById('global-search-input');
    if (globalSearch) {
      globalSearch.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }
  }

  populateCourseSelects() {
    if (!window.storage) return;
    const courses = window.storage.getCourses();

    // Filter dropdown in tasks view
    const filterSelect = document.getElementById('task-filter-course');
    if (filterSelect) {
      const currentVal = filterSelect.value;
      filterSelect.innerHTML = '<option value="all">All Courses</option>' +
        courses.map(c => `<option value="${c.id}">${c.code} - ${c.name}</option>`).join('');
      filterSelect.value = currentVal || 'all';
    }

    // Modal course dropdown
    const modalSelect = document.getElementById('task-form-course');
    if (modalSelect) {
      modalSelect.innerHTML = '<option value="">-- Select Course --</option>' +
        courses.map(c => `<option value="${c.id}">${c.code} - ${c.name}</option>`).join('');
    }
  }

  switchView(mode) {
    this.currentView = mode;
    const listBtn = document.getElementById('btn-toggle-list');
    const kanbanBtn = document.getElementById('btn-toggle-kanban');
    const listContainer = document.getElementById('tasks-list-container');
    const kanbanContainer = document.getElementById('tasks-kanban-container');

    if (mode === 'kanban') {
      listBtn.classList.remove('active');
      kanbanBtn.classList.add('active');
      listContainer.style.display = 'none';
      kanbanContainer.style.display = 'grid';
    } else {
      kanbanBtn.classList.remove('active');
      listBtn.classList.add('active');
      kanbanContainer.style.display = 'none';
      listContainer.style.display = 'block';
    }
    this.render();
  }

  getFilteredTasks() {
    if (!window.storage) return [];
    let tasks = window.storage.getTasks();

    const courseFilter = document.getElementById('task-filter-course')?.value || 'all';
    const statusFilter = document.getElementById('task-filter-status')?.value || 'all';
    const priorityFilter = document.getElementById('task-filter-priority')?.value || 'all';
    const typeFilter = document.getElementById('task-filter-type')?.value || 'all';
    const sortBy = document.getElementById('task-sort-by')?.value || 'dueDate';

    const now = new Date();

    // Filter by Course
    if (courseFilter !== 'all') {
      tasks = tasks.filter(t => t.courseId === courseFilter);
    }

    // Filter by Status
    if (statusFilter === 'overdue') {
      tasks = tasks.filter(t => {
        if (t.status === 'completed') return false;
        const due = new Date(`${t.dueDate}T${t.dueTime || '23:59'}:00`);
        return due < now;
      });
    } else if (statusFilter !== 'all') {
      tasks = tasks.filter(t => t.status === statusFilter);
    }

    // Filter by Priority
    if (priorityFilter !== 'all') {
      tasks = tasks.filter(t => t.priority === priorityFilter);
    }

    // Filter by Type
    if (typeFilter !== 'all') {
      tasks = tasks.filter(t => t.type === typeFilter);
    }

    // Universal Search query
    if (this.searchQuery) {
      tasks = tasks.filter(t => {
        const titleMatch = (t.title || '').toLowerCase().includes(this.searchQuery);
        const descMatch = (t.description || '').toLowerCase().includes(this.searchQuery);
        const tagsMatch = (t.tags || []).some(tag => tag.toLowerCase().includes(this.searchQuery));
        return titleMatch || descMatch || tagsMatch;
      });
    }

    // Sort
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    tasks.sort((a, b) => {
      if (sortBy === 'priority') {
        return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
      } else if (sortBy === 'status') {
        return (a.status || '').localeCompare(b.status || '');
      } else if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      } else {
        // default: dueDate
        const da = new Date(`${a.dueDate}T${a.dueTime || '23:59'}`);
        const db = new Date(`${b.dueDate}T${b.dueTime || '23:59'}`);
        return da - db;
      }
    });

    return tasks;
  }

  applyFilters() {
    this.render();
  }

  applySort() {
    this.render();
  }

  render() {
    const tasks = this.getFilteredTasks();
    if (this.currentView === 'kanban') {
      this.renderKanbanView(tasks);
    } else {
      this.renderTableView(tasks);
    }
  }

  renderTableView(tasks) {
    const tbody = document.getElementById('tasks-table-body');
    if (!tbody) return;

    if (tasks.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align:center; padding:3rem 1rem; color:var(--text-muted);">
            <svg style="margin:0 auto 0.5rem; color:var(--text-dim);" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            <p><strong>No assignments found</strong></p>
            <p style="font-size:0.75rem;">Try adjusting filters or create a new assignment.</p>
          </td>
        </tr>
      `;
      return;
    }

    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));
    const now = new Date();

    tbody.innerHTML = tasks.map(t => {
      const course = courseMap[t.courseId] || { code: 'Unassigned', color: '#94A3B8' };
      const due = new Date(`${t.dueDate}T${t.dueTime || '23:59'}:00`);
      const isOverdue = t.status !== 'completed' && due < now;
      const isCompleted = t.status === 'completed';

      const tagPills = (t.tags || []).map(tag => `<span class="tag-pill">${tag}</span>`).join('');

      return `
        <tr>
          <td style="width:40px;">
            <div class="custom-checkbox ${isCompleted ? 'checked' : ''}" onclick="tasks.toggleComplete('${t.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
          </td>
          <td>
            <div class="task-title-cell">
              <div>
                <span style="font-weight:600; cursor:pointer; ${isCompleted ? 'text-decoration:line-through;color:var(--text-dim);' : ''}" onclick="tasks.openModal('${t.id}')">${t.title}</span>
                ${tagPills ? `<div class="tags-row" style="margin-top:0.25rem;">${tagPills}</div>` : ''}
              </div>
            </div>
          </td>
          <td>
            <span class="badge badge-course" style="border-left: 3px solid ${course.color};">${course.code}</span>
          </td>
          <td>
            <span class="badge badge-priority-${t.priority}">${t.priority}</span>
          </td>
          <td>
            <span class="due-pill ${isOverdue ? 'overdue' : ''}">
              ${isOverdue ? '&#9888; Overdue: ' : ''}${t.dueDate} ${t.dueTime ? '@ ' + t.dueTime : ''}
            </span>
          </td>
          <td>
            <span style="font-size:0.8rem; text-transform:capitalize; color:var(--text-muted);">${t.type || 'assignment'}</span>
          </td>
          <td>
            <span class="badge badge-status-${t.status}">${t.status.replace('-', ' ')}</span>
          </td>
          <td style="text-align:right;">
            <div class="table-actions" style="justify-content:flex-end;">
              <button class="action-icon-btn" title="Edit Task" onclick="tasks.openModal('${t.id}')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="action-icon-btn delete" title="Delete Task" onclick="tasks.handleDelete('${t.id}')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderKanbanView(tasks) {
    const colPending = document.getElementById('kanban-cards-pending');
    const colInProgress = document.getElementById('kanban-cards-in-progress');
    const colCompleted = document.getElementById('kanban-cards-completed');

    const countPending = document.getElementById('kanban-count-pending');
    const countInProgress = document.getElementById('kanban-count-in-progress');
    const countCompleted = document.getElementById('kanban-count-completed');

    if (!colPending || !colInProgress || !colCompleted) return;

    const pendingList = tasks.filter(t => t.status === 'pending');
    const inProgressList = tasks.filter(t => t.status === 'in-progress');
    const completedList = tasks.filter(t => t.status === 'completed');

    if (countPending) countPending.textContent = pendingList.length;
    if (countInProgress) countInProgress.textContent = inProgressList.length;
    if (countCompleted) countCompleted.textContent = completedList.length;

    colPending.innerHTML = this.renderKanbanCards(pendingList);
    colInProgress.innerHTML = this.renderKanbanCards(inProgressList);
    colCompleted.innerHTML = this.renderKanbanCards(completedList);
  }

  renderKanbanCards(cards) {
    if (cards.length === 0) {
      return '<div style="padding:1.5rem; text-align:center; color:var(--text-dim); font-size:0.75rem;">No tasks here. Drop a card to update status.</div>';
    }

    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));
    const now = new Date();

    return cards.map(t => {
      const course = courseMap[t.courseId] || { code: 'General', color: '#94A3B8' };
      const due = new Date(`${t.dueDate}T${t.dueTime || '23:59'}:00`);
      const isOverdue = t.status !== 'completed' && due < now;
      const tagPills = (t.tags || []).map(tag => `<span class="tag-pill">${tag}</span>`).join('');

      return `
        <div class="kanban-card" draggable="true" ondragstart="tasks.onDragStart(event, '${t.id}')">
          <div class="kanban-card-header">
            <span class="badge badge-course" style="border-left: 3px solid ${course.color};">${course.code}</span>
            <span class="badge badge-priority-${t.priority}">${t.priority}</span>
          </div>
          <div class="kanban-card-title" onclick="tasks.openModal('${t.id}')" style="cursor:pointer;">${t.title}</div>
          ${t.description ? `<p class="kanban-card-desc">${t.description}</p>` : ''}
          ${tagPills ? `<div class="tags-row">${tagPills}</div>` : ''}
          <div class="kanban-card-footer">
            <span class="due-pill ${isOverdue ? 'overdue' : ''}">&#128197; ${t.dueDate}</span>
            <div style="display:flex; gap:0.25rem;">
              <button class="action-icon-btn" onclick="tasks.openModal('${t.id}')" title="Edit">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="action-icon-btn delete" onclick="tasks.handleDelete('${t.id}')" title="Delete">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // HTML5 Drag-and-Drop Handlers
  onDragStart(event, taskId) {
    this.draggedTaskId = taskId;
    event.dataTransfer.setData('text/plain', taskId);
    event.currentTarget.classList.add('dragging');
  }

  onDragOver(event) {
    event.preventDefault();
    const container = event.currentTarget.querySelector('.kanban-cards-container');
    if (container) container.classList.add('drag-over');
  }

  onDragLeave(event) {
    const container = event.currentTarget.querySelector('.kanban-cards-container');
    if (container) container.classList.remove('drag-over');
  }

  onDrop(event, newStatus) {
    event.preventDefault();
    const container = event.currentTarget.querySelector('.kanban-cards-container');
    if (container) container.classList.remove('drag-over');

    const taskId = this.draggedTaskId || event.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = window.storage.getTask(taskId);
    if (task && task.status !== newStatus) {
      task.status = newStatus;
      if (newStatus === 'completed') {
        task.completedAt = new Date().toISOString();
        window.notifications.playChime('success');
      } else {
        task.completedAt = null;
      }
      window.storage.saveTask(task);
      window.notifications.showToast(`Moved "${task.title}" to ${newStatus.replace('-', ' ')}`, 'info');
    }

    this.draggedTaskId = null;
  }

  // Modal Open / Close
  openModal(taskId = null) {
    const modal = document.getElementById('task-modal');
    const titleEl = document.getElementById('task-modal-title');
    const form = document.getElementById('task-modal-form');
    this.populateCourseSelects();

    if (taskId) {
      const task = window.storage.getTask(taskId);
      if (!task) return;

      titleEl.textContent = 'Edit Assignment';
      document.getElementById('task-form-id').value = task.id;
      document.getElementById('task-form-title').value = task.title || '';
      document.getElementById('task-form-course').value = task.courseId || '';
      document.getElementById('task-form-date').value = task.dueDate || '';
      document.getElementById('task-form-time').value = task.dueTime || '23:59';
      document.getElementById('task-form-priority').value = task.priority || 'medium';
      document.getElementById('task-form-status').value = task.status || 'pending';
      document.getElementById('task-form-type').value = task.type || 'assignment';
      document.getElementById('task-form-est').value = task.estimatedHours || 2;
      document.getElementById('task-form-recurring').value = task.recurring || 'none';
      document.getElementById('task-form-tags').value = (task.tags || []).join(', ');
      document.getElementById('task-form-desc').value = task.description || '';
    } else {
      titleEl.textContent = 'Create New Assignment';
      form.reset();
      document.getElementById('task-form-id').value = '';
      document.getElementById('task-form-date').value = new Date().toISOString().split('T')[0];
      document.getElementById('task-form-time').value = '23:59';
    }

    modal.classList.add('active');
  }

  closeModal() {
    const modal = document.getElementById('task-modal');
    if (modal) modal.classList.remove('active');
  }

  handleSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('task-form-id').value;
    const title = document.getElementById('task-form-title').value.trim();
    const courseId = document.getElementById('task-form-course').value;
    const dueDate = document.getElementById('task-form-date').value;
    const dueTime = document.getElementById('task-form-time').value;
    const priority = document.getElementById('task-form-priority').value;
    const status = document.getElementById('task-form-status').value;
    const type = document.getElementById('task-form-type').value;
    const estimatedHours = parseFloat(document.getElementById('task-form-est').value) || 1;
    const recurring = document.getElementById('task-form-recurring').value;
    const tags = document.getElementById('task-form-tags').value;
    const description = document.getElementById('task-form-desc').value.trim();

    const taskData = {
      id: id || undefined,
      title,
      courseId,
      dueDate,
      dueTime,
      priority,
      status,
      type,
      estimatedHours,
      recurring,
      tags,
      description
    };

    const saved = window.storage.saveTask(taskData);
    this.closeModal();
    window.notifications.showToast(`Assignment "${saved.title}" saved successfully!`, 'success');
  }

  toggleComplete(id) {
    const task = window.storage.toggleTaskComplete(id);
    if (task) {
      const msg = task.status === 'completed' ? `Completed "${task.title}"!` : `Marked "${task.title}" as pending`;
      window.notifications.showToast(msg, task.status === 'completed' ? 'success' : 'info');
    }
  }

  handleDelete(id) {
    const task = window.storage.getTask(id);
    if (!task) return;
    if (confirm(`Are you sure you want to delete assignment "${task.title}"?`)) {
      window.storage.deleteTask(id);
      window.notifications.showToast(`Deleted task "${task.title}"`, 'warning');
    }
  }

  exportCSV() {
    const csvContent = window.storage.exportTasksCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `tasks_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.notifications.showToast('Tasks CSV exported successfully!', 'success');
  }
}

window.tasks = new TasksController();
