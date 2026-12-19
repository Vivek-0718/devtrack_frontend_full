import { initials } from '../../utils/formatters.js'

export default function Avatar({ name, size = 'md' }) {
  const sizes = { sm: 'h-7 w-7 text-[10px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm' }
  return <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ring-2 ring-white ${sizes[size] || sizes.md}`} aria-label={name || 'User'}>{initials(name)}</span>
}
