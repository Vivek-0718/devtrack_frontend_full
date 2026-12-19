import { api } from '../../../services/api.js'

export const notificationService = {
  async list() { return (await api.get('/api/notifications')).data },
  async markRead(notificationId) { return (await api.patch(`/api/notifications/${notificationId}/read`)).data },
}
