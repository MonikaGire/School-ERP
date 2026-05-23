import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { hrApi } from '@/api/endpoints/hr'
import { Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUSES = ['ALL', 'PENDING', 'APPROVED', 'REJECTED']
const STATUS_BADGE = { PENDING: 'badge-yellow', APPROVED: 'badge-green', REJECTED: 'badge-red', CANCELLED: 'badge-gray' }

export default function HRLeavesPage() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState('ALL')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['hr-leaves', { status: activeTab === 'ALL' ? undefined : activeTab, page }],
    queryFn: () => hrApi.getLeaves({ status: activeTab === 'ALL' ? undefined : activeTab, page, size: 20 }),
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, approved }) => hrApi.approveLeave(id, { approved }),
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? 'Leave approved' : 'Leave rejected')
      qc.invalidateQueries(['hr-leaves'])
    },
    onError: () => toast.error('Failed to update leave'),
  })

  const leaves = data?.data?.content || []
  const totalPages = data?.data?.totalPages || 0

  return (
    <div className="space-y-4">
      <div>
        <h1>Leave Management</h1>
        <p className="text-slate-500 text-sm">Manage staff leave applications</p>
      </div>

      <div className="flex gap-1 border-b border-slate-200">
        {STATUSES.map(s => (
          <button key={s} onClick={() => { setActiveTab(s); setPage(0) }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors
              ${activeTab === s ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-600 hover:text-slate-800'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Staff</th>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : leaves.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">No leave applications found</td></tr>
            ) : leaves.map(l => (
              <tr key={l.id}>
                <td className="font-medium">
                  {l.staff?.firstName} {l.staff?.lastName}
                  <div className="font-mono text-xs text-slate-400">{l.staff?.employeeCode}</div>
                </td>
                <td>{l.leaveType}</td>
                <td>{l.fromDate?.slice(0, 10)}</td>
                <td>{l.toDate?.slice(0, 10)}</td>
                <td>{l.numberOfDays ?? '-'}</td>
                <td className="max-w-xs truncate">{l.reason || '-'}</td>
                <td><span className={STATUS_BADGE[l.status] || 'badge-gray'}>{l.status}</span></td>
                <td>
                  {l.status === 'PENDING' && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => approveMutation.mutate({ id: l.id, approved: true })}
                        disabled={approveMutation.isPending}
                        className="btn btn-sm bg-green-600 text-white hover:bg-green-700 p-1.5">
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => approveMutation.mutate({ id: l.id, approved: false })}
                        disabled={approveMutation.isPending}
                        className="btn btn-sm btn-danger p-1.5">
                        <X size={14} />
                      </button>
                    </div>
                  )}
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
