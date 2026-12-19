/**
 * Dashboard Controller - Student Task Manager
 * Powers the central command center, metrics, progress, and upcoming agenda.
 */

class DashboardController {
  constructor() {
    this.init();
  }

  init() {
    this.render();
    if (window.storage) {
      window.storage.onChange((event) => {
        this.render();
      });
    }
  }

  render() {
    if (!window.storage) return;

    this.renderHeader();
    this.renderKPIs();
    this.renderAcademicProgress();
    this.renderUpcomingDeadlines();
    this.renderTodaySchedule();
    this.renderActivityFeed();
    this.renderStreakInfo();
  }

  renderHeader() {
    const profile = window.storage.getProfile();
    const welcomeEl = document.getElementById('dashboard-welcome');
    const dateStrEl = document.getElementById('dashboard-date-str');

    if (welcomeEl && profile.name) {
      welcomeEl.textContent = `Welcome back, ${profile.name.split(' ')[0]}!`;
    }

    if (dateStrEl) {
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      dateStrEl.textContent = `Today is ${new Date().toLocaleDateString('en-US', options)}. Here is your academic focus.`;
    }
  }

  renderKPIs() {
    const tasks = window.storage.getTasks();
    const courses = window.storage.getCourses();

    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;

    // Calculate overdue (pending tasks with dueDate before now)
    const overdue = tasks.filter(t => {
      if (t.status === 'completed') return false;
      const due = new Date(`${t.dueDate}T${t.dueTime || '23:59'}:00`);
      return due < now;
    }).length;

    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const totalEl = document.getElementById('kpi-total-tasks');
    const pendingEl = document.getElementById('kpi-pending-tasks');
    const completedEl = document.getElementById('kpi-completed-tasks');
    const overdueEl = document.getElementById('kpi-overdue-tasks');
    const coursesCountEl = document.getElementById('kpi-courses-count');
    const rateEl = document.getElementById('kpi-completion-rate');

    if (totalEl) totalEl.textContent = total;
    if (pendingEl) pendingEl.textContent = pending;
    if (completedEl) completedEl.textContent = completed;
    if (overdueEl) overdueEl.textContent = overdue;
    if (coursesCountEl) coursesCountEl.textContent = `Across ${courses.length} enrolled courses`;
    if (rateEl) rateEl.textContent = `${rate}% completion rate`;

    // Update sidebar badges
    const sidePendingBadge = document.getElementById('sidebar-pending-badge');
    const sideCoursesBadge = document.getElementById('sidebar-courses-badge');
    if (sidePendingBadge) sidePendingBadge.textContent = pending;
    if (sideCoursesBadge) sideCoursesBadge.textContent = courses.length;
  }

  renderAcademicProgress() {
    const tasks = window.storage.getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    const fillEl = document.getElementById('dashboard-progress-fill');
    const textEl = document.getElementById('dashboard-progress-text');
    const pctEl = document.getElementById('dashboard-progress-pct');

    if (fillEl) fillEl.style.width = `${pct}%`;
    if (textEl) textEl.textContent = `${completed} of ${total} assignments completed`;
    if (pctEl) pctEl.textContent = `${pct}%`;
  }

  renderUpcomingDeadlines() {
    const listEl = document.getElementById('dashboard-upcoming-list');
    if (!listEl) return;

    const tasks = window.storage.getTasks();
    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    // Pending tasks sorted by dueDate and time
    const pendingTasks = tasks
      .filter(t => t.status !== 'completed')
      .sort((a, b) => {
        const da = new Date(`${a.dueDate}T${a.dueTime || '23:59'}`);
        const db = new Date(`${b.dueDate}T${b.dueTime || '23:59'}`);
        return da - db;
      })
      .slice(0, 5);

    if (pendingTasks.length === 0) {
      listEl.innerHTML = `
        <div style="padding:1.5rem; text-align:center; color:var(--text-muted); font-size:0.875rem;">
          <svg style="margin:0 auto 0.5rem; color:var(--success);" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          <p>No pending deadlines! You're on track.</p>
        </div>
      `;
      return;
    }

    const now = new Date();
    listEl.innerHTML = pendingTasks.map(t => {
      const course = courseMap[t.courseId] || { code: 'General', color: '#64748B' };
      const due = new Date(`${t.dueDate}T${t.dueTime || '23:59'}:00`);
      const isOverdue = due < now;
      const isToday = t.dueDate === now.toISOString().split('T')[0];

      let dueBadgeClass = '';
      let dueText = `${t.dueDate} ${t.dueTime ? '@ ' + t.dueTime : ''}`;
      if (isOverdue) {
        dueBadgeClass = 'overdue';
        dueText = `Overdue (${t.dueDate})`;
      } else if (isToday) {
        dueBadgeClass = 'today';
        dueText = `Today at ${t.dueTime || '23:59'}`;
      }

      return `
        <div class="task-item-mini">
          <div class="task-item-left">
            <div class="custom-checkbox" onclick="tasks.toggleComplete('${t.id}')" title="Mark complete">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div class="task-meta-mini">
              <span class="task-title-mini" onclick="tasks.openModal('${t.id}')" style="cursor:pointer;" title="${t.title}">${t.title}</span>
              <div class="task-details-mini">
                <span class="badge badge-course" style="border-left: 3px solid ${course.color};">${course.code}</span>
                <span class="due-pill ${dueBadgeClass}">&#128197; ${dueText}</span>
              </div>
            </div>
          </div>
          <span class="badge badge-priority-${t.priority}">${t.priority}</span>
        </div>
      `;
    }).join('');
  }

