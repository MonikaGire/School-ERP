import { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { staffApi } from '@/api/endpoints/staff'
import { hrApi } from '@/api/endpoints/hr'
import FormField from '@/components/common/FormField'
import { ClipboardCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUSES = ['PRESENT', 'ABSENT', 'HALF_DAY', 'LATE']

export default function StaffAttendancePage() {
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(today)
  const [loaded, setLoaded] = useState(false)
  const [attendance, setAttendance] = useState({})

  const { data: staffData, isLoading: loadingStaff } = useQuery({
    queryKey: ['staff-all'],
    queryFn: () => staffApi.list({ size: 500 }),
  })

  const staffList = staffData?.data?.content || []

  useEffect(() => {
    if (staffList.length > 0 && loaded) {
      const init = {}
      staffList.forEach(s => { init[s.id] = 'PRESENT' })
      setAttendance(init)
    }
  }, [staffList.length, loaded])

  const markMutation = useMutation({
    mutationFn: hrApi.markAttendance,
    onSuccess: () => toast.success('Staff attendance marked successfully'),
    onError: () => toast.error('Failed to mark attendance'),
  })

  const handleLoad = () => {
    const init = {}
    staffList.forEach(s => { init[s.id] = 'PRESENT' })
    setAttendance(init)
    setLoaded(true)
  }

  const handleSubmit = () => {
    const records = staffList.map(s => ({
      staffId: s.id,
      date,
      status: attendance[s.id] || 'PRESENT',
    }))
    markMutation.mutate(records)
  }

  const presentCount = Object.values(attendance).filter(v => v === 'PRESENT').length
  const absentCount = Object.values(attendance).filter(v => v === 'ABSENT').length

  return (
    <div className="space-y-6">
      <div>
        <h1>Staff Attendance</h1>
        <p className="text-slate-500 text-sm">Mark daily attendance for staff</p>
      </div>

      <div className="card">
        <div className="flex items-end gap-4">
          <FormField label="Date" required>
            <input type="date" className="input w-48" value={date} onChange={e => setDate(e.target.value)} />
          </FormField>
          <button onClick={handleLoad} disabled={loadingStaff} className="btn-primary mb-0">
            <ClipboardCheck size={16} /> Load Staff
          </button>
        </div>
      </div>

      {loaded && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <span className="badge-green">Present: {presentCount}</span>
              <span className="badge-red">Absent: {absentCount}</span>
              <span className="badge-gray">Total: {staffList.length}</span>
            </div>
            <button onClick={handleSubmit} disabled={markMutation.isPending} className="btn-primary">
              <ClipboardCheck size={16} />
              {markMutation.isPending ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>

          <div className="table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Staff Name</th>
                  <th>Employee Code</th>
                  <th>Designation</th>
                  {STATUSES.map(s => <th key={s}>{s}</th>)}
                </tr>
              </thead>
              <tbody>
                {staffList.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8 text-slate-400">No staff found</td></tr>
                ) : staffList.map((s, idx) => (
                  <tr key={s.id}>
                    <td className="text-slate-400">{idx + 1}</td>
                    <td className="font-medium">{s.firstName} {s.lastName}</td>
                    <td className="font-mono text-xs">{s.employeeCode}</td>
                    <td>{s.designation}</td>
                    {STATUSES.map(status => (
                      <td key={status}>
                        <label className="flex items-center justify-center cursor-pointer">
                          <input type="radio" name={`att-${s.id}`}
                            checked={attendance[s.id] === status}
                            onChange={() => setAttendance(a => ({ ...a, [s.id]: status }))}
                            className="sr-only"
                          />
                          <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
                            ${attendance[s.id] === status
                              ? 'border-primary-600 bg-primary-600'
                              : 'border-slate-300'}`}>
                            {attendance[s.id] === status && <span className="w-2 h-2 rounded-full bg-white" />}
                          </span>
                        </label>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
