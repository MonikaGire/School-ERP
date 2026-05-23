import { useQuery } from '@tanstack/react-query'
import api from '@/api/axios'
import { ROLE_LABELS } from '@/constants/roles'
import { Shield, User } from 'lucide-react'

const ROLE_COLORS = {
  SUPER_ADMIN: 'bg-red-100 text-red-700',
  ADMIN: 'bg-orange-100 text-orange-700',
  TEACHER: 'bg-blue-100 text-blue-700',
  STUDENT: 'bg-green-100 text-green-700',
  PARENT: 'bg-teal-100 text-teal-700',
  ACCOUNTANT: 'bg-yellow-100 text-yellow-700',
  LIBRARIAN: 'bg-purple-100 text-purple-700',
  TRANSPORT_MANAGER: 'bg-indigo-100 text-indigo-700',
  HR_MANAGER: 'bg-pink-100 text-pink-700',
}

export default function RolesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['users-list'],
    queryFn: () => api.get('/users', { params: { size: 100 } }),
  })

  const users = data?.data?.content || data?.data || []

  const byRole = Object.keys(ROLE_LABELS).reduce((acc, role) => {
    acc[role] = users.filter(u => u.role === role)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
          <Shield size={20} className="text-white" />
        </div>
        <div>
          <h1>Roles & Users</h1>
          <p className="text-slate-500 text-sm">View system users grouped by role</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(ROLE_LABELS).map(([role, label]) => (
            <div key={role} className="card">
              <div className="flex items-center justify-between mb-3">
                <span className={`badge ${ROLE_COLORS[role] || 'badge-gray'} text-xs font-semibold px-3 py-1`}>
                  {label}
                </span>
                <span className="text-2xl font-bold text-slate-700">{byRole[role]?.length || 0}</span>
              </div>
              {byRole[role]?.length > 0 ? (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {byRole[role].slice(0, 5).map(u => (
                    <div key={u.id} className="flex items-center gap-2 text-xs text-slate-600">
                      <User size={12} className="text-slate-400" />
                      {u.username} · {u.email}
                    </div>
                  ))}
                  {byRole[role].length > 5 && (
                    <p className="text-xs text-slate-400">+{byRole[role].length - 5} more</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No users with this role</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
