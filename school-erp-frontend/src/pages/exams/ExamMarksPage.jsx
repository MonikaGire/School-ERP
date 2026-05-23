import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { examApi, examScheduleApi, marksApi } from '@/api/endpoints/exams'
import { ArrowLeft, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ExamMarksPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeSchedule, setActiveSchedule] = useState(null)
  const [marksInput, setMarksInput] = useState({})

  const { data: examData, isLoading: loadingExam } = useQuery({
    queryKey: ['exam', id],
    queryFn: () => examApi.get(id),
  })

  const { data: schedulesData, isLoading: loadingSchedules } = useQuery({
    queryKey: ['exam-schedules', { examId: id }],
    queryFn: () => examScheduleApi.list({ examId: id }),
  })

  const { data: marksData, isLoading: loadingMarks } = useQuery({
    queryKey: ['marks', activeSchedule],
    queryFn: () => marksApi.bySchedule(activeSchedule),
    enabled: !!activeSchedule,
  })

  // Initialize marks input when schedule changes or marks data loads
  useEffect(() => {
    if (marksData?.data) {
      const init = {}
      const records = marksData.data || []
      records.forEach(m => {
        init[m.studentId || m.student?.id] = {
          marksObtained: m.marksObtained ?? '',
          isAbsent: m.isAbsent || false,
          remarks: m.remarks || '',
        }
      })
      setMarksInput(init)
    }
  }, [marksData])

  const saveMutation = useMutation({
    mutationFn: marksApi.bulkSave,
    onSuccess: () => toast.success('Marks saved successfully'),
    onError: () => toast.error('Failed to save marks'),
  })

  const exam = examData?.data
  const schedules = schedulesData?.data || []
  const marks = marksData?.data || []

  const handleSave = () => {
    const records = marks.map(m => {
      const studentId = m.studentId || m.student?.id
      const input = marksInput[studentId] || {}
      return {
        examScheduleId: activeSchedule,
        studentId,
        marksObtained: input.isAbsent ? null : Number(input.marksObtained) || 0,
        isAbsent: input.isAbsent || false,
        remarks: input.remarks || '',
      }
    })
    saveMutation.mutate(records)
  }

  if (loadingExam) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary btn-sm"><ArrowLeft size={16} /></button>
        <div>
          <h1>{exam?.name} - Marks Entry</h1>
          <p className="text-slate-500 text-sm">{exam?.class?.name} | {exam?.academicYear?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="card space-y-2">
          <h3>Exam Schedules</h3>
          {loadingSchedules ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : schedules.length === 0 ? (
            <p className="text-slate-400 text-sm">No schedules found</p>
          ) : schedules.map(s => (
            <button key={s.id}
              onClick={() => { setActiveSchedule(s.id); setMarksInput({}) }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors
                ${activeSchedule === s.id ? 'bg-primary-600 text-white' : 'hover:bg-slate-100 text-slate-700'}`}>
              <div className="font-medium">{s.subject?.name || s.subjectName}</div>
              <div className={`text-xs mt-0.5 ${activeSchedule === s.id ? 'text-primary-100' : 'text-slate-500'}`}>
                {s.examDate?.slice(0, 10)} | Max: {s.maxMarks}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {!activeSchedule ? (
            <div className="card flex items-center justify-center h-48 text-slate-400">
              Select a schedule to enter marks
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={handleSave} disabled={saveMutation.isPending} className="btn-primary">
                  <Save size={16} />
                  {saveMutation.isPending ? 'Saving...' : 'Save Marks'}
                </button>
              </div>
              <div className="table-container">
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student</th>
                      <th>Admission No</th>
                      <th>Marks Obtained</th>
                      <th>Absent</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingMarks ? (
                      <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
                    ) : marks.length === 0 ? (
                      <tr><td colSpan={6} className="text-center py-8 text-slate-400">No students found</td></tr>
                    ) : marks.map((m, idx) => {
                      const studentId = m.studentId || m.student?.id
                      const input = marksInput[studentId] || { marksObtained: '', isAbsent: false, remarks: '' }
                      return (
                        <tr key={m.id || studentId}>
                          <td className="text-slate-400">{idx + 1}</td>
                          <td className="font-medium">{m.student?.firstName} {m.student?.lastName}</td>
                          <td className="font-mono text-xs">{m.student?.admissionNumber}</td>
                          <td>
                            <input
                              type="number"
                              value={input.marksObtained}
                              disabled={input.isAbsent}
                              onChange={e => setMarksInput(prev => ({
                                ...prev,
                                [studentId]: { ...input, marksObtained: e.target.value }
                              }))}
                              className="input w-24"
                              min={0}
                            />
                          </td>
                          <td>
                            <input type="checkbox"
                              checked={input.isAbsent}
                              onChange={e => setMarksInput(prev => ({
                                ...prev,
                                [studentId]: { ...input, isAbsent: e.target.checked }
                              }))}
                              className="w-4 h-4"
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={input.remarks}
                              onChange={e => setMarksInput(prev => ({
                                ...prev,
                                [studentId]: { ...input, remarks: e.target.value }
                              }))}
                              className="input w-36"
                              placeholder="Optional"
                            />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
