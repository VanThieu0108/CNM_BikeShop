// Made-up figures, shown with a "Dữ liệu mẫu" label only while the dashboard API answers 501.
const products = [
  { product_id: 1, name: 'Xe mẫu: Đường trường', sku: 'MAU-01', price: 12500000 },
  { product_id: 2, name: 'Xe mẫu: Địa hình', sku: 'MAU-02', price: 9800000 },
  { product_id: 3, name: 'Xe mẫu: Thành phố', sku: 'MAU-03', price: 5600000 },
  { product_id: 4, name: 'Xe mẫu: Gấp gọn', sku: 'MAU-04', price: 4900000 },
  { product_id: 5, name: 'Xe mẫu: Trẻ em', sku: 'MAU-05', price: 2300000 },
];
// Bikes ordered per day as product indexes; every order holds one bike.
const orderPattern = [[0, 2], [2], [1, 3, 4], [0, 4], [2, 3], [0, 1, 2, 2], [0, 1, 3, 4, 2], [4], [1, 2], [0, 3]];

function isoDate(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

/** Totals are derived from the same daily orders, so the cards, chart and table agree. */
export function createSampleDashboard(days) {
  const today = new Date();
  const quantities = products.map(() => 0);
  const sales = Array.from({ length: days }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - index));
    const orders = orderPattern[(days - 1 - index) % orderPattern.length];
    orders.forEach((product) => { quantities[product] += 1; });
    return { date: isoDate(date), orders_count: orders.length, revenue_vnd: orders.reduce((sum, product) => sum + products[product].price, 0) };
  });
  const ordersCount = sales.reduce((sum, day) => sum + day.orders_count, 0);

  return {
    summary: {
      revenue_vnd: sales.reduce((sum, day) => sum + day.revenue_vnd, 0),
      orders_count: ordersCount,
      items_sold: ordersCount,
      customers_count: Math.ceil(ordersCount * 0.8),
    },
    sales,
    products: products
      .map(({ price, ...product }, index) => ({ ...product, quantity_sold: quantities[index], revenue_vnd: quantities[index] * price }))
      .sort((a, b) => b.quantity_sold - a.quantity_sold),
  };
}
