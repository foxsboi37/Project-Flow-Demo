import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  MoreHorizontal,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import './projects.css'

type ProjectStatus = 'In Progress' | 'Planning' | 'Completed' | 'On Hold'

type Project = {
  id: number
  name: string
  description: string
  category: string
  status: ProjectStatus
  progress: number
  tasks: number
  completedTasks: number
  dueDate: string
  members: string[]
}

const initialProjects: Project[] = [
  {
    id: 1,
    name: 'Website Redesign',
    description: 'Modernize the company website and improve the user experience.',
    category: 'Design',
    status: 'In Progress',
    progress: 72,
    tasks: 18,
    completedTasks: 13,
    dueDate: '2026-12-20',
    members: ['JD', 'AM', 'SK'],
  },
  {
    id: 2,
    name: 'Mobile Application',
    description: 'Build a responsive mobile experience for customers.',
    category: 'Development',
    status: 'In Progress',
    progress: 45,
    tasks: 24,
    completedTasks: 11,
    dueDate: '2027-01-15',
    members: ['JD', 'TR'],
  },
  {
    id: 3,
    name: 'Marketing Campaign',
    description: 'Prepare campaign assets, launch plans, and reporting.',
    category: 'Marketing',
    status: 'Planning',
    progress: 15,
    tasks: 12,
    completedTasks: 2,
    dueDate: '2027-01-30',
    members: ['AM', 'SK'],
  },
  {
    id: 4,
    name: 'Customer Portal',
    description: 'Create a self-service portal for customer accounts.',
    category: 'Development',
    status: 'Completed',
    progress: 100,
    tasks: 16,
    completedTasks: 16,
    dueDate: '2026-11-15',
    members: ['JD', 'TR', 'AM'],
  },
  {
    id: 5,
    name: 'Analytics Dashboard',
    description: 'Centralize business metrics and performance reporting.',
    category: 'Analytics',
    status: 'On Hold',
    progress: 30,
    tasks: 20,
    completedTasks: 6,
    dueDate: '2027-02-10',
    members: ['SK', 'TR'],
  },
  {
    id: 6,
    name: 'Brand Refresh',
    description: 'Update brand guidelines, colors, and visual assets.',
    category: 'Design',
    status: 'Planning',
    progress: 5,
    tasks: 10,
    completedTasks: 1,
    dueDate: '2027-02-25',
    members: ['AM', 'JD'],
  },
]

const emptyForm = {
  name: '',
  description: '',
  category: 'Development',
  status: 'Planning' as ProjectStatus,
  dueDate: '',
}

