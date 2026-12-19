# Student Task Manager (TaskMaster)

A modern, responsive, fully functional **Student Productivity & Academic Management Web Application** built with pure HTML5, CSS3, and Vanilla JavaScript (ES6+). Designed to emulate high-end SaaS productivity platforms such as Linear, Notion, and Todoist.

TaskMaster empowers university students, college scholars, and self-learners to orchestrate coursework, monitor assignment deadlines, schedule deep-work study blocks, and track academic growth with actionable metrics.

---

## 📸 Key Highlights & SaaS Aesthetics

- **Sleek Minimalist Aesthetic**: Refined typography, rounded micro-cards, subtle elevation shadows, and custom status indicators.
- **True Dark / Light Mode**: Seamless theme toggler with persistent state stored in browser LocalStorage.
- **Zero Heavy External Libraries**: Built with native Vanilla JavaScript, HTML5 Canvas 2D graphics, Web Audio API sound synthesis, and LocalStorage persistence.
- **PWA & Offline Capable**: Fully installable as an app on desktop and mobile devices via Progressive Web App (PWA) manifest and Service Worker caching.
- **Realistic Demo Dataset**: Pre-populated with realistic university courses, assignments, study sessions, and activities that dynamically synchronize with relative calendar dates.

---

## 🛠️ Architecture & Project Structure

```text
Student Task Manager/
├── index.html                   # Semantic HTML5 Application Shell & Modals
├── manifest.webmanifest         # Progressive Web App (PWA) Manifest
├── sw.js                        # Service Worker for Offline Caching
├── README.md                    # Comprehensive Engineering Documentation
└── assets/
    ├── css/
    │   ├── style.css            # Modern SaaS Stylesheet (CSS Variables, Themes, Cards)
    │   └── responsive.css       # Mobile & Tablet Breakpoint Overrides
    ├── js/
    │   ├── storage.js           # Reactive LocalStorage Layer, Migrations, CSV & JSON
    │   ├── notifications.js     # Web Audio Chime, In-App Center, Desktop Alerts
    │   ├── dashboard.js         # Command Center, KPIs, Progress Bar, Quick Add
    │   ├── tasks.js             # Task CRUD, Table & Kanban Views, HTML5 Drag & Drop
    │   ├── courses.js           # Course Directory, Faculty Details, Workload Stats
    │   ├── calendar.js          # Interactive Month & Week Academic Calendars
    │   ├── study-planner.js     # Session Scheduler & Circular Pomodoro Timer
    │   ├── analytics.js         # Pure Canvas 2D Productivity & Workload Charts
    │   └── app.js               # Route Manager, Global Modals, Shortcuts, Settings
    ├── icons/
    │   └── icon.svg             # Academic Emblem Vector Icon
    └── images/
```

---

## 🌟 Core Modules & Features

### 1. Dashboard (Command Center)
- **Real-Time KPI Cards**: Total assignments, pending workload, completed milestones, and critical overdue alerts.
- **Academic Progress Bar**: Dynamic visual indicator reflecting percentage of semester tasks resolved.
- **Quick Task Capture**: Instant one-click task creation directly from the dashboard header.
- **Upcoming Deadlines Agenda**: Top upcoming deadlines color-coded by urgency with quick completion checkboxes.
- **Today's Study Schedule**: Immediate view of scheduled revision and study blocks.
- **Activity Feed & Streak Counter**: Motivational active day streak and weekly study goal tracker.

### 2. Task & Assignment Management
- **Full CRUD Support**: Create, inspect, update, and delete coursework and milestones.
- **Rich Task Metadata**: Course affiliation, priority levels (*High, Medium, Low*), status (*Pending, In Progress, Completed*), due date & time, estimated study hours, recurring frequency (*Daily, Weekly, Monthly*), tags, and instructions.
- **Dual View Modes**:
  - **List / Table View**: Sortable columns with direct status toggling and tag pills.
  - **Kanban Board**: Three columns (*To Do / Pending, In Progress, Completed*) featuring native HTML5 drag-and-drop mechanics.
- **Multi-Filter & Universal Search**: Instantly query assignments across course, status, priority, type, and keyword queries.
- **CSV Data Export**: Single-click export of assignments to formatted spreadsheet CSV.

