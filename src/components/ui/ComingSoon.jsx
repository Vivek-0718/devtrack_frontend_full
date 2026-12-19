import PageHeader from './PageHeader.jsx'

export default function ComingSoon({ title, description }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center sm:px-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-xl text-indigo-600">
          ✦
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">This area is being prepared</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          The shared application foundation is ready. This feature will be implemented in its dedicated Jira task.
        </p>
      </section>
    </>
  )
}
