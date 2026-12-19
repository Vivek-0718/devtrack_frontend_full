import { api } from '../../../services/api.js'

export const bugService = {
  async listForProject(projectId) { return (await api.get(`/api/projects/${projectId}/bugs`)).data },
  async get(bugId) { return (await api.get(`/api/bugs/${bugId}`)).data },
  async create(projectId, payload) { return (await api.post(`/api/projects/${projectId}/bugs`, payload)).data },
  async assign(bugId, assignedToUserId) { return (await api.patch(`/api/bugs/${bugId}/assignee`, { assignedToUserId })).data },
  async updateStatus(bugId, status) { return (await api.patch(`/api/bugs/${bugId}/status`, { status })).data },
}