  renderTodaySchedule() {
    const listEl = document.getElementById('dashboard-today-schedule');
    if (!listEl) return;

    const sessions = window.storage.getStudySessions();
    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    const todayStr = new Date().toISOString().split('T')[0];
    const todaySessions = sessions.filter(s => s.date === todayStr);

    if (todaySessions.length === 0) {
      listEl.innerHTML = `
        <div style="padding:1.5rem; text-align:center; color:var(--text-muted); font-size:0.875rem;">
          <p>No study sessions scheduled for today.</p>
          <button class="btn-secondary" style="margin:0.5rem auto 0; font-size:0.75rem;" onclick="studyPlanner.openModal()">+ Schedule Now</button>
        </div>
      `;
      return;
    }

    listEl.innerHTML = todaySessions.map(s => {
      const course = courseMap[s.courseId] || { code: 'General', color: '#64748B' };
      return `
        <div class="task-item-mini">
          <div class="task-item-left">
            <div class="custom-checkbox ${s.completed ? 'checked' : ''}" onclick="studyPlanner.toggleComplete('${s.id}')" title="Toggle completed">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div class="task-meta-mini">
              <span class="task-title-mini ${s.completed ? 'completed' : ''}">${s.title}</span>
              <div class="task-details-mini">
                <span class="badge badge-course" style="border-left: 3px solid ${course.color};">${course.code}</span>
                <span>&#9200; ${s.startTime} (${s.durationMinutes} min)</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderActivityFeed() {
    const listEl = document.getElementById('dashboard-activity-feed');
    if (!listEl) return;

    const activities = window.storage.getActivities().slice(0, 4);
    if (activities.length === 0) {
      listEl.innerHTML = '<p style="font-size:0.8rem; color:var(--text-muted); text-align:center; padding:1rem;">No recent activities.</p>';
      return;
    }

    listEl.innerHTML = activities.map(act => {
      const timeAgo = this.formatTimeAgo(act.timestamp);
      return `
        <div style="display:flex; align-items:flex-start; gap:0.6rem; padding:0.4rem 0; font-size:0.8rem; border-bottom:1px solid var(--border-subtle);">
          <span style="color:var(--primary); font-size:0.9rem;">&bull;</span>
          <div style="flex:1;">
            <div style="color:var(--text-main); font-weight:500;">${act.text}</div>
            <div style="color:var(--text-dim); font-size:0.7rem; margin-top:2px;">${timeAgo}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderStreakInfo() {
    const profile = window.storage.getProfile();
    const sessions = window.storage.getStudySessions();

    // Calculate total minutes studied this week
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const weekMinutes = sessions
      .filter(s => s.completed && new Date(s.date) >= oneWeekAgo)
      .reduce((acc, curr) => acc + (parseInt(curr.durationMinutes, 10) || 0), 0);

    const weekHours = (weekMinutes / 60).toFixed(1);
    const goalHours = profile.weeklyGoalHours || 15;

    const hoursSub = document.getElementById('dashboard-study-hours-sub');
    if (hoursSub) {
      hoursSub.textContent = `${weekHours} hrs logged this week (Goal: ${goalHours}h)`;
    }
  }

  formatTimeAgo(isoString) {
    if (!isoString) return 'recently';
    const date = new Date(isoString);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);

    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  }

  handleQuickAdd(e) {
    e.preventDefault();
    const input = document.getElementById('quick-task-title');
    if (!input || !input.value.trim()) return;

    const title = input.value.trim();
    const courses = window.storage.getCourses();
    const courseId = courses.length > 0 ? courses[0].id : '';

    const today = new Date().toISOString().split('T')[0];
    const task = window.storage.saveTask({
      title,
      courseId,
      dueDate: today,
      dueTime: '23:59',
      priority: 'medium',
      status: 'pending',
      type: 'assignment'
    });

    input.value = '';
    window.notifications.showToast(`Task "${task.title}" created!`, 'success');
  }
}

window.dashboard = new DashboardController();
