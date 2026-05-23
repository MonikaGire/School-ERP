import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import FormField from '@/components/common/FormField'
import toast from 'react-hot-toast'
import { School, Save } from 'lucide-react'

const schema = yup.object({
  schoolName: yup.string().required('School name is required'),
  address: yup.string(),
  city: yup.string(),
  state: yup.string(),
  pincode: yup.string(),
  phone: yup.string(),
  email: yup.string().email('Invalid email'),
  website: yup.string(),
  board: yup.string(),
  affiliationNo: yup.string(),
  principalName: yup.string(),
})

export default function SchoolSettingsPage() {
  const [saved, setSaved] = useState(false)

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      schoolName: 'My School',
      board: 'CBSE',
    },
  })

  const onSubmit = (data) => {
    // In a full implementation, this would call PUT /api/settings/school
    localStorage.setItem('schoolSettings', JSON.stringify(data))
    toast.success('School settings saved')
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
          <School size={20} className="text-white" />
        </div>
        <div>
          <h1>School Settings</h1>
          <p className="text-slate-500 text-sm">Configure your school's basic information</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
        <div className="card space-y-4">
          <h3 className="text-base font-semibold">Basic Information</h3>
          <FormField label="School Name" error={errors.schoolName?.message} required>
            <input {...register('schoolName')} className={`input ${errors.schoolName ? 'input-error' : ''}`} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Board / Affiliation">
              <input {...register('board')} className="input" placeholder="e.g. CBSE, ICSE, State Board" />
            </FormField>
            <FormField label="Affiliation No.">
              <input {...register('affiliationNo')} className="input" />
            </FormField>
          </div>
          <FormField label="Principal Name">
            <input {...register('principalName')} className="input" />
          </FormField>
        </div>

        <div className="card space-y-4">
          <h3 className="text-base font-semibold">Contact Information</h3>
          <FormField label="Address">
            <textarea {...register('address')} className="input" rows={2} />
          </FormField>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="City">
              <input {...register('city')} className="input" />
            </FormField>
            <FormField label="State">
              <input {...register('state')} className="input" />
            </FormField>
            <FormField label="Pincode">
              <input {...register('pincode')} className="input" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Phone">
              <input {...register('phone')} className="input" />
            </FormField>
            <FormField label="Email">
              <input {...register('email')} className="input" type="email" />
            </FormField>
          </div>
          <FormField label="Website">
            <input {...register('website')} className="input" placeholder="https://..." />
          </FormField>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            <Save size={16} /> Save Settings
          </button>
        </div>
      </form>
    </div>
  )
}
