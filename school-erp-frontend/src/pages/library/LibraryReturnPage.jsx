import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/api/axios'
import toast from 'react-hot-toast'
import { Search, BookOpen, RotateCcw, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'

export default function LibraryReturnPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['library-issued', search],
    queryFn: () => api.get('/library/issues', { params: { status: 'ISSUED' } }),
  })

  const returnMutation = useMutation({
    mutationFn: (id) => api.put(`/library/issues/${id}/return`),
    onSuccess: (res) => {
      const fine = res?.data?.fineAmount
      if (fine > 0) {
        toast.success(`Book returned. Fine: ₹${fine}`)
      } else {
        toast.success('Book returned successfully')
      }
      qc.invalidateQueries(['library-issued'])
    },
    onError: () => toast.error('Failed to return book'),
  })

  const issues = (data?.data || []).filter(i => {
    if (!search) return true
    const q = search.toLowerCase()
    return i.book?.title?.toLowerCase().includes(q) || String(i.borrowerId).includes(q)
  })

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput) }

  const isOverdue = (dueDate) => new Date(dueDate) < new Date()

  return (
    <div className="space-y-4">
      <div>
        <h1>Return Book</h1>
        <p className="text-slate-500 text-sm">Process book returns and calculate fines</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input className="input max-w-xs" placeholder="Search by book title or borrower ID..."
          value={searchInput} onChange={e => setSearchInput(e.target.value)} />
        <button type="submit" className="btn-secondary"><Search size={16} /></button>
      </form>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Book</th>
              <th>Borrower</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : issues.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-slate-400">No issued books found</td></tr>
            ) : issues.map(issue => (
              <tr key={issue.id}>
                <td>
                  <div>
                    <p className="font-medium text-sm">{issue.book?.title}</p>
                    <p className="text-xs text-slate-400">{issue.book?.author}</p>
                  </div>
                </td>
                <td>
                  <span className={`badge ${issue.borrowerType === 'STUDENT' ? 'badge-blue' : 'badge-purple'}`}>
                    {issue.borrowerType}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">#{issue.borrowerId}</span>
                </td>
                <td className="text-sm">{issue.issueDate ? format(new Date(issue.issueDate), 'dd MMM yyyy') : '-'}</td>
                <td className="text-sm">
                  <span className={isOverdue(issue.dueDate) ? 'text-red-600 font-medium' : ''}>
                    {issue.dueDate ? format(new Date(issue.dueDate), 'dd MMM yyyy') : '-'}
                    {isOverdue(issue.dueDate) && <AlertCircle size={12} className="inline ml-1 text-red-500" />}
                  </span>
                </td>
                <td>
                  {isOverdue(issue.dueDate)
                    ? <span className="badge badge-red">OVERDUE</span>
                    : <span className="badge badge-green">ISSUED</span>}
                </td>
                <td>
                  <button
                    onClick={() => { if (confirm('Confirm return?')) returnMutation.mutate(issue.id) }}
                    disabled={returnMutation.isPending}
                    className="btn btn-sm btn-primary gap-1"
                  >
                    <RotateCcw size={13} /> Return
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