function formatDate(date: string) {
  if (!date) return 'No due date'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [menuId, setMenuId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase()

    return projects.filter((project) => {
      const matchesSearch =
        !term ||
        project.name.toLowerCase().includes(term) ||
        project.description.toLowerCase().includes(term) ||
        project.category.toLowerCase().includes(term)

      const matchesFilter = filter === 'All' || project.status === filter

      return matchesSearch && matchesFilter
    })
  }, [projects, search, filter])

  const counts = useMemo(() => ({
    total: projects.length,
    active: projects.filter((p) => p.status === 'In Progress').length,
    completed: projects.filter((p) => p.status === 'Completed').length,
    planning: projects.filter((p) => p.status === 'Planning').length,
  }), [projects])

  function openCreate() {
    setEditingId(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  function openEdit(project: Project) {
    setEditingId(project.id)
    setForm({
      name: project.name,
      description: project.description,
      category: project.category,
      status: project.status,
      dueDate: project.dueDate,
    })
    setMenuId(null)
    setModalOpen(true)
  }

  function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.name.trim()) return

    if (editingId !== null) {
      setProjects((current) =>
        current.map((project) =>
          project.id === editingId
            ? { ...project, ...form, name: form.name.trim() }
            : project,
        ),
      )
    } else {
      const newProject: Project = {
        id: Date.now(),
        ...form,
        name: form.name.trim(),
        progress: 0,
        tasks: 0,
        completedTasks: 0,
        members: ['JD'],
      }

      setProjects((current) => [newProject, ...current])
    }

    setModalOpen(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  function deleteProject(id: number) {
    const project = projects.find((item) => item.id === id)
    if (!project) return

    if (window.confirm(`Delete "${project.name}"? This cannot be undone.`)) {
      setProjects((current) => current.filter((item) => item.id !== id))
    }

    setMenuId(null)
  }

  return (
    <section className="projects-page">
      <div className="projects-heading">
        <div>
          <div className="projects-eyebrow">WORKSPACE / PROJECTS</div>
          <h1>Projects</h1>
          <p>Manage your projects, track progress, and keep work moving.</p>
        </div>

        <button className="projects-primary-button" onClick={openCreate}>
          <Plus size={18} />
          New Project
        </button>
      </div>

      <div className="projects-stat-grid">
        <article className="projects-stat-card">
          <div className="projects-stat-icon purple"><FolderKanban size={19} /></div>
          <span>Total Projects</span>
          <strong>{counts.total}</strong>
          <small>Across your workspace</small>
        </article>

        <article className="projects-stat-card">
          <div className="projects-stat-icon blue"><Clock3 size={19} /></div>
          <span>In Progress</span>
          <strong>{counts.active}</strong>
          <small>Currently active</small>
        </article>

        <article className="projects-stat-card">
          <div className="projects-stat-icon green"><CheckCircle2 size={19} /></div>
          <span>Completed</span>
          <strong>{counts.completed}</strong>
          <small>Successfully finished</small>
        </article>

        <article className="projects-stat-card">
          <div className="projects-stat-icon orange"><CalendarDays size={19} /></div>
          <span>Planning</span>
          <strong>{counts.planning}</strong>
          <small>Preparing to start</small>
        </article>
      </div>

      <div className="projects-toolbar">
        <div className="projects-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>

        <div className="projects-filters" aria-label="Filter projects">
          {['All', 'In Progress', 'Planning', 'Completed', 'On Hold'].map((status) => (
            <button
              key={status}
              className={filter === status ? 'active' : ''}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="projects-results-heading">
        <h2>Your projects</h2>
        <span>{filteredProjects.length} projects</span>
      </div>

      {filteredProjects.length > 0 ? (
        <div className="projects-card-grid">
          {filteredProjects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-card-top">
                <span className={`project-status status-${project.status.toLowerCase().replace(' ', '-')}`}>
                  {project.status}
                </span>

                <div className="project-menu-wrap">
                  <button
                    className="project-menu-button"
                    aria-label={`Actions for ${project.name}`}
                    onClick={() => setMenuId(menuId === project.id ? null : project.id)}
                  >
                    <MoreHorizontal size={19} />
                  </button>

                  {menuId === project.id && (
                    <div className="project-menu">
                      <button onClick={() => openEdit(project)}>
                        <Pencil size={14} /> Edit project
                      </button>
                      <button className="delete-action" onClick={() => deleteProject(project.id)}>
                        <Trash2 size={14} /> Delete project
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="project-card-title">
                <div className="project-category-icon">
                  <FolderKanban size={20} />
                </div>
                <div>
                  <h3>{project.name}</h3>
                  <span>{project.category}</span>
                </div>
              </div>

              <p className="project-description">{project.description}</p>

              <div className="project-progress-heading">
                <span>Progress</span>
                <strong>{project.progress}%</strong>
              </div>

              <div
                className="project-progress-track"
                role="progressbar"
                aria-valuenow={project.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${project.name} progress`}
              >
                <div style={{ width: `${project.progress}%` }} />
              </div>

              <div className="project-card-meta">
                <span>
                  <CheckCircle2 size={15} />
                  {project.completedTasks}/{project.tasks} tasks
                </span>
                <span>
                  <CalendarDays size={15} />
                  {formatDate(project.dueDate)}
                </span>
              </div>

              <div className="project-card-footer">
                <div className="project-avatars" aria-label="Project team">
                  {project.members.map((member, index) => (
                    <span key={`${project.id}-${member}`} style={{ zIndex: 5 - index }}>
                      {member}
                    </span>
                  ))}
                </div>
                <span className="project-team-label">
                  {project.members.length} {project.members.length === 1 ? 'member' : 'members'}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="projects-empty-state">
          <FolderKanban size={34} />
          <h3>No projects found</h3>
          <p>Try another search or filter, or create a new project.</p>
          <button className="projects-primary-button" onClick={openCreate}>
            <Plus size={17} /> Create Project
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="project-modal-backdrop" onClick={() => setModalOpen(false)}>
          <form
            className="project-modal"
            onSubmit={saveProject}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="project-modal-heading">
              <div>
                <span>PROJECT WORKSPACE</span>
                <h2>{editingId === null ? 'Create project' : 'Edit project'}</h2>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close dialog">
                <X size={20} />
              </button>
            </div>

            <label>
              Project name
              <input
                required
                autoFocus
                maxLength={70}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Enter project name"
              />
            </label>

            <label>
              Description
              <textarea
                rows={3}
                maxLength={240}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="What is this project about?"
              />
            </label>

            <div className="project-form-row">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                >
                  <option>Development</option>
                  <option>Design</option>
                  <option>Marketing</option>
                  <option>Analytics</option>
                  <option>Operations</option>
                </select>
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) => setForm({
                    ...form,
                    status: event.target.value as ProjectStatus,
                  })}
                >
                  <option>Planning</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                  <option>On Hold</option>
                </select>
              </label>
            </div>

            <label>
              Due date
              <input
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              />
            </label>

            <div className="project-modal-actions">
              <button type="button" className="project-cancel-button" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="projects-primary-button">
                {editingId === null ? 'Create Project' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}