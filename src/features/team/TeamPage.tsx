
import { useMemo, useState } from 'react'
import {
  Search,
  Users,
  CheckCircle2,
  Clock3,
  FolderKanban,
  MoreHorizontal,
  Mail,
} from 'lucide-react'
import './team.css'

type TeamMember = {
  id: number
  name: string
  initials: string
  role: string
  email: string
  color: string
  status: 'Available' | 'In a meeting' | 'Away'
  projects: number
  completed: number
  assigned: number
}

const members: TeamMember[] = [
  {
    id: 1,
    name: 'Alex Morgan',
    initials: 'AM',
    role: 'Product Designer',
    email: 'alex@example.com',
    color: '#477de8',
    status: 'Available',
    projects: 3,
    completed: 24,
    assigned: 30,
  },
  {
    id: 2,
    name: 'Sarah Chen',
    initials: 'SC',
    role: 'Frontend Developer',
    email: 'sarah@example.com',
    color: '#9b75db',
    status: 'In a meeting',
    projects: 4,
    completed: 19,
    assigned: 27,
  },
  {
    id: 3,
    name: 'David Wilson',
    initials: 'DW',
    role: 'Backend Developer',
    email: 'david@example.com',
    color: '#299e85',
    status: 'Available',
    projects: 2,
    completed: 31,
    assigned: 34,
  },
  {
    id: 4,
    name: 'Emily Rodriguez',
    initials: 'ER',
    role: 'Project Manager',
    email: 'emily@example.com',
    color: '#d28b54',
    status: 'Away',
    projects: 5,
    completed: 18,
    assigned: 25,
  },
  {
    id: 5,
    name: 'Michael Brooks',
    initials: 'MB',
    role: 'UI/UX Designer',
    email: 'michael@example.com',
    color: '#cf668b',
    status: 'Available',
    projects: 2,
    completed: 16,
    assigned: 20,
  },
  {
    id: 6,
    name: 'Olivia Taylor',
    initials: 'OT',
    role: 'QA Engineer',
    email: 'olivia@example.com',
    color: '#688b9e',
    status: 'Available',
    projects: 3,
    completed: 22,
    assigned: 26,
  },
]

function TeamPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredMembers = useMemo(
    () =>
      members.filter(member => {
        const matchesSearch =
          `${member.name} ${member.role} ${member.email}`
            .toLowerCase()
            .includes(search.toLowerCase())

        const matchesStatus =
          statusFilter === 'All' || member.status === statusFilter

        return matchesSearch && matchesStatus
      }),
    [search, statusFilter]
  )

  const totalCompleted = members.reduce(
    (total, member) => total + member.completed,
    0
  )

  const totalAssigned = members.reduce(
    (total, member) => total + member.assigned,
    0
  )

  const availableCount = members.filter(
    member => member.status === 'Available'
  ).length

  return (
    <div className="team-page">
      <section className="team-heading">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> WORKSPACE DIRECTORY
          </div>
          <h1>Team members</h1>
          <p>Meet your team and keep track of everyone's workload.</p>
        </div>
        <div className="team-heading-count">
          <Users size={17} />
          {members.length} members
        </div>
      </section>

      <section className="team-stats">
        <div className="panel team-stat-card">
          <div className="team-stat-icon team-blue">
            <Users size={19} />
          </div>
          <span>Total members</span>
          <strong>{members.length}</strong>
          <small>Across your workspace</small>
        </div>

        <div className="panel team-stat-card">
          <div className="team-stat-icon team-green">
            <CheckCircle2 size={19} />
          </div>
          <span>Tasks completed</span>
          <strong>{totalCompleted}</strong>
          <small>Across all team members</small>
        </div>

        <div className="panel team-stat-card">
          <div className="team-stat-icon team-purple">
            <FolderKanban size={19} />
          </div>
          <span>Active assignments</span>
          <strong>{totalAssigned - totalCompleted}</strong>
          <small>Tasks still in progress</small>
        </div>

        <div className="panel team-stat-card">
          <div className="team-stat-icon team-orange">
            <Clock3 size={19} />
          </div>
          <span>Available now</span>
          <strong>{availableCount}</strong>
          <small>Members marked available</small>
        </div>
      </section>

      <section className="panel team-directory">
        <div className="panel-heading team-directory-heading">
          <div>
            <h2>Workspace directory</h2>
            <p>Browse members and their current workload</p>
          </div>
          <div className="team-directory-tools">
            <div className="team-search">
              <Search size={16} />
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search members..."
                aria-label="Search team members"
              />
            </div>
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              aria-label="Filter team members by availability"
            >
              <option value="All">All statuses</option>
              <option value="Available">Available</option>
              <option value="In a meeting">In a meeting</option>
              <option value="Away">Away</option>
            </select>
          </div>
        </div>

        <div className="team-member-list">
          {filteredMembers.map(member => {
            const progress = Math.round(
              (member.completed / member.assigned) * 100
            )

            return (
              <article className="team-member-row" key={member.id}>
                <div
                  className="team-member-avatar"
                  style={{ background: member.color }}
                >
                  {member.initials}
                </div>

                <div className="team-member-identity">
                  <strong>{member.name}</strong>
                  <span>{member.role}</span>
                  <small>
                    <Mail size={12} /> {member.email}
                  </small>
                </div>

                <div className="team-member-status">
                  <span className={`availability ${member.status.toLowerCase().replaceAll(' ', '-')}`}>
                    <i /> {member.status}
                  </span>
                </div>

                <div className="team-member-projects">
                  <strong>{member.projects}</strong>
                  <span>Projects</span>
                </div>

                <div className="team-member-workload">
                  <div className="workload-label">
                    <strong>{progress}%</strong>
                    <span>{member.completed}/{member.assigned} tasks</span>
                  </div>
                  <div className="workload-track">
                    <div style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <button
                  className="icon-btn"
                  aria-label={`More options for ${member.name}`}
                  title={`More options for ${member.name}`}
                >
                  <MoreHorizontal size={19} />
                </button>
              </article>
            )
          })}

          {filteredMembers.length === 0 && (
            <div className="team-empty">
              <Users size={25} />
              <strong>No team members found</strong>
              <span>Try another name or availability filter.</span>
            </div>
          )}
        </div>

        <div className="team-directory-footer">
          Showing {filteredMembers.length} of {members.length} team members
        </div>
      </section>
    </div>
  )
}

export default TeamPage
