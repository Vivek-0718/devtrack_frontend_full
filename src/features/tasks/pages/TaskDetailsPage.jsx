import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MessageCircle, Pencil, Send, ShieldAlert } from 'lucide-react'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import Button from '../../../components/ui/Button.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import FormField from '../../../components/ui/FormField.jsx'
import SelectField from '../../../components/ui/SelectField.jsx'
import StatusPill from '../../../components/ui/StatusPill.jsx'
import Avatar from '../../../components/ui/Avatar.jsx'
import { QueryError, QueryLoading } from '../../../components/ui/QueryState.jsx'
import { taskService } from '../services/taskService.js'
import { TASK_PRIORITIES, TASK_STATUSES } from '../../../constants/statuses.js'
import { formatBackendDate, formatDate, titleCase, isManager } from '../../../utils/formatters.js'
import { getApiError } from '../../../services/api.js'
import { useAuthStore } from '../../../store/authStore.js'

function toInputDate(value) {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return match ? value : ''
}

export default function TaskDetailsPage() {
  const { taskId } = useParams()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [comment, setComment] = useState('')
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editValues, setEditValues] = useState({ title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '' })
  const task = useQuery({ queryKey: ['task', taskId], queryFn: () => taskService.get(taskId) })
  const comments = useQuery({ queryKey: ['task-comments', taskId], queryFn: () => taskService.comments(taskId) })
  const activity = useQuery({ queryKey: ['task-activity', taskId], queryFn: () => taskService.activity(taskId) })

  const refreshTaskData = () => {
    queryClient.invalidateQueries({ queryKey: ['task', taskId] })
    queryClient.invalidateQueries({ queryKey: ['tasks'] })
    queryClient.invalidateQueries({ queryKey: ['task-activity', taskId] })
  }
  const updateStatus = useMutation({ mutationFn: (status) => taskService.updateStatus(taskId, status), onSuccess: refreshTaskData })
  const updateTask = useMutation({
    mutationFn: (values) => taskService.update(taskId, { ...values, title: values.title.trim(), description: values.description.trim(), dueDate: formatBackendDate(values.dueDate), assignedUserId: task.data.assignedUserId || null }),
    onSuccess: () => { refreshTaskData(); setIsEditOpen(false) },
  })
  const addComment = useMutation({ mutationFn: () => taskService.addComment(taskId, comment.trim()), onSuccess: () => { setComment(''); queryClient.invalidateQueries({ queryKey: ['task-comments', taskId] }); queryClient.invalidateQueries({ queryKey: ['task-activity', taskId] }) } })
  const roleKnown = Boolean(user?.role && user.role !== 'UNKNOWN')
  const canEdit = !roleKnown || isManager(user)

  if (task.isLoading) return <QueryLoading label="Loading task details" />
  if (task.isError) return <QueryError error={task.error} onRetry={task.refetch} />
  const value = task.data
  const openEdit = () => {
    setEditValues({ title: value.title || '', description: value.description || '', status: value.status || 'TODO', priority: value.priority || 'MEDIUM', dueDate: toInputDate(value.dueDate) })
    setIsEditOpen(true)
  }

  return (
    <>
      <Link to="/tasks" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to task board</Link>
      <PageHeader title={value.title} description={value.projectName ? `Task in ${value.projectName}` : 'Task details'} action={canEdit ? <Button variant="secondary" onClick={openEdit}><Pencil size={16} /> Edit task</Button> : null} />
      {!roleKnown && <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">Your login token does not include a role claim. The backend remains responsible for checking status and edit permissions.</p>}
      {updateStatus.isError && <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{getApiError(updateStatus.error, 'You do not have permission to update this task status.')}</p>}
      <div className="grid gap-6 xl:grid-cols-[1.45fr_.75fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><StatusPill value={value.priority} /><StatusPill value={value.status} /></div><span className="text-xs text-slate-400">Created {formatDate(value.createdAt)}</span></div>
            <h2 className="mt-5 text-sm font-semibold text-slate-900">Description</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{value.description || 'No description has been added.'}</p>
            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3"><div><p className="text-xs text-slate-400">Assignee</p><div className="mt-2 flex items-center gap-2"><Avatar name={value.assignedUserName || 'Unassigned'} size="sm" /><span className="text-sm font-medium text-slate-700">{value.assignedUserName || 'Unassigned'}</span></div></div><div><p className="text-xs text-slate-400">Due date</p><p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700"><CalendarDays size={15} className="text-slate-400" />{formatDate(value.dueDate)}</p></div><div><p className="text-xs text-slate-400">Created by</p><p className="mt-2 text-sm font-medium text-slate-700">{value.createdByName || 'Not available'}</p></div></div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2"><MessageCircle size={18} className="text-indigo-600" /><h2 className="font-semibold text-slate-900">Comments</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{comments.data?.length ?? 0}</span></div>
            <form className="mt-4" onSubmit={(event) => { event.preventDefault(); if (comment.trim()) addComment.mutate() }}><label htmlFor="task-comment" className="sr-only">Write a comment</label><textarea id="task-comment" rows="3" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={2000} placeholder="Add a comment to this task..." className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /><div className="mt-2 flex items-center justify-between"><span className="text-xs text-slate-400">{comment.length}/2000</span><Button type="submit" disabled={!comment.trim() || addComment.isPending}><Send size={15} /> {addComment.isPending ? 'Posting…' : 'Post comment'}</Button></div>{addComment.isError && <p role="alert" className="mt-2 text-xs text-rose-600">{getApiError(addComment.error, 'Could not post comment.')}</p>}</form>
            {comments.isLoading && <QueryLoading label="Loading comments" />}{comments.isError && <QueryError error={comments.error} onRetry={comments.refetch} />}
            {comments.isSuccess && comments.data.length === 0 && <p className="py-6 text-center text-sm text-slate-400">No comments yet. Start the conversation.</p>}
            {comments.isSuccess && comments.data.length > 0 && <div className="mt-5 space-y-4">{comments.data.map((item) => <article key={item.id} className="flex gap-3"><Avatar name={item.authorName} size="sm" /><div className="min-w-0 flex-1 rounded-xl bg-slate-50 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-slate-800">{item.authorName || 'Team member'}</p><time className="text-[11px] text-slate-400">{formatDate(item.createdAt)}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.content}</p></div></article>)}</div>}
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-semibold text-slate-900">Update status</h2><p className="mt-1 text-xs leading-5 text-slate-500">Changes are saved through the task status API.</p><SelectField id="task-status" className="mt-4" value={value.status} disabled={updateStatus.isPending} onChange={(event) => updateStatus.mutate(event.target.value)}>{TASK_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</SelectField><div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800"><ShieldAlert size={15} className="mt-0.5 shrink-0" />The backend verifies whether your account can update this task.</div></section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-semibold text-slate-900">Activity</h2><p className="mt-1 text-xs text-slate-500">Recent task changes</p>{activity.isLoading && <QueryLoading />}{activity.isError && <QueryError error={activity.error} onRetry={activity.refetch} />}{activity.isSuccess && activity.data.length === 0 && <p className="py-6 text-center text-sm text-slate-400">No activity recorded yet.</p>}{activity.isSuccess && <div className="mt-4 space-y-4">{activity.data.map((item) => <div key={item.id} className="flex gap-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-400 ring-4 ring-indigo-50" /><div className="min-w-0"><p className="text-xs font-semibold text-slate-800">{item.actorName || 'Team member'} <span className="font-normal text-slate-500">{titleCase(item.action)}</span></p><p className="mt-1 text-xs leading-5 text-slate-500">{item.description}</p><time className="mt-1 block text-[10px] text-slate-400">{formatDate(item.createdAt)}</time></div></div>)}</div>}</section>
        </aside>
      </div>
      <Modal open={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit task" description="Update task details. The API validates permissions and required fields." wide>
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); updateTask.mutate(editValues) }}>
          <FormField id="edit-title" label="Title" value={editValues.title} onChange={(event) => setEditValues((old) => ({ ...old, title: event.target.value }))} required />
          <div className="space-y-1.5"><label htmlFor="edit-description" className="text-sm font-medium text-slate-700">Description</label><textarea id="edit-description" rows="3" value={editValues.description} onChange={(event) => setEditValues((old) => ({ ...old, description: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></div>
          <div className="grid gap-3 sm:grid-cols-3"><SelectField id="edit-status" label="Status" value={editValues.status} onChange={(event) => setEditValues((old) => ({ ...old, status: event.target.value }))}>{TASK_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</SelectField><SelectField id="edit-priority" label="Priority" value={editValues.priority} onChange={(event) => setEditValues((old) => ({ ...old, priority: event.target.value }))}>{TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{titleCase(priority)}</option>)}</SelectField><FormField id="edit-due-date" label="Due date" type="date" value={editValues.dueDate} onChange={(event) => setEditValues((old) => ({ ...old, dueDate: event.target.value }))} /></div>
          {updateTask.isError && <p role="alert" className="text-sm text-rose-600">{getApiError(updateTask.error, 'Could not update task.')}</p>}
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Cancel</Button><Button type="submit" disabled={updateTask.isPending || !editValues.title.trim()}>{updateTask.isPending ? 'Saving…' : 'Save changes'}</Button></div>
        </form>
      </Modal>
    </>
  )
}
