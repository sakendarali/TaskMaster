/**
 * Study Planner & Pomodoro Timer Controller - Student Task Manager
 * Features: Session Scheduling, Circular Pomodoro Timer, Intervals, Audio Alarms, Auto-logging.
 */

class StudyPlannerController {
  constructor() {
    this.timerMode = 'work'; // 'work' | 'short' | 'long'
    this.timeLeft = 25 * 60; // in seconds
    this.totalDuration = 25 * 60;
    this.timerInterval = null;
    this.isRunning = false;
    this.completedCyclesToday = 0;
    this.circumference = 2 * Math.PI * 100; // r=100 -> ~628.3

    this.init();
  }

  init() {
    this.populateCourseSelect();
    this.renderSessions();
    this.updateTimerDisplay();

    if (window.storage) {
      window.storage.onChange((event) => {
        if (event === 'study_sessions_changed' || event === 'courses_changed') {
          this.populateCourseSelect();
          this.renderSessions();
        }
      });
    }
  }

  populateCourseSelect() {
    if (!window.storage) return;
    const courses = window.storage.getCourses();
    const select = document.getElementById('study-form-course');
    if (select) {
      select.innerHTML = '<option value="">-- General / Independent Study --</option>' +
        courses.map(c => `<option value="${c.id}">${c.code} - ${c.name}</option>`).join('');
    }
  }

