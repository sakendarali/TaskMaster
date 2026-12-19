/**
 * Notifications & Alert Center - Student Task Manager
 * Handles browser push notifications, in-app notification center, toast alerts, and Web Audio chimes.
 */

class NotificationManager {
  constructor() {
    this.alerts = [];
    this.audioCtx = null;
    this.init();
  }

  init() {
    this.evaluateAlerts();
    // Re-evaluate whenever storage changes
    if (window.storage) {
      window.storage.onChange(() => {
        this.evaluateAlerts();
      });
    }

    // Check periodically every 5 minutes
    setInterval(() => this.evaluateAlerts(), 5 * 60 * 1000);
  }

  // Synthesize clean audio chimes using HTML5 Web Audio API
  playChime(type = 'bell') {
    const prefs = window.storage ? window.storage.getPreferences() : { soundEnabled: true };
    if (!prefs.soundEnabled) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (type === 'success') {
        // High upbeat two-tone chord
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      } else if (type === 'alarm') {
        // Pomodoro interval end chime
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.15); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.3); // G5
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else {
        // Gentle ping
        osc.type = 'sine';
        osc.frequency.setValueAtTime(700, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch (e) {
      console.warn('Audio feedback failed:', e);
    }
  }

  evaluateAlerts() {
    if (!window.storage) return;

    const tasks = window.storage.getTasks();
    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c.code]));

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const alerts = [];

    tasks.forEach(task => {
      if (task.status === 'completed') return;

      const dueDateTime = new Date(`${task.dueDate}T${task.dueTime || '23:59'}:00`);
      const diffMs = dueDateTime - now;
      const diffHours = diffMs / (1000 * 60 * 60);

      const courseCode = courseMap[task.courseId] || 'Course';

      if (diffHours < 0) {
        // Overdue!
        alerts.push({
          id: 'alert_overdue_' + task.id,
          taskId: task.id,
          title: `Overdue: ${task.title}`,
          message: `Was due on ${task.dueDate} at ${task.dueTime || '23:59'} (${courseCode})`,
          level: 'danger',
          timestamp: task.dueDate
        });
      } else if (task.dueDate === todayStr) {
        // Due today
        alerts.push({
          id: 'alert_today_' + task.id,
          taskId: task.id,
          title: `Due Today: ${task.title}`,
          message: `Due at ${task.dueTime || '23:59'} (${courseCode})`,
          level: 'warning',
          timestamp: task.dueTime
        });
      } else if (diffHours <= 48) {
        // Due soon
        alerts.push({
          id: 'alert_soon_' + task.id,
          taskId: task.id,
          title: `Due Soon: ${task.title}`,
          message: `Due in ${Math.round(diffHours)} hours (${courseCode})`,
          level: 'info',
          timestamp: task.dueDate
        });
      }
    });

    this.alerts = alerts;
    this.renderNotificationCenter();
  }

  renderNotificationCenter() {
    const listEl = document.getElementById('notifications-list');
    const dotEl = document.getElementById('notif-dot');

    if (dotEl) {
      dotEl.style.display = this.alerts.length > 0 ? 'block' : 'none';
    }

    if (!listEl) return;

    if (this.alerts.length === 0) {
      listEl.innerHTML = `
        <div style="padding:2rem 1rem; text-align:center; color:var(--text-muted); font-size:0.85rem;">
          <svg style="margin:0 auto 0.5rem; color:var(--success);" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          <p><strong>All caught up!</strong></p>
          <p style="font-size:0.75rem;">No impending deadlines or overdue tasks.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = this.alerts.map(a => {
      const dotColor = a.level === 'danger' ? 'var(--danger)' : (a.level === 'warning' ? 'var(--warning)' : 'var(--info)');
      return `
        <div class="notif-item" onclick="notifications.handleItemClick('${a.taskId}')" style="cursor:pointer;">
          <span class="notif-dot" style="background:${dotColor};"></span>
          <div class="notif-content">
            <div class="notif-text"><strong>${a.title}</strong></div>
            <div class="notif-time">${a.message}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  handleItemClick(taskId) {
    this.togglePopover(false);
    if (window.app) window.app.navigate('tasks');
    if (window.tasks && taskId) {
      setTimeout(() => tasks.openModal(taskId), 100);
    }
  }

  togglePopover(forceState) {
    const popover = document.getElementById('notifications-popover');
    if (!popover) return;
    const shouldOpen = forceState !== undefined ? forceState : !popover.classList.contains('active');
    if (shouldOpen) {
      this.evaluateAlerts();
      popover.classList.add('active');
    } else {
      popover.classList.remove('active');
    }
  }

  // Toast Notification Message
  showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="18" height="18" style="color:var(--success);flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
    } else if (type === 'danger') {
      iconSvg = '<svg width="18" height="18" style="color:var(--danger);flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg width="18" height="18" style="color:var(--warning);flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    } else {
      iconSvg = '<svg width="18" height="18" style="color:var(--primary);flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    }

    toast.innerHTML = `
      ${iconSvg}
      <span style="flex:1;">${message}</span>
    `;

    container.appendChild(toast);

    if (type === 'success') {
      this.playChime('success');
    }

    setTimeout(() => {
      toast.style.transition = 'all 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, duration);
  }

  // Request browser Notification API
  async requestBrowserPermission() {
    if (!('Notification' in window)) {
      this.showToast('Browser notifications not supported in this browser.', 'warning');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        this.showToast('Browser notifications successfully enabled!', 'success');
        new Notification('Student Task Manager', {
          body: 'You will now receive desktop alerts for imminent assignment deadlines.',
          icon: 'assets/icons/icon.svg'
        });
      } else {
        this.showToast('Notification permission was dismissed or blocked.', 'warning');
      }
    } catch (err) {
      console.error(err);
    }
  }
}

window.notifications = new NotificationManager();
