import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { examApi } from '@/api/endpoints/exams'
import { classApi, academicYearApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Pencil, Trash2, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

const EXAM_TYPES = ['UNIT_TEST', 'MID_TERM', 'FINAL', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL', 'PRACTICE']
const STATUS_BADGE = { SCHEDULED: 'badge-blue', ONGOING: 'badge-yellow', COMPLETED: 'badge-green', CANCELLED: 'badge-red' }

const schema = yup.object({
  name: yup.string().required('Name is required'),
  examType: yup.string().required('Type is required'),
  academicYearId: yup.string().required('Academic year is required'),
  classId: yup.string().required('Class is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
  description: yup.string(),
})

export default function ExamsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)
  const [filterYear, setFilterYear] = useState('')

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data, isLoading } = useQuery({
    queryKey: ['exams', { academicYearId: filterYear }],
    queryFn: () => examApi.list({ academicYearId: filterYear || undefined }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { examType: 'UNIT_TEST' },
  })

  const createMutation = useMutation({
    mutationFn: examApi.create,
    onSuccess: () => { toast.success('Exam created'); qc.invalidateQueries(['exams']); closeModal() },
    onError: () => toast.error('Failed to create exam'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => examApi.update(id, data),
    onSuccess: () => { toast.success('Exam updated'); qc.invalidateQueries(['exams']); closeModal() },
    onError: () => toast.error('Failed to update exam'),
  })

  const deleteMutation = useMutation({
    mutationFn: examApi.delete,
    onSuccess: () => { toast.success('Exam deleted'); qc.invalidateQueries(['exams']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete exam'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ name: '', examType: 'UNIT_TEST', academicYearId: '', classId: '', startDate: '', endDate: '', description: '' })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({
      name: item.name,
      examType: item.examType,
      academicYearId: item.academicYearId || item.academicYear?.id || '',
      classId: item.classId || item.class?.id || '',
      startDate: item.startDate?.slice(0, 10) || '',
      endDate: item.endDate?.slice(0, 10) || '',
      description: item.description || '',
    })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const exams = data?.data || []
  const years = yearsData?.data || []
  const classes = classesData?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Exams</h1>
          <p className="text-slate-500 text-sm">{exams.length} exams</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Exam</button>
      </div>

      <select className="input max-w-xs" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
        <option value="">All Academic Years</option>
        {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
      </select>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Class</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : exams.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No exams found</td></tr>
            ) : exams.map(e => (
              <tr key={e.id}>
                <td className="font-medium">{e.name}</td>
                <td><span className="badge-gray">{e.examType}</span></td>
                <td>{e.class?.name || e.className || '-'}</td>
                <td>{e.startDate?.slice(0, 10)}</td>
                <td>{e.endDate?.slice(0, 10)}</td>
                <td><span className={STATUS_BADGE[e.status] || 'badge-gray'}>{e.status || 'SCHEDULED'}</span></td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => navigate(`/exams/${e.id}/marks`)}
                      className="btn btn-sm btn-secondary p-1.5" title="Marks">
                      <FileText size={14} />
                    </button>
                    <button onClick={() => openEdit(e)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteItem(e)}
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

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Exam' : 'Add Exam'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Exam Name" error={errors.name?.message} required>
              <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Exam Type" error={errors.examType?.message} required>
              <select {...register('examType')} className={`input ${errors.examType ? 'input-error' : ''}`}>
                {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Academic Year" error={errors.academicYearId?.message} required>
              <select {...register('academicYearId')} className={`input ${errors.academicYearId ? 'input-error' : ''}`}>
                <option value="">Select Year</option>
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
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
            <FormField label="Start Date" error={errors.startDate?.message} required>
              <input type="date" {...register('startDate')} className={`input ${errors.startDate ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="End Date" error={errors.endDate?.message} required>
              <input type="date" {...register('endDate')} className={`input ${errors.endDate ? 'input-error' : ''}`} />
            </FormField>
          </div>
          <FormField label="Description" error={errors.description?.message}>
            <textarea {...register('description')} className="input" rows={2} />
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
        title="Delete Exam"
        message={`Delete exam "${deleteItem?.name}"?`}
      />
    </div>
  )
}