  renderSessions() {
    const listEl = document.getElementById('study-sessions-list');
    if (!listEl || !window.storage) return;

    const sessions = window.storage.getStudySessions();
    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    if (sessions.length === 0) {
      listEl.innerHTML = `
        <div style="padding:2rem; text-align:center; color:var(--text-muted); font-size:0.875rem;">
          <p>No study sessions planned yet.</p>
          <button class="btn-primary" style="margin:0.75rem auto 0; font-size:0.8rem;" onclick="studyPlanner.openModal()">+ Schedule a Session</button>
        </div>
      `;
      return;
    }

    // Sort by date ascending
    const sorted = [...sessions].sort((a, b) => new Date(`${a.date}T${a.startTime || '00:00'}`) - new Date(`${b.date}T${b.startTime || '00:00'}`));

    listEl.innerHTML = sorted.map(s => {
      const course = courseMap[s.courseId] || { code: 'General', color: '#64748B' };
      const isDone = Boolean(s.completed);

      return `
        <div class="task-item-mini" style="align-items:flex-start;">
          <div class="task-item-left" style="align-items:flex-start;">
            <div class="custom-checkbox ${isDone ? 'checked' : ''}" style="margin-top:2px;" onclick="studyPlanner.toggleComplete('${s.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div class="task-meta-mini">
              <span class="task-title-mini ${isDone ? 'completed' : ''}" onclick="studyPlanner.openModal('${s.id}')" style="cursor:pointer; font-weight:600;">${s.title}</span>
              <div class="task-details-mini" style="margin-top:0.35rem;">
                <span class="badge badge-course" style="border-left: 3px solid ${course.color};">${course.code}</span>
                <span>&#128197; ${s.date} @ ${s.startTime || '12:00'}</span>
                <span>&#9200; ${s.durationMinutes} min</span>
              </div>
              ${s.notes ? `<p style="font-size:0.75rem; color:var(--text-muted); margin-top:0.35rem; line-height:1.3;">${s.notes}</p>` : ''}
            </div>
          </div>
          <div style="display:flex; gap:0.25rem;">
            <button class="action-icon-btn" onclick="studyPlanner.openModal('${s.id}')" title="Edit">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="action-icon-btn delete" onclick="studyPlanner.handleDelete('${s.id}')" title="Delete">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Pomodoro Controls
  setMode(mode) {
    this.pauseTimer();
    this.timerMode = mode;

    document.querySelectorAll('.pomo-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`pomo-tab-${mode}`)?.classList.add('active');

    const prefs = window.storage ? window.storage.getPreferences() : {};
    let minutes = 25;
    if (mode === 'work') minutes = prefs.pomodoroWorkTime || 25;
    else if (mode === 'short') minutes = prefs.pomodoroShortBreak || 5;
    else if (mode === 'long') minutes = prefs.pomodoroLongBreak || 15;

    this.timeLeft = minutes * 60;
    this.totalDuration = minutes * 60;
    this.updateTimerDisplay();
  }

  toggleTimer() {
    if (this.isRunning) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  }

  startTimer() {
    if (this.isRunning) return;
    this.isRunning = true;

    const btn = document.getElementById('pomo-toggle-btn');
    if (btn) {
      btn.textContent = 'Pause';
      btn.style.background = 'var(--warning)';
    }

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimerDisplay();

      if (this.timeLeft <= 0) {
        this.handleTimerComplete();
      }
    }, 1000);
  }

  pauseTimer() {
    this.isRunning = false;
    clearInterval(this.timerInterval);
    const btn = document.getElementById('pomo-toggle-btn');
    if (btn) {
      btn.textContent = 'Start Focus';
      btn.style.background = 'var(--primary)';
    }
  }

  resetTimer() {
    this.pauseTimer();
    this.setMode(this.timerMode);
  }

  skipTimer() {
    this.pauseTimer();
    if (this.timerMode === 'work') {
      this.setMode('short');
    } else {
      this.setMode('work');
    }
  }

  handleTimerComplete() {
    this.pauseTimer();
    window.notifications.playChime('alarm');

    if (this.timerMode === 'work') {
      this.completedCyclesToday++;
      const counterEl = document.getElementById('pomo-cycles-count');
      if (counterEl) counterEl.textContent = this.completedCyclesToday;

      window.notifications.showToast('🎉 Work interval complete! Take a well-deserved break.', 'success');

      // Auto-log completed study minutes
      if (window.storage) {
        window.storage.logActivity(`Completed 25-minute Pomodoro focus cycle (#${this.completedCyclesToday})`, 'pomodoro');
      }

      // Auto switch to break
      const nextMode = (this.completedCyclesToday % 4 === 0) ? 'long' : 'short';
      this.setMode(nextMode);
    } else {
      window.notifications.showToast('🔔 Break is over! Ready to focus again?', 'info');
      this.setMode('work');
    }
  }

  updateTimerDisplay() {
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const textEl = document.getElementById('pomo-timer-display');
    if (textEl) textEl.textContent = timeFormatted;

    // Update circular SVG ring
    const ring = document.getElementById('pomo-progress-ring');
    if (ring && this.totalDuration > 0) {
      const fraction = this.timeLeft / this.totalDuration;
      const offset = this.circumference * (1 - fraction);
      ring.style.strokeDashoffset = offset;
    }
  }

  // Modal handlers
  openModal(sessionId = null) {
    const modal = document.getElementById('study-modal');
    const titleEl = document.getElementById('study-modal-title');
    const form = document.getElementById('study-modal-form');
    this.populateCourseSelect();

    if (sessionId) {
      const s = window.storage.getStudySessions().find(item => item.id === sessionId);
      if (!s) return;

      titleEl.textContent = 'Edit Study Session';
      document.getElementById('study-form-id').value = s.id;
      document.getElementById('study-form-title').value = s.title || '';
      document.getElementById('study-form-course').value = s.courseId || '';
      document.getElementById('study-form-date').value = s.date || '';
      document.getElementById('study-form-time').value = s.startTime || '14:00';
      document.getElementById('study-form-duration').value = s.durationMinutes || 60;
      document.getElementById('study-form-notes').value = s.notes || '';
    } else {
      titleEl.textContent = 'Schedule Study Session';
      form.reset();
      document.getElementById('study-form-id').value = '';
      document.getElementById('study-form-date').value = new Date().toISOString().split('T')[0];
      document.getElementById('study-form-time').value = '14:00';
      document.getElementById('study-form-duration').value = '60';
    }

    modal.classList.add('active');
  }

  closeModal() {
    const modal = document.getElementById('study-modal');
    if (modal) modal.classList.remove('active');
  }

  handleSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('study-form-id').value;
    const title = document.getElementById('study-form-title').value.trim();
    const courseId = document.getElementById('study-form-course').value;
    const date = document.getElementById('study-form-date').value;
    const startTime = document.getElementById('study-form-time').value;
    const durationMinutes = parseInt(document.getElementById('study-form-duration').value, 10) || 60;
    const notes = document.getElementById('study-form-notes').value.trim();

    const sessionData = {
      id: id || undefined,
      title,
      courseId,
      date,
      startTime,
      durationMinutes,
      notes
    };

    const saved = window.storage.saveStudySession(sessionData);
    this.closeModal();
    window.notifications.showToast(`Study session "${saved.title}" scheduled!`, 'success');
  }

  toggleComplete(id) {
    const s = window.storage.toggleStudySession(id);
    if (s) {
      window.notifications.showToast(s.completed ? `Completed study session "${s.title}"` : `Marked "${s.title}" as upcoming`, 'success');
    }
  }

  handleDelete(id) {
    const sessions = window.storage.getStudySessions();
    const s = sessions.find(item => item.id === id);
    if (!s) return;

    if (confirm(`Delete study session "${s.title}"?`)) {
      window.storage.deleteStudySession(id);
      window.notifications.showToast(`Deleted study session "${s.title}"`, 'warning');
    }
  }
}

window.studyPlanner = new StudyPlannerController();
