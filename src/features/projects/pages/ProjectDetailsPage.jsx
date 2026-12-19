import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, FolderKanban, Users } from 'lucide-react'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import StatusPill from '../../../components/ui/StatusPill.jsx'
import Avatar from '../../../components/ui/Avatar.jsx'
import { QueryError, QueryLoading } from '../../../components/ui/QueryState.jsx'
import { projectService } from '../services/projectService.js'
import { taskService } from '../../tasks/services/taskService.js'
import { formatDate } from '../../../utils/formatters.js'

export default function ProjectDetailsPage() {
  const { projectId } = useParams()
  const project = useQuery({ queryKey: ['project', projectId], queryFn: () => projectService.get(projectId) })
  const members = useQuery({ queryKey: ['project-members', projectId], queryFn: () => projectService.members(projectId) })
  const tasks = useQuery({ queryKey: ['tasks', { projectId }], queryFn: () => taskService.list({ projectId, page: 0, size: 100, sortBy: 'createdAt', direction: 'DESC' }) })
  const rows = Array.isArray(tasks.data) ? tasks.data : tasks.data?.content || []

  if (project.isLoading) return <QueryLoading label="Loading project" />
  if (project.isError) return <QueryError error={project.error} onRetry={project.refetch} />

  return (
    <>
      <Link to="/projects" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to projects</Link>
      <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-36 bg-indigo-600"><img src="/assets/projects/cover-indigo.svg" alt="" className="h-full w-full object-cover" /></div>
        <div className="p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Project overview</p><h1 className="mt-2 text-2xl font-semibold text-slate-900">{project.data.name}</h1></div><StatusPill value={project.data.projectStatus} /></div><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{project.data.description || 'No description provided for this project.'}</p>
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3"><div className="flex items-center gap-3"><span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><Users size={18} /></span><div><p className="text-xs text-slate-400">Project owner</p><p className="mt-0.5 text-sm font-medium text-slate-800">{project.data.ownerName || 'Not available'}</p></div></div><div className="flex items-center gap-3"><span className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700"><CalendarDays size={18} /></span><div><p className="text-xs text-slate-400">Start date</p><p className="mt-0.5 text-sm font-medium text-slate-800">{formatDate(project.data.startDate)}</p></div></div><div className="flex items-center gap-3"><span className="rounded-xl bg-violet-50 p-2.5 text-violet-700"><FolderKanban size={18} /></span><div><p className="text-xs text-slate-400">End date</p><p className="mt-0.5 text-sm font-medium text-slate-800">{formatDate(project.data.endDate)}</p></div></div></div>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Project tasks</h2><p className="mt-1 text-xs text-slate-500">Tasks associated with this project</p></div><Link to={`/tasks?projectId=${projectId}`} className="text-xs font-semibold text-indigo-600">Open board</Link></div>
          {tasks.isLoading && <QueryLoading />}{tasks.isError && <QueryError error={tasks.error} onRetry={tasks.refetch} />}
          {tasks.isSuccess && rows.length === 0 && <div className="py-10 text-center"><p className="text-sm text-slate-500">No tasks have been added to this project yet.</p></div>}
          {tasks.isSuccess && rows.length > 0 && <div className="mt-4 divide-y divide-slate-100">{rows.slice(0, 8).map((task) => <Link to={`/tasks/${task.id}`} key={task.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{task.title}</p><p className="mt-1 text-xs text-slate-400">{task.assignedUserName || 'Unassigned'}</p></div><StatusPill value={task.status} /></Link>)}</div>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Team members</h2><p className="mt-1 text-xs text-slate-500">People with access to this project</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{members.data?.length ?? '—'}</span></div>
          {members.isLoading && <QueryLoading />}{members.isError && <QueryError error={members.error} onRetry={members.refetch} />}
          {members.isSuccess && members.data.length === 0 && <div className="py-8 text-center text-sm text-slate-500">No member records were returned.</div>}
          {members.isSuccess && <div className="mt-4 space-y-3">{members.data.map((member) => <div key={member.id} className="flex items-center gap-3"><Avatar name={member.name} /><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{member.name}</p><p className="truncate text-xs text-slate-400">{member.email}</p></div><span className="ml-auto text-[10px] font-semibold uppercase text-slate-400">{member.role || 'Member'}</span></div>)}</div>}
        </section>
      </div>
    </>
  )
}
