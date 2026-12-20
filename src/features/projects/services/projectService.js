import { api } from "../../../services/api.js";

export const projectService = {
  async list() {
    return (await api.get("/api/projects")).data;
  },
  async get(projectId) {
    return (await api.get(`/api/project/${projectId}`)).data;
  },
  async create(payload) {
    return (await api.post("/api/projects", payload)).data;
  },
  async update(projectId, payload) {
    return (await api.put(`/api/project/${projectId}`, payload)).data;
  },
  async remove(projectId) {
    return (await api.delete(`/api/project/${projectId}`)).data;
  },
  async members(projectId) {
    return (await api.get(`/api/projects/${projectId}/members`)).data;
  },
  async addMember(projectId, userId) {
    return (await api.post(`/api/projects/${projectId}/members/${userId}`))
      .data;
  },
  async removeMember(projectId, userId) {
    return (await api.delete(`/api/projects/${projectId}/members/${userId}`))
      .data;
  },
};
