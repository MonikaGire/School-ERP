import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { staffApi } from '@/api/endpoints/staff'
import FormField from '@/components/common/FormField'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const STAFF_TYPES = ['TEACHING', 'NON_TEACHING', 'ADMIN']

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  employeeCode: yup.string().required('Employee code is required'),
  gender: yup.string().required('Gender is required'),
  dateOfBirth: yup.string().required('Date of birth is required'),
  phone: yup.string(),
  email: yup.string().email('Invalid email'),
  bloodGroup: yup.string(),
  designation: yup.string().required('Designation is required'),
  department: yup.string(),
  staffType: yup.string().required('Staff type is required'),
  qualification: yup.string(),
  experienceYears: yup.number().typeError('Must be a number').min(0),
  dateOfJoining: yup.string().required('Date of joining is required'),
  username: yup.string().when('$isNew', {
    is: true,
    then: schema => schema.required('Username is required'),
    otherwise: schema => schema,
  }),
  password: yup.string(),
})

export default function StaffFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const isEdit = !!id

  const { data: staffData, isLoading } = useQuery({
    queryKey: ['staff-member', id],
    queryFn: () => staffApi.get(id),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    context: { isNew: !isEdit },
    defaultValues: { staffType: 'TEACHING', gender: 'MALE' },
  })

  useEffect(() => {
    if (staffData?.data) {
      const s = staffData.data
      reset({
        firstName: s.firstName || '',
        lastName: s.lastName || '',
        employeeCode: s.employeeCode || '',
        gender: s.gender || 'MALE',
        dateOfBirth: s.dateOfBirth?.slice(0, 10) || '',
        phone: s.phone || '',
        email: s.email || '',
        bloodGroup: s.bloodGroup || '',
        designation: s.designation || '',
        department: s.department || '',
        staffType: s.staffType || 'TEACHING',
        qualification: s.qualification || '',
        experienceYears: s.experienceYears || 0,
        dateOfJoining: s.dateOfJoining?.slice(0, 10) || '',
      })
    }
  }, [staffData, reset])

  const createMutation = useMutation({
    mutationFn: staffApi.create,
    onSuccess: () => {
      toast.success('Staff created')
      qc.invalidateQueries(['staff'])
      navigate('/staff')
    },
    onError: () => toast.error('Failed to create staff'),
  })

  const updateMutation = useMutation({
    mutationFn: (data) => staffApi.update(id, data),
    onSuccess: () => {
      toast.success('Staff updated')
      qc.invalidateQueries(['staff'])
      qc.invalidateQueries(['staff-member', id])
      navigate(`/staff/${id}`)
    },
    onError: () => toast.error('Failed to update staff'),
  })

  const onSubmit = (values) => {
    if (!isEdit && !values.password) values.password = 'Staff@123'
    if (isEdit) updateMutation.mutate(values)
    else createMutation.mutate(values)
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  if (isEdit && isLoading) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary btn-sm"><ArrowLeft size={16} /></button>
        <h1>{isEdit ? 'Edit Staff' : 'Add Staff'}</h1>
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
            <FormField label="Employee Code" error={errors.employeeCode?.message} required>
              <input {...register('employeeCode')} className={`input ${errors.employeeCode ? 'input-error' : ''}`} />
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
          </div>
        </div>

        {/* Professional Info */}
        <div className="card">
          <h2 className="mb-4">Professional Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Designation" error={errors.designation?.message} required>
              <input {...register('designation')} className={`input ${errors.designation ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Department" error={errors.department?.message}>
              <input {...register('department')} className="input" />
            </FormField>
            <FormField label="Staff Type" error={errors.staffType?.message} required>
              <select {...register('staffType')} className={`input ${errors.staffType ? 'input-error' : ''}`}>
                {STAFF_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Qualification" error={errors.qualification?.message}>
              <input {...register('qualification')} className="input" />
            </FormField>
            <FormField label="Experience (Years)" error={errors.experienceYears?.message}>
              <input type="number" {...register('experienceYears')} className={`input ${errors.experienceYears ? 'input-error' : ''}`} min="0" />
            </FormField>
            <FormField label="Date of Joining" error={errors.dateOfJoining?.message} required>
              <input type="date" {...register('dateOfJoining')} className={`input ${errors.dateOfJoining ? 'input-error' : ''}`} />
            </FormField>
          </div>
        </div>

        {/* Account Info - only for new staff */}
        {!isEdit && (
          <div className="card">
            <h2 className="mb-4">Account Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Username" error={errors.username?.message} required>
                <input {...register('username')} className={`input ${errors.username ? 'input-error' : ''}`} />
              </FormField>
              <FormField label="Password" error={errors.password?.message}>
                <input type="password" {...register('password')} className="input" placeholder="Defaults to Staff@123" />
              </FormField>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isPending} className="btn-primary">
            {isPending ? 'Saving...' : isEdit ? 'Update Staff' : 'Create Staff'}
          </button>
        </div>
      </form>
    </div>
  )
}
