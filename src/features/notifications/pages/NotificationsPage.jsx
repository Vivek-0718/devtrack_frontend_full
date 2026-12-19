import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck, MessageCircle, FolderKanban, Bug, ClipboardList } from 'lucide-react'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import Button from '../../../components/ui/Button.jsx'
import EmptyState from '../../../components/ui/EmptyState.jsx'
import { QueryError, QueryLoading } from '../../../components/ui/QueryState.jsx'
import { notificationService } from '../services/notificationService.js'
import { formatDate, titleCase } from '../../../utils/formatters.js'
import { getApiError } from '../../../services/api.js'

function notificationIcon(type) {
  const value = String(type || '').toLowerCase()
  if (value.includes('comment')) return MessageCircle
  if (value.includes('bug')) return Bug
  if (value.includes('project')) return FolderKanban
  return ClipboardList
}

export default function NotificationsPage() {
  const queryClient = useQueryClient()
  const notifications = useQuery({ queryKey: ['notifications'], queryFn: notificationService.list })
  const markRead = useMutation({ mutationFn: notificationService.markRead, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }) })
  const rows = notifications.data || []
  const unreadCount = rows.filter((item) => !item.read).length

  return (
    <>
      <PageHeader title="Notifications" description="Updates and activity related to your projects and tasks." action={unreadCount > 0 ? <Button variant="secondary" onClick={() => Promise.all(rows.filter((item) => !item.read).map((item) => markRead.mutateAsync(item.id)))} disabled={markRead.isPending}><CheckCheck size={16} /> Mark all read</Button> : null} />
      {notifications.isLoading && <QueryLoading label="Loading notifications" />}
      {notifications.isError && <QueryError error={notifications.error} onRetry={notifications.refetch} />}
      {notifications.isSuccess && rows.length === 0 && <EmptyState image="/assets/notifications/empty-notifications.svg" title="You're all caught up" description="New project, task, and comment updates will appear here." />}
      {notifications.isSuccess && rows.length > 0 && <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="text-sm font-semibold text-slate-900">Recent activity</h2><p className="mt-1 text-xs text-slate-500">{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</p></div><Bell className="text-slate-300" size={20} /></div><div className="divide-y divide-slate-100">{rows.map((item) => { const Icon = notificationIcon(item.type); return <article key={item.id} className={`flex items-start gap-3 px-5 py-4 ${item.read ? 'bg-white' : 'bg-indigo-50/40'}`}><span className={`mt-0.5 rounded-xl p-2.5 ${item.read ? 'bg-slate-100 text-slate-500' : 'bg-indigo-100 text-indigo-700'}`}><Icon size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm leading-6 text-slate-800">{item.message}</p><div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400"><span>{titleCase(item.type || 'Update')}</span><span>·</span><time>{formatDate(item.createdAt)}</time></div></div>{!item.read && <Button variant="ghost" className="min-h-8 px-2 text-xs" onClick={() => markRead.mutate(item.id)} disabled={markRead.isPending}>Mark read</Button>}</article>})}</div></section>}
      {markRead.isError && <p role="alert" className="mt-3 text-sm text-rose-600">{getApiError(markRead.error, 'Could not update notification.')}</p>}
    </>
  )
}
