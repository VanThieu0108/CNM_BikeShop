import { useState } from 'react';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { useContactForm } from '../hooks.js';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const { busy, sent, error, submit } = useContactForm();
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  return <PageContainer><form onSubmit={(event) => { event.preventDefault(); void submit(form); }} className="mx-auto max-w-2xl rounded-3xl bg-white p-7 shadow-sm">
    <h1 className="text-2xl font-bold">Liên hệ Bike Shop</h1>
    <p className="mt-2 text-slate-600">Tin nhắn được lưu và đưa vào queue để gửi tới hộp thư cấu hình.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium">Họ tên<input required className="mt-1 block w-full rounded-xl border border-slate-300 p-3" value={form.name} onChange={update('name')} /></label>
      <label className="text-sm font-medium">Email<input required type="email" className="mt-1 block w-full rounded-xl border border-slate-300 p-3" value={form.email} onChange={update('email')} /></label>
    </div>
    <label className="mt-4 block text-sm font-medium">Chủ đề<input required className="mt-1 block w-full rounded-xl border border-slate-300 p-3" value={form.subject} onChange={update('subject')} /></label>
    <label className="mt-4 block text-sm font-medium">Nội dung<textarea required minLength={10} rows={5} className="mt-1 block w-full rounded-xl border border-slate-300 p-3" value={form.message} onChange={update('message')} /></label>
    {sent && <p role="status" className="mt-4 text-sm text-emerald-800">Đã nhận nội dung liên hệ.</p>}
    {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
    <button disabled={busy} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Đang gửi…' : 'Gửi liên hệ'}</button>
  </form></PageContainer>;
}
