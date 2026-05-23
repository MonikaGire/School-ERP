import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { studentApi } from '@/api/endpoints/students'
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_BADGE = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-gray',
  TRANSFERRED: 'badge-yellow', PASSED_OUT: 'badge-blue', DROPPED: 'badge-red',
}

export default function StudentListPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [searchInput, setSearchInput] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['students', { search, page }],
    queryFn: () => studentApi.list({ search: search || undefined, page, size: 20 }),
  })

  const deleteMutation = useMutation({
    mutationFn: studentApi.delete,
    onSuccess: () => { toast.success('Student deleted'); qc.invalidateQueries(['students']) },
  })

  const students = data?.data?.content || []
  const totalPages = data?.data?.totalPages || 0

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(0)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>Students</h1>
          <p className="text-slate-500 text-sm">{data?.data?.totalElements ?? 0} total students</p>
        </div>
        <button onClick={() => navigate('/students/new')} className="btn-primary">
          <Plus size={16} /> Add Student
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          className="input max-w-xs"
          placeholder="Search by name or admission no..."
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn-secondary"><Search size={16} /></button>
      </form>

      {/* Table */}
      <div className="table-container">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Admission No</th>
              <th>Name</th>
              <th>Gender</th>
              <th>Phone</th>
              <th>Father</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No students found</td></tr>
            ) : students.map(s => (
              <tr key={s.id}>
                <td className="font-mono text-xs">{s.admissionNumber}</td>
                <td className="font-medium">{s.firstName} {s.lastName}</td>
                <td>{s.gender}</td>
                <td>{s.phone}</td>
                <td>{s.fatherName}</td>
                <td><span className={STATUS_BADGE[s.status] || 'badge-gray'}>{s.status}</span></td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => navigate(`/students/${s.id}`)} className="btn btn-sm btn-secondary p-1.5">
                      <Eye size={14} />
                    </button>
                    <button onClick={() => navigate(`/students/${s.id}/edit`)} className="btn btn-sm btn-secondary p-1.5">
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => { if (confirm('Delete student?')) deleteMutation.mutate(s.id) }}
                      className="btn btn-sm text-red-600 hover:bg-red-50 border border-transparent p-1.5 rounded-lg"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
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
