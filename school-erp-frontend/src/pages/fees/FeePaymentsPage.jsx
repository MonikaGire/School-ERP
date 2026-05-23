import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { feePaymentApi } from '@/api/endpoints/fees'

const METHOD_BADGE = { CASH: 'badge-green', ONLINE: 'badge-blue', CHEQUE: 'badge-yellow', DD: 'badge-gray', UPI: 'badge-blue', CARD: 'badge-gray' }

export default function FeePaymentsPage() {
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['fee-payments', { page }],
    queryFn: () => feePaymentApi.list({ page, size: 20 }),
  })

  const payments = data?.data?.content || []
  const totalPages = data?.data?.totalPages || 0

  return (
    <div className="space-y-4">
      <div>
        <h1>Fee Payments</h1>
        <p className="text-slate-500 text-sm">{data?.data?.totalElements ?? 0} total payments</p>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Receipt No</th>
              <th>Student</th>
              <th>Admission No</th>
              <th>Fee Type</th>
              <th>Amount</th>
              <th>Payment Date</th>
              <th>Method</th>
              <th>Collected By</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">No payments found</td></tr>
            ) : payments.map(p => (
              <tr key={p.id}>
                <td className="font-mono text-xs">{p.receiptNumber || p.id}</td>
                <td className="font-medium">{p.student?.firstName} {p.student?.lastName}</td>
                <td className="font-mono text-xs">{p.student?.admissionNumber}</td>
                <td>{p.feeStructure?.feeType || p.feeType || '-'}</td>
                <td className="font-semibold">₹{p.amount?.toLocaleString()}</td>
                <td>{p.paymentDate?.slice(0, 10)}</td>
                <td><span className={METHOD_BADGE[p.paymentMethod] || 'badge-gray'}>{p.paymentMethod}</span></td>
                <td>{p.collectedBy?.firstName} {p.collectedBy?.lastName}</td>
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
