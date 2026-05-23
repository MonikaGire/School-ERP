import { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { classApi, sectionApi, academicYearApi } from '@/api/endpoints/academic'
import { attendanceApi } from '@/api/endpoints/attendance'
import api from '@/api/axios'
import FormField from '@/components/common/FormField'
import { ClipboardCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUSES = ['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY']
const STATUS_COLORS = { PRESENT: 'text-green-700', ABSENT: 'text-red-700', LATE: 'text-yellow-700', HALF_DAY: 'text-blue-700' }

const enrollmentApi = {
  list: (params) => api.get('/enrollments', { params }),
}

export default function StudentAttendancePage() {
  const today = new Date().toISOString().slice(0, 10)
  const [step, setStep] = useState(1)
  const [filters, setFilters] = useState({ academicYearId: '', classId: '', sectionId: '', date: today })
  const [selectedClass, setSelectedClass] = useState('')
  const [attendance, setAttendance] = useState({})

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data: sectionsData } = useQuery({
    queryKey: ['sections', { classId: selectedClass }],
    queryFn: () => sectionApi.list({ classId: selectedClass || undefined }),
    enabled: !!selectedClass,
  })
  const { data: enrollmentsData, isLoading: loadingStudents } = useQuery({
    queryKey: ['enrollments-for-attendance', filters],
    queryFn: () => enrollmentApi.list({
      classId: filters.classId || undefined,
      sectionId: filters.sectionId || undefined,
      academicYearId: filters.academicYearId || undefined,
      size: 200,
    }),
    enabled: step === 2,
  })

  const students = enrollmentsData?.data?.content || []

  useEffect(() => {
    if (students.length > 0) {
      const init = {}
      students.forEach(e => { init[e.student?.id || e.studentId] = 'PRESENT' })
      setAttendance(init)
    }
  }, [students.length])

  const markMutation = useMutation({
    mutationFn: attendanceApi.mark,
    onSuccess: () => toast.success('Attendance marked successfully'),
    onError: () => toast.error('Failed to mark attendance'),
  })

  const handleStep1 = () => {
    if (!filters.academicYearId || !filters.classId || !filters.sectionId || !filters.date) {
      toast.error('Please fill all fields')
      return
    }
    setStep(2)
  }

  const handleSubmit = () => {
    const records = students.map(e => ({
      studentId: e.student?.id || e.studentId,
      date: filters.date,
      status: attendance[e.student?.id || e.studentId] || 'PRESENT',
      classId: filters.classId,
      sectionId: filters.sectionId,
      academicYearId: filters.academicYearId,
    }))
    markMutation.mutate(records)
  }

  const presentCount = Object.values(attendance).filter(v => v === 'PRESENT').length
  const absentCount = Object.values(attendance).filter(v => v === 'ABSENT').length

  const years = yearsData?.data || []
  const classes = classesData?.data || []
  const sections = sectionsData?.data || []

  return (
    <div className="space-y-6">
      <div>
        <h1>Student Attendance</h1>
        <p className="text-slate-500 text-sm">Mark daily attendance for students</p>
      </div>

      {step === 1 && (
        <div className="card">
          <h2 className="mb-4">Select Class & Date</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
            <FormField label="Academic Year" required>
              <select className="input" value={filters.academicYearId}
                onChange={e => setFilters(f => ({ ...f, academicYearId: e.target.value }))}>
                <option value="">Select Year</option>
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select>
            </FormField>
            <FormField label="Class" required>
              <select className="input" value={filters.classId}
                onChange={e => { setFilters(f => ({ ...f, classId: e.target.value, sectionId: '' })); setSelectedClass(e.target.value) }}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Section" required>
              <select className="input" value={filters.sectionId}
                onChange={e => setFilters(f => ({ ...f, sectionId: e.target.value }))}
                disabled={!filters.classId}>
                <option value="">Select Section</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <FormField label="Date" required>
              <input type="date" className="input" value={filters.date}
                onChange={e => setFilters(f => ({ ...f, date: e.target.value }))} />
            </FormField>
          </div>
          <div className="mt-4">
            <button onClick={handleStep1} className="btn-primary">
              <ClipboardCheck size={16} /> Load Students
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <span className="badge-green">Present: {presentCount}</span>
              <span className="badge-red">Absent: {absentCount}</span>
              <span className="badge-gray">Total: {students.length}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setStep(1)} className="btn-secondary">Back</button>
              <button onClick={handleSubmit} disabled={markMutation.isPending} className="btn-primary">
                <ClipboardCheck size={16} />
                {markMutation.isPending ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Admission No</th>
                  {STATUSES.map(s => <th key={s}>{s}</th>)}
                </tr>
              </thead>
              <tbody>
                {loadingStudents ? (
                  <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading students...</td></tr>
                ) : students.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8 text-slate-400">No students found for this selection</td></tr>
                ) : students.map((e, idx) => {
                  const studentId = e.student?.id || e.studentId
                  return (
                    <tr key={e.id}>
                      <td className="text-slate-400">{idx + 1}</td>
                      <td className="font-medium">{e.student?.firstName} {e.student?.lastName}</td>
                      <td className="font-mono text-xs">{e.student?.admissionNumber}</td>
                      {STATUSES.map(status => (
                        <td key={status}>
                          <label className="flex items-center justify-center cursor-pointer">
                            <input type="radio" name={`att-${studentId}`}
                              checked={attendance[studentId] === status}
                              onChange={() => setAttendance(a => ({ ...a, [studentId]: status }))}
                              className="sr-only"
                            />
                            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
                              ${attendance[studentId] === status
                                ? 'border-primary-600 bg-primary-600'
                                : 'border-slate-300'}`}>
                              {attendance[studentId] === status && <span className="w-2 h-2 rounded-full bg-white" />}
                            </span>
                          </label>
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
