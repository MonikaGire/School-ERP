import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { studentApi } from '@/api/endpoints/students'
import FormField from '@/components/common/FormField'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  admissionNumber: yup.string().required('Admission number is required'),
  gender: yup.string().required('Gender is required'),
  dateOfBirth: yup.string().required('Date of birth is required'),
  bloodGroup: yup.string(),
  phone: yup.string(),
  email: yup.string().email('Invalid email'),
  address: yup.string(),
  city: yup.string(),
  state: yup.string(),
  pincode: yup.string(),
  fatherName: yup.string(),
  fatherPhone: yup.string(),
  fatherEmail: yup.string().email('Invalid email'),
  motherName: yup.string(),
  motherPhone: yup.string(),
  motherEmail: yup.string().email('Invalid email'),
  guardianName: yup.string(),
  guardianPhone: yup.string(),
  admissionDate: yup.string().required('Admission date is required'),
  status: yup.string().required('Status is required'),
  previousSchool: yup.string(),
})

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const STATUSES = ['ACTIVE', 'INACTIVE', 'TRANSFERRED', 'PASSED_OUT', 'DROPPED']

export default function StudentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const isEdit = !!id

  const { data: studentData, isLoading: loadingStudent } = useQuery({
    queryKey: ['student', id],
    queryFn: () => studentApi.get(id),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { status: 'ACTIVE', gender: 'MALE' },
  })

  useEffect(() => {
    if (studentData?.data) {
      const s = studentData.data
      reset({
        firstName: s.firstName || '',
        lastName: s.lastName || '',
        admissionNumber: s.admissionNumber || '',
        gender: s.gender || 'MALE',
        dateOfBirth: s.dateOfBirth?.slice(0, 10) || '',
        bloodGroup: s.bloodGroup || '',
        phone: s.phone || '',
        email: s.email || '',
        address: s.address || '',
        city: s.city || '',
        state: s.state || '',
        pincode: s.pincode || '',
        fatherName: s.fatherName || '',
        fatherPhone: s.fatherPhone || '',
        fatherEmail: s.fatherEmail || '',
        motherName: s.motherName || '',
        motherPhone: s.motherPhone || '',
        motherEmail: s.motherEmail || '',
        guardianName: s.guardianName || '',
        guardianPhone: s.guardianPhone || '',
        admissionDate: s.admissionDate?.slice(0, 10) || '',
        status: s.status || 'ACTIVE',
        previousSchool: s.previousSchool || '',
      })
    }
  }, [studentData, reset])

  const createMutation = useMutation({
    mutationFn: studentApi.create,
    onSuccess: () => {
      toast.success('Student created')
      qc.invalidateQueries(['students'])
      navigate('/students')
    },
    onError: () => toast.error('Failed to create student'),
  })

  const updateMutation = useMutation({
    mutationFn: (data) => studentApi.update(id, data),
    onSuccess: () => {
      toast.success('Student updated')
      qc.invalidateQueries(['students'])
      qc.invalidateQueries(['student', id])
      navigate(`/students/${id}`)
    },
    onError: () => toast.error('Failed to update student'),
  })

  const onSubmit = (values) => {
    if (isEdit) updateMutation.mutate(values)
    else createMutation.mutate(values)
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  if (isEdit && loadingStudent) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary btn-sm">
          <ArrowLeft size={16} />
        </button>
        <h1>{isEdit ? 'Edit Student' : 'Add Student'}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Info */}
        <div className="card">
          <h2 className="mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="First Name" error={errors.firstName?.message} required>
              <input {...register('firstName')} className={`input ${errors.firstName ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Last Name" error={errors.lastName?.message} required>
              <input {...register('lastName')} className={`input ${errors.lastName ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Admission Number" error={errors.admissionNumber?.message} required>
              <input {...register('admissionNumber')} className={`input ${errors.admissionNumber ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Gender" error={errors.gender?.message} required>
              <select {...register('gender')} className={`input ${errors.gender ? 'input-error' : ''}`}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </FormField>
            <FormField label="Date of Birth" error={errors.dateOfBirth?.message} required>
              <input type="date" {...register('dateOfBirth')} className={`input ${errors.dateOfBirth ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Blood Group" error={errors.bloodGroup?.message}>
              <select {...register('bloodGroup')} className="input">
                <option value="">Select</option>
                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </FormField>
            <FormField label="Phone" error={errors.phone?.message}>
              <input {...register('phone')} className="input" />
            </FormField>
            <FormField label="Email" error={errors.email?.message}>
              <input type="email" {...register('email')} className={`input ${errors.email ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Address" error={errors.address?.message}>
              <input {...register('address')} className="input" />
            </FormField>
            <FormField label="City" error={errors.city?.message}>
              <input {...register('city')} className="input" />
            </FormField>
            <FormField label="State" error={errors.state?.message}>
              <input {...register('state')} className="input" />
            </FormField>
            <FormField label="Pincode" error={errors.pincode?.message}>
              <input {...register('pincode')} className="input" />
            </FormField>
          </div>
        </div>

        {/* Parent Info */}
        <div className="card">
          <h2 className="mb-4">Parent / Guardian Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Father's Name" error={errors.fatherName?.message}>
              <input {...register('fatherName')} className="input" />
            </FormField>
            <FormField label="Father's Phone" error={errors.fatherPhone?.message}>
              <input {...register('fatherPhone')} className="input" />
            </FormField>
            <FormField label="Father's Email" error={errors.fatherEmail?.message}>
              <input type="email" {...register('fatherEmail')} className={`input ${errors.fatherEmail ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Mother's Name" error={errors.motherName?.message}>
              <input {...register('motherName')} className="input" />
            </FormField>
            <FormField label="Mother's Phone" error={errors.motherPhone?.message}>
              <input {...register('motherPhone')} className="input" />
            </FormField>
            <FormField label="Mother's Email" error={errors.motherEmail?.message}>
              <input type="email" {...register('motherEmail')} className={`input ${errors.motherEmail ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Guardian Name" error={errors.guardianName?.message}>
              <input {...register('guardianName')} className="input" />
            </FormField>
            <FormField label="Guardian Phone" error={errors.guardianPhone?.message}>
              <input {...register('guardianPhone')} className="input" />
            </FormField>
          </div>
        </div>

        {/* Academic Info */}
        <div className="card">
          <h2 className="mb-4">Academic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Admission Date" error={errors.admissionDate?.message} required>
              <input type="date" {...register('admissionDate')} className={`input ${errors.admissionDate ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Status" error={errors.status?.message} required>
              <select {...register('status')} className={`input ${errors.status ? 'input-error' : ''}`}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Previous School" error={errors.previousSchool?.message}>
              <input {...register('previousSchool')} className="input" />
            </FormField>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isPending} className="btn-primary">
            {isPending ? 'Saving...' : isEdit ? 'Update Student' : 'Create Student'}
          </button>
        </div>
      </form>
    </div>
  )
}
