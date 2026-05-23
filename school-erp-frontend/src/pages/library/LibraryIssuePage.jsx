import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { libraryApi } from '@/api/endpoints/library'
import FormField from '@/components/common/FormField'
import { BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'

const BORROWER_TYPES = ['STUDENT', 'STAFF']

const schema = yup.object({
  borrowerType: yup.string().required('Borrower type is required'),
  borrowerId: yup.string().required('Borrower ID is required'),
  bookId: yup.string().required('Book ID is required'),
  issueDate: yup.string().required('Issue date is required'),
  dueDate: yup.string().required('Due date is required'),
})

export default function LibraryIssuePage() {
  const today = new Date().toISOString().slice(0, 10)
  const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { borrowerType: 'STUDENT', issueDate: today, dueDate: defaultDue },
  })

  const issueMutation = useMutation({
    mutationFn: libraryApi.issueBook,
    onSuccess: () => {
      toast.success('Book issued successfully')
      reset({ borrowerType: 'STUDENT', borrowerId: '', bookId: '', issueDate: today, dueDate: defaultDue })
    },
    onError: () => toast.error('Failed to issue book'),
  })

  const onSubmit = (values) => issueMutation.mutate(values)

  return (
    <div className="space-y-6">
      <div>
        <h1>Issue Book</h1>
        <p className="text-slate-500 text-sm">Issue a book to a student or staff member</p>
      </div>

      <div className="card max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Borrower Type" error={errors.borrowerType?.message} required>
            <select {...register('borrowerType')} className={`input ${errors.borrowerType ? 'input-error' : ''}`}>
              {BORROWER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Borrower ID (Student/Staff ID)" error={errors.borrowerId?.message} required>
            <input {...register('borrowerId')} className={`input ${errors.borrowerId ? 'input-error' : ''}`}
              placeholder="Enter student or staff ID" />
          </FormField>
          <FormField label="Book ID" error={errors.bookId?.message} required>
            <input {...register('bookId')} className={`input ${errors.bookId ? 'input-error' : ''}`}
              placeholder="Enter book ID or ISBN" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Issue Date" error={errors.issueDate?.message} required>
              <input type="date" {...register('issueDate')} className={`input ${errors.issueDate ? 'input-error' : ''}`} />
            </FormField>
            <FormField label="Due Date" error={errors.dueDate?.message} required>
              <input type="date" {...register('dueDate')} className={`input ${errors.dueDate ? 'input-error' : ''}`} />
            </FormField>
          </div>
          <div className="flex justify-end pt-2">
            <button type="submit" disabled={issueMutation.isPending} className="btn-primary">
              <BookOpen size={16} />
              {issueMutation.isPending ? 'Issuing...' : 'Issue Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
