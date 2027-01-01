import { Link } from 'react-router-dom';
import { PageContainer } from '../../components/PageContainer.jsx';

export function HomePage() {
  return (
    <PageContainer>
      <section className="grid gap-8 rounded-[2rem] bg-emerald-900 p-8 text-white md:grid-cols-[1.25fr_0.75fr] md:p-12">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200">Đi xa theo cách của bạn</p>
          <h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">Tìm chiếc xe hợp với hành trình tiếp theo.</h1>
          <p className="mt-5 max-w-xl text-emerald-100">Bike Shop đang được nhóm xây dựng. Danh mục sản phẩm và mua hàng sẽ được nối vào nền tảng API.</p>
          <Link to="/products" className="mt-7 w-fit rounded-xl bg-white px-5 py-3 font-bold text-emerald-900">Khám phá xe đạp</Link>
        </div>
        <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-3xl bg-white p-4">
          <img src="/images/banners/customer/hero-mountain.webp" alt="Xe đạp địa hình Calli 7100 màu xanh" className="h-auto w-full object-contain" fetchPriority="high" />
        </div>
      </section>
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {[['Danh mục xe', 'Xe đường trường và địa hình'], ['Tư vấn', 'Khung chat sẽ gợi ý theo nhu cầu'], ['Mua hàng', 'Giỏ hàng và thanh toán Stripe test']].map(([title, text]) => (
          <article key={title} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"><h2 className="font-bold text-slate-900">{title}</h2><p className="mt-2 text-sm text-slate-600">{text}</p></article>
        ))}
      </section>
    </PageContainer>
  );
}
