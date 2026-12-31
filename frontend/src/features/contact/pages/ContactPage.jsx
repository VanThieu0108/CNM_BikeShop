import { useState } from 'react';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { ContactField } from '../components/ContactField.jsx';
import { ContactSubmitStatus } from '../components/ContactSubmitStatus.jsx';
import { useContactForm } from '../hooks.js';

const emptyForm = { name: '', email: '', subject: '', message: '' };
const topics = [
  ['🚲', 'Chọn xe phù hợp', 'Cho biết chiều cao, nhu cầu và ngân sách của bạn.'],
  ['📦', 'Hỏi về đơn hàng', 'Ghi kèm mã đơn hàng để cửa hàng tra cứu nhanh hơn.'],
  ['💬', 'Góp ý', 'Chia sẻ điều bạn hài lòng hoặc muốn cải thiện.'],
];

export function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const { busy, sent, error, fieldErrors, submit, clearFieldError } = useContactForm();

  const fieldProps = (name) => ({
    name,
    value: form[name],
    error: fieldErrors[name],
    onChange: (event) => {
      setForm((current) => ({ ...current, [name]: event.target.value }));
      if (fieldErrors[name] || sent) clearFieldError(name);
    },
  });

  async function handleSubmit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const result = await submit(form);
    if (result.ok) setForm(emptyForm);
    const firstInvalid = Object.keys(emptyForm).find((name) => result.fieldErrors[name]);
    if (firstInvalid) formElement.elements[firstInvalid].focus();
  }

  return (
    <PageContainer>
      <div className="grid grid-cols-[0.8fr_1.2fr] overflow-hidden rounded-[2rem] border border-emerald-100 bg-white shadow-lg shadow-emerald-900/5">
        <section className="bg-emerald-900 p-10 text-white">
          <p className="text-sm font-semibold tracking-[0.2em] text-emerald-200 uppercase">Liên hệ Bike Shop</p>
          <h1 className="mt-3 text-5xl leading-tight font-black">Bạn cần hỗ trợ gì?</h1>
          <p className="mt-4 text-emerald-100">Để lại lời nhắn, cửa hàng sẽ đọc và phản hồi qua email bạn cung cấp.</p>
          <ul className="mt-8 space-y-5">
            {topics.map(([icon, title, text]) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-2xl">{icon}</span>
                <div><h2 className="font-bold">{title}</h2><p className="mt-0.5 text-sm text-emerald-100">{text}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <form noValidate onSubmit={handleSubmit} className="p-10">
          <h2 className="text-2xl font-bold text-slate-900">Gửi lời nhắn</h2>
          <p className="mt-1 text-sm text-slate-600">Vui lòng điền đầy đủ các ô bên dưới.</p>
          <div className="mt-7 grid grid-cols-2 gap-6">
            <ContactField label="Họ tên" autoComplete="name" placeholder="Nguyễn Văn A" {...fieldProps('name')} />
            <ContactField label="Email" type="email" autoComplete="email" placeholder="ten@email.com" {...fieldProps('email')} />
            <ContactField label="Chủ đề" placeholder="Tư vấn xe đi làm hằng ngày" className="col-span-2" {...fieldProps('subject')} />
            <ContactField label="Nội dung" multiline rows={6} placeholder="Bạn muốn hỏi điều gì?" className="col-span-2" {...fieldProps('message')} />
          </div>
          <div className="mt-6"><ContactSubmitStatus sent={sent} error={error} /></div>
          {/* `!`: styles.css sets `font: inherit` on buttons outside any CSS layer. */}
          <button disabled={busy} className="mt-4 cursor-pointer rounded-xl bg-emerald-700 px-8 py-3.5 font-bold! text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-lg hover:shadow-emerald-900/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 active:scale-95 disabled:pointer-events-none disabled:opacity-50">{busy ? 'Đang gửi…' : 'Gửi liên hệ'}</button>
        </form>
      </div>
    </PageContainer>
  );
}
