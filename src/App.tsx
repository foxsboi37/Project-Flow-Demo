
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  LayoutDashboard, FolderKanban, CheckSquare, Users,
  BarChart3, Settings, Search, Bell, Plus, ArrowUpRight,
  ArrowDownRight, MoreHorizontal, CalendarDays, Clock,
  CheckCircle2, Circle, Zap, Menu, X, ChevronDown,
  Command, Database, RotateCcw
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip
} from 'recharts'
import './index.css'
import ProjectsPage from './features/projects/ProjectsPage'
import TasksPage from './features/tasks/TasksPage'
import TeamPage from './features/team/TeamPage'
import AnalyticsPage from './features/analytics/AnalyticsPage'

type TaskStatus = 'To do' | 'In progress' | 'Completed'
type TaskPriority = 'High' | 'Medium' | 'Low'

type Task = {
  id: number
  title: string
  project: string
  priority: TaskPriority
  due: string
  completed: boolean
  status?: TaskStatus
}

const STORAGE_KEY = 'projectflow-demo-tasks-v1'

const weeklyData = [
  { day: 'Mon', tasks: 12, completed: 8 },
  { day: 'Tue', tasks: 18, completed: 14 },
  { day: 'Wed', tasks: 15, completed: 11 },
  { day: 'Thu', tasks: 23, completed: 19 },
  { day: 'Fri', tasks: 19, completed: 15 },
  { day: 'Sat', tasks: 10, completed: 8 },
  { day: 'Sun', tasks: 14, completed: 12 },
]

const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Finalize homepage design',
    project: 'Website Redesign',
    priority: 'High',
    due: 'Today',
    completed: false,
    status: 'To do'
  },
  {
    id: 2,
    title: 'Review API integration',
    project: 'Mobile Application',
    priority: 'High',
    due: 'Today',
    completed: false,
    status: 'In progress'
  },
  {
    id: 3,
    title: 'Update project documentation',
    project: 'Internal Tools',
    priority: 'Medium',
    due: 'Tomorrow',
    completed: false,
    status: 'To do'
  },
  {
    id: 4,
    title: 'Prepare sprint presentation',
    project: 'Website Redesign',
    priority: 'Low',
    due: 'Dec 10',
    completed: true,
    status: 'Completed'
  },
]

const projects = [
  {
    name: 'Website Redesign',
    category: 'Design & Development',
    progress: 78,
    color: '#5798ff',
    initials: 'WR',
    members: 4,
    due: 'Dec 18, 2026'
  },
  {
    name: 'Mobile Application',
    category: 'Product Development',
    progress: 54,
    color: '#a78bfa',
    initials: 'MA',
    members: 6,
    due: 'Dec 22, 2026'
  },
  {
    name: 'Internal Tools',
    category: 'Engineering',
    progress: 91,
    color: '#34d399',
    initials: 'IT',
    members: 3,
    due: 'Dec 12, 2026'
  },
]

const activity = [
  {
    name: 'Alex Morgan',
    action: 'completed a task in',
    project: 'Website Redesign',
    time: '12 minutes ago',
    initials: 'AM',
    color: '#477de8'
  },
  {
    name: 'Sarah Chen',
    action: 'created a new task in',
    project: 'Mobile Application',
    time: '38 minutes ago',
    initials: 'SC',
    color: '#9b75db'
  },
  {
    name: 'David Wilson',
    action: 'updated progress in',
    project: 'Internal Tools',
    time: '2 hours ago',
    initials: 'DW',
    color: '#299e85'
  },
]

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Projects', icon: FolderKanban },
  { label: 'My Tasks', icon: CheckSquare },
  { label: 'Team', icon: Users },
  { label: 'Analytics', icon: BarChart3 },
]

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false

  const task = value as Record<string, unknown>

  return (
    typeof task.id === 'number' &&
    typeof task.title === 'string' &&
    typeof task.project === 'string' &&
    (task.priority === 'High' ||
      task.priority === 'Medium' ||
      task.priority === 'Low') &&
    typeof task.due === 'string' &&
    typeof task.completed === 'boolean' &&
    (task.status === undefined ||
      task.status === 'To do' ||
      task.status === 'In progress' ||
      task.status === 'Completed')
  )
}

function loadSavedTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return initialTasks

    const parsed: unknown = JSON.parse(saved)

    if (!Array.isArray(parsed)) return initialTasks

    const validTasks = parsed.filter(isTask)

    return validTasks.length === parsed.length
      ? validTasks
      : initialTasks
  } catch {
    return initialTasks
  }
}

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [tasks, setTasks] = useState<Task[]>(loadSavedTasks)
  const [storageStatus, setStorageStatus] = useState('Checking browser storage')
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showNewTask, setShowNewTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
      setStorageStatus('Saved in this browser')
    } catch {
      setStorageStatus('Browser storage unavailable')
    }
  }, [tasks])

  const completed = tasks.filter(task => task.completed).length

  const filteredTasks = useMemo(
    () =>
      tasks.filter(task =>
        `${task.title} ${task.project}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [tasks, search]
  )

  function toggleTask(id: number) {
    setTasks(current =>
      current.map(task => {
        if (task.id !== id) return task

        const completed = !task.completed

        return {
          ...task,
          completed,
          status: completed ? 'Completed' : 'To do'
        }
      })
    )
  }

  function moveTask(id: number, status: TaskStatus) {
    setTasks(current =>
      current.map(task =>
        task.id === id
          ? {
              ...task,
              status,
              completed: status === 'Completed'
            }
          : task
      )
    )
  }

  function addTask() {
    if (!newTaskTitle.trim()) return

    setTasks(current => [
      {
        id: Date.now(),
        title: newTaskTitle.trim(),
        project: 'Personal Tasks',
        priority: 'Medium',
        due: 'Today',
        completed: false,
        status: 'To do'
      },
      ...current
    ])

    setNewTaskTitle('')
    setShowNewTask(false)
  }

  function resetDemoTasks() {
    const confirmed = window.confirm(
      'Reset all tasks to the original ProjectFlow sample data? Your current task changes will be replaced.'
    )

    if (!confirmed) return

    setTasks(initialTasks)
    setSearch('')
  }

  const pageContent =
    activePage === 'Overview' ? (
      <>
        <section className="welcome-row">
          <div>
            <div className="eyebrow">
              <span className="live-dot" /> WORKSPACE OVERVIEW
            </div>
            <h1>
              Good afternoon, James <span className="wave">✦</span>
            </h1>
            <p>Here's what's happening with your projects today.</p>
          </div>

          <button
            className="primary-btn"
            onClick={() => setShowNewTask(true)}
          >
            <Plus size={17} /> Create task
          </button>
        </section>

        <section className="stats-grid">
          <StatCard
            title="Total Projects"
            value="12"
            change="+2.5%"
            positive
            icon={<FolderKanban />}
            color="blue"
            note="vs. last month"
          />
          <StatCard
            title="Active Tasks"
            value={String(tasks.length - completed)}
            change="+8.2%"
            positive
            icon={<CheckSquare />}
            color="purple"
            note="vs. last week"
          />
          <StatCard
            title="Completed Tasks"
            value="148"
            change="+12.4%"
            positive
            icon={<CheckCircle2 />}
            color="green"
            note="vs. last month"
          />
          <StatCard
            title="Team Members"
            value="08"
            change="-1.2%"
            positive={false}
            icon={<Users />}
            color="orange"
            note="vs. last month"
          />
        </section>

        <section className="main-grid">
          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Productivity overview</h2>
                <p>Track your team's weekly performance</p>
              </div>
              <button className="select-btn">
                This week <ChevronDown size={14} />
              </button>
            </div>

            <div className="chart-summary">
              <div>
                <strong>86.4%</strong>
                <span className="trend">
                  <ArrowUpRight size={14} /> 12.8%
                </span>
              </div>
              <span>Task completion rate</span>
            </div>

            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weeklyData}
                  margin={{ top: 12, right: 5, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="blueFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#5798ff"
                        stopOpacity={0.27}
                      />
                      <stop
                        offset="100%"
                        stopColor="#5798ff"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#253247"
                    strokeDasharray="4 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    stroke="#718096"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    stroke="#718096"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#172338',
                      border: '1px solid #2b3b53',
                      borderRadius: 10,
                      color: '#fff'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="tasks"
                    stroke="#5798ff"
                    strokeWidth={2.5}
                    fill="url(#blueFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-legend">
              <span><i className="legend-blue" /> Total tasks</span>
              <span><i className="legend-purple" /> Completed tasks</span>
            </div>
          </div>

          <div className="panel goals-panel">
            <div className="panel-heading">
              <div>
                <h2>Weekly goals</h2>
                <p>Your team's progress</p>
              </div>
              <button className="icon-btn">
                <MoreHorizontal size={19} />
              </button>
            </div>

            <div className="goal-ring">
              <svg viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="65" className="ring-track" />
                <circle cx="80" cy="80" r="65" className="ring-progress" />
              </svg>
              <div className="ring-label">
                <strong>78%</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="goal-footer">
              <div>
                <span className="goal-dot blue-dot" />
                <span>Completed</span>
                <strong>39 tasks</strong>
              </div>
              <div>
                <span className="goal-dot muted-dot" />
                <span>Remaining</span>
                <strong>11 tasks</strong>
              </div>
            </div>

            <div className="goal-message">
              <Zap size={15} /> You're doing great! Keep it up.
            </div>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel projects-panel">
            <div className="panel-heading">
              <div>
                <h2>Active projects</h2>
                <p>Keep track of your ongoing work</p>
              </div>
              <button
                className="text-btn"
                onClick={() => setActivePage('Projects')}
              >
                View all <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="project-list">
              {projects.map(project => (
                <div className="project-item" key={project.name}>
                  <div
                    className="project-icon"
                    style={{
                      background: `${project.color}20`,
                      color: project.color
                    }}
                  >
                    {project.initials}
                  </div>

                  <div className="project-info">
                    <div className="project-name-row">
                      <strong>{project.name}</strong>
                      <span>{project.progress}%</span>
                    </div>

                    <p>{project.category}</p>

                    <div className="progress-track">
                      <div
                        style={{
                          width: `${project.progress}%`,
                          background: project.color
                        }}
                      />
                    </div>

                    <div className="project-meta">
                      <span>
                        <Users size={12} /> {project.members} members
                      </span>
                      <span>
                        <CalendarDays size={12} /> {project.due}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel tasks-panel">
            <div className="panel-heading">
              <div>
                <h2>My tasks</h2>
                <p>Your latest assignments</p>
              </div>
              <button
                className="text-btn"
                onClick={() => setActivePage('My Tasks')}
              >
                View all <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="task-list">
              {filteredTasks.slice(0, 4).map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                />
              ))}

              {filteredTasks.length === 0 && (
                <p className="empty-state">No matching tasks found.</p>
              )}
            </div>
          </div>
        </section>

        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>What's happening across your workspace</p>
            </div>
            <button className="icon-btn">
              <MoreHorizontal size={19} />
            </button>
          </div>

          <div className="activity-list">
            {activity.map(item => (
              <div className="activity-item" key={item.name}>
                <div
                  className="avatar"
                  style={{ background: item.color }}
                >
                  {item.initials}
                </div>

                <div className="activity-copy">
                  <p>
                    <strong>{item.name}</strong> {item.action}{' '}
                    <b>{item.project}</b>
                  </p>
                  <span>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </>
    ) : activePage === 'Projects' ? (
      <ProjectsPage />
    ) : activePage === 'My Tasks' ? (
      <TasksPage
        tasks={filteredTasks}
        onToggle={toggleTask}
        onMoveTask={moveTask}
        onCreateTask={() => setShowNewTask(true)}
      />
    ) : activePage === 'Team' ? (
      <TeamPage />
    ) : activePage === 'Analytics' ? (
      <AnalyticsPage tasks={tasks} />
    ) : activePage === 'Settings' ? (
      <section className="settings-page">
        <div className="eyebrow">
          <span className="live-dot" /> WORKSPACE PREFERENCES
        </div>

        <h1>Settings</h1>
        <p className="secondary-description">
          Manage your local ProjectFlow demo data and browser storage.
        </p>

        <div className="panel settings-storage-card">
          <div className="settings-storage-icon">
            <Database size={22} />
          </div>

          <div className="settings-storage-copy">
            <h2>Browser data storage</h2>
            <p>
              Your task changes are automatically saved on this device
              using browser local storage.
            </p>
            <span className={
              storageStatus === 'Saved in this browser'
                ? 'storage-status storage-success'
                : storageStatus === 'Browser storage unavailable'
                  ? 'storage-status storage-error'
                  : 'storage-status'
            }>
              <i /> {storageStatus}
            </span>
          </div>
        </div>

        <div className="panel settings-reset-card">
          <div>
            <h2>Reset sample tasks</h2>
            <p>
              Replace your saved tasks with the original ProjectFlow
              sample tasks. This cannot be undone.
            </p>
          </div>

          <button
            className="select-btn settings-reset-button"
            onClick={resetDemoTasks}
          >
            <RotateCcw size={15} /> Reset tasks
          </button>
        </div>

        <div className="panel settings-data-card">
          <h2>Current browser data</h2>
          <div className="settings-data-row">
            <span>Total saved tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="settings-data-row">
            <span>Completed tasks</span>
            <strong>{completed}</strong>
          </div>
          <div className="settings-data-row">
            <span>Remaining tasks</span>
            <strong>{tasks.length - completed}</strong>
          </div>
          <div className="settings-data-row">
            <span>Storage key</span>
            <code>{STORAGE_KEY}</code>
          </div>
        </div>
      </section>
    ) : (
      <section className="panel secondary-page">
        <div className="eyebrow">
          <span className="live-dot" /> PROJECTFLOW WORKSPACE
        </div>
        <h1>{activePage}</h1>
        <p className="secondary-description">
          Explore the {activePage.toLowerCase()} workspace.
        </p>
      </section>
    )

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Command size={23} />
          </div>

          <span>
            Project<span className="brand-light">Flow</span>
            <small>WORKSPACE</small>
          </span>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-switch">
          <div className="workspace-avatar">F</div>
          <div>
            <strong>FOXDEV Studio</strong>
            <span>Free workspace</span>
          </div>
          <ChevronDown size={15} />
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="main-nav">
          {navItems.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? 'active' : ''
                }`}
                onClick={() => {
                  setActivePage(item.label)
                  setMobileOpen(false)
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {item.label === 'My Tasks' && (
                  <span className="nav-count">
                    {tasks.filter(task => !task.completed).length}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="nav-label tools-label">PREFERENCES</div>

        <button
          className={`nav-item ${
            activePage === 'Settings' ? 'active' : ''
          }`}
          onClick={() => {
            setActivePage('Settings')
            setMobileOpen(false)
          }}
        >
          <Settings size={18} />
          <span>Settings</span>
        </button>

        <div className="sidebar-spacer" />

        <div className="upgrade-card">
          <div className="upgrade-icon">
            <Zap size={17} />
          </div>
          <strong>Make work flow.</strong>
          <p>Bring your projects and team together in one place.</p>
          <button
            onClick={() => {
              setActivePage('Projects')
              setMobileOpen(false)
            }}
          >
            Explore projects <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="profile">
          <div className="profile-avatar">JH</div>
          <div>
            <strong>James Houston</strong>
            <span>Workspace Admin</span>
          </div>
          <MoreHorizontal size={19} />
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                placeholder="Search anything..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>

            <div className="notification-wrap">
              <button
                className="icon-btn notification-btn"
                onClick={() =>
                  setShowNotifications(!showNotifications)
                }
              >
                <Bell size={19} />
                <i />
              </button>

              {showNotifications && (
                <div className="notification-popover">
                  <strong>Notifications</strong>
                  <p>
                    You're all caught up! New workspace updates will
                    appear here.
                  </p>
                </div>
              )}
            </div>

            <div className="top-avatar">JH</div>
          </div>
        </header>

        <div className="page-content">
          {pageContent}
        </div>

        <footer className="app-footer">
          <span>© 2026 ProjectFlow</span>
          <span><i /> All systems operational</span>
          <span>Portfolio Demo · v1.0.0</span>
        </footer>
      </main>

      {showNewTask && (
        <div
          className="modal-backdrop"
          onClick={() => setShowNewTask(false)}
        >
          <div
            className="task-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="panel-heading">
              <div>
                <h2>Create a task</h2>
                <p>Add a new task to your workspace</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setShowNewTask(false)}
              >
                <X size={19} />
              </button>
            </div>

            <label htmlFor="task-title">Task title</label>

            <input
              id="task-title"
              autoFocus
              placeholder="What needs to get done?"
              value={newTaskTitle}
              onChange={event => setNewTaskTitle(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') addTask()
              }}
            />

            <div className="modal-actions">
              <button
                className="select-btn"
                onClick={() => setShowNewTask(false)}
              >
                Cancel
              </button>

              <button
                className="primary-btn"
                onClick={addTask}
                disabled={!newTaskTitle.trim()}
              >
                <Plus size={16} /> Create task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  title,
  value,
  change,
  positive,
  icon,
  color,
  note
}: {
  title: string
  value: string
  change: string
  positive: boolean
  icon: ReactNode
  color: string
  note: string
}) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}>{icon}</div>
      </div>

      <div className="stat-bottom">
        <strong>{value}</strong>
        <div className="stat-change">
          <span className={positive ? 'positive' : 'negative'}>
            {positive
              ? <ArrowUpRight size={13} />
              : <ArrowDownRight size={13} />}
            {' '}{change}
          </span>
          <small>{note}</small>
        </div>
      </div>
    </div>
  )
}

function TaskRow({
  task,
  onToggle
}: {
  task: Task
  onToggle: (id: number) => void
}) {
  return (
    <div className={`task-row ${task.completed ? 'task-completed' : ''}`}>
      <button
        className="task-check"
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? 'Reopen task' : 'Complete task'}
      >
        {task.completed
          ? <CheckCircle2 size={18} />
          : <Circle size={18} />}
      </button>

      <div className="task-description">
        <strong>{task.title}</strong>
        <span>{task.project}</span>
      </div>

      <span className={`priority ${task.priority.toLowerCase()}`}>
        {task.priority}
      </span>

      <span className="task-due">
        <Clock size={12} />{task.due}
      </span>
    </div>
  )
}

export default App
