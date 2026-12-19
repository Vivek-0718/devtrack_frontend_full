import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import FormField from '../../../components/ui/FormField.jsx'
import SelectField from '../../../components/ui/SelectField.jsx'
import Button from '../../../components/ui/Button.jsx'
import { TASK_PRIORITIES } from '../../../constants/statuses.js'
import { formatBackendDate } from '../../../utils/formatters.js'

const schema = z.object({
  title: z.string().trim().min(1, 'Task title is required'),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string().optional(),
  projectId: z.string().optional(),
})

export default function TaskForm({ projects = [], showProject = false, onSubmit, onCancel, pending = false, serverError }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { title: '', description: '', priority: 'MEDIUM', dueDate: '', projectId: projects[0]?.id || '' } })
  const handleSubmit = form.handleSubmit((values) => onSubmit({
    title: values.title.trim(),
    description: values.description.trim(),
    priority: values.priority,
    dueDate: formatBackendDate(values.dueDate),
    ...(showProject ? { projectId: values.projectId } : {}),
  }))

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <FormField id="task-title" label="Task title" placeholder="Implement account settings" {...form.register('title')} error={form.formState.errors.title?.message} />
      <div className="space-y-1.5"><label htmlFor="task-description" className="text-sm font-medium text-slate-700">Description</label><textarea id="task-description" rows="3" placeholder="Add details about this task" className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" {...form.register('description')} /></div>
      <div className="grid gap-3 sm:grid-cols-2"><SelectField id="task-priority" label="Priority" {...form.register('priority')}>{TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority[0] + priority.slice(1).toLowerCase()}</option>)}</SelectField><FormField id="task-due-date" label="Due date" type="date" {...form.register('dueDate')} /></div>
      {showProject && <SelectField id="task-project" label="Project" {...form.register('projectId', { required: 'Choose a project' })}>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</SelectField>}
      {form.formState.errors.root?.server && <p role="alert" className="text-sm text-rose-600">{form.formState.errors.root.server.message}</p>}
      {serverError && <p role="alert" className="text-sm text-rose-600">{serverError}</p>}
      <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit" disabled={pending || (showProject && projects.length === 0)}>{pending ? 'Saving…' : 'Create task'}</Button></div>
    </form>
  )
}
