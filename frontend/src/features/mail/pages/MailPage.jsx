import { mailFoundation } from '../api.js';

export function MailPage() {
  return <section className="rounded-3xl bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">Nền tảng Mail</h1><p className="mt-3 text-slate-600">Mailtrap được cấu hình ở backend. Event {mailFoundation.event} đưa email xác nhận đơn vào queue worker.</p><p className="mt-3 text-sm text-slate-500">Phụ trách: {mailFoundation.owner}</p></section>;
}
