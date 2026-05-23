import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { feePaymentApi, feeStructureApi } from '@/api/endpoints/fees'
import { studentApi } from '@/api/endpoints/students'
import FormField from '@/components/common/FormField'
import { Search, CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'

const PAYMENT_METHODS = ['CASH', 'ONLINE', 'CHEQUE', 'DD', 'UPI', 'CARD']

const schema = yup.object({
  feeStructureId: yup.string().required('Fee structure is required'),
  amount: yup.number().typeError('Must be a number').required('Amount is required').min(1),
  paymentMethod: yup.string().required('Payment method is required'),
  paymentDate: yup.string().required('Date is required'),
  remarks: yup.string(),
})

export default function FeeCollectPage() {
  const today = new Date().toISOString().slice(0, 10)
  const [admNo, setAdmNo] = useState('')
  const [searchInput, setAdmInput] = useState('')
  const [student, setStudent] = useState(null)

  const { data: feeData, isLoading: loadingFees } = useQuery({
    queryKey: ['fee-structures-for-student', student?.id],
    queryFn: () => feeStructureApi.list({ classId: student?.classId || undefined }),
    enabled: !!student,
  })

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { paymentMethod: 'CASH', paymentDate: today },
  })

  const watchFeeId = watch('feeStructureId')
  const selectedFee = (feeData?.data || []).find(f => String(f.id) === String(watchFeeId))

  const searchMutation = useMutation({
    mutationFn: () => studentApi.list({ search: admNo, size: 1 }),
    onSuccess: (data) => {
      const results = data?.data?.content || []
      if (results.length > 0) {
        setStudent(results[0])
        reset({ feeStructureId: '', amount: '', paymentMethod: 'CASH', paymentDate: today, remarks: '' })
      } else {
        toast.error('Student not found')
        setStudent(null)
      }
    },
    onError: () => toast.error('Search failed'),
  })

  const payMutation = useMutation({
    mutationFn: feePaymentApi.create,
    onSuccess: () => {
      toast.success('Payment recorded successfully')
      reset({ feeStructureId: '', amount: '', paymentMethod: 'CASH', paymentDate: today, remarks: '' })
    },
    onError: () => toast.error('Failed to record payment'),
  })

  const onSubmit = (values) => {
    if (!student) return
    payMutation.mutate({ ...values, studentId: student.id })
  }

  const fees = feeData?.data || []

  return (
    <div className="space-y-6">
      <div>
        <h1>Collect Fee</h1>
        <p className="text-slate-500 text-sm">Search student and collect fee payment</p>
      </div>

      <div className="card">
        <h2 className="mb-4">Find Student</h2>
        <div className="flex gap-2 max-w-md">
          <input
            className="input"
            placeholder="Search by admission number or name..."
            value={searchInput}
            onChange={e => setAdmInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { setAdmNo(searchInput); searchMutation.mutate() } }}
          />
          <button
            onClick={() => { setAdmNo(searchInput); searchMutation.mutate() }}
            disabled={searchMutation.isPending}
            className="btn-secondary">
            <Search size={16} />
          </button>
        </div>
        {student && (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
                {student.firstName?.[0]}
              </div>
              <div>
                <p className="font-semibold">{student.firstName} {student.lastName}</p>
                <p className="text-slate-500 text-sm font-mono">{student.admissionNumber}</p>
              </div>
              <div className="ml-auto">
                <span className="badge-blue">{student.status}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {student && (
        <div className="card">
          <h2 className="mb-4">Payment Details</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Fee Structure" error={errors.feeStructureId?.message} required>
                <select {...register('feeStructureId')} className={`input ${errors.feeStructureId ? 'input-error' : ''}`}
                  onChange={e => {
                    setValue('feeStructureId', e.target.value)
                    const fee = fees.find(f => String(f.id) === e.target.value)
                    if (fee) setValue('amount', fee.amount)
                  }}>
                  <option value="">Select Fee Structure</option>
                  {loadingFees ? <option disabled>Loading...</option> :
                    fees.map(f => <option key={f.id} value={f.id}>{f.name} - ₹{f.amount}</option>)}
                </select>
              </FormField>
              <FormField label="Amount (₹)" error={errors.amount?.message} required>
                <input type="number" {...register('amount')} className={`input ${errors.amount ? 'input-error' : ''}`} min={0} />
              </FormField>
              <FormField label="Payment Method" error={errors.paymentMethod?.message} required>
                <select {...register('paymentMethod')} className={`input ${errors.paymentMethod ? 'input-error' : ''}`}>
                  {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </FormField>
              <FormField label="Payment Date" error={errors.paymentDate?.message} required>
                <input type="date" {...register('paymentDate')} className={`input ${errors.paymentDate ? 'input-error' : ''}`} />
              </FormField>
              <FormField label="Remarks" error={errors.remarks?.message}>
                <input {...register('remarks')} className="input" placeholder="Optional" />
              </FormField>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={payMutation.isPending} className="btn-primary">
                <CreditCard size={16} />
                {payMutation.isPending ? 'Processing...' : 'Collect Payment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
