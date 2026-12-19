import { api } from '../../../services/api.js'

export const taskService = {
  async list(params = {}) { return (await api.get('/api/tasks', { params })).data },
  async get(taskId) { return (await api.get(`/api/tasks/${taskId}`)).data },
  async create(projectId, payload) { return (await api.post(`/api/projects/${projectId}/tasks`, payload)).data },
  async update(taskId, payload) { return (await api.put(`/api/tasks/${taskId}`, payload)).data },
  async updateStatus(taskId, status) { return (await api.patch(`/api/tasks/${taskId}/status`, null, { params: { status } })).data },
  async assign(taskId, userId) { return (await api.patch(`/api/tasks/${taskId}/assignee/${userId}`)).data },
  async remove(taskId) { return (await api.delete(`/api/tasks/${taskId}`)).data },
  async comments(taskId) { return (await api.get(`/api/tasks/${taskId}/comments`)).data },
  async addComment(taskId, content) { return (await api.post(`/api/tasks/${taskId}/comments`, { content })).data },
  async activity(taskId) { return (await api.get(`/api/tasks/${taskId}/activity`)).data },
}
