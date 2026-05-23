import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { feePaymentApi } from '@/api/endpoints/fees'
import { academicYearApi, classApi } from '@/api/endpoints/academic'

export default function FeeDuesPage() {
  const [filterYear, setFilterYear] = useState('')
  const [filterClass, setFilterClass] = useState('')

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })

  const { data, isLoading } = useQuery({
    queryKey: ['fee-dues', { academicYearId: filterYear, classId: filterClass }],
    queryFn: () => feePaymentApi.dues({
      academicYearId: filterYear || undefined,
      classId: filterClass || undefined,
    }),
  })

  const dues = data?.data || []
  const years = yearsData?.data || []
  const classes = classesData?.data || []

  return (
    <div className="space-y-4">
      <div>
        <h1>Fee Dues</h1>
        <p className="text-slate-500 text-sm">Students with outstanding fee dues</p>
      </div>

      <div className="flex gap-3">
        <select className="input max-w-xs" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
          <option value="">All Academic Years</option>
          {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
        </select>
        <select className="input max-w-xs" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Admission No</th>
              <th>Class</th>
              <th>Fee Type</th>
              <th>Due Amount</th>
              <th>Due Date</th>
              <th>Overdue Days</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : dues.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No outstanding dues found</td></tr>
            ) : dues.map((d, i) => (
              <tr key={d.id || i}>
                <td className="font-medium">{d.student?.firstName} {d.student?.lastName}</td>
                <td className="font-mono text-xs">{d.student?.admissionNumber}</td>
                <td>{d.class?.name || d.className || '-'}</td>
                <td>{d.feeType || '-'}</td>
                <td className="font-semibold text-red-600">₹{d.dueAmount?.toLocaleString()}</td>
                <td>{d.dueDate?.slice(0, 10) || '-'}</td>
                <td>
                  {d.overdueDays > 0
                    ? <span className="badge-red">{d.overdueDays} days</span>
                    : <span className="badge-yellow">Due soon</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
