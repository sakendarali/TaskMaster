/**
 * Reports & Analytics Controller - Student Task Manager
 * Powers visual charts, productivity insights, and metrics using native Canvas 2D.
 */

class AnalyticsController {
  constructor() {
    this.init();
  }

  init() {
    this.render();

    if (window.storage) {
      window.storage.onChange(() => {
        this.render();
      });
    }

    window.addEventListener('resize', () => {
      this.renderCharts();
    });
  }

  render() {
    if (!window.storage) return;
    this.renderSummaryKPIs();
    this.renderCharts();
  }

  renderSummaryKPIs() {
    const tasks = window.storage.getTasks();
    const courses = window.storage.getCourses();
    const sessions = window.storage.getStudySessions();

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const rate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalMinutes = sessions
      .filter(s => s.completed)
      .reduce((acc, curr) => acc + (parseInt(curr.durationMinutes, 10) || 0), 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;

    const rateEl = document.getElementById('analytics-rate');
    const hoursEl = document.getElementById('analytics-study-hours');
    const coursesEl = document.getElementById('analytics-courses-count');
    const highEl = document.getElementById('analytics-high-priority');

    if (rateEl) rateEl.textContent = `${rate}%`;
    if (hoursEl) hoursEl.textContent = `${totalHours}h`;
    if (coursesEl) coursesEl.textContent = courses.length;
    if (highEl) highEl.textContent = highPriority;
  }

  setupCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = (rect.width || 320) * dpr;
    canvas.height = (rect.height || 220) * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx, width: rect.width || 320, height: rect.height || 220 };
  }

  renderCharts() {
    this.drawStudyHoursBarChart();
    this.drawCompletionDonutChart();
    this.drawCourseWorkloadChart();
    this.drawPriorityChart();
  }

  // 1. Weekly Study Hours Bar Chart
  drawStudyHoursBarChart() {
    const setup = this.setupCanvas('chart-study-hours');
    if (!setup) return;
    const { ctx, width, height } = setup;

    const sessions = window.storage.getStudySessions().filter(s => s.completed);
    const days = [];
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const minutes = sessions
        .filter(s => s.date === dateStr)
        .reduce((sum, curr) => sum + (parseInt(curr.durationMinutes, 10) || 0), 0);
      days.push({
        label: dayLabels[d.getDay()],
        hours: minutes / 60
      });
    }

    const padding = { top: 20, bottom: 35, left: 35, right: 15 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxVal = Math.max(4, ...days.map(d => d.hours));

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw gridlines
    ctx.strokeStyle = 'rgba(150, 150, 150, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      const val = ((maxVal / 4) * (4 - i)).toFixed(1);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '10px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(val + 'h', padding.left - 6, y + 3);
    }

    // Draw Bars
    const barWidth = Math.min(28, (chartW / days.length) * 0.55);
    const step = chartW / days.length;

    days.forEach((day, idx) => {
      const barH = (day.hours / maxVal) * chartH;
      const x = padding.left + step * idx + (step - barWidth) / 2;
      const y = padding.top + (chartH - barH);

      // Gradient Fill
      const grad = ctx.createLinearGradient(0, y, 0, y + barH);
      grad.addColorStop(0, '#4F46E5');
      grad.addColorStop(1, '#818CF8');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, Math.max(2, barH), [4, 4, 0, 0]);
      ctx.fill();

      // Label
      ctx.fillStyle = '#64748B';
      ctx.font = '11px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(day.label, x + barWidth / 2, height - 12);
    });
  }

  // 2. Completion Donut Chart
  drawCompletionDonutChart() {
    const setup = this.setupCanvas('chart-completion-donut');
    if (!setup) return;
    const { ctx, width, height } = setup;

    const tasks = window.storage.getTasks();
    const now = new Date();
    const completed = tasks.filter(t => t.status === 'completed').length;
    const overdue = tasks.filter(t => t.status !== 'completed' && new Date(`${t.dueDate}T${t.dueTime || '23:59'}`) < now).length;
    const inProgress = tasks.filter(t => t.status === 'in-progress' && new Date(`${t.dueDate}T${t.dueTime || '23:59'}`) >= now).length;
    const pending = tasks.filter(t => t.status === 'pending' && new Date(`${t.dueDate}T${t.dueTime || '23:59'}`) >= now).length;

    const total = tasks.length || 1;
    const slices = [
      { label: 'Completed', val: completed, color: '#16A34A' },
      { label: 'In Progress', val: inProgress, color: '#0EA5E9' },
      { label: 'Pending', val: pending, color: '#94A3B8' },
      { label: 'Overdue', val: overdue, color: '#DC2626' }
    ];

    ctx.clearRect(0, 0, width, height);

    const centerX = width * 0.38;
    const centerY = height * 0.5;
    const radius = Math.min(centerX, centerY) - 15;
    const innerRadius = radius * 0.65;

    let startAngle = -Math.PI / 2;

    slices.forEach(s => {
      const sliceAngle = (s.val / total) * 2 * Math.PI;
      if (sliceAngle > 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = s.color;
        ctx.fill();
        startAngle += sliceAngle;
      }
    });

    // Center Percentage
    const pct = Math.round((completed / total) * 100);
    ctx.fillStyle = '#0F172A';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
    ctx.font = 'bold 20px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${pct}%`, centerX, centerY + 2);
    ctx.font = '10px -apple-system, sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Finished', centerX, centerY + 18);

    // Legend
    let legendY = height * 0.22;
    const legendX = width * 0.68;
    slices.forEach(s => {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(legendX, legendY, 5, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = isDark ? '#E2E8F0' : '#334155';
      ctx.font = '11px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${s.label}: ${s.val}`, legendX + 10, legendY + 4);
      legendY += 24;
    });
  }

  // 3. Course Workload Chart
  drawCourseWorkloadChart() {
    const setup = this.setupCanvas('chart-course-workload');
    if (!setup) return;
    const { ctx, width, height } = setup;

    const courses = window.storage.getCourses();
    const tasks = window.storage.getTasks();

    const data = courses.map(c => ({
      label: c.code,
      color: c.color || '#4F46E5',
      count: tasks.filter(t => t.courseId === c.id).length
    })).slice(0, 5);

    ctx.clearRect(0, 0, width, height);

    if (data.length === 0) {
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'center';
      ctx.font = '12px -apple-system, sans-serif';
      ctx.fillText('No courses available', width / 2, height / 2);
      return;
    }

    const padding = { top: 20, bottom: 25, left: 65, right: 35 };
    const chartW = width - padding.left - padding.right;
    const rowH = (height - padding.top - padding.bottom) / data.length;
    const maxVal = Math.max(1, ...data.map(d => d.count));
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    data.forEach((d, idx) => {
      const y = padding.top + rowH * idx;
      const barW = (d.count / maxVal) * chartW;

      // Label
      ctx.fillStyle = isDark ? '#E2E8F0' : '#334155';
      ctx.font = 'bold 11px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(d.label, padding.left - 10, y + rowH / 2 + 3);

      // Background Track
      ctx.fillStyle = 'rgba(150, 150, 150, 0.12)';
      ctx.beginPath();
      ctx.roundRect(padding.left, y + rowH * 0.2, chartW, rowH * 0.6, 4);
      ctx.fill();

      // Bar Fill
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.roundRect(padding.left, y + rowH * 0.2, Math.max(4, barW), rowH * 0.6, 4);
      ctx.fill();

      // Count text
      ctx.fillStyle = isDark ? '#E2E8F0' : '#475569';
      ctx.font = '10px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(d.count), padding.left + barW + 6, y + rowH / 2 + 3);
    });
  }

  // 4. Priority Distribution Bar
  drawPriorityChart() {
    const setup = this.setupCanvas('chart-priority-distribution');
    if (!setup) return;
    const { ctx, width, height } = setup;

    const tasks = window.storage.getTasks();
    const high = tasks.filter(t => t.priority === 'high').length;
    const med = tasks.filter(t => t.priority === 'medium').length;
    const low = tasks.filter(t => t.priority === 'low').length;

    const items = [
      { label: 'High Priority', count: high, color: '#DC2626' },
      { label: 'Medium Priority', count: med, color: '#F59E0B' },
      { label: 'Low Priority', count: low, color: '#0EA5E9' }
    ];

    ctx.clearRect(0, 0, width, height);

    const padding = { top: 25, bottom: 25, left: 100, right: 40 };
    const chartW = width - padding.left - padding.right;
    const rowH = (height - padding.top - padding.bottom) / items.length;
    const maxVal = Math.max(1, high, med, low);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    items.forEach((item, idx) => {
      const y = padding.top + rowH * idx;
      const barW = (item.count / maxVal) * chartW;

      ctx.fillStyle = isDark ? '#E2E8F0' : '#334155';
      ctx.font = '11px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(item.label, padding.left - 10, y + rowH / 2 + 3);

      ctx.fillStyle = 'rgba(150, 150, 150, 0.12)';
      ctx.beginPath();
      ctx.roundRect(padding.left, y + rowH * 0.25, chartW, rowH * 0.5, 4);
      ctx.fill();

      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.roundRect(padding.left, y + rowH * 0.25, Math.max(4, barW), rowH * 0.5, 4);
      ctx.fill();

      ctx.fillStyle = item.color;
      ctx.font = 'bold 11px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(item.count), padding.left + barW + 8, y + rowH / 2 + 4);
    });
  }
}

window.analytics = new AnalyticsController();
