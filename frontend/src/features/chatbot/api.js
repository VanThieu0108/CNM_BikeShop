import api from '../../lib/axios.js';

export const getConversations = () => api.get('/chat/conversations');
export const createConversation = (data = {}) => api.post('/chat/conversations', data);
export const getConversation = (id) => api.get(`/chat/conversations/${id}`);
export const deleteConversation = (id) => api.delete(`/chat/conversations/${id}`);
export const sendMessage = (id, content) => api.post(`/chat/conversations/${id}/messages`, { content });
