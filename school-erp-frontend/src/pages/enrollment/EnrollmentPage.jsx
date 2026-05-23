import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import api from '@/api/axios'
import { classApi, sectionApi, academicYearApi } from '@/api/endpoints/academic'
import FormField from '@/components/common/FormField'
import { UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'

const enrollmentApi = {
  list: (params) => api.get('/enrollments', { params }),
  create: (data) => api.post('/enrollments', data),
}

const schema = yup.object({
  studentAdmissionNumber: yup.string().required('Admission number is required'),
  classId: yup.string().required('Class is required'),
  sectionId: yup.string().required('Section is required'),
  academicYearId: yup.string().required('Academic year is required'),
  rollNumber: yup.string(),
})

export default function EnrollmentPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(0)
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedYear, setSelectedYear] = useState('')

  const { data: classesData } = useQuery({ queryKey: ['classes'], queryFn: () => classApi.list() })
  const { data: yearsData } = useQuery({ queryKey: ['academic-years'], queryFn: () => academicYearApi.list() })
  const { data: sectionsData } = useQuery({
    queryKey: ['sections', { classId: selectedClass }],
    queryFn: () => sectionApi.list({ classId: selectedClass || undefined }),
    enabled: !!selectedClass,
  })
  const { data: enrollmentsData, isLoading } = useQuery({
    queryKey: ['enrollments', { page }],
    queryFn: () => enrollmentApi.list({ page, size: 20 }),
  })

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const watchClassId = watch('classId')
  if (watchClassId !== selectedClass) setSelectedClass(watchClassId)

  const createMutation = useMutation({
    mutationFn: enrollmentApi.create,
    onSuccess: () => {
      toast.success('Student enrolled successfully')
      qc.invalidateQueries(['enrollments'])
      reset()
    },
    onError: () => toast.error('Failed to enroll student'),
  })

  const onSubmit = (values) => createMutation.mutate(values)

  const enrollments = enrollmentsData?.data?.content || []
  const totalPages = enrollmentsData?.data?.totalPages || 0
  const classes = classesData?.data || []
  const years = yearsData?.data || []
  const sections = sectionsData?.data || []

  return (
    <div className="space-y-6">
      <div>
        <h1>Enrollment</h1>
        <p className="text-slate-500 text-sm">Enroll students into classes and sections</p>
      </div>

      <div className="card">
        <h2 className="mb-4">Enroll Student</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Student Admission Number" error={errors.studentAdmissionNumber?.message} required>
              <input {...register('studentAdmissionNumber')} className={`input ${errors.studentAdmissionNumber ? 'input-error' : ''}`} placeholder="Enter admission number" />
            </FormField>
            <FormField label="Academic Year" error={errors.academicYearId?.message} required>
              <select {...register('academicYearId')} className={`input ${errors.academicYearId ? 'input-error' : ''}`}>
                <option value="">Select Year</option>
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select>
            </FormField>
            <FormField label="Class" error={errors.classId?.message} required>
              <select {...register('classId')} className={`input ${errors.classId ? 'input-error' : ''}`}
                onChange={e => { setValue('classId', e.target.value); setValue('sectionId', ''); setSelectedClass(e.target.value) }}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Section" error={errors.sectionId?.message} required>
              <select {...register('sectionId')} className={`input ${errors.sectionId ? 'input-error' : ''}`}
                disabled={!watchClassId}>
                <option value="">Select Section</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <FormField label="Roll Number" error={errors.rollNumber?.message}>
              <input {...register('rollNumber')} className="input" placeholder="Optional" />
            </FormField>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              <UserPlus size={16} />
              {createMutation.isPending ? 'Enrolling...' : 'Enroll Student'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-2">
        <h2>Current Enrollments</h2>
        <div className="table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Admission No</th>
                <th>Class</th>
                <th>Section</th>
                <th>Academic Year</th>
                <th>Roll No</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : enrollments.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">No enrollments found</td></tr>
              ) : enrollments.map(e => (
                <tr key={e.id}>
                  <td className="font-medium">{e.student?.firstName} {e.student?.lastName}</td>
                  <td className="font-mono text-xs">{e.student?.admissionNumber}</td>
                  <td>{e.class?.name || e.className}</td>
                  <td>{e.section?.name || e.sectionName}</td>
                  <td>{e.academicYear?.name || e.academicYearName}</td>
                  <td>{e.rollNumber || '-'}</td>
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
    </div>
  )
}
