/**
 * Courses Management Controller - Student Task Manager
 * Handles course registration, faculty details, course cards, and filtering.
 */

class CoursesController {
  constructor() {
    this.init();
  }

  init() {
    this.render();
    if (window.storage) {
      window.storage.onChange((event) => {
        if (event === 'courses_changed' || event === 'tasks_changed') {
          this.render();
        }
      });
    }
  }

  render() {
    const container = document.getElementById('courses-grid-container');
    if (!container || !window.storage) return;

    const courses = window.storage.getCourses();
    const tasks = window.storage.getTasks();

    if (courses.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 4rem 1rem; text-align:center; color:var(--text-muted); background:var(--bg-surface); border:1px dashed var(--border-light); border-radius:var(--radius-lg);">
          <svg style="margin:0 auto 0.75rem; color:var(--text-dim);" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <h3>No Courses Added Yet</h3>
          <p style="font-size:0.875rem; margin:0.5rem 0 1rem;">Add your enrolled courses to start organizing coursework and syllabi.</p>
          <button class="btn-primary" onclick="courses.openModal()">+ Add Course</button>
        </div>
      `;
      return;
    }

    container.innerHTML = courses.map(c => {
      const courseTasks = tasks.filter(t => t.courseId === c.id);
      const total = courseTasks.length;
      const completed = courseTasks.filter(t => t.status === 'completed').length;
      const pending = total - completed;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

      return `
        <div class="course-card">
          <div class="course-card-accent" style="background-color: ${c.color || 'var(--primary)'};"></div>
          <div class="course-card-content">
            <div class="course-top-row">
              <span class="course-code-pill" style="background:${c.color ? c.color + '22' : 'var(--primary-light)'}; color:${c.color || 'var(--primary)'};">
                ${c.code}
              </span>
              <span style="font-size:0.75rem; color:var(--text-dim);">${c.term || 'Fall 2026'}</span>
            </div>

            <h3 class="course-name">${c.name}</h3>
            ${c.instructor ? `
              <div class="course-instructor">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span>${c.instructor}</span>
              </div>
            ` : ''}

            <p class="course-desc">${c.description || 'No course overview provided.'}</p>

            <div class="course-stats-bar">
              <div class="course-stat-col">
                <strong>${total}</strong>
                <span>Tasks</span>
              </div>
              <div class="course-stat-col">
                <strong style="color:var(--warning-text);">${pending}</strong>
                <span>Pending</span>
              </div>
              <div class="course-stat-col">
                <strong style="color:var(--success);">${pct}%</strong>
                <span>Done</span>
              </div>
            </div>

            <div class="course-card-actions">
              <button class="btn-secondary" style="flex:1; justify-content:center; font-size:0.8rem;" onclick="courses.viewTasks('${c.id}')">
                View Tasks
              </button>
              <button class="action-icon-btn" title="Edit Course" onclick="courses.openModal('${c.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="action-icon-btn delete" title="Delete Course" onclick="courses.handleDelete('${c.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  viewTasks(courseId) {
    if (window.app) window.app.navigate('tasks');
    const filterSelect = document.getElementById('task-filter-course');
    if (filterSelect) {
      filterSelect.value = courseId;
      if (window.tasks) window.tasks.applyFilters();
    }
  }

  openModal(courseId = null) {
    const modal = document.getElementById('course-modal');
    const titleEl = document.getElementById('course-modal-title');
    const form = document.getElementById('course-modal-form');

    if (courseId) {
      const course = window.storage.getCourse(courseId);
      if (!course) return;

      titleEl.textContent = 'Edit Course';
      document.getElementById('course-form-id').value = course.id;
      document.getElementById('course-form-code').value = course.code || '';
      document.getElementById('course-form-name').value = course.name || '';
      document.getElementById('course-form-instructor').value = course.instructor || '';
      document.getElementById('course-form-term').value = course.term || 'Fall 2026';
      document.getElementById('course-form-color').value = course.color || '#4F46E5';
      document.getElementById('course-form-desc').value = course.description || '';
    } else {
      titleEl.textContent = 'Add New Course';
      form.reset();
      document.getElementById('course-form-id').value = '';
      document.getElementById('course-form-term').value = 'Fall 2026';
      document.getElementById('course-form-color').value = '#4F46E5';
    }

    modal.classList.add('active');
  }

  closeModal() {
    const modal = document.getElementById('course-modal');
    if (modal) modal.classList.remove('active');
  }

  handleSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('course-form-id').value;
    const code = document.getElementById('course-form-code').value.trim();
    const name = document.getElementById('course-form-name').value.trim();
    const instructor = document.getElementById('course-form-instructor').value.trim();
    const term = document.getElementById('course-form-term').value.trim();
    const color = document.getElementById('course-form-color').value;
    const description = document.getElementById('course-form-desc').value.trim();

    const courseData = {
      id: id || undefined,
      code,
      name,
      instructor,
      term,
      color,
      description
    };

    const saved = window.storage.saveCourse(courseData);
    this.closeModal();
    window.notifications.showToast(`Course "${saved.code} - ${saved.name}" saved!`, 'success');
  }

  handleDelete(id) {
    const course = window.storage.getCourse(id);
    if (!course) return;

    if (confirm(`Delete course "${course.code} - ${course.name}"? Tasks assigned to this course will become unassigned.`)) {
      window.storage.deleteCourse(id);
      window.notifications.showToast(`Deleted course "${course.code}"`, 'warning');
    }
  }
}

window.courses = new CoursesController();
