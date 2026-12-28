import { useState } from 'react';
import { sendContactMessage } from './api.js';

// Same limits as StoreContactMessageRequest in the backend.
const rules = {
  name: { valid: (value) => value.length >= 2 && value.length <= 120, message: 'Vui lòng nhập họ tên từ 2 đến 120 ký tự.' },
  email: { valid: (value) => value.length <= 255 && /^[^\s@]+@[^\s@]+$/.test(value), message: 'Vui lòng nhập email hợp lệ, ví dụ: ten@email.com.' },
  subject: { valid: (value) => value.length >= 1 && value.length <= 180, message: 'Vui lòng nhập chủ đề, tối đa 180 ký tự.' },
  message: { valid: (value) => value.length >= 10 && value.length <= 10000, message: 'Vui lòng nhập nội dung từ 10 đến 10.000 ký tự.' },
};

function messagesFor(fields) {
  return Object.fromEntries(fields.map((field) => [field, rules[field].message]));
}

export function useContactForm() {
  const [state, setState] = useState({ busy: false, sent: false, error: '', fieldErrors: {} });

  /** Resolves to { ok, fieldErrors } so the form can reset or focus the first invalid field. */
  async function submit(data) {
    const invalid = messagesFor(Object.keys(rules).filter((field) => !rules[field].valid(data[field].trim())));
    if (Object.keys(invalid).length > 0) {
      setState({ busy: false, sent: false, error: '', fieldErrors: invalid });
      return { ok: false, fieldErrors: invalid };
    }

    setState({ busy: true, sent: false, error: '', fieldErrors: {} });
    try {
      await sendContactMessage(data);
      setState({ busy: false, sent: true, error: '', fieldErrors: {} });
      return { ok: true, fieldErrors: {} };
    } catch (error) {
      const fieldErrors = messagesFor(Object.keys(error.validationErrors ?? {}).filter((field) => rules[field]));
      let message = error.apiMessage ?? 'Gửi liên hệ thất bại.';
      if (error.apiCode === 'RATE_LIMITED') message = 'Bạn gửi quá nhiều lần. Vui lòng chờ một phút rồi thử lại.';
      if (error.apiCode === 'SERVER_ERROR') message = 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.';
      if (Object.keys(fieldErrors).length > 0) message = '';
      setState({ busy: false, sent: false, error: message, fieldErrors });
      return { ok: false, fieldErrors };
    }
  }

  function clearFieldError(field) {
    setState((current) => ({ ...current, sent: false, fieldErrors: { ...current.fieldErrors, [field]: undefined } }));
  }

  return { ...state, submit, clearFieldError };
}
