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

const VEHICLE_TYPES = ['BUS', 'MINI_BUS', 'VAN', 'AUTO']

const schema = yup.object({
  vehicleNumber: yup.string().required('Vehicle number is required'),
  vehicleType: yup.string().required('Type is required'),
  capacity: yup.number().typeError('Must be a number').required('Capacity is required').min(1),
  routeId: yup.string(),
  driverName: yup.string(),
  driverPhone: yup.string(),
})

export default function TransportVehiclesPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['transport-vehicles'],
    queryFn: () => transportApi.vehicles(),
  })

  const { data: routesData } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: () => transportApi.routes(),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { vehicleType: 'BUS' },
  })

  const createMutation = useMutation({
    mutationFn: transportApi.createVehicle,
    onSuccess: () => { toast.success('Vehicle created'); qc.invalidateQueries(['transport-vehicles']); closeModal() },
    onError: () => toast.error('Failed to create vehicle'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => transportApi.updateVehicle(id, data),
    onSuccess: () => { toast.success('Vehicle updated'); qc.invalidateQueries(['transport-vehicles']); closeModal() },
    onError: () => toast.error('Failed to update vehicle'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ vehicleNumber: '', vehicleType: 'BUS', capacity: '', routeId: '', driverName: '', driverPhone: '' })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({
      vehicleNumber: item.vehicleNumber,
      vehicleType: item.vehicleType,
      capacity: item.capacity,
      routeId: item.routeId || item.route?.id || '',
      driverName: item.driverName || '',
      driverPhone: item.driverPhone || '',
    })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const vehicles = data?.data || []
  const routes = routesData?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Transport Vehicles</h1>
          <p className="text-slate-500 text-sm">{vehicles.length} vehicles</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Vehicle</button>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Vehicle No</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Route</th>
              <th>Driver</th>
              <th>Driver Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : vehicles.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No vehicles found</td></tr>
            ) : vehicles.map(v => (
              <tr key={v.id}>
                <td className="font-mono font-medium">{v.vehicleNumber}</td>
                <td><span className="badge-gray">{v.vehicleType}</span></td>
                <td>{v.capacity}</td>
                <td>{v.route?.name || v.routeName || '-'}</td>
                <td>{v.driverName || '-'}</td>
                <td>{v.driverPhone || '-'}</td>
                <td>
                  <button onClick={() => openEdit(v)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Vehicle' : 'Add Vehicle'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Vehicle Number" error={errors.vehicleNumber?.message} required>
              <input {...register('vehicleNumber')} className={`input ${errors.vehicleNumber ? 'input-error' : ''}`} placeholder="e.g. MH01AB1234" />
            </FormField>
            <FormField label="Vehicle Type" error={errors.vehicleType?.message} required>
              <select {...register('vehicleType')} className={`input ${errors.vehicleType ? 'input-error' : ''}`}>
                {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Capacity" error={errors.capacity?.message} required>
              <input type="number" {...register('capacity')} className={`input ${errors.capacity ? 'input-error' : ''}`} min={1} />
            </FormField>
            <FormField label="Route" error={errors.routeId?.message}>
              <select {...register('routeId')} className="input">
                <option value="">Select Route</option>
                {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Driver Name" error={errors.driverName?.message}>
              <input {...register('driverName')} className="input" />
            </FormField>
            <FormField label="Driver Phone" error={errors.driverPhone?.message}>
              <input {...register('driverPhone')} className="input" />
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
