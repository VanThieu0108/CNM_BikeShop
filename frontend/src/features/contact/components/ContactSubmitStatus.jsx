export function ContactSubmitStatus({ sent, error }) {
  if (error) return <p role="alert" className="text-sm text-rose-700">{error}</p>;
  if (sent) return <p role="status" className="text-sm text-emerald-800">Đã nhận nội dung liên hệ.</p>;
  return null;
}
