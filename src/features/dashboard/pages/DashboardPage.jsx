import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, CheckCircle2, ClipboardList, FolderKanban, ListTodo } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import StatusPill from '../../../components/ui/StatusPill.jsx'
import Avatar from '../../../components/ui/Avatar.jsx'
import { QueryError, QueryLoading } from '../../../components/ui/QueryState.jsx'
import { projectService } from '../../projects/services/projectService.js'
import { taskService } from '../../tasks/services/taskService.js'
import { formatDate } from '../../../utils/formatters.js'
import { TASK_STATUSES } from '../../../constants/statuses.js'

function MetricCard({ label, value, caption, icon: Icon, tone }) {
  const tones = { indigo: 'bg-indigo-50 text-indigo-600', cyan: 'bg-cyan-50 text-cyan-700', amber: 'bg-amber-50 text-amber-700', green: 'bg-emerald-50 text-emerald-700' }
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={19} /></span></div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{caption}</p>
    </article>
  )
}

export default function DashboardPage() {
  const projects = useQuery({ queryKey: ['projects'], queryFn: projectService.list })
  const tasks = useQuery({ queryKey: ['tasks', 'dashboard'], queryFn: () => taskService.list({ page: 0, size: 100, sortBy: 'createdAt', direction: 'DESC' }) })
  const taskRows = Array.isArray(tasks.data) ? tasks.data : tasks.data?.content || []
  const totalTasks = tasks.data?.totalElements ?? taskRows.length
  const done = taskRows.filter((task) => task.status === 'DONE').length
  const inProgress = taskRows.filter((task) => task.status === 'IN_PROGRESS').length
  const statusDistribution = TASK_STATUSES.map((status) => ({
    ...status,
    count: taskRows.filter((task) => task.status === status.value).length,
  }))
  const loadedTaskCount = taskRows.length

  return (
    <>
      <PageHeader title="Dashboard" description="Here’s an overview of the projects and tasks in your workspace." />
      {(projects.isLoading || tasks.isLoading) && <QueryLoading label="Loading workspace overview" />}
      {(projects.isError || tasks.isError) && <QueryError error={projects.error || tasks.error} onRetry={() => { projects.refetch(); tasks.refetch() }} />}
      {projects.isSuccess && tasks.isSuccess && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total projects" value={projects.data.length} caption="Projects you can access" icon={FolderKanban} tone="indigo" />
            <MetricCard label="Total tasks" value={totalTasks} caption="Tasks returned by the API" icon={ClipboardList} tone="cyan" />
            <MetricCard label="In progress" value={inProgress} caption="Work currently underway" icon={ListTodo} tone="amber" />
            <MetricCard label="Completed" value={done} caption={totalTasks ? `${Math.round((done / totalTasks) * 100)}% of loaded tasks` : 'No completed tasks yet'} icon={CheckCircle2} tone="green" />
          </section>
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><h2 className="font-semibold text-slate-900">Task distribution</h2><p className="mt-1 text-xs text-slate-500">Status breakdown for the tasks returned on this page</p></div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{loadedTaskCount} loaded</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statusDistribution.map((status) => {
                const percent = loadedTaskCount ? Math.round((status.count / loadedTaskCount) * 100) : 0
                const barTone = { TODO: 'bg-slate-400', IN_PROGRESS: 'bg-blue-500', IN_REVIEW: 'bg-amber-500', DONE: 'bg-emerald-500' }[status.value]
                return <div key={status.value}>
                  <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-slate-600">{status.label}</span><span className="text-xs font-semibold tabular-nums text-slate-800">{status.count}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${barTone}`} style={{ width: `${percent}%` }} /></div>
                  <p className="mt-1 text-[11px] text-slate-400">{percent}% of loaded tasks</p>
                </div>
              })}
            </div>
            {totalTasks > loadedTaskCount && <p className="mt-4 text-xs leading-5 text-slate-400">The backend reports {totalTasks} total tasks. This overview summarizes the {loadedTaskCount} latest tasks fetched for the dashboard.</p>}
          </section>
          <section className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.95fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
              <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Recent projects</h2><p className="mt-1 text-xs text-slate-500">Projects returned by your account access</p></div><Link to="/projects" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">View all <ArrowUpRight size={14} /></Link></div>
              {projects.data.length === 0 ? <div className="py-12 text-center"><FolderKanban className="mx-auto text-slate-300" size={30} /><p className="mt-3 text-sm font-medium text-slate-700">No projects available</p><p className="mt-1 text-xs text-slate-500">When you are added to a project, it will appear here.</p></div> : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {projects.data.slice(0, 4).map((project, index) => (
                    <Link key={project.id} to={`/projects/${project.id}`} className="group rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-sm">
                      <img src={index % 2 ? '/assets/projects/cover-violet.svg' : '/assets/projects/cover-indigo.svg'} alt="" className="mb-3 h-16 w-full rounded-lg object-cover" />
                      <div className="flex items-start justify-between gap-2"><h3 className="truncate text-sm font-semibold text-slate-800 group-hover:text-indigo-700">{project.name}</h3><StatusPill value={project.projectStatus} /></div>
                      <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{project.description || 'No project description provided.'}</p>
                      <p className="mt-3 text-[11px] text-slate-400">Owner: {project.ownerName || 'Not available'}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
              <div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">My workspace tasks</h2><p className="mt-1 text-xs text-slate-500">Latest tasks from the task search endpoint</p></div><Link to="/tasks" className="text-xs font-semibold text-indigo-600">Open board</Link></div>
              {taskRows.length === 0 ? <div className="py-12 text-center"><ClipboardList className="mx-auto text-slate-300" size={30} /><p className="mt-3 text-sm font-medium text-slate-700">No tasks found</p><p className="mt-1 text-xs text-slate-500">Tasks will show here when they are created or assigned.</p></div> : (
                <div className="mt-5 divide-y divide-slate-100">
                  {taskRows.slice(0, 6).map((task) => <Link key={task.id} to={`/tasks/${task.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><Avatar name={task.assignedUserName || task.createdByName || 'Task'} size="sm" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{task.title}</p><p className="mt-0.5 truncate text-xs text-slate-400">{task.projectName || 'Project'} · Due {formatDate(task.dueDate)}</p></div><StatusPill value={task.status} /></Link>)}
                </div>
              )}
            </div>
          </section>
          <section className="mt-6 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-5 sm:flex sm:items-center sm:justify-between sm:p-6">
            <div><p className="text-sm font-semibold text-indigo-950">Keep your workspace moving</p><p className="mt-1 text-sm text-indigo-800/80">Review task statuses and check in on your active projects.</p></div>
            <Link to="/tasks" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 sm:mt-0">View task board <ArrowUpRight size={16} /></Link>
          </section>
        </>
      )}
    </>
  )
}
