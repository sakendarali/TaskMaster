/**
 * Main Application Hub - Student Task Manager
 * Handles navigation routing, theme toggle, keyboard shortcuts, profile, and PWA registration.
 */

class AppController {
  constructor() {
    this.currentView = 'dashboard';
    this.authKey = 'stm_auth_session';
    this.demoEmail = 'sakendar.ali@university.edu';
    this.demoPassword = 'demo1234';
    this.init();
  }

  init() {
    this.setupTheme();
    this.setupRouting();
    this.setupKeyboardShortcuts();
    this.loadProfile();
    this.setupAuthGate();
    this.registerServiceWorker();
  }

  // Demo Authentication Gate & Home Page
  setupAuthGate() {
    const homePage = document.getElementById('home-page');
    const loginScreen = document.getElementById('login-screen');
    const session = localStorage.getItem(this.authKey);

    if (session) {
      if (homePage) homePage.classList.add('hidden');
      if (loginScreen) loginScreen.classList.add('hidden');
    } else {
      if (homePage) homePage.classList.remove('hidden');
      if (loginScreen) loginScreen.classList.add('hidden');
    }
  }

  showHomePage(preserveScroll = false) {
    const homePage = document.getElementById('home-page');
    const loginScreen = document.getElementById('login-screen');
    if (homePage) {
      homePage.classList.remove('hidden');
      if (!preserveScroll) homePage.scrollTop = 0;
    }
    if (loginScreen) loginScreen.classList.add('hidden');
    if (!preserveScroll && window.location.hash !== '#home') {
      window.location.hash = 'home';
    }
  }

  openLoginScreen() {
    const loginScreen = document.getElementById('login-screen');
    const errEl = document.getElementById('login-error');
    if (errEl) errEl.hidden = true;
    if (loginScreen) loginScreen.classList.remove('hidden');
  }

  closeLoginScreen() {
    const loginScreen = document.getElementById('login-screen');
    if (loginScreen) loginScreen.classList.add('hidden');
  }

  fillDemoCredentials() {
    const emailEl = document.getElementById('login-email');
    const passEl = document.getElementById('login-password');
    const errEl = document.getElementById('login-error');
    if (emailEl) emailEl.value = this.demoEmail;
    if (passEl) passEl.value = this.demoPassword;
    if (errEl) errEl.hidden = true;
  }

  handleDemoLogin(e) {
    e.preventDefault();
    const email = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
    const password = document.getElementById('login-password')?.value || '';
    const errEl = document.getElementById('login-error');

    const profileEmail = (window.storage?.getProfile()?.email || this.demoEmail).toLowerCase();
    const validEmail = email === this.demoEmail || email === profileEmail;
    const validPassword = password === this.demoPassword;

    if (!validEmail || !validPassword) {
      if (errEl) {
        errEl.textContent = 'Invalid email or password. Use the demo credentials below or click "Continue as Demo Student".';
        errEl.hidden = false;
      }
      return;
    }

    if (errEl) errEl.hidden = true;
    this.completeSignIn(email);
  }

  loginAsDemo() {
    this.fillDemoCredentials();
    this.completeSignIn(this.demoEmail);
  }

  completeSignIn(email) {
    localStorage.setItem(this.authKey, JSON.stringify({
      email,
      signedInAt: new Date().toISOString()
    }));
    const homePage = document.getElementById('home-page');
    const loginScreen = document.getElementById('login-screen');
    if (homePage) homePage.classList.add('hidden');
    if (loginScreen) loginScreen.classList.add('hidden');
    this.loadProfile();
    this.navigate('dashboard');
    if (window.notifications) {
      const name = window.storage?.getProfile()?.name || 'Sakendar Ali';
      window.notifications.showToast(`Signed in as ${name}`, 'success');
    }
  }

  logout() {
    localStorage.removeItem(this.authKey);
    const homePage = document.getElementById('home-page');
    const loginScreen = document.getElementById('login-screen');
    if (loginScreen) loginScreen.classList.add('hidden');
    if (homePage) {
      homePage.classList.remove('hidden');
      homePage.scrollTop = 0;
    }
    const passEl = document.getElementById('login-password');
    if (passEl) passEl.value = '';
    const errEl = document.getElementById('login-error');
    if (errEl) errEl.hidden = true;
    this.toggleSidebar(false);
    window.location.hash = 'home';
    if (window.notifications) {
      window.notifications.showToast('Signed out of demo session.', 'info');
    }
  }

