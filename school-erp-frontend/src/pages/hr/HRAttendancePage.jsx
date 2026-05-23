import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/api/axios'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { Check, X, Clock } from 'lucide-react'

const STATUS_OPTIONS = ['PRESENT', 'ABSENT', 'HALF_DAY', 'LATE', 'ON_LEAVE', 'HOLIDAY']
const STATUS_COLORS = {
  PRESENT: 'bg-green-100 text-green-700',
  ABSENT: 'bg-red-100 text-red-700',
  HALF_DAY: 'bg-yellow-100 text-yellow-700',
  LATE: 'bg-orange-100 text-orange-700',
  ON_LEAVE: 'bg-blue-100 text-blue-700',
  HOLIDAY: 'bg-gray-100 text-gray-700',
}

export default function HRAttendancePage() {
  const qc = useQueryClient()
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [attendance, setAttendance] = useState({})

  const { data: staffData } = useQuery({
    queryKey: ['staff-all'],
    queryFn: () => api.get('/staff', { params: { size: 200 } }),
  })

  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ['hr-attendance', date],
    queryFn: () => api.get('/hr/attendance', { params: { date } }),
    onSuccess: (res) => {
      const map = {}
      ;(res?.data || []).forEach(a => { map[a.staff?.id] = a.status })
      setAttendance(map)
    },
  })

  const markMutation = useMutation({
    mutationFn: (data) => api.post('/hr/attendance/mark', data),
    onSuccess: () => { toast.success('Attendance saved'); qc.invalidateQueries(['hr-attendance', date]) },
    onError: () => toast.error('Failed to save attendance'),
  })

  const staffList = staffData?.data?.content || []

  const handleStatusChange = (staffId, status) => {
    setAttendance(prev => ({ ...prev, [staffId]: status }))
  }

  const handleSave = () => {
    const records = staffList.map(s => ({
      staffId: s.id,
      attendanceDate: date,
      status: attendance[s.id] || 'PRESENT',
    }))
    markMutation.mutate(records)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Staff Attendance</h1>
          <p className="text-slate-500 text-sm">{staffList.length} staff members</p>
        </div>
        <div className="flex gap-3">
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input"
          />
          <button onClick={handleSave} disabled={markMutation.isPending} className="btn-primary">
            {markMutation.isPending ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {/* Status summary */}
      <div className="flex gap-3 flex-wrap">
        {STATUS_OPTIONS.map(s => (
          <span key={s} className={`badge ${STATUS_COLORS[s] || 'bg-gray-100'} px-3 py-1 text-xs font-medium`}>
            {s}: {Object.values(attendance).filter(v => v === s).length}
          </span>
        ))}
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Employee Code</th>
              <th>Name</th>
              <th>Designation</th>
              <th>Department</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : staffList.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-slate-400">No staff found</td></tr>
            ) : staffList.map((s, i) => (
              <tr key={s.id}>
                <td className="text-slate-400 text-xs">{i + 1}</td>
                <td className="font-mono text-xs">{s.employeeCode}</td>
                <td className="font-medium">{s.firstName} {s.lastName}</td>
                <td>{s.designation}</td>
                <td>{s.department}</td>
                <td>
                  <select
                    value={attendance[s.id] || 'PRESENT'}
                    onChange={e => handleStatusChange(s.id, e.target.value)}
                    className={`text-xs font-medium rounded-full px-3 py-1 border-0 cursor-pointer ${STATUS_COLORS[attendance[s.id] || 'PRESENT']}`}
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
