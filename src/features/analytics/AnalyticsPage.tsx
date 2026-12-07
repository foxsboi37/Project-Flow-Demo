
import { useMemo } from 'react'
import {
  Activity,
  CheckCircle2,
  Circle,
  Clock3,
  AlertCircle,
  TrendingUp,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts'
import './analytics.css'

type Task = {
  id: number
  title: string
  project: string
  priority: 'High' | 'Medium' | 'Low'
  due: string
  completed: boolean
  status?: 'To do' | 'In progress' | 'Completed'
}

type AnalyticsPageProps = {
  tasks: Task[]
}

const weeklyData = [
  { day: 'Mon', created: 12, completed: 8 },
  { day: 'Tue', created: 18, completed: 14 },
  { day: 'Wed', created: 15, completed: 11 },
  { day: 'Thu', created: 23, completed: 19 },
  { day: 'Fri', created: 19, completed: 15 },
  { day: 'Sat', created: 10, completed: 8 },
  { day: 'Sun', created: 14, completed: 12 },
]

const chartColors = ['#5798ff', '#a78bfa', '#34d399']

function AnalyticsPage({ tasks }: AnalyticsPageProps) {
  const summary = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(task => task.completed).length
    const inProgress = tasks.filter(
      task => !task.completed && task.status === 'In progress'
    ).length
    const todo = total - completed - inProgress
    const high = tasks.filter(task => task.priority === 'High').length
    const medium = tasks.filter(task => task.priority === 'Medium').length
    const low = tasks.filter(task => task.priority === 'Low').length
    const completionRate = total
      ? Math.round((completed / total) * 100)
      : 0

    return {
      total,
      completed,
      inProgress,
      todo,
      high,
      medium,
      low,
      completionRate,
    }
  }, [tasks])

  const statusData = [
    { name: 'To do', value: summary.todo },
    { name: 'In progress', value: summary.inProgress },
    { name: 'Completed', value: summary.completed },
  ]

  const priorityData = [
    { priority: 'High', tasks: summary.high },
    { priority: 'Medium', tasks: summary.medium },
    { priority: 'Low', tasks: summary.low },
  ]

  const projectData = useMemo(() => {
    const grouped = new Map<string, { total: number; completed: number }>()

    tasks.forEach(task => {
      const current = grouped.get(task.project) ?? {
        total: 0,
        completed: 0,
      }

      current.total += 1
      if (task.completed) current.completed += 1
      grouped.set(task.project, current)
    })

    return Array.from(grouped.entries()).map(([project, values]) => ({
      project,
      total: values.total,
      completed: values.completed,
    }))
  }, [tasks])

  return (
    <div className="analytics-page">
      <section className="analytics-heading">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> WORKSPACE INSIGHTS
          </div>
          <h1>Analytics</h1>
          <p>Understand progress, workload, and task performance.</p>
        </div>
        <div className="analytics-period">
          <Activity size={15} /> Sample workspace data
        </div>
      </section>

      <section className="analytics-stats">
        <div className="panel analytics-stat">
          <div className="analytics-stat-top">
            <span>Total tasks</span>
            <div className="analytics-icon analytics-blue">
              <Circle size={18} />
            </div>
          </div>
          <strong>{summary.total}</strong>
          <small>Tasks in this workspace</small>
        </div>

        <div className="panel analytics-stat">
          <div className="analytics-stat-top">
            <span>Completed</span>
            <div className="analytics-icon analytics-green">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <strong>{summary.completed}</strong>
          <small>{summary.completionRate}% completion rate</small>
        </div>

        <div className="panel analytics-stat">
          <div className="analytics-stat-top">
            <span>In progress</span>
            <div className="analytics-icon analytics-purple">
              <Clock3 size={18} />
            </div>
          </div>
          <strong>{summary.inProgress}</strong>
          <small>Currently being worked on</small>
        </div>

        <div className="panel analytics-stat">
          <div className="analytics-stat-top">
            <span>High priority</span>
            <div className="analytics-icon analytics-orange">
              <AlertCircle size={18} />
            </div>
          </div>
          <strong>{summary.high}</strong>
          <small>Tasks requiring attention</small>
        </div>
      </section>

      <section className="panel analytics-trend-panel">
        <div className="panel-heading">
          <div>
            <h2>Weekly task activity</h2>
            <p>Created tasks compared with completed tasks</p>
          </div>
          <span className="analytics-chart-tag">
            <TrendingUp size={14} /> Weekly overview
          </span>
        </div>

        <div className="analytics-large-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={weeklyData}
              margin={{ top: 12, right: 10, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient id="createdFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5798ff" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#5798ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="completedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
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
                  color: '#fff',
                }}
              />
              <Area
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="#5798ff"
                strokeWidth={2.5}
                fill="url(#createdFill)"
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#34d399"
                strokeWidth={2.5}
                fill="url(#completedFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-legend">
          <span><i className="analytics-legend-blue" /> Created</span>
          <span><i className="analytics-legend-green" /> Completed</span>
        </div>
      </section>

      <section className="analytics-chart-grid">
        <div className="panel analytics-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Task status</h2>
              <p>Current distribution</p>
            </div>
          </div>

          <div className="analytics-pie-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={55}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={chartColors[index]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#172338',
                    border: '1px solid #2b3b53',
                    borderRadius: 10,
                    color: '#fff',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel analytics-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Priority breakdown</h2>
              <p>Tasks grouped by priority</p>
            </div>
          </div>

          <div className="analytics-priority-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityData}
                margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#253247"
                  strokeDasharray="4 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="priority"
                  stroke="#718096"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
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
                    color: '#fff',
                  }}
                />
                <Bar
                  dataKey="tasks"
                  name="Tasks"
                  fill="#a78bfa"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel analytics-project-panel">
        <div className="panel-heading">
          <div>
            <h2>Project performance</h2>
            <p>Task completion by project</p>
          </div>
        </div>

        {projectData.length > 0 ? (
          <div className="analytics-project-list">
            {projectData.map(project => {
              const percent = project.total
                ? Math.round((project.completed / project.total) * 100)
                : 0

              return (
                <div className="analytics-project-row" key={project.project}>
                  <div className="analytics-project-label">
                    <strong>{project.project}</strong>
                    <span>
                      {project.completed} of {project.total} completed
                    </span>
                  </div>
                  <div className="analytics-project-track">
                    <div style={{ width: `${percent}%` }} />
                  </div>
                  <strong className="analytics-project-percent">
                    {percent}%
                  </strong>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="analytics-empty">
            No task data is available yet. Create tasks to see project performance.
          </div>
        )}
      </section>
    </div>
  )
}

export default AnalyticsPage