  // View Navigation
  navigate(viewName) {
    const validViews = ['dashboard', 'tasks', 'courses', 'calendar', 'study', 'analytics', 'settings'];
    if (!validViews.includes(viewName)) viewName = 'dashboard';

    this.currentView = viewName;
    window.location.hash = viewName;

    // Switch view section visibility
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.remove('active');
    });
    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) targetSection.classList.add('active');

    // Update sidebar navigation links
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Close mobile drawer if open
    this.toggleSidebar(false);

    // Refresh charts if entering analytics view
    if (viewName === 'analytics' && window.analytics) {
      setTimeout(() => window.analytics.renderCharts(), 50);
    }
  }

  setupRouting() {
    const homeHashes = ['home', 'home-features', 'home-workflow', 'home-cta'];

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      const hasSession = !!localStorage.getItem(this.authKey);
      if (homeHashes.includes(hash)) {
        if (!hasSession) {
          this.showHomePage(hash !== 'home');
          if (hash !== 'home') {
            document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        } else {
          this.navigate('dashboard');
        }
        return;
      }
      if (!hasSession) {
        if (window.location.hash !== '#home') window.location.hash = 'home';
        return;
      }
      if (hash) this.navigate(hash);
    });

    // Smooth scrolling for Home Page anchor links
    document.querySelectorAll('.home-nav-links a').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#home-')) {
          e.preventDefault();
          const id = href.slice(1);
          window.location.hash = id;
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Initial route
    const hasSession = !!localStorage.getItem(this.authKey);
    const initial = window.location.hash.replace('#', '');
    if (!hasSession) {
      if (homeHashes.includes(initial) && initial !== 'home') {
        setTimeout(() => {
          document.getElementById(initial)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      } else {
        window.location.hash = 'home';
      }
    } else {
      this.navigate(!initial || homeHashes.includes(initial) ? 'dashboard' : initial);
    }

    // Attach click listeners to sidebar links
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        const view = link.getAttribute('data-view');
        if (view) {
          e.preventDefault();
          this.navigate(view);
        }
      });
    });
  }

  toggleSidebar(forceState) {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (!sidebar || !backdrop) return;

    const isOpen = forceState !== undefined ? forceState : !sidebar.classList.contains('open');
    if (isOpen) {
      sidebar.classList.add('open');
      backdrop.classList.add('active');
    } else {
      sidebar.classList.remove('open');
      backdrop.classList.remove('active');
    }
  }

  // Theme Management
  setupTheme() {
    const prefs = window.storage ? window.storage.getPreferences() : {};
    const theme = prefs.theme || 'light';
    this.applyTheme(theme);
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);

    if (window.storage) {
      window.storage.savePreferences({ theme: next });
    }
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    const toggleCheckbox = document.getElementById('setting-darkmode-toggle');

    if (theme === 'dark') {
      if (sunIcon) sunIcon.style.display = 'none';
      if (moonIcon) moonIcon.style.display = 'block';
      if (toggleCheckbox) toggleCheckbox.checked = true;
    } else {
      if (sunIcon) sunIcon.style.display = 'block';
      if (moonIcon) moonIcon.style.display = 'none';
      if (toggleCheckbox) toggleCheckbox.checked = false;
    }

    // Re-render charts for color sync
    if (window.analytics) {
      setTimeout(() => window.analytics.renderCharts(), 50);
    }
  }

  // Keyboard Shortcuts
  setupKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Ignore shortcuts while home page or demo login screen is visible
      const homePage = document.getElementById('home-page');
      const loginScreen = document.getElementById('login-screen');
      if ((homePage && !homePage.classList.contains('hidden')) ||
          (loginScreen && !loginScreen.classList.contains('hidden'))) return;

      // Ignore if user is currently inside an input, select, or textarea
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        if (e.key === 'Escape') {
          e.target.blur();
          this.closeAllModals();
        }
        return;
      }

      if (e.key === 'Escape') {
        this.closeAllModals();
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) searchInput.focus();
        return;
      }

      const key = e.key.toLowerCase();
      if (key === '?') {
        this.openShortcutsModal();
      } else if (key === 'n') {
        e.preventDefault();
        if (window.tasks) window.tasks.openModal();
      } else if (key === 'd') {
        this.navigate('dashboard');
      } else if (key === 't') {
        this.navigate('tasks');
      } else if (key === 'c') {
        this.navigate('courses');
      } else if (key === 'l') {
        this.navigate('calendar');
      } else if (key === 's') {
        this.navigate('study');
      } else if (key === 'a') {
        this.navigate('analytics');
      }
    });
  }

  closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    if (window.notifications) window.notifications.togglePopover(false);
    this.toggleSidebar(false);
  }

  openShortcutsModal() {
    const modal = document.getElementById('shortcuts-modal');
    if (modal) modal.classList.add('active');
  }

  closeShortcutsModal() {
    const modal = document.getElementById('shortcuts-modal');
    if (modal) modal.classList.remove('active');
  }

  // Profile Management
  loadProfile() {
    if (!window.storage) return;
    const profile = window.storage.getProfile();

    const usernameEl = document.getElementById('sidebar-username');
    const subtextEl = document.getElementById('sidebar-subtext');
    const avatarEl = document.getElementById('sidebar-avatar');

    if (usernameEl && profile.name) usernameEl.textContent = profile.name;
    if (subtextEl) {
      subtextEl.textContent = `${profile.semester || 'Student'} • ${profile.major || 'Academic'}`;
    }
    if (avatarEl && profile.name) {
      const initials = profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      avatarEl.textContent = initials;
    }

    // Prefill settings form
    const nameInput = document.getElementById('setting-profile-name');
    const uniInput = document.getElementById('setting-profile-uni');
    const majorInput = document.getElementById('setting-profile-major');
    const semInput = document.getElementById('setting-profile-semester');
    const goalInput = document.getElementById('setting-profile-study-goal');
    const gpaInput = document.getElementById('setting-profile-gpa');

    if (nameInput) nameInput.value = profile.name || '';
    if (uniInput) uniInput.value = profile.university || '';
    if (majorInput) majorInput.value = profile.major || '';
    if (semInput) semInput.value = profile.semester || '';
    if (goalInput) goalInput.value = profile.weeklyGoalHours || 15;
    if (gpaInput) gpaInput.value = profile.targetGpa || '3.90';
  }

  saveProfileSettings(e) {
    e.preventDefault();
    const updated = {
      name: document.getElementById('setting-profile-name')?.value.trim(),
      university: document.getElementById('setting-profile-uni')?.value.trim(),
      major: document.getElementById('setting-profile-major')?.value.trim(),
      semester: document.getElementById('setting-profile-semester')?.value.trim(),
      weeklyGoalHours: parseFloat(document.getElementById('setting-profile-study-goal')?.value) || 15,
      targetGpa: document.getElementById('setting-profile-gpa')?.value.trim()
    };

    window.storage.saveProfile(updated);
    this.loadProfile();
    window.notifications.showToast('Profile information saved successfully!', 'success');
  }

  switchSettingsPanel(panelId) {
    document.querySelectorAll('.settings-nav-btn').forEach(btn => {
      if (btn.getAttribute('data-panel') === panelId) btn.classList.add('active');
      else btn.classList.remove('active');
    });

    document.querySelectorAll('.settings-panel').forEach(panel => {
      panel.classList.remove('active');
    });

    const target = document.getElementById(`settings-panel-${panelId}`);
    if (target) target.classList.add('active');
  }

  savePreferences() {
    const sound = document.getElementById('setting-sound-toggle')?.checked;
    window.storage.savePreferences({ soundEnabled: sound });
    window.notifications.showToast('Preferences updated', 'info');
  }

  // Backup & Restore
  exportBackupJSON() {
    const jsonStr = window.storage.exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskmaster_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.notifications.showToast('Backup JSON downloaded successfully!', 'success');
  }

  importBackupJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = window.storage.importDataJSON(event.target.result);
      if (res.success) {
        window.notifications.showToast('Data restored from backup!', 'success');
        setTimeout(() => window.location.reload(), 600);
      } else {
        window.notifications.showToast(`Import error: ${res.error}`, 'danger');
      }
    };
    reader.readAsText(file);
  }

  resetDemoData() {
    if (confirm('Reset application to original sample demo data? Your custom tasks will be overwritten.')) {
      window.storage.resetToDemoData();
      window.notifications.showToast('Reset to demo data complete!', 'success');
      setTimeout(() => window.location.reload(), 500);
    }
  }

  clearAllData() {
    if (confirm('Are you absolutely sure you want to permanently delete all courses, assignments, and study logs? This cannot be undone.')) {
      window.storage.clearAllData();
      window.notifications.showToast('All data has been cleared.', 'warning');
      setTimeout(() => window.location.reload(), 500);
    }
  }

  // PWA Support
  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then(reg => {
            console.log('TaskMaster PWA Service Worker registered:', reg.scope);
          })
          .catch(err => {
            console.warn('Service Worker registration skipped or failed:', err);
          });
      });
    }
  }
}

// Global Application Instance
window.app = new AppController();
