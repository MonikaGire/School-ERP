import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { transportApi } from '@/api/endpoints/transport'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import { Plus, Pencil } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  code: yup.string().required('Code is required'),
  startPoint: yup.string().required('Start point is required'),
  endPoint: yup.string().required('End point is required'),
  distance: yup.number().typeError('Must be a number').min(0),
  monthlyFee: yup.number().typeError('Must be a number').min(0),
})

export default function TransportRoutesPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: () => transportApi.routes(),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const createMutation = useMutation({
    mutationFn: transportApi.createRoute,
    onSuccess: () => { toast.success('Route created'); qc.invalidateQueries(['transport-routes']); closeModal() },
    onError: () => toast.error('Failed to create route'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => transportApi.updateRoute(id, data),
    onSuccess: () => { toast.success('Route updated'); qc.invalidateQueries(['transport-routes']); closeModal() },
    onError: () => toast.error('Failed to update route'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ name: '', code: '', startPoint: '', endPoint: '', distance: '', monthlyFee: '' })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({ name: item.name, code: item.code, startPoint: item.startPoint, endPoint: item.endPoint, distance: item.distance, monthlyFee: item.monthlyFee })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const routes = data?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Transport Routes</h1>
          <p className="text-slate-500 text-sm">{routes.length} routes</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Route</button>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Route Name</th>
              <th>Code</th>
              <th>Start Point</th>
              <th>End Point</th>
              <th>Distance (km)</th>
              <th>Monthly Fee</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : routes.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No routes found</td></tr>
            ) : routes.map(r => (
              <tr key={r.id}>
                <td className="font-medium">{r.name}</td>
                <td className="font-mono text-xs">{r.code}</td>
                <td>{r.startPoint}</td>
                <td>{r.endPoint}</td>
                <td>{r.distance || '-'}</td>
                <td>{r.monthlyFee ? `₹${r.monthlyFee}` : '-'}</td>
                <td>
                  <button onClick={() => openEdit(r)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Route' : 'Add Route'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Route Name" error={errors.name?.message} required>
              <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Code" error={errors.code?.message} required>
              <input {...register('code')} className={`input ${errors.code ? 'input-error' : ''}`} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Point" error={errors.startPoint?.message} required>
              <input {...register('startPoint')} className={`input ${errors.startPoint ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="End Point" error={errors.endPoint?.message} required>
              <input {...register('endPoint')} className={`input ${errors.endPoint ? 'input-error' : ''}`} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Distance (km)" error={errors.distance?.message}>
              <input type="number" {...register('distance')} className="input" min={0} />
            </FormField>
            <FormField label="Monthly Fee (₹)" error={errors.monthlyFee?.message}>
              <input type="number" {...register('monthlyFee')} className="input" min={0} />
            </FormField>
          </div>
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
