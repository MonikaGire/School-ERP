import api from '@/api/axios'
export const feeStructureApi = {
  list: (params) => api.get('/fee-structures', { params }),
  create: (data) => api.post('/fee-structures', data),
  update: (id, data) => api.put(`/fee-structures/${id}`, data),
  delete: (id) => api.delete(`/fee-structures/${id}`),
}
export const feePaymentApi = {
  list: (params) => api.get('/fee-payments', { params }),
  create: (data) => api.post('/fee-payments', data),
  ledger: (studentId) => api.get(`/fee-payments/student/${studentId}/ledger`),
  dues: (params) => api.get('/fee-payments/dues', { params }),
}
