import { Mail, ShieldCheck, UserRound } from 'lucide-react'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import Avatar from '../../../components/ui/Avatar.jsx'
import { useAuthStore } from '../../../store/authStore.js'
import { titleCase } from '../../../utils/formatters.js'

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  return (
    <>
      <PageHeader title="Profile" description="The account details available from your current authentication session." />
      <section className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6"><Avatar name={user?.name || user?.email} size="lg" /><div className="min-w-0"><h2 className="truncate text-lg font-semibold text-slate-900">{user?.name || 'Signed-in user'}</h2><p className="mt-1 truncate text-sm text-slate-500">{user?.email || 'Email unavailable'}</p></div></div>
        <div className="grid gap-5 pt-6 sm:grid-cols-2"><div className="flex items-start gap-3"><span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><UserRound size={18} /></span><div><p className="text-xs text-slate-400">Name</p><p className="mt-1 text-sm font-medium text-slate-800">{user?.name || 'Not provided by login API'}</p></div></div><div className="flex items-start gap-3"><span className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700"><Mail size={18} /></span><div><p className="text-xs text-slate-400">Email</p><p className="mt-1 break-all text-sm font-medium text-slate-800">{user?.email || 'Not provided'}</p></div></div><div className="flex items-start gap-3"><span className="rounded-xl bg-violet-50 p-2.5 text-violet-700"><ShieldCheck size={18} /></span><div><p className="text-xs text-slate-400">Role</p><p className="mt-1 text-sm font-medium text-slate-800">{user?.role && user.role !== 'UNKNOWN' ? titleCase(user.role) : 'Not included in login token'}</p></div></div></div>
        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-900">Profile API limitation</p><p className="mt-1 text-xs leading-5 text-amber-800">The current backend login response returns an access token only. Its JWT contains the email subject but no user ID or role, and there is no current-user endpoint. These fields are therefore shown only when returned by registration or present in token claims; they are not guessed.</p></div>
      </section>
    </>
  )
}
