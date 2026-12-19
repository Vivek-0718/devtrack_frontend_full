import { Link } from 'react-router-dom'

export default function AuthLayout({ title, subtitle, children, footer, register = false }) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-indigo-50/80 px-12 py-14 lg:flex lg:flex-col lg:items-center lg:justify-center">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-cyan-100/70 blur-3xl" />
        <div className="relative z-10 w-full max-w-lg text-center">
          <img src={register ? '/assets/illustrations/register/register-team.svg' : '/assets/illustrations/login/login-developer.svg'} alt="" className="mx-auto max-h-[390px] w-full object-contain" />
          <h2 className="mt-8 text-2xl font-semibold tracking-tight text-slate-900">Make progress visible.</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">Plan projects, coordinate your team, and keep every task moving forward.</p>
        </div>
        <p className="absolute bottom-7 text-xs text-slate-400">DevTrack · Plan, build, collaborate</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/login" aria-label="DevTrack home"><img src="/assets/brand/devtrack-logo.svg" alt="DevTrack" className="mb-10 h-10 w-auto" /></Link>
          <p className="text-sm font-semibold text-indigo-600">Welcome to DevTrack</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </section>
    </main>
  )
}