### 3. Course Management
- **Course Directory**: Color-coded badges for visual clarity across views.
- **Faculty & Academic Meta**: Course code, instructor name, term semester, and syllabus summary.
- **Dynamic Workload Metrics**: Automatically aggregates total tasks, pending deadlines, and completion percentages per course.
- **Course-Specific Filtering**: One-click drill-down from course cards directly to filtered task listings.

### 4. Interactive Academic Calendar
- **Month & Week Modes**: Toggle between full monthly calendar matrix and granular 7-day weekly schedule.
- **Deadline Indicators**: Visual event pills color-coded by course, with overdue and completion styling.
- **Date Jump Navigation**: Previous, Next, and "Today" controls.
- **Direct Scheduling**: Click any calendar day cell to instantly open the task creator with that date prefilled.

### 5. Study Planner & Pomodoro Timer
- **Study Session Scheduling**: Log targeted topics, start times, durations, and revision notes.
- **Interactive Circular Pomodoro Timer**:
  - Modes: Work (25 min), Short Break (5 min), and Long Break (15 min).
  - Smooth animated SVG progress ring with millisecond-accurate countdown.
  - Start, Pause, Reset, and Skip interval controls.
  - Completed cycle counter and automatic study activity logging.
  - Pleasant dual-tone audio chime alerts synthesized via Web Audio API.

### 6. Notifications & Deadline Alerts
- **In-App Notification Center**: Popover dropdown flagging overdue items, today's deadlines, and 48-hour alerts.
- **Web Audio Chimes**: Built-in sound synthesis providing clean audible feedback when completing tasks or timers.
- **Browser Push Notifications**: Integrated with browser `Notification` API with permission requests.
- **Toast Alert System**: Non-blocking slide-in notifications for every system operation.

### 7. Reports & Academic Analytics
- **Interactive Canvas Charts**:
  - **Weekly Study Hours**: Multi-day bar chart showing study duration per day.
  - **Assignment Status Breakdown**: Doughnut chart illustrating completion ratio.
  - **Workload by Course**: Comparative analysis of assignments per course.
  - **Priority Distribution**: Workload breakdown by priority tier.

### 8. Settings & Data Management
- **Student Profile**: Customize name, university, major, semester, and target GPA.
- **Appearance Settings**: Toggle between Light and Dark themes.
- **JSON Backup & Restore**: Complete export of application state to JSON, and import file reader with validation.
- **Data Controls**: "Reset to Demo Data" and "Clear All Data" safety controls.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :---: | :--- |
| **`N`** | Quick open New Assignment modal |
| **`/`** | Focus Universal Search input |
| **`D`** | Navigate to Dashboard |
| **`T`** | Navigate to Tasks & Assignments |
| **`C`** | Navigate to Courses |
| **`L`** | Navigate to Calendar |
| **`S`** | Navigate to Study Planner & Pomodoro |
| **`A`** | Navigate to Reports & Analytics |
| **`?`** | Open Keyboard Shortcuts Cheatsheet |
| **`Esc`** | Close any open modal or popover |

---

## 🚀 Getting Started & Installation

Because **Student Task Manager** is built with modern vanilla web technologies, no build tools, compilers, or `npm` installations are needed.

---

## 🧪 Quality Assurance & Testing Checklist

- [x] **Task Management CRUD**: Successfully tested creating, editing, completing, and deleting tasks.
- [x] **Kanban Drag-and-Drop**: Verified smooth card dragging between columns and status updates.
- [x] **Course Management**: Verified adding courses, updating metadata, and cascading task filters.
- [x] **Data Persistence**: Verified that all updates, courses, and sessions persist in LocalStorage after refreshing.
- [x] **Search & Multi-Filtering**: Tested searching by keyword, priority, course, and status filters.
- [x] **Deadlines & Overdue Detection**: Accurate relative date math identifying overdue vs upcoming deadlines.
- [x] **Canvas Analytics**: High-DPI retina canvas charts render crisply and update upon theme change.
- [x] **Dark / Light Mode**: High contrast and accessible text contrast verified in both themes.
- [x] **Audio Feedback**: Tested Web Audio API synthesizer for positive completion and alarm rings.
- [x] **JSON & CSV Export**: Verified download and parsing of backup JSON and task spreadsheet CSVs.
- [x] **Responsive Layout**: Verified fluid layout across desktop (1440px), tablet (768px), and mobile (375px).

---

## 📄 License
Open source and released under the [MIT License](LICENSE). Designed for student academic success.
