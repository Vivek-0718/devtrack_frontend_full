export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export function formatBackendDate(value) {
  if (!value) return null
  const [year, month, day] = value.split('-')
  return `${day}-${month}-${year}`
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'DT'
}

export function titleCase(value = '') {
  return String(value).toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function isManager(user) {
  return ['ADMIN', 'MANAGER'].includes(user?.role)
}
