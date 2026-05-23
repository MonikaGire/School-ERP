import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { noticeApi } from '@/api/endpoints/notices'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Send, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const NOTICE_TYPES = ['GENERAL', 'ACADEMIC', 'EXAM', 'HOLIDAY', 'EVENT', 'URGENT']
const AUDIENCES = ['ALL', 'STUDENTS', 'STAFF', 'PARENTS', 'ADMIN']
const STATUS_BADGE = { DRAFT: 'badge-gray', PUBLISHED: 'badge-green', ARCHIVED: 'badge-yellow' }

const schema = yup.object({
  title: yup.string().required('Title is required'),
  content: yup.string().required('Content is required'),
  noticeType: yup.string().required('Type is required'),
  targetAudience: yup.string().required('Audience is required'),
  publishDate: yup.string(),
  expiryDate: yup.string(),
})

export default function NoticesPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['notices'],
    queryFn: () => noticeApi.list(),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { noticeType: 'GENERAL', targetAudience: 'ALL' },
  })

  const createMutation = useMutation({
    mutationFn: noticeApi.create,
    onSuccess: () => { toast.success('Notice created'); qc.invalidateQueries(['notices']); closeModal() },
    onError: () => toast.error('Failed to create notice'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => noticeApi.update(id, data),
    onSuccess: () => { toast.success('Notice updated'); qc.invalidateQueries(['notices']); closeModal() },
    onError: () => toast.error('Failed to update notice'),
  })

  const publishMutation = useMutation({
    mutationFn: noticeApi.publish,
    onSuccess: () => { toast.success('Notice published'); qc.invalidateQueries(['notices']) },
    onError: () => toast.error('Failed to publish notice'),
  })

  const deleteMutation = useMutation({
    mutationFn: noticeApi.delete,
    onSuccess: () => { toast.success('Notice deleted'); qc.invalidateQueries(['notices']); setDeleteItem(null) },
    onError: () => toast.error('Failed to delete notice'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ title: '', content: '', noticeType: 'GENERAL', targetAudience: 'ALL', publishDate: '', expiryDate: '' })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({
      title: item.title,
      content: item.content,
      noticeType: item.noticeType,
      targetAudience: item.targetAudience,
      publishDate: item.publishDate?.slice(0, 10) || '',
      expiryDate: item.expiryDate?.slice(0, 10) || '',
    })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else createMutation.mutate(values)
  }

  const notices = data?.data?.content || data?.data || []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Notices</h1>
          <p className="text-slate-500 text-sm">{notices.length} notices</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Notice</button>
      </div>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Audience</th>
              <th>Publish Date</th>
              <th>Expiry Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : notices.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No notices found</td></tr>
            ) : notices.map(n => (
              <tr key={n.id}>
                <td>
                  <button onClick={() => openEdit(n)} className="font-medium hover:text-primary-600 text-left">
                    {n.title}
                  </button>
                </td>
                <td><span className="badge-blue">{n.noticeType}</span></td>
                <td>{n.targetAudience}</td>
                <td>{n.publishDate?.slice(0, 10) || '-'}</td>
                <td>{n.expiryDate?.slice(0, 10) || '-'}</td>
                <td><span className={STATUS_BADGE[n.status] || 'badge-gray'}>{n.status || 'DRAFT'}</span></td>
                <td>
                  <div className="flex gap-1">
                    {n.status !== 'PUBLISHED' && (
                      <button onClick={() => publishMutation.mutate(n.id)}
                        disabled={publishMutation.isPending}
                        className="btn btn-sm bg-green-600 text-white hover:bg-green-700 p-1.5" title="Publish">
                        <Send size={14} />
                      </button>
                    )}
                    <button onClick={() => setDeleteItem(n)}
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

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Notice' : 'Add Notice'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Title" error={errors.title?.message} required>
            <input {...register('title')} className={`input ${errors.title ? 'input-error' : ''}`} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Notice Type" error={errors.noticeType?.message} required>
              <select {...register('noticeType')} className={`input ${errors.noticeType ? 'input-error' : ''}`}>
                {NOTICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Target Audience" error={errors.targetAudience?.message} required>
              <select {...register('targetAudience')} className={`input ${errors.targetAudience ? 'input-error' : ''}`}>
                {AUDIENCES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Content" error={errors.content?.message} required>
            <textarea {...register('content')} className={`input ${errors.content ? 'input-error' : ''}`} rows={4} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Publish Date" error={errors.publishDate?.message}>
              <input type="date" {...register('publishDate')} className="input" />
            </FormField>
            <FormField label="Expiry Date" error={errors.expiryDate?.message}>
              <input type="date" {...register('expiryDate')} className="input" />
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
        title="Delete Notice"
        message={`Delete notice "${deleteItem?.title}"?`}
      />
    </div>
  )
}
