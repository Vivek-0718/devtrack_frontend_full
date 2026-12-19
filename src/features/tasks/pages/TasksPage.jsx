import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal } from 'lucide-react'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import Button from '../../../components/ui/Button.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import SelectField from '../../../components/ui/SelectField.jsx'
import EmptyState from '../../../components/ui/EmptyState.jsx'
import StatusPill from '../../../components/ui/StatusPill.jsx'
import Avatar from '../../../components/ui/Avatar.jsx'
import { QueryError, QueryLoading } from '../../../components/ui/QueryState.jsx'
import TaskForm from '../components/TaskForm.jsx'
import { projectService } from '../../projects/services/projectService.js'
import { taskService } from '../services/taskService.js'
import { TASK_STATUSES } from '../../../constants/statuses.js'
import { useAuthStore } from '../../../store/authStore.js'
import { isManager } from '../../../utils/formatters.js'

const columns = [
  { status: 'TODO', title: 'To do', accent: 'border-t-slate-400' },
  { status: 'IN_PROGRESS', title: 'In progress', accent: 'border-t-blue-500' },
  { status: 'IN_REVIEW', title: 'In review', accent: 'border-t-amber-500' },
  { status: 'DONE', title: 'Completed', accent: 'border-t-emerald-500' },
]

export default function TasksPage() {
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('title') || '')
  const [projectFilter, setProjectFilter] = useState(params.get('projectId') || '')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [page, setPage] = useState(0)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [statusError, setStatusError] = useState('')
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const roleKnown = Boolean(user?.role && user.role !== 'UNKNOWN')
  const canCreate = !roleKnown || isManager(user)
  const projects = useQuery({ queryKey: ['projects'], queryFn: projectService.list })
  const filters = useMemo(() => ({
    page, size: 40, sortBy: 'createdAt', direction: 'DESC',
    ...(search.trim() ? { title: search.trim() } : {}),
    ...(projectFilter ? { projectId: projectFilter } : {}),
    ...(priorityFilter ? { priority: priorityFilter } : {}),
  }), [page, search, projectFilter, priorityFilter])
  const tasks = useQuery({ queryKey: ['tasks', filters], queryFn: () => taskService.list(filters) })
  const rows = Array.isArray(tasks.data) ? tasks.data : tasks.data?.content || []
  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }) => taskService.updateStatus(taskId, status),
    onSuccess: () => { setStatusError(''); queryClient.invalidateQueries({ queryKey: ['tasks'] }); queryClient.invalidateQueries({ queryKey: ['task'] }) },
    onError: () => setStatusError('The backend did not accept this status change. Check that you have permission to update this task.'),
  })
  const create = useMutation({
    mutationFn: ({ projectId, ...payload }) => taskService.create(projectId, payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setIsCreateOpen(false) },
  })

  return (
    <>
      <PageHeader title="Task board" description="See work across every status and keep your next steps clear." action={canCreate ? <Button onClick={() => setIsCreateOpen(true)}><Plus size={17} /> New task</Button> : null} />
      {!roleKnown && <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">Your login token does not include a role claim. Task-management actions are checked by the backend against your actual account permissions.</p>}
      <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <label className="flex min-h-10 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 text-slate-400"><Search size={16} /><span className="sr-only">Search tasks</span><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} placeholder="Search by task title..." className="min-w-0 flex-1 text-sm text-slate-700 outline-none placeholder:text-slate-400" /></label>
        <div className="grid grid-cols-2 gap-2 sm:flex"><SelectField id="project-filter" aria-label="Filter by project" value={projectFilter} onChange={(event) => { setProjectFilter(event.target.value); setPage(0) }}><option value="">All projects</option>{(projects.data || []).map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</SelectField><SelectField id="priority-filter" aria-label="Filter by priority" value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setPage(0) }}><option value="">All priorities</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></SelectField></div>
        <span className="hidden items-center gap-1 text-xs text-slate-400 lg:flex"><SlidersHorizontal size={14} /> API filters</span>
      </section>
      {statusError && <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{statusError}</p>}
      {tasks.isLoading && <QueryLoading label="Loading tasks" />}
      {tasks.isError && <QueryError error={tasks.error} onRetry={tasks.refetch} />}
      {tasks.isSuccess && rows.length === 0 && <EmptyState image="/assets/illustrations/empty-tasks/empty-tasks.svg" title="No tasks found" description="Try changing the filters, or create a task in a project you manage." />}
      {tasks.isSuccess && rows.length > 0 && <section className="grid items-start gap-4 xl:grid-cols-4">
        {columns.map((column) => {
          const grouped = rows.filter((task) => task.status === column.status)
          return <div key={column.status} className={`min-w-0 rounded-2xl border border-slate-200 border-t-4 ${column.accent} bg-slate-100/70 p-3`}>
            <div className="mb-3 flex items-center justify-between px-1"><h2 className="text-sm font-semibold text-slate-800">{column.title}</h2><span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500">{grouped.length}</span></div>
            <div className="space-y-3">
              {grouped.map((task) => <article key={task.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/30">
                <div className="flex items-start justify-between gap-2"><StatusPill value={task.priority} /><span className="text-[10px] text-slate-400">{task.projectName || 'Project'}</span></div>
                <Link to={`/tasks/${task.id}`} className="mt-3 block text-sm font-semibold leading-5 text-slate-800 hover:text-indigo-700">{task.title}</Link>
                {task.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{task.description}</p>}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><div className="flex min-w-0 items-center gap-2"><Avatar name={task.assignedUserName || 'Unassigned'} size="sm" /><span className="truncate text-[11px] text-slate-500">{task.assignedUserName || 'Unassigned'}</span></div><span className="text-[10px] text-slate-400">{task.dueDate || 'No due date'}</span></div>
                <label className="sr-only" htmlFor={`status-${task.id}`}>Update status for {task.title}</label><select id={`status-${task.id}`} value={task.status} disabled={statusMutation.isPending && statusMutation.variables?.taskId === task.id} onChange={(event) => statusMutation.mutate({ taskId: task.id, status: event.target.value })} className="mt-3 min-h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">{TASK_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select>
              </article>)}
              {grouped.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-3 py-8 text-center text-xs text-slate-400">No tasks in this column</div>}
            </div>
          </div>
        })}
      </section>}
      {tasks.isSuccess && (tasks.data?.totalPages || 0) > 1 && <nav aria-label="Task board pages" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <p className="text-xs text-slate-500">Page {page + 1} of {tasks.data.totalPages} · {tasks.data.totalElements} tasks</p>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="min-h-9 px-3 text-xs" disabled={page === 0 || tasks.isFetching} onClick={() => setPage((value) => Math.max(0, value - 1))}><ChevronLeft size={15} /> Previous</Button>
          <Button variant="secondary" className="min-h-9 px-3 text-xs" disabled={page + 1 >= tasks.data.totalPages || tasks.isFetching} onClick={() => setPage((value) => value + 1)}>Next <ChevronRight size={15} /></Button>
        </div>
      </nav>}
      <Modal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create a task" description="Choose a project and add the task details." wide>
        {projects.isLoading ? <QueryLoading label="Loading projects" /> : projects.isError ? <QueryError error={projects.error} onRetry={projects.refetch} /> : <TaskForm projects={projects.data || []} showProject onCancel={() => setIsCreateOpen(false)} pending={create.isPending} serverError={create.error ? 'Could not create this task. Check the selected project and your permissions.' : ''} onSubmit={(values) => { const { projectId, ...payload } = values; create.mutate({ projectId, ...payload }) }} />}
      </Modal>
    </>
  )
}
