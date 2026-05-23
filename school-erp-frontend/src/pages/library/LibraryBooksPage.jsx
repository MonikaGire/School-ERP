import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { libraryApi } from '@/api/endpoints/library'
import Modal from '@/components/common/Modal'
import FormField from '@/components/common/FormField'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Plus, Search, Pencil } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['FICTION', 'NON_FICTION', 'REFERENCE', 'SCIENCE', 'MATHEMATICS', 'HISTORY', 'LITERATURE', 'BIOGRAPHY', 'OTHER']

const schema = yup.object({
  title: yup.string().required('Title is required'),
  author: yup.string().required('Author is required'),
  isbn: yup.string(),
  publisher: yup.string(),
  edition: yup.string(),
  category: yup.string().required('Category is required'),
  totalCopies: yup.number().typeError('Must be a number').required('Required').min(1),
  price: yup.number().typeError('Must be a number').min(0),
})

export default function LibraryBooksPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['library-books', { search, page }],
    queryFn: () => libraryApi.books({ search: search || undefined, page, size: 20 }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { category: 'OTHER', totalCopies: 1, price: 0 },
  })

  const addMutation = useMutation({
    mutationFn: libraryApi.addBook,
    onSuccess: () => { toast.success('Book added'); qc.invalidateQueries(['library-books']); closeModal() },
    onError: () => toast.error('Failed to add book'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => libraryApi.updateBook(id, data),
    onSuccess: () => { toast.success('Book updated'); qc.invalidateQueries(['library-books']); closeModal() },
    onError: () => toast.error('Failed to update book'),
  })

  const openAdd = () => {
    setEditItem(null)
    reset({ title: '', author: '', isbn: '', publisher: '', edition: '', category: 'OTHER', totalCopies: 1, price: 0 })
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditItem(item)
    reset({ title: item.title, author: item.author, isbn: item.isbn || '', publisher: item.publisher || '', edition: item.edition || '', category: item.category || 'OTHER', totalCopies: item.totalCopies, price: item.price || 0 })
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditItem(null) }

  const onSubmit = (values) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: values })
    else addMutation.mutate(values)
  }

  const books = data?.data?.content || data?.data || []
  const totalPages = data?.data?.totalPages || 0
  const isPending = addMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Library Books</h1>
          <p className="text-slate-500 text-sm">{data?.data?.totalElements ?? (Array.isArray(books) ? books.length : 0)} total books</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Book</button>
      </div>

      <form onSubmit={e => { e.preventDefault(); setSearch(searchInput); setPage(0) }} className="flex gap-2">
        <input className="input max-w-xs" placeholder="Search by title, author, ISBN..."
          value={searchInput} onChange={e => setSearchInput(e.target.value)} />
        <button type="submit" className="btn-secondary"><Search size={16} /></button>
      </form>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>ISBN</th>
              <th>Category</th>
              <th>Total</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : books.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No books found</td></tr>
            ) : books.map(b => (
              <tr key={b.id}>
                <td className="font-medium">{b.title}</td>
                <td>{b.author}</td>
                <td className="font-mono text-xs">{b.isbn || '-'}</td>
                <td><span className="badge-gray">{b.category}</span></td>
                <td>{b.totalCopies}</td>
                <td>
                  <span className={b.availableCopies > 0 ? 'badge-green' : 'badge-red'}>
                    {b.availableCopies ?? b.totalCopies}
                  </span>
                </td>
                <td>
                  <button onClick={() => openEdit(b)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-secondary btn-sm">Prev</button>
          <span className="px-3 py-1 text-sm text-slate-600">Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="btn-secondary btn-sm">Next</button>
        </div>
      )}

      <Modal open={modalOpen} onClose={closeModal} title={editItem ? 'Edit Book' : 'Add Book'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Title" error={errors.title?.message} required>
              <input {...register('title')} className={`input ${errors.title ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Author" error={errors.author?.message} required>
              <input {...register('author')} className={`input ${errors.author ? 'input-error' : ''}`} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="ISBN" error={errors.isbn?.message}>
              <input {...register('isbn')} className="input" />
            </FormField>
            <FormField label="Publisher" error={errors.publisher?.message}>
              <input {...register('publisher')} className="input" />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Edition" error={errors.edition?.message}>
              <input {...register('edition')} className="input" />
            </FormField>
            <FormField label="Category" error={errors.category?.message} required>
              <select {...register('category')} className={`input ${errors.category ? 'input-error' : ''}`}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Total Copies" error={errors.totalCopies?.message} required>
              <input type="number" {...register('totalCopies')} className={`input ${errors.totalCopies ? 'input-error' : ''}`} min={1} />
            </FormField>
          </div>
          <FormField label="Price (₹)" error={errors.price?.message}>
            <input type="number" {...register('price')} className="input" min={0} />
          </FormField>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={isPending} className="btn-primary">
              {isPending ? 'Saving...' : editItem ? 'Update' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
