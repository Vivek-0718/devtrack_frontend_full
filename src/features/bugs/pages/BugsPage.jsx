import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import Button from '../../../components/ui/Button.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import FormField from '../../../components/ui/FormField.jsx'
import SelectField from '../../../components/ui/SelectField.jsx'
import StatusPill from '../../../components/ui/StatusPill.jsx'
import EmptyState from '../../../components/ui/EmptyState.jsx'
import { QueryError, QueryLoading } from '../../../components/ui/QueryState.jsx'
import { projectService } from '../../projects/services/projectService.js'
import { bugService } from '../services/bugService.js'
import { BUG_SEVERITIES, BUG_STATUSES } from '../../../constants/statuses.js'
import { getApiError } from '../../../services/api.js'
import { useAuthStore } from '../../../store/authStore.js'
import { titleCase, formatDate } from '../../../utils/formatters.js'

export default function BugsPage() {
  const [projectId, setProjectId] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const canReport = Boolean(user)
  const projects = useQuery({ queryKey: ['projects'], queryFn: projectService.list })
  const selectedProjectId = projectId || projects.data?.[0]?.id || ''
  const bugs = useQuery({ queryKey: ['bugs', selectedProjectId], queryFn: () => bugService.listForProject(selectedProjectId), enabled: Boolean(selectedProjectId) })
  const form = useForm({ defaultValues: { title: '', description: '', severity: 'MEDIUM' } })
  const create = useMutation({
    mutationFn: (values) => bugService.create(selectedProjectId, values),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['bugs', selectedProjectId] }); form.reset(); setIsCreateOpen(false) },
    onError: (error) => form.setError('root.server', { message: getApiError(error, 'Could not report this bug.') }),
  })
  const updateStatus = useMutation({
    mutationFn: ({ bugId, status }) => bugService.updateStatus(bugId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bugs', selectedProjectId] }),
  })

  return (
    <>
      <PageHeader title="Bugs" description="Report and track project issues through resolution." action={selectedProjectId && canReport ? <Button onClick={() => setIsCreateOpen(true)}><Plus size={17} /> Report bug</Button> : null} />
      {projects.isLoading && <QueryLoading label="Loading projects" />}
      {projects.isError && <QueryError error={projects.error} onRetry={projects.refetch} />}
      {projects.isSuccess && projects.data.length === 0 && <EmptyState image="/assets/bugs/bug-illustration.svg" title="No project to track yet" description="Create or join a project before reporting a bug." />}
      {projects.isSuccess && projects.data.length > 0 && <>
        <div className="mb-5 max-w-sm"><SelectField id="bug-project" label="Project" value={selectedProjectId} onChange={(event) => setProjectId(event.target.value)}>{projects.data.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</SelectField></div>
        {bugs.isLoading && <QueryLoading label="Loading project bugs" />}
        {bugs.isError && <QueryError error={bugs.error} onRetry={bugs.refetch} />}
        {bugs.isSuccess && bugs.data.length === 0 && <EmptyState image="/assets/bugs/bug-illustration.svg" title="No bugs reported" description="There are no bug reports for this project. Report an issue when you find one." action={() => setIsCreateOpen(true)} actionLabel="Report first bug" />}
        {bugs.isSuccess && bugs.data.length > 0 && <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="hidden grid-cols-[minmax(0,1.8fr)_110px_130px_140px] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 md:grid"><span>Issue</span><span>Severity</span><span>Reported by</span><span>Status</span></div><div className="divide-y divide-slate-100">{bugs.data.map((bug) => <article key={bug.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1.8fr)_110px_130px_140px] md:items-center md:gap-4"><div className="min-w-0"><p className="text-sm font-semibold text-slate-800">{bug.title}</p><p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{bug.description}</p><p className="mt-2 text-[10px] text-slate-400">Reported {formatDate(bug.createdAt)}</p></div><div><span className="text-[10px] font-semibold uppercase text-slate-400 md:hidden">Severity · </span><StatusPill value={bug.severity} /></div><p className="text-xs text-slate-600"><span className="font-semibold text-slate-400 md:hidden">Reported by · </span>{bug.reportedByName || 'Unknown'}</p><div><label htmlFor={`bug-status-${bug.id}`} className="sr-only">Update status for {bug.title}</label><select id={`bug-status-${bug.id}`} value={bug.status} disabled={updateStatus.isPending && updateStatus.variables?.bugId === bug.id} onChange={(event) => updateStatus.mutate({ bugId: bug.id, status: event.target.value })} className="min-h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">{BUG_STATUSES.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}</select></div></article>)}</div></div>}
        {updateStatus.isError && <p role="alert" className="mt-3 text-sm text-rose-600">{getApiError(updateStatus.error, 'Could not update bug status.')}</p>}
      </>}
      <Modal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Report a bug" description="Describe the issue and select its severity.">
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => create.mutate({ ...values, title: values.title.trim(), description: values.description.trim() }))}>
          <FormField id="bug-title" label="Title" placeholder="Login fails on refresh" {...form.register('title', { required: 'Title is required' })} error={form.formState.errors.title?.message} />
          <div className="space-y-1.5"><label htmlFor="bug-description" className="text-sm font-medium text-slate-700">Description</label><textarea id="bug-description" rows="4" maxLength={4000} placeholder="Steps to reproduce and expected behavior" className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" {...form.register('description', { required: 'Description is required', maxLength: 4000 })} />{form.formState.errors.description && <p className="text-xs text-rose-600">{form.formState.errors.description.message}</p>}</div>
          <SelectField id="bug-severity" label="Severity" {...form.register('severity')}>{BUG_SEVERITIES.map((severity) => <option key={severity} value={severity}>{titleCase(severity)}</option>)}</SelectField>
          {form.formState.errors.root?.server && <p role="alert" className="text-sm text-rose-600">{form.formState.errors.root.server.message}</p>}
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Cancel</Button><Button type="submit" disabled={create.isPending}>{create.isPending ? 'Submitting…' : 'Submit bug'}</Button></div>
        </form>
      </Modal>
    </>
  )
}
