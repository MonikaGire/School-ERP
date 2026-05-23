import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { staffApi } from '@/api/endpoints/staff'
import { ArrowLeft, Pencil } from 'lucide-react'

const TYPE_BADGE = { TEACHING: 'badge-blue', NON_TEACHING: 'badge-gray', ADMIN: 'badge-yellow' }

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-sm text-slate-800 mt-0.5">{value || '-'}</p>
    </div>
  )
}

export default function StaffProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['staff-member', id],
    queryFn: () => staffApi.get(id),
  })

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
  }

  const s = data?.data
  if (!s) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Staff member not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary btn-sm"><ArrowLeft size={16} /></button>
          <div>
            <h1>{s.firstName} {s.lastName}</h1>
            <p className="text-slate-500 text-sm font-mono">{s.employeeCode}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={TYPE_BADGE[s.staffType] || 'badge-gray'}>{s.staffType}</span>
          <button onClick={() => navigate(`/staff/${id}/edit`)} className="btn-primary">
            <Pencil size={16} /> Edit
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4">Personal Information</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <InfoRow label="First Name" value={s.firstName} />
          <InfoRow label="Last Name" value={s.lastName} />
          <InfoRow label="Gender" value={s.gender} />
          <InfoRow label="Date of Birth" value={s.dateOfBirth?.slice(0, 10)} />
          <InfoRow label="Blood Group" value={s.bloodGroup} />
          <InfoRow label="Phone" value={s.phone} />
          <InfoRow label="Email" value={s.email} />
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4">Professional Information</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <InfoRow label="Designation" value={s.designation} />
          <InfoRow label="Department" value={s.department} />
          <InfoRow label="Staff Type" value={s.staffType} />
          <InfoRow label="Qualification" value={s.qualification} />
          <InfoRow label="Experience (Years)" value={s.experienceYears} />
          <InfoRow label="Date of Joining" value={s.dateOfJoining?.slice(0, 10)} />
        </div>
      </div>
    </div>
  )
}
