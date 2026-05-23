import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/api/axios'
import { FileText, Download, Users, GraduationCap, DollarSign, BookOpen, ClipboardList } from 'lucide-react'
import { format } from 'date-fns'

const REPORT_CATEGORIES = [
  {
    title: 'Student Reports',
    icon: GraduationCap,
    color: 'bg-blue-500',
    reports: [
      { name: 'Student List', desc: 'Complete list with details', endpoint: '/reports/student-list' },
      { name: 'Attendance Summary', desc: 'Monthly attendance by class', endpoint: '/reports/attendance-summary' },
      { name: 'Class Strength', desc: 'Student count per class/section', endpoint: null },
    ],
  },
  {
    title: 'Exam & Marks',
    icon: BookOpen,
    color: 'bg-purple-500',
    reports: [
      { name: 'Marks Sheet', desc: 'Class-wise marks for an exam', endpoint: null },
      { name: 'Toppers List', desc: 'Top performers per class', endpoint: null },
      { name: 'Report Card', desc: 'Individual student report card', endpoint: null },
    ],
  },
  {
    title: 'Fee Reports',
    icon: DollarSign,
    color: 'bg-green-500',
    reports: [
      { name: 'Fee Collection', desc: 'Collection summary by date range', endpoint: '/reports/fee-collection' },
      { name: 'Fee Dues', desc: 'Pending dues by class', endpoint: '/reports/fee-dues' },
      { name: 'Day Book', desc: 'Daily collection register', endpoint: null },
    ],
  },
  {
    title: 'Staff Reports',
    icon: Users,
    color: 'bg-orange-500',
    reports: [
      { name: 'Staff List', desc: 'All staff with details', endpoint: null },
      { name: 'Staff Attendance', desc: 'Monthly attendance summary', endpoint: null },
      { name: 'Salary Register', desc: 'Monthly salary details', endpoint: null },
    ],
  },
  {
    title: 'Library Reports',
    icon: BookOpen,
    color: 'bg-indigo-500',
    reports: [
      { name: 'Book Catalog', desc: 'All books with availability', endpoint: null },
      { name: 'Overdue Books', desc: 'Books past due date', endpoint: null },
      { name: 'Issue History', desc: 'Borrowing history', endpoint: null },
    ],
  },
  {
    title: 'Attendance Reports',
    icon: ClipboardList,
    color: 'bg-red-500',
    reports: [
      { name: 'Daily Attendance', desc: 'Section-wise attendance for a date', endpoint: null },
      { name: 'Monthly Summary', desc: 'Month-wise attendance %', endpoint: null },
      { name: 'Defaulters', desc: 'Students below 75% attendance', endpoint: null },
    ],
  },
]

function ReportCard({ report, categoryColor }) {
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    if (!report.endpoint) {
      alert('This report is coming soon.')
      return
    }
    setLoading(true)
    try {
      const res = await api.get(report.endpoint, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([res]))
      const a = document.createElement('a')
      a.href = url
      a.download = `${report.name.replace(/\s/g, '_')}_${format(new Date(), 'yyyyMMdd')}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Failed to generate report. Coming soon.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
      <div>
        <p className="text-sm font-medium text-slate-800">{report.name}</p>
        <p className="text-xs text-slate-500 mt-0.5">{report.desc}</p>
      </div>
      <button
        onClick={handleDownload}
        disabled={loading}
        className="btn btn-sm btn-secondary gap-1.5"
      >
        <Download size={13} />
        {loading ? 'Generating...' : 'Download'}
      </button>
    </div>
  )
}

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1>Reports</h1>
        <p className="text-slate-500 text-sm mt-1">Generate and download reports in PDF / Excel format</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {REPORT_CATEGORIES.map(cat => (
          <div key={cat.title} className="card">
            <div className="card-header">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${cat.color} flex items-center justify-center`}>
                  <cat.icon size={18} className="text-white" />
                </div>
                <h3>{cat.title}</h3>
              </div>
            </div>
            <div className="space-y-2">
              {cat.reports.map(r => (
                <ReportCard key={r.name} report={r} categoryColor={cat.color} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
