import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { sectionApi, classApi, academicYearApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  classId: yup.string().required('Class is required'),
  academicYearId: yup.string().required('Academic year is required'),
  capacity: yup.number().typeError('Must be a number').required('Capacity is required'),
})

export default function SectionsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)
  const [filterClass, setFilterClass] = useState('')
  const [filterYear, setFilterYear] = useState('')

  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data, isLoading } = useQuery({
    queryKey: ['sections', { classId: filterClass, academicYearId: filterYear }],
    queryFn: () => sectionApi.list({
      classId: filterClass || undefined,
      academicYearId: filterYear || undefined,
    }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const createMutation = useMutation({
    mutationFn: sectionApi.create,
    onSuccess: () => { toast.success('Section created'); qc.invalidateQueries(['sections']); closeModal() },
    onError: () => toast.error('Failed to create section'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => sectionApi.update(id, data),
    onSuccess: () => { toast.success('Section updated'); qc.invalidateQueries(['sections']); closeModal() },
    onError: () => toast.error('Failed to update section'),
  })

  const deleteMutation = useMutation({
    mutationFn: sectionApi.delete,
    onSuccess: () => { toast.success('Section deleted'); qc.invalidateQueries(['sections']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete section'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ name: '', classId: '', academicYearId: '', capacity: '' })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({
      name: item.name,
      classId: item.schoolClass?.id || '',
      academicYearId: item.academicYear?.id || '',
      capacity: item.capacity,
    })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const sections = data?.data || []
  const classes = classesData?.data || []
  const years = yearsData?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Sections</h1>
          <p className="text-slate-500 text-sm">{sections.length} sections</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Section</button>
      </div>

      <div className="flex gap-3">
        <select className="input max-w-xs" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input max-w-xs" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
          <option value="">All Academic Years</option>
          {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
        </select>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Class</th>
              <th>Academic Year</th>
              <th>Capacity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : sections.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">No sections found</td></tr>
            ) : sections.map(s => (
              <tr key={s.id}>
                <td className="font-medium">{s.name}</td>
                <td>{s.schoolClass?.name || '-'}</td>
                <td>{s.academicYear?.name || '-'}</td>
                <td>{s.capacity}</td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(s)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteItem(s)}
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

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Section' : 'Add Section'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Section Name" error={errors.name?.message} required>
            <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. A" />
          </FormField>
          <FormField label="Class" error={errors.classId?.message} required>
            <select {...register('classId')} className={`input ${errors.classId ? 'input-error' : ''}`}>
              <option value="">Select Class</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Academic Year" error={errors.academicYearId?.message} required>
            <select {...register('academicYearId')} className={`input ${errors.academicYearId ? 'input-error' : ''}`}>
              <option value="">Select Academic Year</option>
              {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
            </select>
          </FormField>
          <FormField label="Capacity" error={errors.capacity?.message} required>
            <input type="number" {...register('capacity')} className={`input ${errors.capacity ? 'input-error' : ''}`} placeholder="e.g. 40" />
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
        title="Delete Section"
        message={`Delete section "${deleteItem?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
