import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { hostelApi } from '@/api/endpoints/hostel'
import { academicYearApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import { Plus, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  studentId: yup.string().required('Student ID is required'),
  roomId: yup.string().required('Room is required'),
  allotmentDate: yup.string().required('Allotment date is required'),
})

export default function HostelAllotmentsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [filterYear, setFilterYear] = useState('')

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: roomsData } = useQuery({ queryKey: ['hostel-rooms'], queryFn: () => hostelApi.rooms() })
  const { data, isLoading } = useQuery({
    queryKey: ['hostel-allotments', { academicYearId: filterYear }],
    queryFn: () => hostelApi.allotments({ academicYearId: filterYear || undefined }),
  })

  const today = new Date().toISOString().slice(0, 10)
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { allotmentDate: today },
  })

  const allotMutation = useMutation({
    mutationFn: hostelApi.allot,
    onSuccess: () => { toast.success('Room allotted'); qc.invalidateQueries(['hostel-allotments']); closeModal() },
    onError: () => toast.error('Failed to allot room'),
  })

  const vacateMutation = useMutation({
    mutationFn: hostelApi.vacate,
    onSuccess: () => { toast.success('Room vacated'); qc.invalidateQueries(['hostel-allotments']) },
    onError: () => toast.error('Failed to vacate room'),
  })

  const closeModal = () => { setModalOpen(false); reset() }
  const onSubmit = (values) => allotMutation.mutate(values)

  const allotments = data?.data || []
  const years = yearsData?.data || []
  const rooms = roomsData?.data || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Hostel Allotments</h1>
          <p className="text-slate-500 text-sm">{allotments.length} allotments</p>
        </div>
        <button onClick={() => { reset({ studentId: '', roomId: '', allotmentDate: today }); setModalOpen(true) }}
          className="btn-primary"><Plus size={16} /> Allot Room</button>
      </div>

      <select className="input max-w-xs" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
        <option value="">All Academic Years</option>
        {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
      </select>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Room No</th>
              <th>Block/Floor</th>
              <th>Allotment Date</th>
              <th>Vacate Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : allotments.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No allotments found</td></tr>
            ) : allotments.map(a => (
              <tr key={a.id}>
                <td className="font-medium">
                  {a.student?.firstName} {a.student?.lastName}
                  <div className="font-mono text-xs text-slate-400">{a.student?.admissionNumber}</div>
                </td>
                <td>{a.room?.roomNumber}</td>
                <td>{a.room?.block || '-'} / {a.room?.floor || '-'}</td>
                <td>{a.allotmentDate?.slice(0, 10)}</td>
                <td>{a.vacateDate?.slice(0, 10) || '-'}</td>
                <td>
                  {a.isActive !== false
                    ? <span className="badge-green">Active</span>
                    : <span className="badge-gray">Vacated</span>}
                </td>
                <td>
                  {a.isActive !== false && (
                    <button onClick={() => { if (confirm('Vacate this room?')) vacateMutation.mutate(a.id) }}
                      disabled={vacateMutation.isPending}
                      className="btn btn-sm btn-secondary gap-1">
                      <LogOut size={13} /> Vacate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={closeModal} title="Allot Room">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Student ID" error={errors.studentId?.message} required>
            <input {...register('studentId')} className={`input ${errors.studentId ? 'input-error' : ''}`} placeholder="Enter student ID" />
          </FormField>
          <FormField label="Room" error={errors.roomId?.message} required>
            <select {...register('roomId')} className={`input ${errors.roomId ? 'input-error' : ''}`}>
              <option value="">Select Room</option>
              {rooms.filter(r => r.status !== 'FULL' && r.status !== 'MAINTENANCE').map(r => (
                <option key={r.id} value={r.id}>{r.roomNumber} - {r.roomType} ({r.block || 'Block N/A'})</option>
              ))}
            </select>
          </FormField>
          <FormField label="Allotment Date" error={errors.allotmentDate?.message} required>
            <input type="date" {...register('allotmentDate')} className={`input ${errors.allotmentDate ? 'input-error' : ''}`} />
          </FormField>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={allotMutation.isPending} className="btn-primary">
              {allotMutation.isPending ? 'Allotting...' : 'Allot Room'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
