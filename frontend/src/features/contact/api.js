import api from '../../lib/axios.js';

export const sendContactMessage = (data) => api.post('/contact', data);
