import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/api/axios'
import { classApi, sectionApi, academicYearApi } from '@/api/endpoints/academic'
import { FileText, Download } from 'lucide-react'

export default function ReportCardsPage() {
  const [yearId, setYearId] = useState('')
  const [classId, setClassId] = useState('')
  const [sectionId, setSectionId] = useState('')

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data: sectionsData } = useQuery({
    queryKey: ['sections', { classId, academicYearId: yearId }],
    queryFn: () => sectionApi.list({ classId: classId || undefined, academicYearId: yearId || undefined }),
    enabled: !!classId && !!yearId,
  })
  const { data: studentsData } = useQuery({
    queryKey: ['students-section', sectionId, yearId],
    queryFn: () => api.get('/students', { params: { size: 100 } }),
    enabled: !!sectionId,
  })

  const years = yearsData?.data || []
  const classes = classesData?.data || []
  const sections = sectionsData?.data || []
  const students = studentsData?.data?.content || []

  const handleDownload = (studentId) => {
    alert('Report card PDF generation coming soon.')
  }

  return (
    <div className="space-y-4">
      <div>
        <h1>Report Cards</h1>
        <p className="text-slate-500 text-sm">Generate student report cards</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <select className="input max-w-[180px]" value={yearId} onChange={e => setYearId(e.target.value)}>
          <option value="">Select Year</option>
          {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
        </select>
        <select className="input max-w-[180px]" value={classId} onChange={e => { setClassId(e.target.value); setSectionId('') }}>
          <option value="">Select Class</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input max-w-[180px]" value={sectionId} onChange={e => setSectionId(e.target.value)} disabled={!sections.length}>
          <option value="">Select Section</option>
          {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {!sectionId ? (
        <div className="card text-center py-12 text-slate-400">
          Select a class and section to view students
        </div>
      ) : students.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">No students found</div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3>Students ({students.length})</h3>
            <button className="btn-primary btn-sm gap-1.5">
              <Download size={14} /> Download All
            </button>
          </div>
          <div className="table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Admission No</th>
                  <th>Name</th>
                  <th>Roll No</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td className="font-mono text-xs">{s.admissionNumber}</td>
                    <td className="font-medium">{s.firstName} {s.lastName}</td>
                    <td>{s.rollNumber || '-'}</td>
                    <td>
                      <button onClick={() => handleDownload(s.id)} className="btn btn-sm btn-secondary gap-1">
                        <FileText size={13} /> Report Card
                      </button>
                    </td>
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
