import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import api from '@/api/axios'
import FormField from '@/components/common/FormField'
import { User, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

const schema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup.string().required('New password is required').min(6, 'Minimum 6 characters'),
  confirmPassword: yup.string()
    .required('Confirm password is required')
    .oneOf([yup.ref('newPassword')], 'Passwords do not match'),
})

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-sm text-slate-800 mt-0.5">{value || '-'}</p>
    </div>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const changePasswordMutation = useMutation({
    mutationFn: (data) => api.post('/auth/change-password', data),
    onSuccess: () => {
      toast.success('Password changed successfully')
      reset()
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to change password'),
  })

  const onSubmit = (values) => {
    changePasswordMutation.mutate({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    })
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1>Profile & Settings</h1>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <User size={20} className="text-primary-600" />
          <h2>My Profile</h2>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <InfoRow label="Name" value={`${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.username} />
          <InfoRow label="Username" value={user?.username} />
          <InfoRow label="Email" value={user?.email} />
          <InfoRow label="Role" value={user?.role} />
          {user?.employeeCode && <InfoRow label="Employee Code" value={user.employeeCode} />}
          {user?.staffType && <InfoRow label="Staff Type" value={user.staffType} />}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Lock size={20} className="text-primary-600" />
          <h2>Change Password</h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
          <FormField label="Current Password" error={errors.currentPassword?.message} required>
            <input type="password" {...register('currentPassword')} className={`input ${errors.currentPassword ? 'input-error' : ''}`} />
          </FormField>
          <FormField label="New Password" error={errors.newPassword?.message} required>
            <input type="password" {...register('newPassword')} className={`input ${errors.newPassword ? 'input-error' : ''}`} />
          </FormField>
          <FormField label="Confirm New Password" error={errors.confirmPassword?.message} required>
            <input type="password" {...register('confirmPassword')} className={`input ${errors.confirmPassword ? 'input-error' : ''}`} />
          </FormField>
          <button type="submit" disabled={changePasswordMutation.isPending} className="btn-primary">
            <Lock size={16} />
            {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
