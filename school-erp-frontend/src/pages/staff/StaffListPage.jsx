import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { staffApi } from '@/api/endpoints/staff'
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const TYPE_BADGE = { TEACHING: 'badge-blue', NON_TEACHING: 'badge-gray', ADMIN: 'badge-yellow' }

export default function StaffListPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['staff', { search, page }],
    queryFn: () => staffApi.list({ search: search || undefined, page, size: 20 }),
  })

  const deleteMutation = useMutation({
    mutationFn: staffApi.delete,
    onSuccess: () => { toast.success('Staff deleted'); qc.invalidateQueries(['staff']) },
  })

  const staffList = data?.data?.content || []
  const totalPages = data?.data?.totalPages || 0

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(0) }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Staff</h1>
          <p className="text-slate-500 text-sm">{data?.data?.totalElements ?? 0} total staff</p>
        </div>
        <button onClick={() => navigate('/staff/new')} className="btn-primary">
          <Plus size={16} /> Add Staff
        </button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input className="input max-w-xs" placeholder="Search by name or employee code..."
          value={searchInput} onChange={e => setSearchInput(e.target.value)} />
        <button type="submit" className="btn-secondary"><Search size={16} /></button>
      </form>

      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Emp Code</th><th>Name</th><th>Designation</th>
              <th>Department</th><th>Type</th><th>Phone</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : staffList.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No staff found</td></tr>
            ) : staffList.map(s => (
              <tr key={s.id}>
                <td className="font-mono text-xs">{s.employeeCode}</td>
                <td className="font-medium">{s.firstName} {s.lastName}</td>
                <td>{s.designation}</td>
                <td>{s.department}</td>
                <td><span className={TYPE_BADGE[s.staffType] || 'badge-gray'}>{s.staffType}</span></td>
                <td>{s.phone}</td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => navigate(`/staff/${s.id}`)} className="btn btn-sm btn-secondary p-1.5"><Eye size={14} /></button>
                    <button onClick={() => navigate(`/staff/${s.id}/edit`)} className="btn btn-sm btn-secondary p-1.5"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm('Delete staff?')) deleteMutation.mutate(s.id) }}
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

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-secondary btn-sm">Prev</button>
          <span className="px-3 py-1 text-sm text-slate-600">Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="btn-secondary btn-sm">Next</button>
        </div>
      )}
    </div>
  )
}
