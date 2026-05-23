import { useQuery } from '@tanstack/react-query'
import api from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/constants/roles'
import {
  Users, GraduationCap, DollarSign, ClipboardList,
  TrendingUp, AlertCircle, CheckCircle, Clock
} from 'lucide-react'

function StatCard({ title, value, icon: Icon, color, sub }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value ?? '—'}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={22} className="text-white" />
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, hasRole } = useAuth()

  const role = hasRole(ROLES.SUPER_ADMIN, ROLES.ADMIN) ? 'admin'
    : hasRole(ROLES.TEACHER) ? 'teacher'
    : hasRole(ROLES.STUDENT) ? 'student'
    : 'admin'

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', role],
    queryFn: () => api.get(`/dashboard/${role}`),
  })

  const stats = data?.data || {}

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1>Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, {user?.username}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={GraduationCap}
          color="bg-blue-500"
          sub="Active enrollments"
        />
        <StatCard
          title="Total Staff"
          value={stats.totalStaff}
          icon={Users}
          color="bg-purple-500"
          sub="Teaching & Non-teaching"
        />
        <StatCard
          title="Fee Collected"
          value={stats.feeCollectedToday ? `₹${stats.feeCollectedToday?.toLocaleString('en-IN')}` : null}
          icon={DollarSign}
          color="bg-green-500"
          sub="Today"
        />
        <StatCard
          title="Attendance Today"
          value={stats.attendancePercent ? `${stats.attendancePercent}%` : null}
          icon={ClipboardList}
          color="bg-orange-500"
          sub="Students present"
        />
      </div>

      {/* Quick info row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2">
          <div className="card-header">
            <h3>Recent Activity</h3>
          </div>
          <div className="text-sm text-slate-500 text-center py-8">
            Activity feed coming soon
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Quick Stats</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Pending Fees</span>
              <span className="font-semibold text-red-600">{stats.pendingFees ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">New Admissions</span>
              <span className="font-semibold">{stats.newAdmissions ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Overdue Books</span>
              <span className="font-semibold text-orange-600">{stats.overdueBooks ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Leave Applications</span>
              <span className="font-semibold">{stats.pendingLeaves ?? '—'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
