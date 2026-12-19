/**
 * Storage Layer - Student Task Manager
 * Handles LocalStorage persistence, data migrations, exports/imports, and reactivity.
 */

const STORAGE_KEYS = {
  COURSES: 'stm_courses',
  TASKS: 'stm_tasks',
  STUDY_SESSIONS: 'stm_study_sessions',
  PROFILE: 'stm_profile',
  PREFERENCES: 'stm_preferences',
  ACTIVITIES: 'stm_activities',
  INITIALIZED: 'stm_initialized_v2'
};

class StorageManager {
  constructor() {
    this.listeners = [];
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
      this.seedDefaultData();
    } else {
      // Migrate default demo profile name if unchanged
      const rawProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (rawProfile) {
        try {
          const profile = JSON.parse(rawProfile);
          if (profile.name === 'Alex Morgan') {
            profile.name = 'Sakendar Ali';
            if (profile.email === 'alex.morgan@university.edu') {
              profile.email = 'sakendar.ali@university.edu';
            }
            profile.major = profile.major || 'Computer Science & Applied Mathematics';
            profile.semester = profile.semester || 'Junior (Semester 5)';
            localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
          }
        } catch (err) {
          console.error('Profile migration error:', err);
        }
      }
    }
  }

  // Subscribe to changes
  onChange(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
    }
  }

  notify(event, data) {
    this.listeners.forEach(cb => {
      try {
        cb(event, data);
      } catch (err) {
        console.error('Storage listener error:', err);
      }
    });
  }

  // Date helper for generating relative dates
  getRelativeDate(offsetDays = 0, time = '23:59') {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return {
      date: `${year}-${month}-${day}`,
      time: time,
      fullISO: `${year}-${month}-${day}T${time}:00`
    };
  }

  seedDefaultData() {
    const today = this.getRelativeDate(0);
    const yesterday = this.getRelativeDate(-1);
    const twoDaysAgo = this.getRelativeDate(-2);
    const tomorrow = this.getRelativeDate(1);
    const inThreeDays = this.getRelativeDate(3);
    const inFiveDays = this.getRelativeDate(5);
    const inSevenDays = this.getRelativeDate(7);

    const defaultCourses = [
      {
        id: 'c_cs101',
        code: 'CS 301',
        name: 'Design & Analysis of Algorithms',
        instructor: 'Dr. Evelyn Reed',
        color: '#4F46E5', // Indigo
        description: 'Advanced graph algorithms, dynamic programming, NP-completeness, and greedy heuristics.',
        term: 'Fall 2026',
        createdAt: new Date().toISOString()
      },
      {
        id: 'c_math204',
        code: 'MATH 240',
        name: 'Linear Algebra & Differential Equations',
        instructor: 'Prof. Marcus Vance',
        color: '#0EA5E9', // Sky blue
        description: 'Vector spaces, eigenvalues, matrix decompositions, and systems of linear ODEs.',
        term: 'Fall 2026',
        createdAt: new Date().toISOString()
      },
      {
        id: 'c_phys150',
        code: 'PHYS 150',
        name: 'Classical Mechanics & Wave Physics',
        instructor: 'Dr. Sarah Lin',
        color: '#10B981', // Emerald
        description: 'Newtonian dynamics, Lagrangian formulations, harmonic oscillators, and wave equations.',
        term: 'Fall 2026',
        createdAt: new Date().toISOString()
      },
      {
        id: 'c_eng210',
        code: 'ENG 210',
        name: 'Technical Writing & Communication',
        instructor: 'Prof. David Brooks',
        color: '#F59E0B', // Amber
        description: 'Engineering proposals, scientific paper drafting, citations, and executive presentation skills.',
        term: 'Fall 2026',
        createdAt: new Date().toISOString()
      },
      {
        id: 'c_bio105',
        code: 'BIO 105',
        name: 'Principles of Molecular Genetics',
        instructor: 'Dr. Elena Rostova',
        color: '#8B5CF6', // Purple
        description: 'DNA replication, transcription, translational regulation, and gene editing techniques.',
        term: 'Fall 2026',
        createdAt: new Date().toISOString()
      }
    ];

    const defaultTasks = [
      {
        id: 't_1',
        title: 'Problem Set 4: Dynamic Programming & Bellman-Ford',
        courseId: 'c_cs101',
        dueDate: today.date,
        dueTime: '23:59',
        priority: 'high',
        status: 'in-progress',
        type: 'assignment',
        description: 'Solve questions 1-6 on DAG shortest path and Memoization state spaces. Write test scripts.',
        recurring: 'none',
        estimatedHours: 4,
        tags: ['Homework', 'Coding'],
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: 't_2',
        title: 'Eigenvalues & Diagonalization Practice Quiz',
        courseId: 'c_math204',
        dueDate: twoDaysAgo.date,
        dueTime: '17:00',
        priority: 'medium',
        status: 'pending', // Overdue!
        type: 'quiz',
        description: 'Complete online quiz on characteristic polynomials and Gram-Schmidt orthogonalization.',
        recurring: 'none',
        estimatedHours: 1.5,
        tags: ['Quiz', 'Math'],
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
      },
      {
        id: 't_3',
        title: 'Midterm Research Proposal Draft',
        courseId: 'c_eng210',
        dueDate: tomorrow.date,
        dueTime: '18:00',
        priority: 'high',
        status: 'pending',
        type: 'project',
        description: '1,500 words proposing a novel distributed ledger protocol for academic credentialing.',
        recurring: 'none',
        estimatedHours: 5,
        tags: ['Paper', 'Writing'],
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 't_4',
        title: 'Lab 5: Damped Harmonic Oscillator Simulation',
        courseId: 'c_phys150',
        dueDate: inThreeDays.date,
        dueTime: '16:30',
        priority: 'medium',
        status: 'pending',
        type: 'assignment',
        description: 'Submit Jupyter Notebook with phase space trajectory plots and Q-factor calculations.',
        recurring: 'none',
        estimatedHours: 3,
        tags: ['Lab', 'Physics'],
        createdAt: new Date().toISOString()
      },
      {
        id: 't_5',
        title: 'CRISPR Cas-9 Case Study Summary',
        courseId: 'c_bio105',
        dueDate: inFiveDays.date,
        dueTime: '20:00',
        priority: 'low',
        status: 'in-progress',
        type: 'reading',
        description: 'Read Nature 2024 review and annotate off-target cleavage mitigation strategies.',
        recurring: 'none',
        estimatedHours: 2,
        tags: ['Reading', 'Genetics'],
        createdAt: new Date().toISOString()
      },
      {
        id: 't_6',
        title: 'Algorithm Recitation Review & Heaps',
        courseId: 'c_cs101',
        dueDate: yesterday.date,
        dueTime: '12:00',
        priority: 'medium',
        status: 'completed',
        completedAt: yesterday.fullISO,
        type: 'assignment',
        description: 'Review binary min-heaps and Fibonacci heap amortized decrease-key complexity.',
        recurring: 'weekly',
        estimatedHours: 2.5,
        tags: ['Study', 'Review'],
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
      },
      {
        id: 't_7',
        title: 'Matrix Inverses & Orthogonality Worksheet',
        courseId: 'c_math204',
        dueDate: yesterday.date,
        dueTime: '15:00',
        priority: 'low',
        status: 'completed',
        completedAt: yesterday.fullISO,
        type: 'assignment',
        description: 'Worksheet on QR factorization and least-squares regression fits.',
        recurring: 'none',
        estimatedHours: 2,
        tags: ['Homework'],
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
      },
      {
        id: 't_8',
        title: 'Final Physics Lab Oral Presentation',
        courseId: 'c_phys150',
        dueDate: inSevenDays.date,
        dueTime: '10:00',
        priority: 'high',
        status: 'pending',
        type: 'exam',
        description: '10-minute slide presentation on resonance catastrophe and bridge damping dynamics.',
        recurring: 'none',
        estimatedHours: 6,
        tags: ['Presentation', 'Exam'],
        createdAt: new Date().toISOString()
      }
    ];

    const defaultStudySessions = [
      {
        id: 's_1',
        courseId: 'c_cs101',
        title: 'Dynamic Programming Subproblems & Memoization',
        date: today.date,
        startTime: '14:00',
        durationMinutes: 90,
        notes: 'Targeted optimal substructure proofs and bottom-up tabular computation.',
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 's_2',
        courseId: 'c_math204',
        title: 'Eigenvalues & Characteristic Equation Practice',
        date: today.date,
        startTime: '17:30',
        durationMinutes: 60,
        notes: 'Solve textbook chapter 6 problem set on trace and determinant properties.',
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 's_3',
        courseId: 'c_phys150',
        title: 'Damped Oscillators Python Notebook run',
        date: yesterday.date,
        startTime: '10:00',
        durationMinutes: 75,
        notes: 'Ran numerical ODE integration for underdamped and critically damped scenarios.',
        completed: true,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 's_4',
        courseId: 'c_eng210',
        title: 'Literature Review for Proposal',
        date: yesterday.date,
        startTime: '15:00',
        durationMinutes: 45,
        notes: 'Synthesized 5 peer-reviewed citations on decentralized academic records.',
        completed: true,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 's_5',
        courseId: 'c_cs101',
        title: 'Graph Traversal & BFS/DFS recap',
        date: twoDaysAgo.date,
        startTime: '16:00',
        durationMinutes: 90,
        notes: 'Strengthened topological sort and strongly connected components.',
        completed: true,
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      }
    ];

    const defaultProfile = {
      name: 'Sakendar Ali',
      email: 'sakendar.ali@university.edu',
      university: 'Tech Institute of Science',
      major: 'Computer Science & Applied Mathematics',
      semester: 'Junior (Semester 5)',
      targetGpa: '3.90',
      weeklyGoalHours: 15,
      avatar: ''
    };

    const defaultPreferences = {
      theme: 'light',
      browserNotifications: false,
      deadlineAlertHours: 24,
      soundEnabled: true,
      defaultView: 'dashboard',
      pomodoroWorkTime: 25,
      pomodoroShortBreak: 5,
      pomodoroLongBreak: 15,
      longBreakInterval: 4,
      taskSortBy: 'dueDate',
      taskSortOrder: 'asc'
    };

    const defaultActivities = [
      { id: 'act_1', text: 'Completed "Matrix Inverses & Orthogonality"', timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), type: 'task_completed' },
      { id: 'act_2', text: 'Logged 75 min study session for Physics 150', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), type: 'study_logged' },
      { id: 'act_3', text: 'Added new assignment "Problem Set 4: Dynamic Programming"', timestamp: new Date(Date.now() - 3600000 * 48).toISOString(), type: 'task_added' }
    ];

    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(defaultCourses));
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(defaultTasks));
    localStorage.setItem(STORAGE_KEYS.STUDY_SESSIONS, JSON.stringify(defaultStudySessions));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(defaultProfile));
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(defaultPreferences));
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(defaultActivities));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }

  // Activity logger
  logActivity(text, type = 'general') {
    const activities = this.getActivities();
    const newAct = {
      id: 'act_' + Date.now(),
      text,
      timestamp: new Date().toISOString(),
      type
    };
    activities.unshift(newAct);
    if (activities.length > 30) activities.pop();
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
    this.notify('activity_added', newAct);
  }

  getActivities() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) || [];
    } catch {
      return [];
    }
  }

  // COURSES CRUD
  getCourses() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES)) || [];
    } catch {
      return [];
    }
  }

  getCourse(id) {
    return this.getCourses().find(c => c.id === id) || null;
  }

  saveCourse(courseData) {
    const courses = this.getCourses();
    let isNew = false;
    let savedCourse = null;

    if (courseData.id) {
      const idx = courses.findIndex(c => c.id === courseData.id);
      if (idx !== -1) {
        courses[idx] = { ...courses[idx], ...courseData, updatedAt: new Date().toISOString() };
        savedCourse = courses[idx];
      } else {
        isNew = true;
      }
    } else {
      isNew = true;
    }

    if (isNew) {
      savedCourse = {
        id: 'c_' + Date.now(),
        code: courseData.code || 'GEN 101',
        name: courseData.name || 'Untitled Course',
        instructor: courseData.instructor || '',
        color: courseData.color || '#4F46E5',
        description: courseData.description || '',
        term: courseData.term || 'Fall 2026',
        createdAt: new Date().toISOString()
      };
      courses.push(savedCourse);
    }

    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
    this.logActivity(isNew ? `Created course "${savedCourse.code} - ${savedCourse.name}"` : `Updated course "${savedCourse.code}"`, 'course');
    this.notify('courses_changed', { isNew, course: savedCourse });
    return savedCourse;
  }

  deleteCourse(id) {
    const courses = this.getCourses();
    const course = courses.find(c => c.id === id);
    if (!course) return false;

    const filtered = courses.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(filtered));

    // Also unassign or delete related tasks/sessions, or mark them unassigned
    const tasks = this.getTasks().map(t => t.courseId === id ? { ...t, courseId: '' } : t);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));

    this.logActivity(`Deleted course "${course.code} - ${course.name}"`, 'course_delete');
    this.notify('courses_changed', { deletedId: id });
    this.notify('tasks_changed', {});
    return true;
  }

  // TASKS CRUD
  getTasks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];
    } catch {
      return [];
    }
  }

  getTask(id) {
    return this.getTasks().find(t => t.id === id) || null;
  }

  saveTask(taskData) {
    const tasks = this.getTasks();
    let isNew = false;
    let savedTask = null;

    if (taskData.id) {
      const idx = tasks.findIndex(t => t.id === taskData.id);
      if (idx !== -1) {
        tasks[idx] = { ...tasks[idx], ...taskData, updatedAt: new Date().toISOString() };
        savedTask = tasks[idx];
      } else {
        isNew = true;
      }
    } else {
      isNew = true;
    }

    if (isNew) {
      savedTask = {
        id: 't_' + Date.now(),
        title: taskData.title || 'Untitled Assignment',
        courseId: taskData.courseId || '',
        dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
        dueTime: taskData.dueTime || '23:59',
        priority: taskData.priority || 'medium', // low, medium, high
        status: taskData.status || 'pending', // pending, in-progress, completed
        type: taskData.type || 'assignment', // assignment, exam, quiz, project, reading
        description: taskData.description || '',
        recurring: taskData.recurring || 'none', // none, daily, weekly, monthly
        estimatedHours: parseFloat(taskData.estimatedHours) || 1,
        tags: Array.isArray(taskData.tags) ? taskData.tags : (taskData.tags ? taskData.tags.split(',').map(s => s.trim()).filter(Boolean) : []),
        completedAt: taskData.status === 'completed' ? (taskData.completedAt || new Date().toISOString()) : null,
        createdAt: new Date().toISOString()
      };
      tasks.push(savedTask);
    }

    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    this.logActivity(isNew ? `Created task "${savedTask.title}"` : `Updated task "${savedTask.title}"`, 'task');
    this.notify('tasks_changed', { isNew, task: savedTask });
    return savedTask;
  }

  toggleTaskComplete(id) {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return null;

    const isCompleting = task.status !== 'completed';
    task.status = isCompleting ? 'completed' : 'pending';
    task.completedAt = isCompleting ? new Date().toISOString() : null;

    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    this.logActivity(isCompleting ? `Completed task "${task.title}"` : `Marked "${task.title}" as pending`, 'task_toggle');
    this.notify('tasks_changed', { task, completed: isCompleting });
    return task;
  }

  deleteTask(id) {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return false;

    const filtered = tasks.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(filtered));
    this.logActivity(`Deleted task "${task.title}"`, 'task_delete');
    this.notify('tasks_changed', { deletedId: id });
    return true;
  }

  // STUDY SESSIONS CRUD
  getStudySessions() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDY_SESSIONS)) || [];
    } catch {
      return [];
    }
  }

  saveStudySession(sessionData) {
    const sessions = this.getStudySessions();
    let isNew = false;
    let saved = null;

    if (sessionData.id) {
      const idx = sessions.findIndex(s => s.id === sessionData.id);
      if (idx !== -1) {
        sessions[idx] = { ...sessions[idx], ...sessionData, updatedAt: new Date().toISOString() };
        saved = sessions[idx];
      } else {
        isNew = true;
      }
    } else {
      isNew = true;
    }

    if (isNew) {
      saved = {
        id: 's_' + Date.now(),
        courseId: sessionData.courseId || '',
        title: sessionData.title || 'Study Session',
        date: sessionData.date || new Date().toISOString().split('T')[0],
        startTime: sessionData.startTime || '12:00',
        durationMinutes: parseInt(sessionData.durationMinutes, 10) || 30,
        notes: sessionData.notes || '',
        completed: Boolean(sessionData.completed),
        createdAt: new Date().toISOString()
      };
      sessions.push(saved);
    }

    localStorage.setItem(STORAGE_KEYS.STUDY_SESSIONS, JSON.stringify(sessions));
    this.logActivity(isNew ? `Scheduled study session "${saved.title}" (${saved.durationMinutes}m)` : `Updated study session "${saved.title}"`, 'study');
    this.notify('study_sessions_changed', { isNew, session: saved });
    return saved;
  }

  toggleStudySession(id) {
    const sessions = this.getStudySessions();
    const s = sessions.find(item => item.id === id);
    if (!s) return null;

    s.completed = !s.completed;
    localStorage.setItem(STORAGE_KEYS.STUDY_SESSIONS, JSON.stringify(sessions));
    this.logActivity(s.completed ? `Completed study session "${s.title}"` : `Marked study session "${s.title}" as upcoming`, 'study_toggle');
    this.notify('study_sessions_changed', { session: s });
    return s;
  }

  deleteStudySession(id) {
    const sessions = this.getStudySessions();
    const s = sessions.find(item => item.id === id);
    if (!s) return false;

    const filtered = sessions.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.STUDY_SESSIONS, JSON.stringify(filtered));
    this.logActivity(`Deleted study session "${s.title}"`, 'study_delete');
    this.notify('study_sessions_changed', { deletedId: id });
    return true;
  }

  // PROFILE CRUD
  getProfile() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE)) || {};
    } catch {
      return {};
    }
  }

  saveProfile(profileData) {
    const current = this.getProfile();
    const updated = { ...current, ...profileData };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
    this.logActivity('Updated student profile details', 'profile');
    this.notify('profile_changed', updated);
    return updated;
  }

  // PREFERENCES CRUD
  getPreferences() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFERENCES)) || {};
    } catch {
      return {};
    }
  }

  savePreferences(prefsData) {
    const current = this.getPreferences();
    const updated = { ...current, ...prefsData };
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
    this.notify('preferences_changed', updated);
    return updated;
  }

  // DATA EXPORT / IMPORT
  exportDataJSON() {
    const data = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      profile: this.getProfile(),
      preferences: this.getPreferences(),
      courses: this.getCourses(),
      tasks: this.getTasks(),
      studySessions: this.getStudySessions(),
      activities: this.getActivities()
    };
    return JSON.stringify(data, null, 2);
  }

  importDataJSON(jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (!data || typeof data !== 'object') throw new Error('Invalid JSON format');

      if (Array.isArray(data.courses)) localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(data.courses));
      if (Array.isArray(data.tasks)) localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(data.tasks));
      if (Array.isArray(data.studySessions)) localStorage.setItem(STORAGE_KEYS.STUDY_SESSIONS, JSON.stringify(data.studySessions));
      if (data.profile && typeof data.profile === 'object') localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data.profile));
      if (data.preferences && typeof data.preferences === 'object') localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(data.preferences));
      if (Array.isArray(data.activities)) localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(data.activities));

      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      this.logActivity('Imported application data from backup JSON', 'system');
      this.notify('data_imported', {});
      return { success: true, message: 'Data imported successfully' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  exportTasksCSV() {
    const tasks = this.getTasks();
    const courses = this.getCourses();
    const courseMap = Object.fromEntries(courses.map(c => [c.id, `${c.code} - ${c.name}`]));

    const headers = ['ID', 'Title', 'Course', 'Type', 'Priority', 'Status', 'Due Date', 'Due Time', 'Estimated Hours', 'Completed At', 'Tags', 'Description'];
    const rows = tasks.map(t => [
      `"${t.id}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(courseMap[t.courseId] || 'Unassigned').replace(/"/g, '""')}"`,
      `"${t.type || 'assignment'}"`,
      `"${t.priority || 'medium'}"`,
      `"${t.status || 'pending'}"`,
      `"${t.dueDate || ''}"`,
      `"${t.dueTime || ''}"`,
      `"${t.estimatedHours || 0}"`,
      `"${t.completedAt || ''}"`,
      `"${(t.tags || []).join('; ')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    return csvContent;
  }

  resetToDemoData() {
    localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
    this.seedDefaultData();
    this.notify('data_reset', {});
    return true;
  }

  clearAllData() {
    localStorage.removeItem(STORAGE_KEYS.COURSES);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.STUDY_SESSIONS);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
    localStorage.removeItem(STORAGE_KEYS.ACTIVITIES);
    localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
    this.notify('data_cleared', {});
    return true;
  }
}

// Global instance
window.storage = new StorageManager();
