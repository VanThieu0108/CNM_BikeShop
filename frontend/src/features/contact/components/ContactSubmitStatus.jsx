export function ContactSubmitStatus({ sent, error }) {
  return (
    <>
      <div role="alert">
        {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><strong>Chưa gửi được.</strong> {error}</p>}
      </div>
      <div role="status">
        {sent && <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><strong>Gửi thành công!</strong> Cửa hàng đã nhận được nội dung liên hệ của bạn.</p>}
      </div>
    </>
  );
}
