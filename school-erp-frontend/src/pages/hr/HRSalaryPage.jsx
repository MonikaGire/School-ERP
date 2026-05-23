import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { hrApi } from '@/api/endpoints/hr'
import { RefreshCw, CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_BADGE = { GENERATED: 'badge-yellow', PAID: 'badge-green', PENDING: 'badge-gray' }

export default function HRSalaryPage() {
  const qc = useQueryClient()
  const currentMonth = new Date().toISOString().slice(0, 7)
  const [monthYear, setMonthYear] = useState(currentMonth)

  const { data, isLoading } = useQuery({
    queryKey: ['hr-salary', { monthYear }],
    queryFn: () => hrApi.getSalary({ monthYear }),
  })

  const generateMutation = useMutation({
    mutationFn: () => hrApi.generateSalary({ monthYear }),
    onSuccess: () => { toast.success('Salary generated'); qc.invalidateQueries(['hr-salary']) },
    onError: () => toast.error('Failed to generate salary'),
  })

  const payMutation = useMutation({
    mutationFn: hrApi.paySalary,
    onSuccess: () => { toast.success('Salary marked as paid'); qc.invalidateQueries(['hr-salary']) },
    onError: () => toast.error('Failed to mark salary as paid'),
  })

  const salaries = data?.data?.content || data?.data || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Salary Management</h1>
          <p className="text-slate-500 text-sm">Generate and manage staff salaries</p>
        </div>
        <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending} className="btn-primary">
          <RefreshCw size={16} />
          {generateMutation.isPending ? 'Generating...' : 'Generate Salary'}
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div>
          <label className="label">Month/Year</label>
          <input type="month" className="input w-48" value={monthYear} onChange={e => setMonthYear(e.target.value)} />
        </div>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Staff</th>
              <th>Employee Code</th>
              <th>Designation</th>
              <th>Gross Salary</th>
              <th>Deductions</th>
              <th>Net Salary</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : salaries.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">
                No salary records. Click "Generate Salary" to create records for {monthYear}.
              </td></tr>
            ) : salaries.map(s => (
              <tr key={s.id}>
                <td className="font-medium">{s.staff?.firstName} {s.staff?.lastName}</td>
                <td className="font-mono text-xs">{s.staff?.employeeCode}</td>
                <td>{s.staff?.designation || '-'}</td>
                <td className="font-semibold">₹{s.grossSalary?.toLocaleString()}</td>
                <td className="text-red-600">-₹{s.totalDeductions?.toLocaleString() || 0}</td>
                <td className="font-bold text-green-700">₹{s.netSalary?.toLocaleString()}</td>
                <td><span className={STATUS_BADGE[s.status] || 'badge-gray'}>{s.status || 'GENERATED'}</span></td>
                <td>
                  {s.status !== 'PAID' && (
                    <button onClick={() => payMutation.mutate(s.id)} disabled={payMutation.isPending}
                      className="btn btn-sm btn-primary gap-1">
                      <CreditCard size={13} /> Pay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
