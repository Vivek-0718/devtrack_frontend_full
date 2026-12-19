import { AlertCircle, RefreshCw } from 'lucide-react'
import Loader from './Loader.jsx'
import Button from './Button.jsx'
import { getApiError } from '../../services/api.js'

export function QueryLoading({ label }) { return <Loader label={label || 'Loading data'} /> }

export function QueryError({ error, onRetry }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5" role="alert">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 text-rose-600" size={19} />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-rose-900">Could not load this information</h3>
          <p className="mt-1 text-sm leading-6 text-rose-800">{getApiError(error)}</p>
          {onRetry && <Button variant="secondary" className="mt-3 min-h-9 px-3 text-xs" onClick={onRetry}><RefreshCw size={14} /> Try again</Button>}
        </div>
      </div>
    </div>
  )
}
