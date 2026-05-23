import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { libraryApi } from '@/api/endpoints/library'
import { RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = ['ALL', 'ISSUED', 'RETURNED', 'OVERDUE']
const STATUS_BADGE = { ISSUED: 'badge-blue', RETURNED: 'badge-green', OVERDUE: 'badge-red' }

export default function LibraryIssuesPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState('ALL')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['library-issues', { status: tab === 'ALL' ? undefined : tab, page }],
    queryFn: () => {
      if (tab === 'OVERDUE') return libraryApi.overdue()
      return libraryApi.issues({ status: tab === 'ALL' ? undefined : tab, page, size: 20 })
    },
  })

  const returnMutation = useMutation({
    mutationFn: libraryApi.returnBook,
    onSuccess: () => { toast.success('Book returned'); qc.invalidateQueries(['library-issues']) },
    onError: () => toast.error('Failed to return book'),
  })

  const issues = data?.data?.content || data?.data || []
  const totalPages = data?.data?.totalPages || 0

  return (
    <div className="space-y-4">
      <div>
        <h1>Library Issues</h1>
        <p className="text-slate-500 text-sm">Track book issues and returns</p>
      </div>

      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map(t => (
          <button key={t} onClick={() => { setTab(t); setPage(0) }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors
              ${tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-600 hover:text-slate-800'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Book Title</th>
              <th>ISBN</th>
              <th>Borrower</th>
              <th>Type</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : issues.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-400">No issues found</td></tr>
            ) : issues.map(i => (
              <tr key={i.id}>
                <td className="font-medium">{i.book?.title}</td>
                <td className="font-mono text-xs">{i.book?.isbn || '-'}</td>
                <td>{i.student ? `${i.student.firstName} ${i.student.lastName}` :
                     i.staff ? `${i.staff.firstName} ${i.staff.lastName}` : '-'}</td>
                <td><span className="badge-gray">{i.borrowerType || 'STUDENT'}</span></td>
                <td>{i.issueDate?.slice(0, 10)}</td>
                <td>{i.dueDate?.slice(0, 10)}</td>
                <td>{i.returnDate?.slice(0, 10) || '-'}</td>
                <td><span className={STATUS_BADGE[i.status] || 'badge-gray'}>{i.status}</span></td>
                <td>
                  {i.status === 'ISSUED' || i.status === 'OVERDUE' ? (
                    <button onClick={() => returnMutation.mutate(i.id)}
                      disabled={returnMutation.isPending}
                      className="btn btn-sm btn-secondary gap-1">
                      <RotateCcw size={13} /> Return
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-secondary btn-sm">Prev</button>
          <span className="px-3 py-1 text-sm text-slate-600">Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="btn-secondary btn-sm">Next</button>
        </div>
      )}
    </div>
  )
}
