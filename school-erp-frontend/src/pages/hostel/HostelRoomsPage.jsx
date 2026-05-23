import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { hostelApi } from '@/api/endpoints/hostel'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import { Plus, Pencil } from 'lucide-react'
import toast from 'react-hot-toast'

const ROOM_TYPES = ['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY']
const ROOM_STATUS = ['AVAILABLE', 'FULL', 'MAINTENANCE']
const STATUS_BADGE = { AVAILABLE: 'badge-green', FULL: 'badge-red', MAINTENANCE: 'badge-yellow' }

const schema = yup.object({
  roomNumber: yup.string().required('Room number is required'),
  roomType: yup.string().required('Room type is required'),
  capacity: yup.number().typeError('Must be a number').required('Capacity is required').min(1),
  floor: yup.string(),
  block: yup.string(),
  monthlyFee: yup.number().typeError('Must be a number').min(0),
})

export default function HostelRoomsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['hostel-rooms'],
    queryFn: () => hostelApi.rooms(),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { roomType: 'DOUBLE', capacity: 2, monthlyFee: 0 },
  })

  const createMutation = useMutation({
    mutationFn: hostelApi.createRoom,
    onSuccess: () => { toast.success('Room created'); qc.invalidateQueries(['hostel-rooms']); closeModal() },
    onError: () => toast.error('Failed to create room'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => hostelApi.updateRoom(id, data),
    onSuccess: () => { toast.success('Room updated'); qc.invalidateQueries(['hostel-rooms']); closeModal() },
    onError: () => toast.error('Failed to update room'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ roomNumber: '', roomType: 'DOUBLE', capacity: 2, floor: '', block: '', monthlyFee: 0 })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({ roomNumber: item.roomNumber, roomType: item.roomType, capacity: item.capacity, floor: item.floor || '', block: item.block || '', monthlyFee: item.monthlyFee || 0 })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const rooms = data?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Hostel Rooms</h1>
          <p className="text-slate-500 text-sm">{rooms.length} rooms</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Room</button>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Room No</th>
              <th>Type</th>
              <th>Block</th>
              <th>Floor</th>
              <th>Capacity</th>
              <th>Occupied</th>
              <th>Monthly Fee</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : rooms.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-400">No rooms found</td></tr>
            ) : rooms.map(r => (
              <tr key={r.id}>
                <td className="font-medium">{r.roomNumber}</td>
                <td>{r.roomType}</td>
                <td>{r.block || '-'}</td>
                <td>{r.floor || '-'}</td>
                <td>{r.capacity}</td>
                <td>{r.occupiedCount ?? '-'}</td>
                <td>{r.monthlyFee ? `₹${r.monthlyFee}` : '-'}</td>
                <td><span className={STATUS_BADGE[r.status] || 'badge-gray'}>{r.status || 'AVAILABLE'}</span></td>
                <td>
                  <button onClick={() => openEdit(r)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Room' : 'Add Room'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Room Number" error={errors.roomNumber?.message} required>
              <input {...register('roomNumber')} className={`input ${errors.roomNumber ? 'input-error' : ''}`} placeholder="e.g. 101" />
            </FormField>
            <FormField label="Room Type" error={errors.roomType?.message} required>
              <select {...register('roomType')} className={`input ${errors.roomType ? 'input-error' : ''}`}>
                {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Block" error={errors.block?.message}>
              <input {...register('block')} className="input" placeholder="e.g. A" />
            </FormField>
            <FormField label="Floor" error={errors.floor?.message}>
              <input {...register('floor')} className="input" placeholder="e.g. 1" />
            </FormField>
            <FormField label="Capacity" error={errors.capacity?.message} required>
              <input type="number" {...register('capacity')} className={`input ${errors.capacity ? 'input-error' : ''}`} min={1} />
            </FormField>
          </div>
          <FormField label="Monthly Fee (₹)" error={errors.monthlyFee?.message}>
            <input type="number" {...register('monthlyFee')} className="input" min={0} />
          </FormField>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={isPending} className="btn-primary">
              {isPending ? 'Saving...' : editItem ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
