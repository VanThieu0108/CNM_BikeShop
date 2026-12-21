import { useState } from 'react';
import { sendContactMessage } from './api.js';

export function useContactForm() {
  const [state, setState] = useState({ busy: false, sent: false, error: '' });
  async function submit(data) {
    setState({ busy: true, sent: false, error: '' });
    try {
      await sendContactMessage(data);
      setState({ busy: false, sent: true, error: '' });
    } catch (error) {
      setState({ busy: false, sent: false, error: error.apiMessage ?? 'Gửi liên hệ thất bại.' });
    }
  }
  return { ...state, submit };
}
