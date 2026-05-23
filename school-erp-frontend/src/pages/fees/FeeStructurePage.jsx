import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { feeStructureApi } from '@/api/endpoints/fees'
import { classApi, academicYearApi } from '@/api/endpoints/academic'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const FEE_TYPES = ['TUITION', 'ADMISSION', 'EXAM', 'LIBRARY', 'TRANSPORT', 'HOSTEL', 'SPORTS', 'LAB', 'MISC']
const FREQUENCIES = ['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUALLY', 'ONE_TIME']

const schema = yup.object({
  name: yup.string().required('Name is required'),
  academicYearId: yup.string().required('Academic year is required'),
  feeType: yup.string().required('Fee type is required'),
  amount: yup.number().typeError('Must be a number').required('Amount is required').min(0),
  frequency: yup.string().required('Frequency is required'),
  classId: yup.string(),
  dueDate: yup.string(),
  lateFeePerDay: yup.number().typeError('Must be a number').min(0),
})

export default function FeeStructurePage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)
  const [filterYear, setFilterYear] = useState('')

  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data, isLoading } = useQuery({
    queryKey: ['fee-structures', { academicYearId: filterYear }],
    queryFn: () => feeStructureApi.list({ academicYearId: filterYear || undefined }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { feeType: 'TUITION', frequency: 'MONTHLY', lateFeePerDay: 0 },
  })

  const createMutation = useMutation({
    mutationFn: feeStructureApi.create,
    onSuccess: () => { toast.success('Fee structure created'); qc.invalidateQueries(['fee-structures']); closeModal() },
    onError: () => toast.error('Failed to create fee structure'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => feeStructureApi.update(id, data),
    onSuccess: () => { toast.success('Fee structure updated'); qc.invalidateQueries(['fee-structures']); closeModal() },
    onError: () => toast.error('Failed to update fee structure'),
  })

  const deleteMutation = useMutation({
    mutationFn: feeStructureApi.delete,
    onSuccess: () => { toast.success('Fee structure deleted'); qc.invalidateQueries(['fee-structures']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete fee structure'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ name: '', academicYearId: '', feeType: 'TUITION', amount: '', frequency: 'MONTHLY', classId: '', dueDate: '', lateFeePerDay: 0 })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({
      name: item.name,
      academicYearId: item.academicYearId || item.academicYear?.id || '',
      feeType: item.feeType,
      amount: item.amount,
      frequency: item.frequency,
      classId: item.classId || item.class?.id || '',
      dueDate: item.dueDate?.slice(0, 10) || '',
      lateFeePerDay: item.lateFeePerDay || 0,
    })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const structures = data?.data || []
  const years = yearsData?.data || []
  const classes = classesData?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Fee Structures</h1>
          <p className="text-slate-500 text-sm">{structures.length} fee structures</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Structure</button>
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
              <th>Fee Type</th>
              <th>Amount</th>
              <th>Frequency</th>
              <th>Class</th>
              <th>Due Date</th>
              <th>Late Fee/Day</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : structures.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">No fee structures found</td></tr>
            ) : structures.map(s => (
              <tr key={s.id}>
                <td className="font-medium">{s.name}</td>
                <td><span className="badge-blue">{s.feeType}</span></td>
                <td>₹{s.amount?.toLocaleString()}</td>
                <td>{s.frequency}</td>
                <td>{s.class?.name || s.className || 'All Classes'}</td>
                <td>{s.dueDate?.slice(0, 10) || '-'}</td>
                <td>{s.lateFeePerDay ? `₹${s.lateFeePerDay}` : '-'}</td>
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

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Fee Structure' : 'Add Fee Structure'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Name" error={errors.name?.message} required>
              <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Tuition Fee - 2024" />
            </FormField>
            <FormField label="Academic Year" error={errors.academicYearId?.message} required>
              <select {...register('academicYearId')} className={`input ${errors.academicYearId ? 'input-error' : ''}`}>
                <option value="">Select Year</option>
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Fee Type" error={errors.feeType?.message} required>
              <select {...register('feeType')} className={`input ${errors.feeType ? 'input-error' : ''}`}>
                {FEE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Class (optional)" error={errors.classId?.message}>
              <select {...register('classId')} className="input">
                <option value="">All Classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Amount (₹)" error={errors.amount?.message} required>
              <input type="number" {...register('amount')} className={`input ${errors.amount ? 'input-error' : ''}`} min={0} />
            </FormField>
            <FormField label="Frequency" error={errors.frequency?.message} required>
              <select {...register('frequency')} className={`input ${errors.frequency ? 'input-error' : ''}`}>
                {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </FormField>
            <FormField label="Late Fee Per Day (₹)" error={errors.lateFeePerDay?.message}>
              <input type="number" {...register('lateFeePerDay')} className={`input ${errors.lateFeePerDay ? 'input-error' : ''}`} min={0} />
            </FormField>
          </div>
          <FormField label="Due Date" error={errors.dueDate?.message}>
            <input type="date" {...register('dueDate')} className="input" />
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
        title="Delete Fee Structure"
        message={`Delete fee structure "${deleteItem?.name}"?`}
      />
    </div>
  )
}
