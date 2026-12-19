/**
 * Calendar & Deadlines Controller - Student Task Manager
 * Features: Month and Week Views, Event Rendering, Course Color Coding, Date Jumping.
 */

class CalendarController {
  constructor() {
    this.currentDate = new Date();
    this.mode = 'month'; // 'month' | 'week'
    this.init();
  }

  init() {
    this.render();
    if (window.storage) {
      window.storage.onChange(() => {
        this.render();
      });
    }
  }

  switchMode(mode) {
    this.mode = mode;
    const btnMonth = document.getElementById('btn-cal-month');
    const btnWeek = document.getElementById('btn-cal-week');

    if (mode === 'week') {
      btnMonth?.classList.remove('active');
      btnWeek?.classList.add('active');
    } else {
      btnWeek?.classList.remove('active');
      btnMonth?.classList.add('active');
    }
    this.render();
  }

  setToday() {
    this.currentDate = new Date();
    this.render();
  }

  prevPeriod() {
    if (this.mode === 'week') {
      this.currentDate.setDate(this.currentDate.getDate() - 7);
    } else {
      this.currentDate.setMonth(this.currentDate.getMonth() - 1);
    }
    this.render();
  }

  nextPeriod() {
    if (this.mode === 'week') {
      this.currentDate.setDate(this.currentDate.getDate() + 7);
    } else {
      this.currentDate.setMonth(this.currentDate.getMonth() + 1);
    }
    this.render();
  }

  render() {
    if (this.mode === 'week') {
      this.renderWeekView();
    } else {
      this.renderMonthView();
    }
  }

  renderMonthView() {
    const gridEl = document.getElementById('calendar-days-grid');
    const labelEl = document.getElementById('cal-month-year-label');
    if (!gridEl || !window.storage) return;

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    if (labelEl) {
      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      labelEl.textContent = `${monthNames[month]} ${year}`;
    }

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const tasks = window.storage.getTasks();
    const sessions = window.storage.getStudySessions();
    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let html = '';

    // Previous month filler days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      html += `<div class="cal-day-cell other-month"><span class="cal-day-number">${dayNum}</span></div>`;
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = dateStr === todayStr;

      // Filter tasks due on this date
      const dayTasks = tasks.filter(t => t.dueDate === dateStr);
      const daySessions = sessions.filter(s => s.date === dateStr);

      const eventsHtml = [
        ...dayTasks.map(t => {
          const course = courseMap[t.courseId] || { color: '#4F46E5' };
          const isOverdue = t.status !== 'completed' && new Date(`${t.dueDate}T${t.dueTime || '23:59'}`) < today;
          const isDone = t.status === 'completed';
          let cls = 'cal-event-pill';
          if (isDone) cls += ' completed';
          else if (isOverdue) cls += ' overdue';

          return `
            <div class="${cls}" style="border-left-color: ${isOverdue ? 'var(--danger)' : course.color};" onclick="event.stopPropagation(); tasks.openModal('${t.id}')" title="${t.title} (${t.dueTime || '23:59'})">
              <span>${t.title}</span>
            </div>
          `;
        }),
        ...daySessions.map(s => {
          const course = courseMap[s.courseId] || { color: '#0EA5E9' };
          return `
            <div class="cal-event-pill" style="border-left-color:${course.color}; background:rgba(14,165,233,0.1);" onclick="event.stopPropagation(); studyPlanner.openModal('${s.id}')" title="Study: ${s.title}">
              <span>&#9200; ${s.title}</span>
            </div>
          `;
        })
      ].join('');

      html += `
        <div class="cal-day-cell ${isToday ? 'today' : ''}" onclick="calendar.handleCellClick('${dateStr}')">
          <span class="cal-day-number">${d}</span>
          <div class="cal-events-container">${eventsHtml}</div>
        </div>
      `;
    }

    // Next month filler days to complete rows (multiple of 7)
    const totalRendered = firstDayIndex + daysInMonth;
    const remaining = (7 - (totalRendered % 7)) % 7;
    for (let j = 1; j <= remaining; j++) {
      html += `<div class="cal-day-cell other-month"><span class="cal-day-number">${j}</span></div>`;
    }

    gridEl.innerHTML = html;
  }

  renderWeekView() {
    const gridEl = document.getElementById('calendar-days-grid');
    const labelEl = document.getElementById('cal-month-year-label');
    if (!gridEl || !window.storage) return;

    // Determine start of the week (Sunday)
    const curr = new Date(this.currentDate);
    const day = curr.getDay();
    const sunday = new Date(curr.setDate(curr.getDate() - day));

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      weekDays.push(d);
    }

    const startMonth = weekDays[0].toLocaleDateString('en-US', { month: 'short' });
    const endMonth = weekDays[6].toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    if (labelEl) {
      labelEl.textContent = `${startMonth} ${weekDays[0].getDate()} – ${endMonth} ${weekDays[6].getDate()}`;
    }

    const tasks = window.storage.getTasks();
    const sessions = window.storage.getStudySessions();
    const courses = window.storage.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let html = '';
    weekDays.forEach(d => {
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const isToday = dateStr === todayStr;

      const dayTasks = tasks.filter(t => t.dueDate === dateStr);
      const daySessions = sessions.filter(s => s.date === dateStr);

      const eventsHtml = [
        ...dayTasks.map(t => {
          const course = courseMap[t.courseId] || { color: '#4F46E5' };
          const isOverdue = t.status !== 'completed' && new Date(`${t.dueDate}T${t.dueTime || '23:59'}`) < today;
          const isDone = t.status === 'completed';
          let cls = 'cal-event-pill';
          if (isDone) cls += ' completed';
          else if (isOverdue) cls += ' overdue';

          return `
            <div class="${cls}" style="border-left-color: ${isOverdue ? 'var(--danger)' : course.color};" onclick="event.stopPropagation(); tasks.openModal('${t.id}')">
              <span>${t.title}</span>
            </div>
          `;
        }),
        ...daySessions.map(s => {
          const course = courseMap[s.courseId] || { color: '#0EA5E9' };
          return `
            <div class="cal-event-pill" style="border-left-color:${course.color}; background:rgba(14,165,233,0.1);" onclick="event.stopPropagation(); studyPlanner.openModal('${s.id}')">
              <span>&#9200; ${s.title}</span>
            </div>
          `;
        })
      ].join('');

      html += `
        <div class="cal-day-cell ${isToday ? 'today' : ''}" style="min-height: 220px;" onclick="calendar.handleCellClick('${dateStr}')">
          <span class="cal-day-number">${d.getDate()}</span>
          <div class="cal-events-container" style="max-height: 180px;">${eventsHtml}</div>
        </div>
      `;
    });

    gridEl.innerHTML = html;
  }

  handleCellClick(dateStr) {
    if (window.tasks) {
      window.tasks.openModal();
      const dateInput = document.getElementById('task-form-date');
      if (dateInput) dateInput.value = dateStr;
    }
  }
}

window.calendar = new CalendarController();
