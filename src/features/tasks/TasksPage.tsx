
import { useState } from 'react'
import type { DragEvent } from 'react'
import {
  Plus, List, Columns3, CalendarDays, Circle,
  CheckCircle2, ArrowRight, Clock3
} from 'lucide-react'
import './tasks.css'

type TaskStatus = 'To do' | 'In progress' | 'Completed'
type TaskPriority = 'High' | 'Medium' | 'Low'

type TaskItem = {
  id: number
  title: string
  project: string
  priority: TaskPriority
  due: string
  completed: boolean
  status?: TaskStatus
}

type TasksPageProps = {
  tasks: TaskItem[]
  onToggle: (id: number) => void
  onMoveTask: (id: number, status: TaskStatus) => void
  onCreateTask: () => void
}

const columns: TaskStatus[] = ['To do', 'In progress', 'Completed']

function getStatus(task: TaskItem): TaskStatus {
  if (task.completed) return 'Completed'
  return task.status === 'In progress' ? 'In progress' : 'To do'
}

function TasksPage({
  tasks,
  onToggle,
  onMoveTask,
  onCreateTask
}: TasksPageProps) {
  const [view, setView] = useState<'list' | 'board'>('board')
  const [draggedTask, setDraggedTask] = useState<number | null>(null)

  function handleDrop(event: DragEvent<HTMLDivElement>, status: TaskStatus) {
    event.preventDefault()

    if (draggedTask !== null) {
      onMoveTask(draggedTask, status)
    }

    setDraggedTask(null)
  }

  function nextStatus(status: TaskStatus): TaskStatus {
    const index = columns.indexOf(status)
    return columns[(index + 1) % columns.length]
  }

  const completedCount = tasks.filter(task => getStatus(task) === 'Completed').length
  const activeCount = tasks.length - completedCount
  const progress = tasks.length > 0
    ? Math.round((completedCount / tasks.length) * 100)
    : 0

  return (
    <section className="tasks-workspace">
      <div className="tasks-page-heading">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> WORKSPACE MANAGEMENT
          </div>
          <h1>My Tasks</h1>
          <p>Organize your work, track progress, and keep everything moving.</p>
        </div>

        <button className="primary-btn" onClick={onCreateTask}>
          <Plus size={17} /> Create task
        </button>
      </div>

      <div className="tasks-summary-grid">
        <div className="panel tasks-summary-card">
          <span>Total tasks</span>
          <strong>{tasks.length}</strong>
          <small>Across your workspace</small>
        </div>

        <div className="panel tasks-summary-card">
          <span>Active tasks</span>
          <strong>{activeCount}</strong>
          <small>Still in progress</small>
        </div>

        <div className="panel tasks-summary-card">
          <span>Completed</span>
          <strong>{completedCount}</strong>
          <small>Successfully finished</small>
        </div>

        <div className="panel tasks-summary-card">
          <span>Completion rate</span>
          <strong>{progress}%</strong>
          <div className="tasks-summary-progress">
            <div style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="panel tasks-content-panel">
        <div className="tasks-toolbar">
          <div>
            <h2>Task workspace</h2>
            <p>Manage and update your assignments</p>
          </div>

          <div className="tasks-view-switch">
            <button
              className={view === 'list' ? 'selected' : ''}
              onClick={() => setView('list')}
              aria-label="List view"
              title="List view"
            >
              <List size={17} /> List
            </button>
            <button
              className={view === 'board' ? 'selected' : ''}
              onClick={() => setView('board')}
              aria-label="Kanban board view"
              title="Kanban board view"
            >
              <Columns3 size={17} /> Board
            </button>
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="tasks-empty-state">
            <CheckCircle2 size={34} />
            <h3>No tasks found</h3>
            <p>Create a task or adjust your search to see your work here.</p>
            <button className="primary-btn" onClick={onCreateTask}>
              <Plus size={16} /> Create your first task
            </button>
          </div>
        ) : view === 'list' ? (
          <div className="tasks-table">
            <div className="tasks-table-header">
              <span>Task</span>
              <span>Project</span>
              <span>Priority</span>
              <span>Status</span>
              <span>Due date</span>
              <span>Action</span>
            </div>

            {tasks.map(task => {
              const status = getStatus(task)

              return (
                <div className="tasks-table-row" key={task.id}>
                  <div className="tasks-table-title">
                    <button
                      className="tasks-complete-btn"
                      onClick={() => onToggle(task.id)}
                      aria-label={task.completed ? 'Reopen task' : 'Complete task'}
                    >
                      {task.completed
                        ? <CheckCircle2 size={18} />
                        : <Circle size={18} />}
                    </button>
                    <strong className={task.completed ? 'is-completed' : ''}>
                      {task.title}
                    </strong>
                  </div>

                  <span className="tasks-project-name">{task.project}</span>

                  <span className={`tasks-priority ${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>

                  <span className={`tasks-status ${status.toLowerCase().replace(' ', '-')}`}>
                    {status}
                  </span>

                  <span className="tasks-due-date">
                    <CalendarDays size={13} /> {task.due}
                  </span>

                  <button
                    className="tasks-move-btn"
                    onClick={() => onMoveTask(task.id, nextStatus(status))}
                    title="Move task to next status"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="tasks-kanban">
            {columns.map(status => {
              const columnTasks = tasks.filter(task => getStatus(task) === status)

              return (
                <div
                  className="tasks-kanban-column"
                  key={status}
                  onDragOver={event => event.preventDefault()}
                  onDrop={event => handleDrop(event, status)}
                >
                  <div className="tasks-column-heading">
                    <div>
                      <span className={`tasks-column-dot ${status.toLowerCase().replace(' ', '-')}`} />
                      <h3>{status}</h3>
                    </div>
                    <span>{columnTasks.length}</span>
                  </div>

                  <div className="tasks-kanban-cards">
                    {columnTasks.map(task => (
                      <article
                        className={`tasks-kanban-card ${draggedTask === task.id ? 'dragging' : ''}`}
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTask(task.id)}
                        onDragEnd={() => setDraggedTask(null)}
                      >
                        <div className="tasks-card-top">
                          <span className={`tasks-priority ${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                          <span className="tasks-card-drag">DRAG</span>
                        </div>

                        <h4 className={task.completed ? 'is-completed' : ''}>
                          {task.title}
                        </h4>

                        <p className="tasks-card-project">{task.project}</p>

                        <div className="tasks-card-footer">
                          <span><Clock3 size={13} /> {task.due}</span>
                          <button
                            onClick={() => onMoveTask(task.id, nextStatus(status))}
                            title={`Move to ${nextStatus(status)}`}
                          >
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      </article>
                    ))}

                    {columnTasks.length === 0 && (
                      <div className="tasks-column-empty">Drop tasks here</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default TasksPage
