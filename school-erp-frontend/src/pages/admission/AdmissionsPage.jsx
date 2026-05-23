import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { admissionApi } from '@/api/endpoints/admissions'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUSES = ['NEW', 'CONTACTED', 'DOCUMENTS_PENDING', 'UNDER_REVIEW', 'ADMITTED', 'REJECTED', 'WITHDRAWN']
const SOURCES = ['WALK_IN', 'REFERRAL', 'WEBSITE', 'SOCIAL_MEDIA', 'ADVERTISEMENT', 'OTHER']
const STATUS_BADGE = {
  NEW: 'badge-blue', CONTACTED: 'badge-yellow', DOCUMENTS_PENDING: 'badge-yellow',
  UNDER_REVIEW: 'badge-yellow', ADMITTED: 'badge-green', REJECTED: 'badge-red', WITHDRAWN: 'badge-gray'
}

const schema = yup.object({
  applicantName: yup.string().required('Name is required'),
  phone: yup.string().required('Phone is required'),
  gender: yup.string().required('Gender is required'),
  dateOfBirth: yup.string(),
  fatherName: yup.string(),
  motherName: yup.string(),
  previousSchool: yup.string(),
  source: yup.string(),
})

export default function AdmissionsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [statusModal, setStatusModal] = useState(null)
  const [activeTab, setActiveTab] = useState('ALL')
  const [page, setPage] = useState(0)
  const [newStatus, setNewStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admissions', { status: activeTab === 'ALL' ? undefined : activeTab, page }],
    queryFn: () => admissionApi.list({ status: activeTab === 'ALL' ? undefined : activeTab, page, size: 20 }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { gender: 'MALE', source: 'WALK_IN' },
  })

  const createMutation = useMutation({
    mutationFn: admissionApi.create,
    onSuccess: () => { toast.success('Enquiry added'); qc.invalidateQueries(['admissions']); closeModal() },
    onError: () => toast.error('Failed to add enquiry'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => admissionApi.update(id, data),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries(['admissions']); setStatusModal(null) },
    onError: () => toast.error('Failed to update status'),
  })

  const openAdd = () => {
    reset({ applicantName: '', phone: '', gender: 'MALE', dateOfBirth: '', fatherName: '', motherName: '', previousSchool: '', source: 'WALK_IN' })
    setModalOpen(true)
  }
  const closeModal = () => setModalOpen(false)

  const onSubmit = (values) => createMutation.mutate(values)

  const admissions = data?.data?.content || []
  const totalPages = data?.data?.totalPages || 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Admissions</h1>
          <p className="text-slate-500 text-sm">{data?.data?.totalElements ?? 0} total enquiries</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Enquiry</button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
        {['ALL', ...STATUSES].map(s => (
          <button key={s} onClick={() => { setActiveTab(s); setPage(0) }}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors
              ${activeTab === s ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-600 hover:text-slate-800'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Phone</th>
              <th>Gender</th>
              <th>Father</th>
              <th>Source</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : admissions.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No admissions found</td></tr>
            ) : admissions.map(a => (
              <tr key={a.id}>
                <td className="font-medium">{a.applicantName}</td>
                <td>{a.phone}</td>
                <td>{a.gender}</td>
                <td>{a.fatherName || '-'}</td>
                <td>{a.source || '-'}</td>
                <td><span className={STATUS_BADGE[a.status] || 'badge-gray'}>{a.status}</span></td>
                <td>
                  <button onClick={() => { setStatusModal(a); setNewStatus(a.status) }}
                    className="btn btn-sm btn-secondary">Update Status</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-secondary btn-sm">Prev</button>
          <span className="px-3 py-1 text-sm text-slate-600">Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="btn-secondary btn-sm">Next</button>
        </div>
      )}

      {/* Add Enquiry Modal */}
      <Modal open={modalOpen} onClose={closeModal} title="Add Enquiry" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Applicant Name" error={errors.applicantName?.message} required>
              <input {...register('applicantName')} className={`input ${errors.applicantName ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Phone" error={errors.phone?.message} required>
              <input {...register('phone')} className={`input ${errors.phone ? 'input-error' : ''}`} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Gender" error={errors.gender?.message} required>
              <select {...register('gender')} className={`input ${errors.gender ? 'input-error' : ''}`}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </FormField>
            <FormField label="Date of Birth" error={errors.dateOfBirth?.message}>
              <input type="date" {...register('dateOfBirth')} className="input" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Father's Name" error={errors.fatherName?.message}>
              <input {...register('fatherName')} className="input" />
            </FormField>
            <FormField label="Mother's Name" error={errors.motherName?.message}>
              <input {...register('motherName')} className="input" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Previous School" error={errors.previousSchool?.message}>
              <input {...register('previousSchool')} className="input" />
            </FormField>
            <FormField label="Source" error={errors.source?.message}>
              <select {...register('source')} className="input">
                {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? 'Saving...' : 'Add Enquiry'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title="Update Status" size="sm">
        <div className="space-y-4">
          <p className="text-slate-600">Update status for <strong>{statusModal?.applicantName}</strong></p>
          <div>
            <label className="label">New Status</label>
            <select className="input" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setStatusModal(null)} className="btn-secondary">Cancel</button>
            <button
              onClick={() => updateMutation.mutate({ id: statusModal.id, data: { status: newStatus } })}
              disabled={updateMutation.isPending}
              className="btn-primary">
              {updateMutation.isPending ? 'Updating...' : 'Update'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
