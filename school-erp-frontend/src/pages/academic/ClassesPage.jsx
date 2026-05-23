import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { classApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  numericValue: yup.number().typeError('Must be a number').required('Numeric value is required'),
  description: yup.string(),
})

export default function ClassesPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: () => classApi.list(),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const createMutation = useMutation({
    mutationFn: classApi.create,
    onSuccess: () => { toast.success('Class created'); qc.invalidateQueries(['classes']); closeModal() },
    onError: () => toast.error('Failed to create class'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => classApi.update(id, data),
    onSuccess: () => { toast.success('Class updated'); qc.invalidateQueries(['classes']); closeModal() },
    onError: () => toast.error('Failed to update class'),
  })

  const deleteMutation = useMutation({
    mutationFn: classApi.delete,
    onSuccess: () => { toast.success('Class deleted'); qc.invalidateQueries(['classes']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete class'),
  })

  const openAdd = () => { setEditItem(null); reset({ name: '', numericValue: '', description: '' }); setModalOpen(true) }
  const openEdit = (item) => {
    setEditItem(item)
    reset({ name: item.name, numericValue: item.numericValue, description: item.description || '' })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const classes = data?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Classes</h1>
          <p className="text-slate-500 text-sm">{classes.length} classes</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Class</button>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Numeric Value</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={4} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : classes.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-8 text-slate-400">No classes found</td></tr>
            ) : classes.map(c => (
              <tr key={c.id}>
                <td className="font-medium">{c.name}</td>
                <td>{c.numericValue}</td>
                <td className="text-slate-500">{c.description || '-'}</td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteItem(c)}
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

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Class' : 'Add Class'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Class Name" error={errors.name?.message} required>
            <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Class 10" />
          </FormField>
          <FormField label="Numeric Value" error={errors.numericValue?.message} required>
            <input type="number" {...register('numericValue')} className={`input ${errors.numericValue ? 'input-error' : ''}`} placeholder="e.g. 10" />
          </FormField>
          <FormField label="Description" error={errors.description?.message}>
            <input {...register('description')} className="input" placeholder="Optional description" />
          </FormField>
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
        title="Delete Class"
        message={`Delete class "${deleteItem?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
