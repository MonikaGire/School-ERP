import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/api/axios'
import { classApi, sectionApi, academicYearApi } from '@/api/endpoints/academic'

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']

export default function TimetablePage() {
  const [sectionId, setSectionId] = useState('')
  const [classId, setClassId] = useState('')
  const [yearId, setYearId] = useState('')

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data: sectionsData } = useQuery({
    queryKey: ['sections', { classId, academicYearId: yearId }],
    queryFn: () => sectionApi.list({ classId: classId || undefined, academicYearId: yearId || undefined }),
    enabled: !!classId && !!yearId,
  })

  const { data: timetableData, isLoading } = useQuery({
    queryKey: ['timetable', sectionId, yearId],
    queryFn: () => api.get(`/timetable/section/${sectionId}`, { params: { academicYearId: yearId } }),
    enabled: !!sectionId && !!yearId,
  })

  const years = yearsData?.data || []
  const classes = classesData?.data || []
  const sections = sectionsData?.data || []
  const entries = timetableData?.data || []

  // Group entries by day and slot
  const timetableGrid = {}
  entries.forEach(e => {
    const day = e.slot?.dayOfWeek
    const slot = e.slot?.slotNumber
    if (!timetableGrid[day]) timetableGrid[day] = {}
    timetableGrid[day][slot] = e
  })

  const slots = [...new Set(entries.map(e => e.slot?.slotNumber))].sort((a, b) => a - b)

  return (
    <div className="space-y-4">
      <div>
        <h1>Timetable</h1>
        <p className="text-slate-500 text-sm">View weekly class schedule</p>
      </div>

      {/* Filters */}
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

      {!sectionId || !yearId ? (
        <div className="card text-center py-12 text-slate-400">
          Select an academic year, class and section to view the timetable
        </div>
      ) : isLoading ? (
        <div className="card text-center py-12 text-slate-400">Loading timetable...</div>
      ) : entries.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">No timetable configured for this section yet</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-slate-200 rounded-xl overflow-hidden">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-3 py-2 text-left font-semibold text-slate-600 w-28">Day / Period</th>
                {slots.map(slot => (
                  <th key={slot} className="px-3 py-2 text-center font-semibold text-slate-600">
                    P{slot}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map(day => (
                <tr key={day} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-medium text-slate-700 text-xs">{day}</td>
                  {slots.map(slot => {
                    const entry = timetableGrid[day]?.[slot]
                    return (
                      <td key={slot} className="px-2 py-2 text-center">
                        {entry ? (
                          <div className="bg-primary-50 border border-primary-200 rounded p-1.5">
                            <p className="text-xs font-semibold text-primary-700">{entry.subject?.name}</p>
                            <p className="text-xs text-slate-500">{entry.staff?.firstName} {entry.staff?.lastName}</p>
                            {entry.roomNumber && <p className="text-xs text-slate-400">Room {entry.roomNumber}</p>}
                          </div>
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
