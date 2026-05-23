import api from '@/api/axios'
export const libraryApi = {
  books: (params) => api.get('/library/books', { params }),
  addBook: (data) => api.post('/library/books', data),
  updateBook: (id, data) => api.put(`/library/books/${id}`, data),
  issues: (params) => api.get('/library/issues', { params }),
  issueBook: (data) => api.post('/library/issues', data),
  returnBook: (id) => api.put(`/library/issues/${id}/return`),
  overdue: () => api.get('/library/overdue'),
}
