import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ AUTH ============
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// ============ DASHBOARD ============
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
  getAdmin: () => api.get('/dashboard/admin'),
};

// ============ STUDENTS ============
export const studentAPI = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  getByUserId: (userId) => api.get(`/students/user/${userId}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
};

// ============ FACULTY ============
export const facultyAPI = {
  getAll: (params) => api.get('/faculty', { params }),
  getById: (id) => api.get(`/faculty/${id}`),
  getByUserId: (userId) => api.get(`/faculty/user/${userId}`),
  create: (data) => api.post('/faculty', data),
  update: (id, data) => api.put(`/faculty/${id}`, data),
  delete: (id) => api.delete(`/faculty/${id}`),
};

// ============ COURSES ============
export const courseAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  getByFaculty: (facultyId) => api.get(`/courses/faculty/${facultyId}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  enroll: (courseId, studentId) => api.post(`/courses/${courseId}/enroll/${studentId}`),
  drop: (courseId, studentId) => api.post(`/courses/${courseId}/drop/${studentId}`),
};

// ============ ATTENDANCE ============
export const attendanceAPI = {
  mark: (data) => api.post('/attendance/mark', data),
  getByCourse: (courseId, params) => api.get(`/attendance/course/${courseId}`, { params }),
  getByStudent: (studentId, params) => api.get(`/attendance/student/${studentId}`, { params }),
  getByCourseAndDate: (courseId, date) => api.get(`/attendance/course/${courseId}/date/${date}`),
  getPercentage: (studentId, courseId) => api.get(`/attendance/percentage/${studentId}/${courseId}`),
  getOverallPercentage: (studentId) => api.get(`/attendance/percentage/${studentId}`),
};

// ============ EXAMS ============
export const examAPI = {
  getAll: (params) => api.get('/exams', { params }),
  getById: (id) => api.get(`/exams/${id}`),
  getByCourse: (courseId) => api.get(`/exams/course/${courseId}`),
  create: (data) => api.post('/exams', data),
  update: (id, data) => api.put(`/exams/${id}`, data),
  delete: (id) => api.delete(`/exams/${id}`),
  submitResults: (data) => api.post('/exams/results', data),
  getResultsByExam: (examId) => api.get(`/exams/results/exam/${examId}`),
  getResultsByStudent: (studentId, params) => api.get(`/exams/results/student/${studentId}`, { params }),
};

// ============ FEES ============
export const feeAPI = {
  getAll: (params) => api.get('/fees', { params }),
  getByStudent: (studentId, params) => api.get(`/fees/student/${studentId}`, { params }),
  getByStatus: (status, params) => api.get(`/fees/status/${status}`, { params }),
  create: (data) => api.post('/fees', data),
  pay: (feeId, method) => api.post(`/fees/${feeId}/pay?paymentMethod=${method}`),
  delete: (id) => api.delete(`/fees/${id}`),
  getRevenue: () => api.get('/fees/revenue'),
};

// ============ TIMETABLE ============
export const timetableAPI = {
  getAll: () => api.get('/timetable'),
  getByDay: (day) => api.get(`/timetable/day/${day}`),
  getBySemester: (semester) => api.get(`/timetable/semester/${semester}`),
  getByCourse: (courseId) => api.get(`/timetable/course/${courseId}`),
  create: (data) => api.post('/timetable', data),
  update: (id, data) => api.put(`/timetable/${id}`, data),
  delete: (id) => api.delete(`/timetable/${id}`),
};

// ============ NOTIFICATIONS ============
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getByRole: (role, params) => api.get(`/notifications/role/${role}`, { params }),
  create: (data) => api.post('/notifications', data),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;
