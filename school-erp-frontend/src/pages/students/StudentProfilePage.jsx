import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { studentApi } from '@/api/endpoints/students'
import { ArrowLeft, Pencil } from 'lucide-react'

const STATUS_BADGE = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-gray',
  TRANSFERRED: 'badge-yellow', PASSED_OUT: 'badge-blue', DROPPED: 'badge-red',
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-sm text-slate-800 mt-0.5">{value || '-'}</p>
    </div>
  )
}

export default function StudentProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['student', id],
    queryFn: () => studentApi.get(id),
  })

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
  }

  const s = data?.data
  if (!s) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Student not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary btn-sm"><ArrowLeft size={16} /></button>
          <div>
            <h1>{s.firstName} {s.lastName}</h1>
            <p className="text-slate-500 text-sm font-mono">{s.admissionNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={STATUS_BADGE[s.status] || 'badge-gray'}>{s.status}</span>
          <button onClick={() => navigate(`/students/${id}/edit`)} className="btn-primary">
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
          <InfoRow label="Address" value={s.address} />
          <InfoRow label="City" value={s.city} />
          <InfoRow label="State" value={s.state} />
          <InfoRow label="Pincode" value={s.pincode} />
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4">Parent / Guardian Information</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <InfoRow label="Father's Name" value={s.fatherName} />
          <InfoRow label="Father's Phone" value={s.fatherPhone} />
          <InfoRow label="Father's Email" value={s.fatherEmail} />
          <InfoRow label="Mother's Name" value={s.motherName} />
          <InfoRow label="Mother's Phone" value={s.motherPhone} />
          <InfoRow label="Mother's Email" value={s.motherEmail} />
          <InfoRow label="Guardian Name" value={s.guardianName} />
          <InfoRow label="Guardian Phone" value={s.guardianPhone} />
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4">Academic Information</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <InfoRow label="Admission Date" value={s.admissionDate?.slice(0, 10)} />
          <InfoRow label="Status" value={s.status} />
          <InfoRow label="Previous School" value={s.previousSchool} />
        </div>
      </div>
    </div>
  )
}
