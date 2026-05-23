import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { subjectApi, classApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const SUBJECT_TYPES = ['THEORY', 'PRACTICAL', 'BOTH']
const TYPE_BADGE = { THEORY: 'badge-blue', PRACTICAL: 'badge-yellow', BOTH: 'badge-green' }

const schema = yup.object({
  name: yup.string().required('Name is required'),
  code: yup.string().required('Code is required'),
  subjectType: yup.string().required('Type is required'),
  classId: yup.string().required('Class is required'),
  passMarks: yup.number().typeError('Must be a number').required('Pass marks is required'),
  maxMarks: yup.number().typeError('Must be a number').required('Max marks is required'),
})

export default function SubjectsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)
  const [filterClass, setFilterClass] = useState('')

  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data, isLoading } = useQuery({
    queryKey: ['subjects', { classId: filterClass }],
    queryFn: () => subjectApi.list({ classId: filterClass || undefined }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const createMutation = useMutation({
    mutationFn: subjectApi.create,
    onSuccess: () => { toast.success('Subject created'); qc.invalidateQueries(['subjects']); closeModal() },
    onError: () => toast.error('Failed to create subject'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => subjectApi.update(id, data),
    onSuccess: () => { toast.success('Subject updated'); qc.invalidateQueries(['subjects']); closeModal() },
    onError: () => toast.error('Failed to update subject'),
  })

  const deleteMutation = useMutation({
    mutationFn: subjectApi.delete,
    onSuccess: () => { toast.success('Subject deleted'); qc.invalidateQueries(['subjects']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete subject'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ name: '', code: '', subjectType: 'THEORY', classId: '', passMarks: '', maxMarks: '' })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({
      name: item.name,
      code: item.code,
      subjectType: item.subjectType,
      classId: item.schoolClass?.id || '',
      passMarks: item.passMarks,
      maxMarks: item.maxMarks,
    })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const subjects = data?.data || []
  const classes = classesData?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Subjects</h1>
          <p className="text-slate-500 text-sm">{subjects.length} subjects</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Subject</button>
      </div>

      <select className="input max-w-xs" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
        <option value="">All Classes</option>
        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              <th>Type</th>
              <th>Class</th>
              <th>Pass Marks</th>
              <th>Max Marks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : subjects.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No subjects found</td></tr>
            ) : subjects.map(s => (
              <tr key={s.id}>
                <td className="font-medium">{s.name}</td>
                <td className="font-mono text-xs">{s.code}</td>
                <td><span className={TYPE_BADGE[s.subjectType] || 'badge-gray'}>{s.subjectType}</span></td>
                <td>{s.schoolClass?.name || '-'}</td>
                <td>{s.passMarks}</td>
                <td>{s.maxMarks}</td>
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

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Subject' : 'Add Subject'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Subject Name" error={errors.name?.message} required>
              <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Mathematics" />
            </FormField>
            <FormField label="Code" error={errors.code?.message} required>
              <input {...register('code')} className={`input ${errors.code ? 'input-error' : ''}`} placeholder="e.g. MATH10" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Subject Type" error={errors.subjectType?.message} required>
              <select {...register('subjectType')} className={`input ${errors.subjectType ? 'input-error' : ''}`}>
                {SUBJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Class" error={errors.classId?.message} required>
              <select {...register('classId')} className={`input ${errors.classId ? 'input-error' : ''}`}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Pass Marks" error={errors.passMarks?.message} required>
              <input type="number" {...register('passMarks')} className={`input ${errors.passMarks ? 'input-error' : ''}`} placeholder="e.g. 35" />
            </FormField>
            <FormField label="Max Marks" error={errors.maxMarks?.message} required>
              <input type="number" {...register('maxMarks')} className={`input ${errors.maxMarks ? 'input-error' : ''}`} placeholder="e.g. 100" />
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
        title="Delete Subject"
        message={`Delete subject "${deleteItem?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
