import api from '../../lib/axios.js';

export const getConversations = () => api.get('/chat/conversations');
export const createConversation = (data = {}) => api.post('/chat/conversations', data);
export const sendMessage = (id, content) => api.post(`/chat/conversations/${id}/messages`, { content });
