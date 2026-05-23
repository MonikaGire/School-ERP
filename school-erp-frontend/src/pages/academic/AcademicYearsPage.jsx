import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { academicYearApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Pencil, Trash2, Star } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
})

export default function AcademicYearsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['academic-years'],
    queryFn: () => academicYearApi.list(),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const createMutation = useMutation({
    mutationFn: academicYearApi.create,
    onSuccess: () => { toast.success('Academic year created'); qc.invalidateQueries(['academic-years']); closeModal() },
    onError: () => toast.error('Failed to create academic year'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => academicYearApi.update(id, data),
    onSuccess: () => { toast.success('Academic year updated'); qc.invalidateQueries(['academic-years']); closeModal() },
    onError: () => toast.error('Failed to update academic year'),
  })

  const deleteMutation = useMutation({
    mutationFn: academicYearApi.delete,
    onSuccess: () => { toast.success('Academic year deleted'); qc.invalidateQueries(['academic-years']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete academic year'),
  })

  const setCurrentMutation = useMutation({
    mutationFn: academicYearApi.setCurrent,
    onSuccess: () => { toast.success('Set as current year'); qc.invalidateQueries(['academic-years']) },
    onError: () => toast.error('Failed to set current year'),
  })

  const openAdd = () => { setEditItem(null); reset({ name: '', startDate: '', endDate: '' }); setModalOpen(true) }
  const openEdit = (item) => {
    setEditItem(item)
    reset({ name: item.name, startDate: item.startDate?.slice(0, 10), endDate: item.endDate?.slice(0, 10) })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const years = data?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Academic Years</h1>
          <p className="text-slate-500 text-sm">{years.length} academic years</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Year</button>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : years.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">No academic years found</td></tr>
            ) : years.map(y => (
              <tr key={y.id}>
                <td className="font-medium">{y.name}</td>
                <td>{y.startDate?.slice(0, 10)}</td>
                <td>{y.endDate?.slice(0, 10)}</td>
                <td>
                  {y.isCurrent
                    ? <span className="badge-green">Current</span>
                    : <span className="badge-gray">Inactive</span>}
                </td>
                <td>
                  <div className="flex gap-1">
                    {!y.isCurrent && (
                      <button onClick={() => setCurrentMutation.mutate(y.id)}
                        className="btn btn-sm btn-secondary p-1.5" title="Set as current">
                        <Star size={14} />
                      </button>
                    )}
                    <button onClick={() => openEdit(y)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteItem(y)}
                      className="btn btn-sm text-red-600 hover:bg-red-50 border border-transparent p-1.5 rounded-lg">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Academic Year' : 'Add Academic Year'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Year Name" error={errors.name?.message} required>
            <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. 2024-25" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Date" error={errors.startDate?.message} required>
              <input type="date" {...register('startDate')} className={`input ${errors.startDate ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="End Date" error={errors.endDate?.message} required>
              <input type="date" {...register('endDate')} className={`input ${errors.endDate ? 'input-error' : ''}`} />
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

      <ConfirmDialog
        open={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={() => deleteMutation.mutate(deleteItem.id)}
        loading={deleteMutation.isPending}
        title="Delete Academic Year"
        message={`Delete academic year "${deleteItem?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
