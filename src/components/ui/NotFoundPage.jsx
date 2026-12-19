import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <div className="max-w-md text-center">
        <img src="/assets/illustrations/page-not-found/404.svg" alt="" className="mx-auto mb-6 h-44 w-auto" />
        <p className="text-sm font-semibold text-indigo-600">404 error</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">The page you are looking for does not exist or may have moved.</p>
        <Link to="/dashboard" className="mt-6 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Go to dashboard</Link>
      </div>
    </main>
  )
}
