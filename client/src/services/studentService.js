import api from "./api";

export const getStudents = (params) => api.get("/students", { params });

export const getStudentStats = () => api.get("/students/stats");

export const getStudentById = (id) => api.get(`/students/${id}`);

export const createStudent = (data) => api.post("/students", data);

export const updateStudent = (id, data) => api.put(`/students/${id}`, data);

export const deleteStudent = (id) => api.delete(`/students/${id}`);

export const getRegistrationTrends = (days = 30) =>
  api.get("/students/stats/registrations", { params: { days } });
